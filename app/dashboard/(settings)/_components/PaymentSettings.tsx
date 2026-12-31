'use client';

import {currencyLabel} from '@root/app/types/enums/CurrencyTypes';

import {useEffect, useState} from 'react';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';
import {Alert, Box, Button, Chip, FormControlLabel, Radio, RadioGroup, Skeleton, Stack, Typography} from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import SettingActions from './SettingActions';
import PaymentSettingsService, {type PaymentSettingsModel} from '../_service/PaymentSettingsService';

export default function PaymentSettings() {
  const jwt = useSession().data?.accessToken;
  const locale = useLocale();
  const t = useTranslations('pages.paymentSettings');
  const common = useTranslations('pages.businessSettings');
  const [saved,setSaved] = useState<PaymentSettingsModel>();
  const [selected,setSelected] = useState<string|null>(null);
  const [reload,setReload] = useState(0);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState<{error:boolean; message:string}>();

  function populate(data:PaymentSettingsModel) {
    setSaved(data);
    setSelected(data.provider ?? null);
  }

  useEffect(()=>{
    if (!jwt) return;
    let active = true;
    setSaved(undefined);
    setNotice(undefined);
    new PaymentSettingsService(jwt,locale).get().then(result=>{
      if (!active) return;
      if (!result.succeeded || !result.data) throw Error();
      populate(result.data);
    }).catch(()=>{if (active) setNotice({error:true,message:t('loadFailed')});});
    return ()=>{active=false;};
  },[jwt,locale,reload,t]);

  async function submit(reset:boolean) {
    if (!saved || !jwt || busy) return;
    setBusy(true);
    setNotice(undefined);
    try {
      const service = new PaymentSettingsService(jwt,locale);
      const result = reset ? await service.reset(saved) : await service.save(saved,selected);
      if (!result.succeeded || !result.data) {
        setNotice({error:true,message:result.message || common('failed')});
        return;
      }
      populate(result.data);
      setNotice({error:false,message:common('saved')});
    } catch {setNotice({error:true,message:common('failed')});}
    finally {setBusy(false);}
  }

  if (!saved) return notice ? <Alert severity="error" action={
    <Button onClick={()=>setReload(n=>n+1)}>{common('reload')}</Button>}>{notice.message}</Alert>
    : <Skeleton variant="rounded" height={260}/>;

  const dirty = selected !== (saved.provider ?? null);
  const valid = selected === null || (saved.onlineEnabled &&
    saved.providers.some(p=>p.name===selected && p.configured && p.compatible));
  const label = (name:string) => t.has('names.'+name) ? t('names.'+name) : name;

  return <MainCard title={t('title')}>
    <Stack component="form" spacing={2.5} onSubmit={event=>{
      event.preventDefault();
      if (valid && dirty) void submit(false);
    }}>
      <Stack direction="row" sx={{alignItems:'center',gap:1,flexWrap:'wrap'}}>
        <Chip label={t('currency',{currency:currencyLabel(saved.currency)})} variant="outlined"/>
        <Chip color={saved.activeProvider?'success':'default'}
          label={saved.activeProvider?t('active',{name:label(saved.activeProvider)}):t('inactive')}/>
      </Stack>
      <Typography color="text.secondary">{t('help')}</Typography>
      {!saved.onlineEnabled && <Alert severity="warning">{t('methodBlocked')}</Alert>}
      {saved.provider && !saved.activeProvider && <Alert severity="warning">
        {t('unavailable',{name:label(saved.provider)})}
      </Alert>}

      {/* Display saved status separately so a draft choice never appears live. */}
      <RadioGroup aria-label={t('title')} value={selected ?? ''} onChange={(_,value)=>{
        setSelected(value || null);
        setNotice(undefined);
      }} sx={{gap:1.5}}>
        {saved.providers.map(p=>{
          const disabled = !saved.onlineEnabled || !p.configured || !p.compatible;
          return <Box key={p.name} sx={{border:1,borderRadius:2,p:2,
            borderColor:selected===p.name?'primary.main':'divider'}}>
            <Stack direction="row" sx={{alignItems:'center',gap:1,flexWrap:'wrap'}}>
              <FormControlLabel control={<Radio/>} value={p.name} disabled={busy || disabled}
                label={<Typography variant="h5" component="span">{label(p.name)}</Typography>} sx={{flexGrow:1}}/>
              <Chip size="small" variant="outlined" color={p.configured?'success':'warning'}
                label={t(p.configured?'configured':'missing')}/>
              <Chip size="small" color={p.compatible?'success':'default'}
                label={t(p.compatible?'compatible':'incompatible',{currency:currencyLabel(saved.currency)})}/>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{mt:1}}>
              {t('currencies',{list:p.currencies.map(currencyLabel).join(' / ')})}
            </Typography>
          </Box>;
        })}
        <FormControlLabel control={<Radio/>} value="" disabled={busy} label={t('off')}/>
      </RadioGroup>
      {dirty && !selected && <Alert severity="warning">{t('offWarning')}</Alert>}
      <Typography variant="body2" color="text.secondary">{t('security')}</Typography>
      {notice && <Alert severity={notice.error?'error':'success'}>{notice.message}</Alert>}
      <SettingActions dirty={dirty} valid={dirty && valid} busy={busy} reset={()=>void submit(true)}
        reload={()=>setReload(n=>n+1)}/>
    </Stack>
  </MainCard>;
}
