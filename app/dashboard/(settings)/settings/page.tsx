'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Box, Button, CardActionArea, Divider, IconButton, InputAdornment, Paper, Skeleton, Stack, TextField, Typography} from '@mui/material';
import Search from '@mui/icons-material/Search';
import Clear from '@mui/icons-material/Clear';
import ChevronRight from '@mui/icons-material/ChevronRight';
import {useSettingsNavigation} from '../_components/useSettingsNavigation';

export default function SettingsCenter() {
  const t = useTranslations('pages.settingsCenter');
  const [query,setQuery] = useState('');
  const {groups,loading,available} = useSettingsNavigation(query);

  return <Stack spacing={3} sx={{maxWidth:1280,mx:'auto'}}>
    <Stack direction={{xs:'column',sm:'row'}} spacing={2} sx={{alignItems:{sm:'center'},justifyContent:'space-between'}}>
      <Typography variant="h3" component="h1">{t('title')}</Typography>
      <TextField size="small" placeholder={t('search')} value={query} onChange={e=>setQuery(e.target.value)}
        onKeyDown={e=>{if(e.key==='Escape') setQuery('');}} sx={{width:{xs:'100%',sm:340}}}
        slotProps={{htmlInput:{'aria-label':t('search')},input:{
          startAdornment:<InputAdornment position="start"><Search fontSize="small"/></InputAdornment>,
          endAdornment:query && <InputAdornment position="end">
            <IconButton size="small" aria-label={t('clear')} onClick={()=>setQuery('')}><Clear fontSize="small"/></IconButton>
          </InputAdornment>
        }}}/>
    </Stack>
    {loading ? <Skeleton variant="rounded" height={150}/> : groups.map(({group,label,items}) =>
      <Stack component="section" key={group} spacing={1.5} aria-labelledby={group}>
        <Stack direction="row" spacing={2} sx={{alignItems:'center'}}>
          <Typography component="h2" id={group} variant="h5">{label}</Typography>
          <Divider sx={{flex:1}}/>
        </Stack>
        <Box sx={{display:'grid',gap:2,gridTemplateColumns:{xs:'1fr',sm:'repeat(2,minmax(0,1fr))',lg:'repeat(3,minmax(0,1fr))'}}}>
          {items.map(({path,label,description,Icon})=>
            <Paper key={path} variant="outlined" sx={{borderRadius:2,overflow:'hidden',
              '&:hover, &:focus-within':{borderColor:'primary.main'}}}>
              <CardActionArea href={path} sx={{p:2.5,height:'100%',display:'flex',gap:1.75,textAlign:'start',alignItems:'flex-start'}}>
                <Box sx={{display:'grid',placeItems:'center',width:42,height:42,flexShrink:0,borderRadius:1.5,
                  bgcolor:'action.selected',color:'primary.main'}}><Icon/></Box>
                <Box sx={{flex:1,minWidth:0}}>
                  <Typography variant="h5" component="h3" sx={{mb:0.5}}>{label}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{lineHeight:1.75}}>{description}</Typography>
                </Box>
                <ChevronRight fontSize="small" sx={{color:'text.secondary',alignSelf:'center',
                  transform:theme=>theme.direction==='rtl'?'scaleX(-1)':'none'}}/>
              </CardActionArea>
            </Paper>)}
        </Box>
      </Stack>)}
    {!loading && !groups.length && <Paper variant="outlined" sx={{textAlign:'center',py:5}}>
      <Typography role="status">{t(available?'empty':'denied')}</Typography>
      {!!available && <Button onClick={()=>setQuery('')}>{t('clear')}</Button>}
    </Paper>}
  </Stack>;
}
