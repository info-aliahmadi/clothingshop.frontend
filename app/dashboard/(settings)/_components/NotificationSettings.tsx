'use client';

import {useEffect, useState} from 'react';
import {Alert, Box, Button, Checkbox, FormControlLabel, IconButton, InputAdornment, MenuItem,
  Skeleton, Stack, Switch, TextField, Typography} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {useLocale, useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import MainCard from '@dashboard/_components/MainCard';
import BusinessSettingsService, {type NotificationSnapshot} from '../_service/BusinessSettingsService';
import SettingActions from './SettingActions';

const channels = {
  Smtp: ['server', 'port', 'security', 'username'],
  Imap: ['server', 'port', 'security', 'username'],
  Sms: ['accountSid', 'fromNumber']
};

function Channel({name}: {name: keyof typeof channels}) {
  const locale = useLocale();
  const [recipient, setRecipient] = useState('');
  const [checking, setChecking] = useState<'send'|'check'>();
  const jwt = useSession().data?.accessToken;
  const t = useTranslations('pages.businessSettings');
  const path = 'Notifications/' + name;
  const credential = name === 'Sms' ? 'authToken' : 'password';
  const [initial, setInitial] = useState<NotificationSnapshot>();
  const [form, setForm] = useState<NotificationSnapshot>();
  const [clear, setClear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const [notice, setNotice] = useState<{error:boolean; message:string}>();

  function populate(data: NotificationSnapshot) {
    // Only the replacement lives in the form. The server never returns the stored secret.
    setInitial(data);
    setForm(data);
    setClear(false);
    setVisible(false);
  }

  useEffect(() => {
    if (!jwt) return;
    let active = true;
    setForm(undefined);
    setNotice(undefined);
    new BusinessSettingsService(jwt).get<NotificationSnapshot>(path).then(result => {
      if (!active) return;
      if (!result.succeeded || !result.data) throw Error();
      populate(result.data);
    }).catch(() => {if (active) setNotice({error:true,message:t('failed')});});
    return () => {active = false;};
  }, [jwt,path,reload,t]);

  async function verify(send:boolean) {
    if (!jwt || busy || !form || !form.value.isEnabled || clear) return;
    const address = recipient.trim();
    if (send && (!address || name === 'Imap' ||
      !window.confirm(t(name === 'Sms' ? 'confirmSms' : 'confirmEmail',{recipient:address})))) return;
    setNotice(undefined);
    setChecking(send?'send':'check');
    setBusy(true);
    try {
      const result = await new BusinessSettingsService(jwt).verify(path,form,locale,send ? address : undefined);
      setNotice({error:!result.succeeded,message:result.message || t('probeFailed')});
    } catch {
      setNotice({error:true,message:t('probeFailed')});
    } finally {
      setBusy(false);
      setChecking(undefined);
    }
  }

  async function save(reset:boolean) {
    if (!form || !jwt || busy) return;
    setBusy(true);
    try {
      const result = await new BusinessSettingsService(jwt).save(path,form,reset,clear);
      if (!result.succeeded || !result.data) {
        setNotice({error:true,message:result.message || t('failed')});
        return;
      }
      populate(result.data);
      setNotice({error:false,message:t('saved')});
    } catch {setNotice({error:true,message:t('failed')});}
    finally {setBusy(false);}
  }

  if (!form) return notice ? <Alert severity="error" action={<Button onClick={()=>setReload(n=>n+1)}>
    {t('reload')}</Button>}>{notice.message}</Alert> : <Skeleton height={160}/>;
  const {value,hasSecret} = form;
  const enabled = value.isEnabled === true;
  const update = (key:string,next:string|number|boolean) => {
    setNotice(undefined);
    setForm({...form,value:{...value,[key]:next}});
  };
  const changedAccount = channels[name].some(key => key !== 'fromNumber' && initial?.value[key] !== value[key]);
  const needsSecret = !clear && (hasSecret ? changedAccount : enabled);
  const dirty = clear || JSON.stringify(initial?.value) !== JSON.stringify(value);
  const valid = !(clear && enabled) && (!needsSecret || !!String(value[credential] ?? '').trim());

  return <MainCard title={t(name)}>
    <Stack component="form" spacing={2} onSubmit={event=>{event.preventDefault();void save(false);}}>
      <Typography color="text.secondary">{t(name+'Help')}</Typography>
      <FormControlLabel label={t('enabled')} control={<Switch checked={enabled} disabled={busy || clear}
        onChange={(_,checked)=>update('isEnabled',checked)}/>}/>
      <Box sx={{display:'grid',gap:2,gridTemplateColumns:{xs:'1fr',md:'1fr 1fr'}}}>
        {channels[name].map(field=><TextField key={field} label={t(field)} disabled={busy}
          required={enabled} value={value[field] ?? ''} select={field==='security'}
          type={field==='port'?'number':'text'}
          slotProps={{htmlInput:field==='port'?{min:1,max:65535}:undefined}}
          onChange={e=>update(field,field==='port'?Number(e.target.value):e.target.value)}>
          {field==='security' && ['StartTls','SslOnConnect'].map(mode=>
            <MenuItem key={mode} value={mode}>{mode==='StartTls'?'STARTTLS':'TLS'}</MenuItem>)}
        </TextField>)}
        <TextField label={t(credential)} disabled={busy || clear} required={needsSecret}
          type={visible?'text':'password'} autoComplete="new-password" value={value[credential] ?? ''}
          helperText={clear?t('removed'):hasSecret?t(changedAccount?'replace':'keep'):t('missing')}
          onChange={e=>update(credential,e.target.value)}
          slotProps={{input:{endAdornment:<InputAdornment position="end">
            <IconButton aria-label={t(visible?'hideSecret':'showSecret')} onClick={()=>setVisible(!visible)}>
              {visible?<VisibilityOff/>:<Visibility/>}
            </IconButton></InputAdornment>}}}/>
      </Box>
      {hasSecret && !enabled && <FormControlLabel label={t('removeSecret')} control={
        <Checkbox checked={clear} disabled={busy} onChange={(_,checked)=>{
          setClear(checked);
          if (checked) update(credential,'');
        }}/>}/>}
      {enabled && <Stack spacing={1.5} sx={{borderTop:1,borderColor:'divider',pt:2}}>
        <Typography variant="body2" color="text.secondary">{t(name+'Check')}</Typography>
        <Stack direction={{xs:'column',sm:'row'}} spacing={1.5} sx={{alignItems:{sm:'center'}}}>
          <Button type="button" variant="outlined" disabled={busy || !valid} onClick={()=>void verify(false)}>
            {checking==='check'?t('checking'):t('checkConnection')}
          </Button>
          {name!=='Imap' && <>
            <TextField size="small" label={t(name==='Sms'?'testPhone':'testEmail')} disabled={busy}
              placeholder={name==='Sms'?'+14155550123':'you@example.com'} value={recipient}
              onChange={e=>{setRecipient(e.target.value);setNotice(undefined);}}
              onKeyDown={e=>{if(e.key==='Enter') e.preventDefault();}} />
            <Button type="button" disabled={busy || !valid || !recipient.trim()} onClick={()=>void verify(true)}>
              {checking==='send'?t('sending'):t(name==='Sms'?'sendSms':'sendEmail')}
            </Button>
          </>}
        </Stack>
      </Stack>}
      {notice && <Alert severity={notice.error?'error':'success'}>{notice.message}</Alert>}
      <SettingActions busy={busy} dirty={dirty} valid={valid} reset={()=>void save(true)}
        reload={()=>setReload(n=>n+1)}/>
    </Stack>
  </MainCard>;
}

export default function NotificationSettings() {
  return <Stack spacing={3}><Channel name="Smtp"/><Channel name="Imap"/><Channel name="Sms"/></Stack>;
}
