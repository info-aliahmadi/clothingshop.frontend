'use client'
import Grid from '@mui/material/Grid';
import ProfileForm from '../../_components/ProfileForm';
import MainCard from '@dashboard/_components/MainCard';

function Profile() {
  return (
    <Grid container direction="row" spacing={3} sx={{ justifyContent: "center", alignItems: "flex-start" }} >
      <Grid size={{ xs: 12, sm: 12, md: 12, lg: 10, xl: 7 }}>
        <MainCard>
          <ProfileForm />
        </MainCard>
      </Grid>
    </Grid>
  );
}

export default Profile;
