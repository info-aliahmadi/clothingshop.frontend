'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardMedia,
  Chip,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Skeleton,
  Stack,
  TablePagination,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  CheckCircle,
  Close as CloseIcon,
  ImageNotSupportedOutlined,
  InfoOutlined,
  InsertDriveFile,
  PhotoLibraryOutlined,
} from '@mui/icons-material';

import ResponsiveDialog from '@dashboard/_components/ResponsiveDialog';
import FileStorageService from '@dashboard/(filestorage)/_service/FileStorageService';
import FileUploadModel from '@dashboard/(filestorage)/_types/FileUploadModel';
import CONFIG from '@root/config';
import { GetImage } from '@root/app/(home)/_lib/utils';
import { fileSizeViewer } from '@root/utils/fileSizeViewer';
import { DateTimeViewer } from '@root/utils/DateViewer';
import { Locale } from '@root/locales/Language';

const PAGE_SIZE_OPTIONS = [24, 48, 100];

export interface FileStoragePickerDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (files: FileUploadModel[]) => void;
  allowMultiple?: boolean;
  selectedIds?: number[];
  directory?: string;
}

export default function FileStoragePickerDialog({
  open,
  onClose,
  onSelect,
  allowMultiple = false,
  selectedIds = [],
  directory = 'images',
}: Readonly<FileStoragePickerDialogProps>) {
  const t = useTranslations('');
  const theme = useTheme();
  const language = useLocale() as Locale;
  const { data: session, status } = useSession();
  const jwt = session?.accessToken;

  const [files, setFiles] = useState<FileUploadModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(24);
  const [pickedIds, setPickedIds] = useState<Set<number>>(new Set());

  const fileCacheRef = useRef<Map<number, FileUploadModel>>(new Map());

  const existingIdSet = useMemo(
    () => new Set((selectedIds ?? []).filter((id) => typeof id === 'number' && id > 0)),
    [selectedIds],
  );

  const mediaExtensions = useMemo(
    () => CONFIG.IMAGES_EXTENSIONS.concat(CONFIG.VIDEOS_EXTENSIONS).map((ext) => ext.toLowerCase()),
    [],
  );

  useEffect(() => {
    if (!open) return;
    setErrorMessage(null);
    if (allowMultiple) {
      setPickedIds(new Set());
    } else {
      const initial = selectedIds?.find((id) => id > 0);
      setPickedIds(initial ? new Set([initial]) : new Set());
    }
  }, [open, allowMultiple, selectedIds]);

  useEffect(() => {
    if (!open) return;
    if (status === 'loading') return;
    if (!jwt) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let redirected = false;
    setLoading(true);
    setErrorMessage(null);

    const service = new FileStorageService(jwt);
    service
      .getFilesListByDirectory(directory, page, rowsPerPage)
      .then((result) => {
        if (cancelled) return;
        if (!result.succeeded) {
          setErrorMessage(result.message || 'Error');
          setFiles([]);
          setTotalItems(0);
          return;
        }
        const data = result.data;
        const total = data?.totalItems ?? 0;
        const maxPage = Math.max(0, Math.ceil(total / rowsPerPage) - 1);

        if (page > maxPage) {
          redirected = true;
          setPage(maxPage);
          return;
        }

        const items = data?.items ?? [];
        items.forEach((item) => {
          fileCacheRef.current.set(item.id, item);
        });
        setFiles(items);
        setTotalItems(total);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setErrorMessage(typeof err === 'string' ? err : err?.message || 'Error');
        }
      })
      .finally(() => {
        if (!cancelled && !redirected) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, directory, page, rowsPerPage, jwt, status]);

  const handleCardClick = (file: FileUploadModel) => {
    fileCacheRef.current.set(file.id, file);
    if (allowMultiple) {
      if (existingIdSet.has(file.id)) return;
      setPickedIds((prev) => {
        const next = new Set(prev);
        if (next.has(file.id)) next.delete(file.id);
        else next.add(file.id);
        return next;
      });
    } else {
      setPickedIds(new Set([file.id]));
    }
  };

  const handleCardDoubleClick = (file: FileUploadModel) => {
    if (allowMultiple) return;
    fileCacheRef.current.set(file.id, file);
    onSelect([file]);
    onClose();
  };

  const resolvedPickedFiles = useMemo(() => {
    const list: FileUploadModel[] = [];
    pickedIds.forEach((id) => {
      const cached = fileCacheRef.current.get(id);
      if (cached) list.push(cached);
    });
    return list;
  }, [pickedIds, files]);

  const handleConfirm = () => {
    if (resolvedPickedFiles.length === 0) return;
    onSelect(resolvedPickedFiles);
    onClose();
  };

  const isBusy = loading || status === 'loading';

  return (
    <ResponsiveDialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      onClick={(e) => e.stopPropagation()}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 1.75,
        }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
          <PhotoLibraryOutlined color="primary" fontSize="small" />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t('buttons.fileStorage.galleryDialogTitle')}
          </Typography>
          {totalItems > 0 && !isBusy ? (
            <Chip
              size="small"
              variant="outlined"
              label={`${totalItems.toLocaleString()} ${t('fields.fileStorage.files')}`}
            />
          ) : null}
        </Stack>
        <IconButton type="button" size="small" aria-label="close" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        {errorMessage ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        ) : null}

        {isBusy ? (
          <Grid container spacing={2}>
            {Array.from({ length: 12 }).map((_, idx) => (
              <Grid key={idx} size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <Card variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                  <Skeleton animation="wave" variant="rectangular" height={140} />
                  <Box sx={{ p: 1.25 }}>
                    <Skeleton animation="wave" variant="text" width="80%" height={18} />
                    <Skeleton animation="wave" variant="text" width="45%" height={14} />
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : files.length === 0 ? (
          <Stack
            spacing={1.5}
            sx={{
              py: 8,
              alignItems: 'center',
              justifyContent: 'center',
              color: 'text.secondary',
            }}
          >
            <ImageNotSupportedOutlined sx={{ fontSize: 48, opacity: 0.5 }} />
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {t('buttons.fileStorage.emptyGallery')}
            </Typography>
          </Stack>
        ) : (
          <>
            <Grid container spacing={2}>
              {files.map((file) => {
                const isAlreadyAttached = allowMultiple && existingIdSet.has(file.id);
                const isSelected = pickedIds.has(file.id) || isAlreadyAttached;
                const ext = (file.extension || '').toLowerCase();
                const isMedia = mediaExtensions.includes(ext);

                return (
                  <Grid key={`picker-${file.id}`} size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                    <Card
                      variant="outlined"
                      sx={{
                        borderRadius: 2,
                        overflow: 'hidden',
                        position: 'relative',
                        transition: 'border-color 0.15s, box-shadow 0.15s',
                        borderColor: isSelected ? 'primary.main' : 'divider',
                        boxShadow: isSelected
                          ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.35)}`
                          : 'none',
                        opacity: isAlreadyAttached ? 0.68 : 1,
                      }}
                    >
                      <CardActionArea
                        type="button"
                        disabled={isAlreadyAttached}
                        onClick={() => handleCardClick(file)}
                        onDoubleClick={() => handleCardDoubleClick(file)}
                        sx={{ display: 'block', textAlign: 'initial' }}
                      >
                        <Box
                          sx={{
                            position: 'relative',
                            height: 140,
                            bgcolor: alpha(theme.palette.text.primary, 0.04),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {isMedia ? (
                            <CardMedia
                              component="img"
                              image={GetImage(file, true)}
                              alt={file.alt || file.fileName}
                              loading="lazy"
                              sx={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <Stack sx={{ alignItems: 'center', color: 'text.secondary' }}>
                              <InsertDriveFile sx={{ fontSize: 44 }} />
                              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                {ext.replace('.', '').toUpperCase()}
                              </Typography>
                            </Stack>
                          )}

                          {isSelected ? (
                            <Box
                              sx={{
                                position: 'absolute',
                                top: 6,
                                insetInlineStart: 6,
                                bgcolor: 'background.paper',
                                borderRadius: '50%',
                                display: 'inline-flex',
                                p: 0.25,
                                boxShadow: 1,
                              }}
                            >
                              <CheckCircle color="primary" sx={{ fontSize: 20 }} />
                            </Box>
                          ) : null}
                        </Box>

                        <Box
                          sx={{
                            p: 1.25,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 0.5,
                            minWidth: 0,
                          }}
                        >
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                              variant="caption"
                              title={file.fileName}
                              sx={{
                                display: 'block',
                                fontWeight: 600,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {file.fileName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                              {fileSizeViewer(file.size, true)}
                            </Typography>
                          </Box>

                          {file.uploadDate ? (
                            <Tooltip
                              arrow
                              placement="top"
                              title={t('buttons.fileStorage.uploadedInfo', {
                                user: file.userName || '-',
                                date: DateTimeViewer(language, file.uploadDate),
                              })}
                            >
                              <Box
                                component="span"
                                onClick={(e) => e.stopPropagation()}
                                sx={{
                                  display: 'inline-flex',
                                  color: 'text.secondary',
                                  p: 0.25,
                                  flexShrink: 0,
                                }}
                              >
                                <InfoOutlined sx={{ fontSize: 16 }} />
                              </Box>
                            </Tooltip>
                          ) : null}
                        </Box>
                      </CardActionArea>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {totalItems > 0 ? (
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
                  '& .MuiTablePagination-toolbar': {
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    px: 0,
                  },
                  '& .MuiTablePagination-spacer': { display: 'none' },
                }}
              />
            ) : null}
          </>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 2.5,
          py: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Box>
          {allowMultiple && pickedIds.size > 0 ? (
            <Typography variant="body2" color="text.secondary">
              {t('buttons.fileStorage.selectedCount', { count: pickedIds.size })}
            </Typography>
          ) : null}
        </Box>
        <Stack direction="row" spacing={1}>
          <Button type="button" variant="outlined" color="inherit" onClick={onClose}>
            {t('buttons.cancel')}
          </Button>
          <Button
            type="button"
            variant="contained"
            color="primary"
            disabled={resolvedPickedFiles.length === 0}
            onClick={handleConfirm}
          >
            {allowMultiple && pickedIds.size > 0
              ? t('buttons.fileStorage.confirmSelectMultiple', { count: pickedIds.size })
              : t('buttons.fileStorage.confirmSelect')}
          </Button>
        </Stack>
      </DialogActions>
    </ResponsiveDialog>
  );
}
