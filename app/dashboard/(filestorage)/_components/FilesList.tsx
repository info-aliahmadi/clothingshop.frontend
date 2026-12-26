// material-ui
import {
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardActions,
  CardMedia,
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  Grid,
  Grow,
  IconButton,
  Link,
  Skeleton,
  Slide,
  Stack,
  TablePagination,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material';

// project import
import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { InfoOutlined, Download, Delete, UploadFile, InsertDriveFile, FolderZip } from '@mui/icons-material';

import LinkIcon from '@mui/icons-material/Link';

import { fileSizeViewer } from '@root/utils/fileSizeViewer';
import CONFIG from '@root/config';
import DeleteFile from './DeleteFile';
import Notify from '@dashboard/_components/@extended/Notify';
import MainCard from '@dashboard/_components/MainCard';
import FileUpload from '@dashboard/_components/FileUpload/FileUpload';
import FileStorageService from '@dashboard/(filestorage)/_service/FileStorageService';
import { useSession } from 'next-auth/react';
import FileUploadModel from '../_types/FileUploadModel';
import { Capitalize } from '@root/utils/StringViewer';
import { GetImage } from '@root/app/(home)/_lib/utils';
import { DateTimeViewer } from '@root/utils/DateViewer';
import { Locale } from '@root/locales/Language';

const PAGE_SIZE_OPTIONS = [24, 48, 100, 200];

// ===============================|| COLOR BOX ||=============================== //

function FilesList({ directory }: Readonly<{ directory: string }>) {
  const t = useTranslations('');
  const { data: session, status } = useSession();
  const jwt = session?.accessToken;
  const language = useLocale() as Locale;

  const theme = useTheme();

  const [files, setFiles] = useState<FileUploadModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(24);
  const [openDelete, setOpenDelete] = useState(false);
  const [fileId, setFileId] = useState(0);
  const [reloadToken, setReloadToken] = useState(0);
  const containerRef = useRef(null);
  const previousDirectory = useRef(directory);

  const mediaExtensions = CONFIG.IMAGES_EXTENSIONS.concat(CONFIG.VIDEOS_EXTENSIONS);

  const [uploadShow, setUploadShow] = useState(false);
  const [copy, setCopy] = useState(false);
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [zipDownloading, setZipDownloading] = useState(false);

  useEffect(() => {
    if (previousDirectory.current !== directory) {
      previousDirectory.current = directory;
      setPage(0);
      setSelectedIds(new Set());
    }
  }, [directory]);

  const toggleSelected = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pageSelectedCount = files.filter((file) => selectedIds.has(file.id)).length;
  const allPageSelected = files.length > 0 && pageSelectedCount === files.length;
  const somePageSelected = pageSelectedCount > 0 && !allPageSelected;

  const toggleSelectPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) files.forEach((file) => next.delete(file.id));
      else files.forEach((file) => next.add(file.id));
      return next;
    });
  };

  const handleDownloadZip = async () => {
    if (!jwt || selectedIds.size === 0) return;
    setZipDownloading(true);
    try {
      await new FileStorageService(jwt).downloadFilesZip(Array.from(selectedIds));
    } catch (error: any) {
      setNotify({
        open: true,
        type: 'error',
        description: error?.message || t('buttons.fileStorage.downloadZipFailed'),
      });
    } finally {
      setZipDownloading(false);
    }
  };

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt) {
      setLoading(false);
      return;
    }

    let redirected = false;
    setLoading(true);
    const fileStorageService = new FileStorageService(jwt);
    fileStorageService
      .getFilesListByDirectory(directory, page, rowsPerPage)
      .then((result) => {
        const data = result.data;
        const total = data?.totalItems ?? 0;
        const maxPage = Math.max(0, Math.ceil(total / rowsPerPage) - 1);

        if (page > maxPage) {
          redirected = true;
          setPage(maxPage);
          return;
        }

        setFiles(data?.items ?? []);
        setTotalItems(total);
      })
      .catch((error) => {
        setNotify({ open: true, type: 'error', description: error });
      })
      .finally(() => {
        if (!redirected) setLoading(false);
      });
  }, [directory, page, rowsPerPage, jwt, status, reloadToken]);

  const handleDeleteFile = (id: number) => {
    setFileId(id);
    setOpenDelete(true);
  };

  const Breadcramb = () => {
    return (
      <Grid container direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Grid size={12}>
          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/dashboard/filestorage">
              {t('pages.cards.fileStorage')}
            </Link>
            <Link underline="hover" color="inherit" href="#">
              {Capitalize(directory)}
            </Link>
          </Breadcrumbs>
        </Grid>
        <Grid size={12}>
          <Chip
            onClick={() => setUploadShow(!uploadShow)}
            clickable
            component="a"
            target="_blank"
            icon={<UploadFile />}
            title={t('buttons.fileStorage.uploadFiles')}
            label={t('buttons.fileStorage.uploadFiles')}
            variant="outlined"
            size="medium"
            color="primary"
            sx={{ borderRadius: '16px' }}
          />
        </Grid>
      </Grid>
    );
  };

  const FileViewer = ({ extention }: { extention: string }) => {
    extention = extention.toLowerCase();
    const themeMode = theme.palette.mode;
    let bgColor = themeMode == 'light' ? 'secondary.main' : 'secondary.light';
    switch (extention) {
      case 'pdf':
        bgColor = themeMode == 'light' ? 'error.dark' : 'error.light';
        break;
      case 'doc':
      case 'docx':
        bgColor = themeMode == 'light' ? 'primary.dark' : 'primary.light';
        break;
      case 'xls':
      case 'xlsx':
      case 'csv':
        bgColor = themeMode == 'light' ? 'success.dark' : 'success.light';
        break;
      case 'zip':
      case 'rar':
        bgColor = themeMode == 'light' ? 'warning.main' : 'warning.light';
        break;
    }

    return (
      <Box
        sx={{
          height: 194,
          p: 2,
          textAlign: 'center',
          backgroundColor: bgColor,
          '&:hover': {
            opacity: [0.9, 0.8, 0.7],
          },
        }}
      >
        <InsertDriveFile sx={{ fontSize: '100px' }} />
        <Typography variant="h2" sx={{ display: 'block' }} gutterBottom>
          {extention.toUpperCase()}
        </Typography>
      </Box>
    );
  };

  return (
    <>
      <Notify notify={notify} setNotify={setNotify}></Notify>
      <MainCard title={<Breadcramb />} ref={containerRef}>
        <Slide direction="down" in={uploadShow} mountOnEnter unmountOnExit container={containerRef.current}>
          <Box sx={{ p: 3 }}>
            <FileUpload allowMultiple name="FileUpload1" />
          </Box>
        </Slide>
        {loading || status === 'loading' ? (
          <>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1, mb: 2 }}>
              <Skeleton animation="wave" variant="rounded" width={150} height={28} />
              <Skeleton animation="wave" variant="text" width={90} height={20} />
              <Skeleton animation="wave" variant="rounded" width={140} height={36} />
            </Stack>
            <Grid container spacing={3}>
              {Array.from({ length: 12 }).map((_, i) => (
                <Grid key={i} size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 2 }}>
                  <Card>
                    <Skeleton animation="wave" variant="rectangular" height={194} />
                    <Box sx={{ p: 2 }}>
                      <Skeleton animation="wave" variant="text" width="75%" height={18} />
                      <Skeleton animation="wave" variant="text" width="45%" height={15} />
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1.5, pb: 1.5 }}>
                      <Stack direction="row" spacing={1}>
                        <Skeleton animation="wave" variant="circular" width={28} height={28} />
                        <Skeleton animation="wave" variant="circular" width={28} height={28} />
                        <Skeleton animation="wave" variant="circular" width={28} height={28} />
                      </Stack>
                      <Skeleton animation="wave" variant="circular" width={28} height={28} />
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        ) : (
          <>
        {files.length > 0 && (
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1, mb: 2 }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={allPageSelected}
                  indeterminate={somePageSelected}
                  onChange={toggleSelectPage}
                />
              }
              label={t('buttons.fileStorage.selectAllOnPage')}
            />
            <Typography variant="body2" color="textSecondary">
              {t('buttons.fileStorage.selectedCount', { count: selectedIds.size })}
            </Typography>
            <Button
              variant="contained"
              disableElevation
              startIcon={zipDownloading ? <CircularProgress size={16} color="inherit" /> : <FolderZip />}
              disabled={selectedIds.size === 0 || zipDownloading}
              onClick={handleDownloadZip}
            >
              {zipDownloading ? t('buttons.fileStorage.downloadingZip') : t('buttons.fileStorage.downloadZip')}
            </Button>
            {selectedIds.size > 0 && (
              <Button variant="text" disabled={zipDownloading} onClick={() => setSelectedIds(new Set())}>
                {t('buttons.fileStorage.clearSelection')}
              </Button>
            )}
          </Stack>
        )}
        <Grid container spacing={3} direction="row" sx={{ justifyContent: 'flex-start', alignItems: 'flex-start' }}>
          {files.map((file) => (
            <Grow in={true} key={'card-' + file.id + '-' + file.fileName}>
              <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 2 }}>
                <Card
                  sx={{
                    outline: selectedIds.has(file.id) ? `2px solid ${theme.palette.primary.main}` : 'none',
                    outlineOffset: -2,
                  }}
                >
                  <Box sx={{ position: 'relative', cursor: 'pointer' }} onClick={() => toggleSelected(file.id)}>
                    <Checkbox
                      checked={selectedIds.has(file.id)}
                      onClick={(event) => event.stopPropagation()}
                      onChange={() => toggleSelected(file.id)}
                      sx={{
                        position: 'absolute',
                        top: 4,
                        insetInlineStart: 4,
                        zIndex: 1,
                        bgcolor: 'background.paper',
                        borderRadius: 1,
                        p: 0.5,
                        '&:hover': { bgcolor: 'background.paper' },
                      }}
                      slotProps={{ input: { 'aria-label': file.fileName } }}
                    />
                    {mediaExtensions.some((extension) => extension == file?.extension.toLowerCase()) ? (
                      <CardMedia component={'img'} height="194" image={GetImage(file, true)} alt={file.alt} />
                    ) : (
                      <CardMedia component="div" sx={{ height: 194 }} children={<FileViewer extention={file.extension} />} />
                    )}
                  </Box>
                  <div style={{ padding: '16px', minWidth: 0 }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '13px',
                        fontWeight: 'bold',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={file.fileName}
                    >
                      {file.fileName}
                    </span>
                    <span style={{ display: 'block', fontSize: '12px', color: '#999' }}>
                      {fileSizeViewer(file.size, true)}
                    </span>
                  </div>

                  <CardActions disableSpacing sx={{ flexWrap: 'wrap' }}>
                    <Grid container sx={{ justifyContent: 'space-between', width: '100%', minWidth: 0 }}>
                      <Grid>
                        <Tooltip
                          arrow
                          placement="top-start"
                          title={copy ? t('buttons.copyLinkDone') : t('buttons.copyLink')}
                          onClick={() => {
                            navigator.clipboard.writeText(GetImage(file));
                            setCopy(true);
                            window.setTimeout(function () {
                              setCopy(false);
                            }, 2000);
                          }}
                        >
                          <IconButton>
                            <LinkIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip arrow placement="top-start" title={t('buttons.download')}>
                          <IconButton href={GetImage(file)} target="_blank">
                            <Download />
                          </IconButton>
                        </Tooltip>
                        <Tooltip
                          arrow
                          placement="top-start"
                          title={t('buttons.fileStorage.uploadedInfo', {
                            user: file.userName,
                            date: DateTimeViewer(language, file.uploadDate),
                          })}
                        >
                          <IconButton>
                            <InfoOutlined />
                          </IconButton>
                        </Tooltip>
                      </Grid>
                      <Grid>
                        <Tooltip arrow placement="top-start" title={t('buttons.delete')}>
                          <IconButton color="error" onClick={() => handleDeleteFile(file.id)}>
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </Grid>
                    </Grid>
                  </CardActions>
                </Card>
              </Grid>
            </Grow>
          ))}
        </Grid>
        {totalItems > 0 && (
          <TablePagination
            component="div"
            count={totalItems}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={PAGE_SIZE_OPTIONS}
            onPageChange={(_event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
            sx={{
              mt: 2,
              '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'center', px: 0 },
              '& .MuiTablePagination-spacer': { display: 'none' },
            }}
          />
        )}
          </>
        )}
      </MainCard>
      <DeleteFile
        open={openDelete}
        setOpen={setOpenDelete}
        fileId={fileId}
        onDeleted={() => {
          setSelectedIds((prev) => {
            if (!prev.has(fileId)) return prev;
            const next = new Set(prev);
            next.delete(fileId);
            return next;
          });
          setReloadToken((token) => token + 1);
        }}
      />
    </>
  );
}

export default FilesList;
