import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';

// material-ui
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Stack,
  IconButton,
  OutlinedInput,
  InputLabel,
  FormControl,
  FormHelperText,
  Typography
} from '@mui/material';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import CloseIcon from '@mui/icons-material/Close';

// assets
import { useTranslations } from 'next-intl';
import Notify from '@dashboard/_components/@extended/Notify';
import { useSession } from 'next-auth/react';
import { MRT_Row } from 'material-react-table';
import SearchTermService from '../../_service/SearchTermService';
import SearchTermModel from '../../_types/Common/SearchTermModel';

const validationSchema = yup.object({
  keyword: yup.string().required('Keyword is required').min(2, 'Minimum 2 characters').max(50, 'Maximum 50 characters'),
  count: yup.number().min(0, 'Count must be at least 0').required('Count is required')
});

const AddOrEditSearchTerm = ({
  row,
  open,
  setOpen,
  isNew,
  refetch
}: {
  row?: MRT_Row<SearchTermModel>;
  open: boolean;
  setOpen: (open: boolean) => void;
  isNew: boolean;
  refetch: () => void;
}) => {
  const t = useTranslations('');
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const searchTermService = new SearchTermService(jwt ?? '');

  const formik = useFormik({
    initialValues: {
      id: 0,
      keyword: '',
      count: 1,
      lastSearchedOnUtc: new Date().toISOString(),
      lastResultCount: 0
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      if (isNew) {
        searchTermService
          .addSearchTerm(values)
          .then((result) => {
            if (!result.succeeded) {
              setNotify({
                open: true,
                type: 'error',
                title: result.message,
                description: result.errors?.map((x) => x.description).join('\n')
              });
              return;
            }
            handleClose();
            setNotify({ open: true });
            refetch();
          })
          .catch((error: any) => {
            setNotify({ open: true, type: 'error', description: String(error) });
          });
      } else {
        searchTermService
          .updateSearchTerm(values)
          .then((result) => {
            if (!result.succeeded) {
              setNotify({
                open: true,
                type: 'error',
                title: result.message,
                description: result.errors?.map((x) => x.description).join('\n')
              });
              return;
            }
            handleClose();
            setNotify({ open: true });
            refetch();
          })
          .catch((error: any) => {
            setNotify({ open: true, type: 'error', description: String(error) });
          });
      }
    }
  });

  useEffect(() => {
    if (open) {
      if (!isNew && row?.original) {
        formik.setValues({
          id: row.original.id,
          keyword: row.original.keyword,
          count: row.original.count,
          lastSearchedOnUtc: row.original.lastSearchedOnUtc,
          lastResultCount: row.original.lastResultCount
        });
      } else {
        formik.setValues({
          id: 0,
          keyword: '',
          count: 1,
          lastSearchedOnUtc: new Date().toISOString(),
          lastResultCount: 0
        });
      }
    }
  }, [open, isNew, row]);

  const handleClose = () => {
    formik.resetForm();
    setOpen(false);
  };

  const CloseDialog = ({ onClose }: { onClose: () => void }) => (
    <IconButton
      aria-label="close"
      onClick={onClose}
      sx={{
        position: 'absolute',
        right: 8,
        top: 8,
        color: (theme) => theme.palette.grey[500]
      }}
    >
      <CloseIcon />
    </IconButton>
  );

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Dialog open={open} onClose={handleClose} aria-labelledby="form-dialog-title">
        <DialogTitle id="form-dialog-title">
          <Typography variant="caption" sx={{ fontSize: 17, fontWeight: 600 }}>
            {isNew ? t('buttons.searchTerm.add') : t('buttons.searchTerm.edit')}
          </Typography>
          <CloseDialog onClose={handleClose} />
        </DialogTitle>
        <DialogContent>
          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={3} sx={{ mt: 0.25 }}>
              <Grid size={12}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="keyword">{t('fields.searchTerm.keyword')}</InputLabel>
                  <FormControl fullWidth error={Boolean(formik.touched.keyword && formik.errors.keyword)}>
                    <OutlinedInput
                      id="keyword"
                      name="keyword"
                      value={formik.values.keyword}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder={t('fields.searchTerm.keyword')}
                    />
                    {formik.touched.keyword && formik.errors.keyword && (
                      <FormHelperText error>{formik.errors.keyword}</FormHelperText>
                    )}
                  </FormControl>
                </Stack>
              </Grid>

              <Grid size={12}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="count">{t('fields.searchTerm.count')}</InputLabel>
                  <FormControl fullWidth error={Boolean(formik.touched.count && formik.errors.count)}>
                    <OutlinedInput
                      id="count"
                      name="count"
                      type="number"
                      value={formik.values.count}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />
                    {formik.touched.count && formik.errors.count && (
                      <FormHelperText error>{formik.errors.count}</FormHelperText>
                    )}
                  </FormControl>
                </Stack>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <DialogActions sx={{ p: '1.25rem' }}>
          <Button onClick={handleClose}>{t('buttons.searchTerm.cancel')}</Button>
          <Button
            disableElevation
            onClick={() => formik.handleSubmit()}
            size="large"
            type="submit"
            variant="contained"
            color="primary"
          >
            {t('buttons.searchTerm.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AddOrEditSearchTerm;
