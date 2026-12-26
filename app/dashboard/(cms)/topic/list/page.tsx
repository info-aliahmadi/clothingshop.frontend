'use client';
import TopicDataGrid from '@dashboard/(cms)/_components/Topic/TopicDataGrid';
import { Grid, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';

export default function TopicList() {
  const t = useTranslations("");

  return (
      <Grid container direction="row" sx={{ justifyContent: "center", alignItems: "flex-start" }}>
        <Grid container spacing={3} size={12} >
          <Grid size={12}>
            <TopicDataGrid />
          </Grid>
        </Grid>
      </Grid>
  );
}
