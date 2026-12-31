'use client';

import {currencyLabel, currencyUnit} from '@root/app/types/enums/CurrencyTypes';
import CurrencyInput from '@dashboard/_components/Currency/CurrencyInput';

import {useEffect, useState} from 'react';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';
import {Alert, Button, Checkbox, Chip, FormControlLabel, Link, Skeleton, Stack, Switch, Tab, Tabs, TextField, Typography} from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import SettingActions from './SettingActions';
import WalletSettingsService, {type Limits, type WalletSettingsModel, type Section} from '../_service/WalletSettingsService';

function Range({title,value,change,model}:{
  title:string; value:Limits; change:(patch:Partial<Limits>)=>void; model:WalletSettingsModel;
}) {
  const t = useTranslations('pages.walletSettings');
  const limits = model.defaults;
  const min = value.minimumAmount ?? limits.minimumAmount!;
  const max = value.maximumAmount ?? limits.maximumAmount!;
  const presets = value.presets ?? limits.presets!.filter(n=>n>=min && n<=max);
  const unit = currencyUnit(model.currency);
  const [draft,setDraft] = useState<number|string>('');
  const amount = Number(draft);
  const canAdd = amount > 0 && amount >= min && amount <= max && !presets.includes(amount);
  function addPreset() {
    if (!canAdd) return;
    change({presets:[...presets,amount].sort((a,b)=>a-b)});
    setDraft('');
  }
  return <Stack spacing={2}>
    <Typography variant="subtitle1">{title}</Typography>
    <Stack direction={{xs:'column',sm:'row'}} spacing={2}>
      {(['minimumAmount','maximumAmount'] as const).map(key=>
        <CurrencyInput fullWidth required key={key} label={t(key)} currencyType={unit}
          value={value[key] ?? limits[key] ?? ''} onChange={amount=>change({[key]:amount})}/>)}
    </Stack>
    <Stack direction="row" spacing={1} sx={{alignItems:'flex-start'}}>
      <CurrencyInput fullWidth currencyType={unit} label={t('presets')} value={draft}
        onChange={n=>setDraft(n || '')} error={!!draft && !canAdd}
        helperText={draft && !canAdd ? t('invalid') : t('presetHint')}
        onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addPreset();e.currentTarget.querySelector('input')?.blur();}}}/>
      <Button type="button" disabled={!canAdd} onClick={addPreset}>{t('add')}</Button>
    </Stack>
    <Stack direction="row" sx={{flexWrap:'wrap',gap:1}}>
      {presets.map(n=><Chip key={n} label={n.toLocaleString('en-US')+' '+currencyLabel(model.currency)}
        onDelete={()=>change({presets:presets.filter(item=>item!==n)})}/>)}
    </Stack>
  </Stack>;
}

