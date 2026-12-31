'use client';

import {currencyLabel} from '@root/app/types/enums/CurrencyTypes';

import {useEffect,useState} from 'react';
import {Alert,Button,Dialog,DialogActions,DialogContent,DialogTitle,Stack,Typography} from '@mui/material';
import {useTranslations} from 'next-intl';
import BusinessSettingsService from '../_service/BusinessSettingsService';

type Impact = {target:string;products:number;wallets:number;cards:number;shipping:boolean;wrapping:boolean};

export default function CurrencyReview({jwt,current,target,reset,close,confirm}:{
  jwt:string;current:string;target:string;reset?:boolean;close:()=>void;confirm:(code:string)=>void;
}) {
  const t=useTranslations('pages.currencyReview');
  const [impact,setImpact]=useState<Impact>();
  const [failed,setFailed]=useState(false);
  // Only request a proposed currency when the admin explicitly reviews a change.
  const code=reset ? '' : reset===undefined ? current : target;
  useEffect(()=>{
    let active=true;
    setImpact(undefined);
    setFailed(false);
    new BusinessSettingsService(jwt).get<Impact>('General/CurrencyImpact'+(code?'?currency='+encodeURIComponent(code):''))
      .then(result=>{
        if (!result.succeeded || !result.data) throw Error();
        if (active) setImpact(result.data);
      }).catch(()=>{if(active)setFailed(true);});
    return ()=>{active=false;};
  },[jwt,code,reset]);

  const ready=impact && (!code || impact.target===code);
  const details=ready && <Stack spacing={1}>
    <Typography>{t('summary',{products:impact.products,wallets:impact.wallets,cards:impact.cards,code:currencyLabel(impact.target)})}</Typography>
    {impact.shipping && <Typography>{t('shipping')}</Typography>}
    {impact.wrapping && <Typography>{t('wrapping')}</Typography>}
    <Typography>{t('preserve')}</Typography>
  </Stack>;

  if(reset===undefined) {
    if(!impact || !(impact.products || impact.wallets || impact.cards || impact.shipping || impact.wrapping)) return null;
    return <Alert severity="info" action={<Button href="/dashboard/product/list">{t('catalog')}</Button>}>{details}</Alert>;
  }
  return <Dialog open onClose={close}>
    <DialogTitle>{t('title')}</DialogTitle>
    <DialogContent>
      {failed ? <Alert severity="error">{t('failed')}</Alert> : ready ? <>
        <Typography variant="h5" sx={{mb:2}}>{t('change',{from:currencyLabel(current),to:currencyLabel(impact.target)})}</Typography>
        {details}
      </> : t('loading')}
    </DialogContent>
    <DialogActions>
      <Button onClick={close}>{t('cancel')}</Button>
      <Button color="warning" variant="contained" disabled={!ready || failed}
        onClick={()=>impact && confirm(impact.target)}>{t('confirm')}</Button>
    </DialogActions>
  </Dialog>;
}
