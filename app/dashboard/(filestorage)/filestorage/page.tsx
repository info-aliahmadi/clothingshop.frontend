'use client';
import { Grid, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import FilesCategoryList from '../_components/FilesDirectoryList';

export default function DirectoryList() {
  const t = useTranslations("");
  return (
    <Grid container direction="row" sx={{ justifyContent: "center", alignItems: "flex-start" }}>
      <Grid container spacing={3} size={12} >
        <Grid size={12}>
          <FilesCategoryList />
        </Grid>
      </Grid>
    </Grid>
  );
}