export default function WalletSettings() {
  const jwt = useSession().data?.accessToken;
  const locale = useLocale();
  const t = useTranslations('pages.walletSettings');
  const common = useTranslations('pages.businessSettings');
  const [section,setSection] = useState<Section>('Wallet');
  const [model,setModel] = useState<WalletSettingsModel>();
  const [dirty,setDirty] = useState(false);
  const [busy,setBusy] = useState(false);
  const [reload,setReload] = useState(0);
  const [notice,setNotice] = useState<{error:boolean;message:string}>();

  useEffect(()=>{
    if (!jwt) return;
    let active = true;
    setModel(undefined);
    new WalletSettingsService(jwt,locale).get().then(result=>{
      if (!active) return;
      if (!result.succeeded || !result.data?.wallet.value || !result.data.giftCard.value) throw Error();
      setModel(result.data);
      setDirty(false);
    }).catch(()=>{if(active) setNotice({error:true,message:t('loadFailed')});});
    return ()=>{active=false;};
  },[jwt,locale,reload,t]);

  if (!model) return notice?.error ? <Alert severity="error" action={
    <Button onClick={()=>setReload(n=>n+1)}>{common('reload')}</Button>}>{notice.message}</Alert> : <Skeleton height={260}/>;

  const {currency,online,smtpAvailable,defaults} = model;
  const wallet = model.wallet.value;
  const card = model.giftCard.value;
  const isWallet = section==='Wallet';
  const snapshot = isWallet ? model.wallet : model.giftCard;
  const mismatch = snapshot.value.currency !== currency;
  const changeWallet = (patch:Partial<typeof wallet>)=>{
    setModel({...model,wallet:{...model.wallet,value:{...wallet,...patch}}});
    setDirty(true);
  };
  const changeCard = (patch:Partial<typeof card>)=>{
    setModel({...model,giftCard:{...model.giftCard,value:{...card,...patch}}});
    setDirty(true);
  };
  // Discard amounts from the old unit in the draft only. Saving is always explicit.
  function review() {
    const amounts = {minimumAmount:null,maximumAmount:null,presets:null};
    if (isWallet) changeWallet({currency,topUp:{...wallet.topUp,...amounts},withdrawal:{...wallet.withdrawal,...amounts}});
    else changeCard({currency,...amounts});
  }
  async function submit(reset=false) {
    if (!jwt || busy) return;
    setBusy(true);
    try {
      const result = await new WalletSettingsService(jwt,locale).update(section,currency,snapshot.revision,
        reset ? undefined : snapshot.value);
      if (!result.succeeded) throw Error(result.message || common('failed'));
      // Only a change signal is shared with other tabs.
      try { localStorage.setItem('hydra.wallet.updated',String(Date.now())); } catch { /* Storage is optional. */ }
      setNotice({error:false,message:common('saved')});
      setReload(n=>n+1);
    } catch (error) {
      setNotice({error:true,message:error instanceof Error ? error.message : common('failed')});
    } finally {setBusy(false);}
  }
  const toggle = (key:string,on:boolean,update:(value:boolean)=>void,disabled=false)=>
    <FormControlLabel label={t(key)} control={<Switch checked={on} disabled={disabled || busy}
      onChange={e=>update(e.target.checked)}/>}/>;
  const validRange = (v:Limits)=>{
    const min=v.minimumAmount ?? defaults.minimumAmount!;
    const max=v.maximumAmount ?? defaults.maximumAmount!;
    const precise=(n:number)=>Number.isFinite(n) && Number(n.toFixed(defaults.precision))===n;
    return min>0 && max>=min && precise(min) && precise(max) && (!v.presets ||
      (new Set(v.presets).size===v.presets.length && v.presets.every(n=>precise(n) && n>=min && n<=max)));
  };
  const valid = isWallet ? validRange(wallet.topUp) && validRange(wallet.withdrawal) :
    validRange(card) && Number.isInteger(card.expirationMonths) && card.expirationMonths>=0 && card.expirationMonths<=1200;
  return <MainCard title={t('title')} secondary={<Chip label={currencyLabel(currency)}/>}>
    <Stack spacing={2.5} component="form" onSubmit={e=>{e.preventDefault();if(valid && dirty && !mismatch) void submit();}}>
      <Tabs value={section} variant="fullWidth" onChange={(_,next)=>{
        if (busy || (dirty && !window.confirm(common('discard')))) return;
        setNotice(undefined);
        if (dirty) setReload(n=>n+1);
        setSection(next);
      }}>
        <Tab value="Wallet" label={t('wallet')}/><Tab value="GiftCard" label={t('cards')}/>
      </Tabs>
      {notice && <Alert severity={notice.error?'error':'success'}>{notice.message}</Alert>}
      {!online && <Alert severity="warning"><Link href="/dashboard/payment-settings">{t('offline')}</Link></Alert>}
      {mismatch ? <Alert severity="warning" action={<Button onClick={review}>{t('review')}</Button>}>
        {t('changed',{from:currencyLabel(snapshot.value.currency),to:currencyLabel(currency)})}</Alert> :
        isWallet ? <>
          {toggle('walletOn',wallet.enabled,enabled=>changeWallet({enabled}))}
          {toggle('checkout',wallet.allowCheckout,allowCheckout=>changeWallet({allowCheckout}),!wallet.enabled)}
          {toggle('partial',wallet.allowPartialPayment,allowPartialPayment=>changeWallet({allowPartialPayment}),!wallet.enabled || !wallet.allowCheckout)}
          {(['topUp','withdrawal'] as const).map(key=><Stack key={key} spacing={2}>
            {toggle(key,wallet[key].enabled,enabled=>changeWallet({[key]:{...wallet[key],enabled}}),!wallet.enabled)}
            {key==='withdrawal' && currency!=='IRT' && <Alert severity="info">{t('irt')}</Alert>}
            <Range model={model} title={t(key)} value={wallet[key]} change={p=>changeWallet({[key]:{...wallet[key],...p}})}/>
          </Stack>)}
        </> : <>
          {!wallet.enabled && <Alert severity="warning">{t('needsWallet')}</Alert>}
          {toggle('cardsOn',card.enabled,enabled=>changeCard({enabled}))}
          {toggle('redeem',card.allowRedemption,allowRedemption=>changeCard({allowRedemption}),!card.enabled)}
          {!card.allowRedemption && <Alert severity="info">{t('needsRedeem')}</Alert>}
          {toggle('buy',card.allowPurchase,allowPurchase=>changeCard({allowPurchase}),!card.enabled || !card.allowRedemption)}
          {toggle('email',card.allowEmailDelivery,allowEmailDelivery=>changeCard({allowEmailDelivery}),!card.enabled || !card.allowPurchase)}
          {!smtpAvailable && <Alert severity="info"><Link href="/dashboard/notification-settings">{t('smtp')}</Link></Alert>}
          <Range model={model} title={t('cards')} value={card} change={changeCard}/>
          <FormControlLabel label={t('never')} control={<Checkbox checked={card.expirationMonths===0}
            onChange={e=>changeCard({expirationMonths:e.target.checked?0:24})}/>}/>
          {card.expirationMonths!==0 && <TextField type="number" label={t('months')} required slotProps={{htmlInput:{min:1,max:1200}}}
            value={card.expirationMonths<0?'':card.expirationMonths} onChange={e=>changeCard({expirationMonths:e.target.value===''?-1:Number(e.target.value)})}/>}
        </>}
      {!valid && <Alert severity="error">{t('invalid')}</Alert>}
      <SettingActions dirty={dirty} busy={busy} valid={dirty && valid && !mismatch}
        reset={()=>void submit(true)} reload={()=>setReload(n=>n+1)}/>
    </Stack>
  </MainCard>;
}
