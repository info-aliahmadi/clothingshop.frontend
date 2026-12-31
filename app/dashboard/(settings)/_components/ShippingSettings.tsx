'use client';

import {currencyLabel, currencyUnit} from '@root/app/types/enums/CurrencyTypes';
import CurrencyInput from '@dashboard/_components/Currency/CurrencyInput';

import {useEffect, useState} from 'react';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';
import {useQueryClient} from '@tanstack/react-query';
import {Alert, Box, Button, Chip, FormControlLabel, MenuItem, Skeleton, Stack, Switch, TextField, Typography} from '@mui/material';
import LocalShipping from '@mui/icons-material/LocalShipping';
import SettingActions from './SettingActions';
import ShippingSettingsService from '../_service/ShippingSettingsService';
import type {ShippingSettingsModel} from '../_types/ShippingSettingsModel';

const modes = ['CustomerChoice', 'PayNow', 'PayOnDelivery'] as const;

export default function ShippingSettings() {
  const t = useTranslations('pages.shippingSettings');
  const locale = useLocale();
  const jwt = useSession().data?.accessToken;
  const query = useQueryClient();
  const [settings, setSettings] = useState<ShippingSettingsModel>();
  const [cost, setCost] = useState('');
  const [threshold, setThreshold] = useState('');
  const [limited, setLimited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{error: boolean; message: string}>();
  const [reload, setReload] = useState(0);

  const [original, setOriginal] = useState<ShippingSettingsModel>();
  function populate(rate: ShippingSettingsModel) {
    setOriginal(rate);
    setSettings(rate);
    setCost(rate.cost > 0 ? String(rate.cost) : '');
    setThreshold(rate.freeShippingThreshold == null ? '' : String(rate.freeShippingThreshold));
    setLimited(rate.freeShippingThreshold != null);
  }

  useEffect(() => {
    if (!jwt) return;
    let active = true;
    setSettings(undefined);
    setNotice(undefined);
    new ShippingSettingsService(jwt).get().then(result => {
      if (!active) return;
      if (result.succeeded && result.data) populate(result.data);
      else setNotice({error: true, message: result.message || t('failed')});
    }).catch(() => { if (active) setNotice({error: true, message: t('failed')}); });
    return () => { active = false; };
  }, [jwt, reload, t]);

  const refresh = <Button disabled={busy} onClick={() => setReload(n => n + 1)}>{t('reload')}</Button>;
  if (!settings) return notice ? <Alert severity="error" action={refresh}>{notice.message}</Alert> : <Skeleton height={180} />;

  const {currency, policy, paymentMode} = settings;
  const fixed = policy === 'FixedRate';
  const digits = currency === 'IRT' ? 0 : 2;
  const step = digits ? 0.01 : 1;
  const supported = ['USD', 'EUR', 'IRT'].includes(currency);
  const validAmount = (value: string) => Number(value) > 0 && Number(value) <= 99999999999999 &&
    Number(Number(value).toFixed(digits)) === Number(value);
  const valid = policy === 'Free' || (fixed && supported && validAmount(cost) &&
    (!limited || validAmount(threshold)) && modes.includes(paymentMode));
  const money = (value: string) => new Intl.NumberFormat(locale, {maximumFractionDigits: digits}).format(Number(value)) + ' ' + currencyLabel(currency);

  // Exclude inactive charges even if the user switched policies while editing.
  async function save(reset = false) {
    if (!jwt || !settings || busy || (!reset && !valid)) return;
    setBusy(true);
    try {
      const service = new ShippingSettingsService(jwt);
      const result = reset ? await service.reset(settings) : await service.save({
        ...settings, cost: fixed ? Number(cost) : 0, paymentMode: fixed ? paymentMode : 'CustomerChoice',
        freeShippingThreshold: fixed && limited ? Number(threshold) : null,
      });
      if (!result.succeeded || !result.data) {
        setNotice({error: true, message: result.message || t('failed')});
        return;
      }
      populate(result.data);
      setNotice({error: false, message: t('saved')});
      void query.invalidateQueries({queryKey: ['public-shipping']});
    } catch {
      setNotice({error: true, message: t('failed')});
    } finally { setBusy(false); }
  }

  const amount = (label: string, value: string, change: (v: string) => void) => (
    <CurrencyInput label={label} currencyType={currencyUnit(currency)} required value={value}
      onChange={amount=>change(amount ? String(amount) : '')} error={!!value && !validAmount(value)}
      helperText={digits ? t('decimal') : t('whole')} />
  );

  return <Stack component="form" spacing={3} onChange={() => setNotice(undefined)}
    onSubmit={event => { event.preventDefault(); void save(); }}>
    <Stack direction="row" spacing={1.5} sx={{alignItems: 'center'}}>
      <LocalShipping color="primary" />
      <Typography variant="h6">{t('ground')}</Typography>
      <Chip size="small" label={currencyLabel(currency)} />
    </Stack>
    {!settings.available && <Alert severity="warning">{t('unavailable')}</Alert>}
    <Box component="fieldset" disabled={busy} sx={{border: 0, p: 0, m: 0, minWidth: 0,
      display: 'grid', gap: 3, gridTemplateColumns: {xs: '1fr', md: '1fr 1fr'}}}>
      <TextField select label={t('policy')} value={fixed || policy === 'Free' ? policy : ''}
        onChange={event => setSettings({...settings, policy: event.target.value as ShippingSettingsModel['policy']})}>
        <MenuItem value="Free">{t('Free')}</MenuItem>
        <MenuItem value="FixedRate" disabled={!supported}>{t('FixedRate')}</MenuItem>
      </TextField>
      {fixed && <>
        {amount(t('cost'), cost, setCost)}
        <TextField select label={t('collection')} value={paymentMode}
          onChange={event => setSettings({...settings, paymentMode: event.target.value as ShippingSettingsModel['paymentMode']})}>
          {modes.map(mode => <MenuItem key={mode} value={mode}>{t(mode)}</MenuItem>)}
        </TextField>
        <Stack spacing={2}>
          <FormControlLabel control={<Switch checked={limited} onChange={(_, checked) => setLimited(checked)} />}
            label={t('offer')} />
          {limited && amount(t('threshold'), threshold, setThreshold)}
        </Stack>
      </>}
    </Box>
    <Box sx={{p: 2.5, bgcolor: 'action.hover', borderRadius: 2}}>
      <Typography variant="subtitle2" color="text.secondary">{t('preview')}</Typography>
      <Typography variant="h6" sx={{mt: 1}}>{!valid ? t('invalid') : fixed ?
        t('flat', {fee: money(cost)}) : t('Free')}</Typography>
      {valid && fixed && <Typography>{t(paymentMode)}{limited && ' · ' + t('from', {amount: money(threshold)})}</Typography>}
      {valid && fixed && limited && [Number(threshold)-step, Number(threshold)].map((subtotal,i) =>
        <Stack key={i} direction="row" sx={{justifyContent:'space-between',mt:1}}>
          <span>{t('subtotal')} {money(String(subtotal))}</span>
          <strong>{money(i ? '0' : cost)}</strong>
        </Stack>)}
    </Box>
    {notice && <Alert severity={notice.error ? 'error' : 'success'}>{notice.message}</Alert>}
    <SettingActions busy={busy} valid={valid} dirty={policy !== original?.policy || paymentMode !== original.paymentMode ||
      Number(cost) !== original.cost || (limited ? Number(threshold) : null) !== original.freeShippingThreshold}
      reset={()=>void save(true)} reload={()=>setReload(n=>n+1)} />
  </Stack>;
}
