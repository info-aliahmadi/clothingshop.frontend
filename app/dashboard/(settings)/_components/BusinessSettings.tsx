'use client';

import {currencyLabel, currencyUnit} from '@root/app/types/enums/CurrencyTypes';
import CurrencyInput from '@dashboard/_components/Currency/CurrencyInput';

import {refreshShopSettings} from '@root/app/ShopSettingsProvider';
import CurrencyReview from './CurrencyReview';
import {useEffect, useState} from 'react';
import {Alert, Box, Button, FormControlLabel, MenuItem, Skeleton, Stack, Switch, TextField, Typography} from '@mui/material';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import MainCard from '@dashboard/_components/MainCard';
import BusinessSettingsService, {type Snapshot, type Choices} from '../_service/BusinessSettingsService';
import SettingActions from './SettingActions';

const sections = {
  General: {Shop: ['name','domain','defaultCurrency','defaultLanguage','defaultCountryId','defaultMeasure','defaultTheme'],
    Reviews: ['autoApprove'], Subscription: ['defaultLabelId']},
  Order: {Expiry: ['unpaidOrderExpiryMinutes'], Wrapping: ['enabled','amount'],
    Reminders: ['enabled','delayHours','maximumReminders','reminderIntervalHours']},
};
type Group = keyof typeof sections;

function Section({group, name, fields}: {group:Group; name:string; fields:string[]}) {
  const jwt = useSession().data?.accessToken;
  const t = useTranslations('pages.businessSettings');
  const path = group + '/' + name;
  const [initial, setInitial] = useState<Snapshot>();
  const [form, setForm] = useState<Snapshot>();
  const [choices, setChoices] = useState<Choices>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{error:boolean; message:string}>();
  const [review,setReview] = useState<boolean>();
  const [reload, setReload] = useState(0);

  function populate(data:Snapshot) {
    setInitial(data);
    // Never reinterpret a previous wrapping price in a new currency.
    setForm(name === 'Wrapping' && data.value.currency !== data.currency
      ? {...data, value:{currency:data.currency, amount:0, enabled:false}} : data);
  }
  useEffect(() => {
    if (!jwt) return;
    const api = new BusinessSettingsService(jwt);
    let active = true;
    setNotice(undefined);
    setForm(undefined);
    Promise.all([api.get<Snapshot>(path), group === 'General' && name !== 'Reviews'
      ? api.get<Choices>('General/Choices') : undefined]).then(([result, list]) => {
      if (!active) return;
      if (!result.succeeded || !result.data || (list && !list.succeeded)) throw Error();
      populate(result.data);
      setChoices(list?.data);
    }).catch(() => {if (active) setNotice({error:true,message:t('failed')});});
    return () => {active = false;};
  }, [jwt, path, group, name, reload, t]);

  async function submit(reset:boolean, confirmed?:string) {
    if (!jwt || !form || busy) return;
    if (name==='Shop' && !confirmed && (reset || form.value.defaultCurrency!==form.currency)) {
      setReview(reset);
      return;
    }
    setReview(undefined);
    setBusy(true);
    try {
      const service = new BusinessSettingsService(jwt);
      const result = confirmed ? await service.save(path,form,reset,false,confirmed) : await service.save(path,form,reset);
      if (!result.succeeded || !result.data) {
        setNotice({error:true,message:result.message || t('failed')});
        return;
      }
      populate(result.data);
      if (name==='Shop') refreshShopSettings();
      setNotice({error:false,message:t('saved')});
    } catch {setNotice({error:true,message:t('failed')});}
    finally {setBusy(false);}
  }

  if (!form) return notice ? <Alert severity="error" action={<Button onClick={() => setReload(n=>n+1)}>{t('reload')}</Button>}>{notice.message}</Alert> : <Skeleton height={150} />;
  const {value, currency} = form;
  const update = (field:string, next:string|number|boolean) => {
    setNotice(undefined);
    setForm({...form, value:{...value,[field]:next}});
  };
  const options = (names:string[], first=1) => names.map((key,i)=>({id:i+first,name:t(key)}));
  const lists:Record<string, {id:number|string;name:string}[]> = {
    defaultCurrency: ['IRT','USD','EUR','IRR','IQD'].map(id=>({id,name:currencyLabel(id)})),
    defaultLanguage: options(['arabic','persian','english']),
    defaultTheme: options(['light','dark','system'],0),
    defaultMeasure: options(['kg','unit','box','meter','liter','gram','mesghal']),
    defaultCountryId: choices?.countries ?? [], defaultLabelId: choices?.labels ?? [],
  };
  const changedCurrency = name === 'Shop' && value.defaultCurrency !== currency;
  return <MainCard title={t(name)}>
    <Stack component="form" spacing={2.5} onSubmit={event=>{event.preventDefault();void submit(false);}}>
      <Typography color="text.secondary">{t(name+'Help')}</Typography>
      {name==='Shop' && jwt && <CurrencyReview jwt={jwt} current={currency} target={String(value.defaultCurrency)}
        reset={review} close={()=>setReview(undefined)} confirm={code=>void submit(!!review,code)}/>}
      {changedCurrency && <Alert severity="warning">{t('currencyWarning')}</Alert>}
      {name === 'Wrapping' && initial?.value.currency !== currency && <Alert severity="warning">{t('priceWarning')}</Alert>}
      <Box component="fieldset" disabled={busy} sx={{border:0,m:0,p:0,minWidth:0,display:'grid',gap:2.5,
        gridTemplateColumns:{xs:'1fr',md:'1fr 1fr'}}}>
        {fields.map(field=>{
          const current = value[field];
          const label = t(field);
          if (field === 'amount') return <CurrencyInput required key={field} label={label}
            currencyType={currencyUnit(currency)} value={String(current ?? '')} onChange={amount=>update(field,amount)}/>;
          if (typeof current === 'boolean') return <FormControlLabel key={field} label={label}
            control={<Switch checked={current} onChange={(_,checked)=>update(field,checked)} />} />;
          if (lists[field]) return <TextField select required key={field} label={label} value={current}
            onChange={e=>update(field,field === 'defaultCurrency' ? e.target.value : Number(e.target.value))}>
            {lists[field].map(item=><MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}
          </TextField>;
          const numeric = !['domain','name'].includes(field);
          return <TextField required key={field} label={label} type={numeric?'number':'text'} value={current}
            slotProps={{htmlInput:numeric ? {min:1,step:1}
              : {maxLength:field === 'name'?100:253}}}
            onChange={e=>update(field,numeric && e.target.value ? Number(e.target.value) : e.target.value)} />;
        })}
      </Box>
      {notice && <Alert severity={notice.error?'error':'success'}>{notice.message}</Alert>}
      <SettingActions busy={busy} dirty={JSON.stringify(initial?.value)!==JSON.stringify(value)}
        valid={fields.every(field=>value[field]!=='' && (!lists[field] || lists[field].some(x=>x.id===value[field])))}
        reset={()=>void submit(true)} reload={()=>setReload(n=>n+1)} />
    </Stack>
  </MainCard>;
}

export default function BusinessSettings({group}:{group:Group}) {
  return <Stack spacing={3}>{Object.entries(sections[group]).map(([name,fields]) =>
    <Section key={name} name={name} group={group} fields={fields} />)}</Stack>;
}
