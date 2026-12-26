'use client'
import MainCard from '@dashboard/_components/MainCard';
import Grid from '@mui/material/Grid';
import ChangePasswordForm from '../../_components/ChangePasswordForm';

function ChangePassword() {
  return (
    <Grid container direction="row" sx={{ justifyContent: "center", alignItems: "flex-start" }}>
      <Grid size={{ xs: 12, sm: 12, md: 10, lg: 8, xl: 6 }}>
        <MainCard>
          <ChangePasswordForm />
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default ChangePassword;
