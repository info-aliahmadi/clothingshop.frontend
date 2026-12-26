'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteIcon from '@mui/icons-material/Delete';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import CloseIcon from '@mui/icons-material/Close';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import CheckroomOutlinedIcon from '@mui/icons-material/CheckroomOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import ProductsService from '../../_service/ProductService';
import FileStorageService from '@dashboard/(filestorage)/_service/FileStorageService';
import FileUploadModel from '@dashboard/(filestorage)/_types/FileUploadModel';
import FileImageModel from '@root/app/types/FileImageModel';
import { GetImage } from '@root/app/(home)/_lib/utils';

type StylePreset = 'studio' | 'lifestyle' | 'custom';
type AspectRatioOption = '1:1' | '4:5' | '4:3';

interface LocalReferenceImage {
  id: string;
  name: string;
  dataUrl: string;
}

interface GeneratedItem {
  file: FileUploadModel;
  suggestedRole: string;
  styleUsed: string;
}

interface Props {
  productName?: string;
  shortDescription?: string;
  categoryNames?: string[];
  currentPreviewId?: number | null;
  currentGalleryImages?: FileImageModel[];
  productService: ProductsService;
  onImagesApplied: (payload: {
    coverFileId?: number;
    galleryFileIds: number[];
    statusMessage: string;
  }) => void;
  onError: (message: string) => void;
}

const MAX_REFERENCE_IMAGES = 3;

async function downscaleImageToDataUrl(file: File, maxDimension = 1536): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const { width, height } = img;
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outputMime, 0.9);
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function AiProductImageDialog({
  productName = '',
  shortDescription = '',
  categoryNames,
  currentPreviewId,
  currentGalleryImages = [],
  productService,
  onImagesApplied,
  onError
}: Readonly<Props>) {
  const t = useTranslations('fields.product.ai');
  const { data: session } = useSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fileService = useMemo(
    () => new FileStorageService(session?.accessToken ?? ''),
    [session?.accessToken]
  );

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Reference image inputs (uploaded files + optional existing product images, max 3 combined)
  const [uploadedRefs, setUploadedRefs] = useState<LocalReferenceImage[]>([]);
  const [availableExistingFiles, setAvailableExistingFiles] = useState<FileUploadModel[]>([]);
  const [selectedExistingIds, setSelectedExistingIds] = useState<number[]>([]);

  // Generation parameters
  const [stylePreset, setStylePreset] = useState<StylePreset>('studio');
  const [customPrompt, setCustomPrompt] = useState('');
  const [outputCount, setOutputCount] = useState<number>(2);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>('1:1');

  // Generated FileStorage items & selection state
  const [generatedItems, setGeneratedItems] = useState<GeneratedItem[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<number[]>([]);
  const [coverFileId, setCoverFileId] = useState<number | null>(null);
  const [alsoAddCoverToGallery, setAlsoAddCoverToGallery] = useState<boolean>(false);
  const [deleteDiscardedOnClose, setDeleteDiscardedOnClose] = useState<boolean>(true);
  const [zoomFile, setZoomFile] = useState<FileUploadModel | null>(null);

  // Track all FileStorage IDs created during this dialog session so discarded ones can be cleaned up
  const [sessionGeneratedIds, setSessionGeneratedIds] = useState<number[]>([]);

  const existingCandidateIds = useMemo(() => {
    const ids: number[] = [];
    if (currentPreviewId && currentPreviewId > 0) ids.push(currentPreviewId);
    for (const g of currentGalleryImages) {
      if (g.imageId > 0 && !ids.includes(g.imageId)) ids.push(g.imageId);
    }
    return ids;
  }, [currentPreviewId, currentGalleryImages]);

  useEffect(() => {
    if (!open || existingCandidateIds.length === 0) {
      setAvailableExistingFiles([]);
      return;
    }

    fileService
      .getFilesInfoById(existingCandidateIds)
      .then((res) => {
        if (res.succeeded && res.data) {
          setAvailableExistingFiles(res.data);
        }
      })
      .catch(() => {
        setAvailableExistingFiles([]);
      });
  }, [open, existingCandidateIds, fileService]);

  const totalReferenceCount = uploadedRefs.length + selectedExistingIds.length;
  const remainingSlots = Math.max(0, MAX_REFERENCE_IMAGES - totalReferenceCount);

  const cleanupFileIds = async (idsToDelete: number[]) => {
    if (!idsToDelete.length) return;
    await Promise.allSettled(idsToDelete.map((id) => fileService.deleteFile(id)));
  };

  const handleOpen = () => {
    setOpen(true);
    setGeneratedItems(null);
    setWarnings([]);
    setSessionGeneratedIds([]);
    setSelectedExistingIds([]);
  };

  const handleCancelAndClose = async () => {
    if (loading) return;
    if (deleteDiscardedOnClose && sessionGeneratedIds.length > 0) {
      await cleanupFileIds(sessionGeneratedIds);
    }
    resetDialogState();
    setOpen(false);
  };

  const resetDialogState = () => {
    setGeneratedItems(null);
    setWarnings([]);
    setSelectedFileIds([]);
    setCoverFileId(null);
    setSessionGeneratedIds([]);
    setZoomFile(null);
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const slots = MAX_REFERENCE_IMAGES - (uploadedRefs.length + selectedExistingIds.length);
    if (slots <= 0) {
      onError(t('generateImages.maxImagesError'));
      return;
    }

    const acceptedFiles = Array.from(fileList)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, slots);

    if (acceptedFiles.length === 0) return;

    try {
      const processed = await Promise.all(
        acceptedFiles.map(async (f) => ({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: f.name,
          dataUrl: await downscaleImageToDataUrl(f)
        }))
      );
      setUploadedRefs((prev) => [...prev, ...processed].slice(0, MAX_REFERENCE_IMAGES - selectedExistingIds.length));
    } catch (err: any) {
      onError(err?.message || t('generateImages.readImageError'));
    }
  };

  const handleToggleExistingImage = (fileId: number) => {
    setSelectedExistingIds((prev) => {
      if (prev.includes(fileId)) {
        return prev.filter((id) => id !== fileId);
      }
      if (uploadedRefs.length + prev.length >= MAX_REFERENCE_IMAGES) {
        onError(t('generateImages.maxImagesError'));
        return prev;
      }
      return [...prev, fileId];
    });
  };

  const handleGenerate = async (discardPreviousBatch = false) => {
    if (totalReferenceCount < 1) {
      onError(t('generateImages.minImagesError'));
      return;
    }
    if (stylePreset === 'custom' && !customPrompt.trim()) {
      onError(t('generateImages.customPromptRequired'));
      return;
    }

    setLoading(true);
    setWarnings([]);

    if (discardPreviousBatch && deleteDiscardedOnClose && generatedItems && generatedItems.length > 0) {
      const oldIds = generatedItems.map((g) => g.file.id);
      await cleanupFileIds(oldIds);
      setSessionGeneratedIds((prev) => prev.filter((id) => !oldIds.includes(id)));
    }

    try {
      const response = await productService.generateProductImages({
        referenceImagesBase64: uploadedRefs.map((r) => r.dataUrl),
        existingImageIds: selectedExistingIds,
        stylePreset,
        customPrompt: customPrompt.trim() || undefined,
        outputCount,
        aspectRatio,
        productName: productName.trim() || undefined,
        shortDescription: shortDescription.trim() || undefined,
        categoryNames
      });

      if (!response.succeeded || !response.data?.images?.length) {
        onError(response.message || t('generateImages.fetchError'));
        return;
      }

      const items = response.data.images;
      const newIds = items.map((item) => item.file.id);

      setGeneratedItems(items);
      setWarnings(response.data.warnings ?? []);
      setSelectedFileIds(newIds);
      setSessionGeneratedIds((prev) => Array.from(new Set([...prev, ...newIds])));

      // Pre-select first image as Cover if product currently has no preview image or style is studio
      if (!currentPreviewId || currentPreviewId <= 0 || stylePreset === 'studio') {
        setCoverFileId(items[0].file.id);
      } else {
        setCoverFileId(null);
      }
    } catch (err: any) {
      onError(err?.message || t('generateImages.unexpectedError'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSingleGenerated = async (fileId: number) => {
    await fileService.deleteFile(fileId);
    setSessionGeneratedIds((prev) => prev.filter((id) => id !== fileId));
    setSelectedFileIds((prev) => prev.filter((id) => id !== fileId));
    if (coverFileId === fileId) {
      setCoverFileId(null);
    }
    setGeneratedItems((prev) => {
      const next = (prev ?? []).filter((item) => item.file.id !== fileId);
      return next.length > 0 ? next : null;
    });
  };

  const handleToggleIncludeGenerated = (fileId: number) => {
    setSelectedFileIds((prev) => {
      if (prev.includes(fileId)) {
        const next = prev.filter((id) => id !== fileId);
        if (coverFileId === fileId) {
          setCoverFileId(null);
        }
        return next;
      }
      return [...prev, fileId];
    });
  };

  const handleToggleCover = (fileId: number) => {
    if (coverFileId === fileId) {
      setCoverFileId(null);
      return;
    }
    setCoverFileId(fileId);
    if (!selectedFileIds.includes(fileId)) {
      setSelectedFileIds((prev) => [...prev, fileId]);
    }
  };

  const handleApplyToProduct = async () => {
    if (!generatedItems || selectedFileIds.length === 0) return;

    const chosenCover = coverFileId && selectedFileIds.includes(coverFileId) ? coverFileId : undefined;
    const galleryIds = selectedFileIds.filter((id) => alsoAddCoverToGallery || id !== chosenCover);

    if (deleteDiscardedOnClose) {
      const discardedIds = sessionGeneratedIds.filter((id) => !selectedFileIds.includes(id));
      if (discardedIds.length > 0) {
        await cleanupFileIds(discardedIds);
      }
    }

    onImagesApplied({
      coverFileId: chosenCover,
      galleryFileIds: galleryIds,
      statusMessage: t('generateImages.successNotify', { count: selectedFileIds.length })
    });

    setUploadedRefs([]);
    resetDialogState();
    setOpen(false);
  };

  const styleCards: Array<{
    key: StylePreset;
    icon: React.ReactNode;
    title: string;
    desc: string;
  }> = [
    {
      key: 'studio',
      icon: <CameraAltOutlinedIcon fontSize="small" />,
      title: t('generateImages.styleStudioTitle'),
      desc: t('generateImages.styleStudioDesc')
    },
    {
      key: 'lifestyle',
      icon: <CheckroomOutlinedIcon fontSize="small" />,
      title: t('generateImages.styleLifestyleTitle'),
      desc: t('generateImages.styleLifestyleDesc')
    },
    {
      key: 'custom',
      icon: <TuneOutlinedIcon fontSize="small" />,
      title: t('generateImages.styleCustomTitle'),
      desc: t('generateImages.styleCustomDesc')
    }
  ];

  return (
    <>
      <Button
        variant="outlined"
        fullWidth
        startIcon={<AutoAwesomeIcon sx={{ color: '#ec4899' }} />}
        onClick={handleOpen}
        sx={{
          borderRadius: 2,
          fontWeight: 600,
          py: 1,
          px: 2,
          borderWidth: 1.5,
          borderColor: '#ec4899',
          color: '#ec4899',
          backgroundColor: 'rgba(236, 72, 153, 0.08)',
          '&:hover': {
            borderWidth: 1.5,
            borderColor: '#db2777',
            backgroundColor: 'rgba(236, 72, 153, 0.15)'
          }
        }}
      >
        {t('generateImages.button')}
      </Button>

      <Dialog open={open} onClose={handleCancelAndClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <AutoAwesomeIcon sx={{ color: (theme) => (theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5') }} />
            <Typography variant="h6" component="span" sx={{ fontWeight: 'bold' }}>
              {t('generateImages.dialogTitle')}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Chip
              size="small"
              variant="outlined"
              color={totalReferenceCount > 0 ? 'primary' : 'default'}
              label={`${totalReferenceCount} / ${MAX_REFERENCE_IMAGES}`}
            />
            {generatedItems && (
              <Chip
                icon={<CheckCircleIcon />}
                label={t('generateImages.readyBadge')}
                color="success"
                size="small"
                variant="outlined"
              />
            )}
          </Stack>
        </DialogTitle>

        <DialogContent dividers>
          {!generatedItems ? (
            <Stack spacing={2.5} sx={{ mt: 0.5 }}>
              <Alert severity="info" sx={{ '& .MuiAlert-message': { fontSize: '0.875rem', lineHeight: 1.6 } }}>
                {t('generateImages.alertInfo')}
              </Alert>

              {/* Upload Zone (1 to 3 Reference Photos) */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  {t('generateImages.uploadTitle')}
                </Typography>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  hidden
                  onChange={(e) => {
                    handleFilesSelected(e.target.files);
                    e.target.value = '';
                  }}
                />

                <Paper
                  variant="outlined"
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!loading && remainingSlots > 0) setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (!loading && remainingSlots > 0) {
                      handleFilesSelected(e.dataTransfer.files);
                    }
                  }}
                  onClick={() => {
                    if (!loading && remainingSlots > 0) {
                      fileInputRef.current?.click();
                    }
                  }}
                  sx={{
                    p: 2.5,
                    textAlign: 'center',
                    borderRadius: 2,
                    borderStyle: 'dashed',
                    borderWidth: 1.5,
                    cursor: remainingSlots > 0 && !loading ? 'pointer' : 'default',
                    borderColor: isDragging ? 'primary.main' : 'divider',
                    bgcolor: (theme) =>
                      isDragging
                        ? alpha(theme.palette.primary.main, 0.08)
                        : theme.palette.mode === 'dark'
                          ? 'rgba(255,255,255,0.02)'
                          : 'grey.50',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <AddPhotoAlternateIcon sx={{ fontSize: 34, color: 'primary.main', mb: 0.5 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {remainingSlots > 0
                      ? t('generateImages.dropzoneLabel', { remaining: remainingSlots })
                      : t('generateImages.dropzoneFull')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('generateImages.dropzoneHint')}
                  </Typography>
                </Paper>

                {/* Preview Strip of Uploaded Reference Images */}
                {uploadedRefs.length > 0 && (
                  <Stack direction="row" spacing={1.5} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
                    {uploadedRefs.map((refImg) => (
                      <Paper
                        key={refImg.id}
                        variant="outlined"
                        sx={{
                          position: 'relative',
                          width: 96,
                          height: 96,
                          borderRadius: 2,
                          overflow: 'hidden',
                          borderColor: 'primary.main'
                        }}
                      >
                        <Box
                          component="img"
                          src={refImg.dataUrl}
                          alt={refImg.name}
                          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <IconButton
                          size="small"
                          disabled={loading}
                          onClick={() => setUploadedRefs((prev) => prev.filter((item) => item.id !== refImg.id))}
                          sx={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            bgcolor: 'rgba(0,0,0,0.65)',
                            color: '#fff',
                            p: 0.4,
                            '&:hover': { bgcolor: 'rgba(220,38,38,0.85)' }
                          }}
                        >
                          <CloseIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Paper>
                    ))}
                  </Stack>
                )}

                {/* Quick-pick from Existing Product Images (Edit Mode / Already Uploaded) */}
                {availableExistingFiles.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                      {t('generateImages.useExistingTitle')}
                    </Typography>
                    <Stack direction="row" spacing={1.25} sx={{ flexWrap: 'wrap', gap: 1 }}>
                      {availableExistingFiles.map((fileItem) => {
                        const isPicked = selectedExistingIds.includes(fileItem.id);
                        return (
                          <Paper
                            key={fileItem.id}
                            variant="outlined"
                            onClick={() => !loading && handleToggleExistingImage(fileItem.id)}
                            sx={{
                              position: 'relative',
                              width: 76,
                              height: 76,
                              borderRadius: 1.5,
                              overflow: 'hidden',
                              cursor: loading ? 'default' : 'pointer',
                              borderWidth: isPicked ? 2 : 1,
                              borderColor: isPicked ? 'primary.main' : 'divider',
                              opacity: isPicked ? 1 : 0.78,
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <Box
                              component="img"
                              src={GetImage(fileItem, true)}
                              alt={fileItem.fileName}
                              sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            {isPicked && (
                              <CheckCircleIcon
                                color="primary"
                                sx={{
                                  position: 'absolute',
                                  top: 3,
                                  right: 3,
                                  fontSize: 18,
                                  bgcolor: 'background.paper',
                                  borderRadius: '50%'
                                }}
                              />
                            )}
                          </Paper>
                        );
                      })}
                    </Stack>
                  </Box>
                )}
              </Box>

              {/* Style Mode Selector Cards */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  {t('generateImages.styleSectionTitle')}
                </Typography>
                <Grid container spacing={1.5}>
                  {styleCards.map((card) => {
                    const active = stylePreset === card.key;
                    return (
                      <Grid key={card.key} size={{ xs: 12, sm: 4 }}>
                        <Paper
                          variant="outlined"
                          onClick={() => !loading && setStylePreset(card.key)}
                          sx={{
                            p: 1.5,
                            height: '100%',
                            borderRadius: 2,
                            cursor: loading ? 'default' : 'pointer',
                            borderWidth: active ? 2 : 1,
                            borderColor: active ? 'primary.main' : 'divider',
                            bgcolor: (theme) =>
                              active ? alpha(theme.palette.primary.main, 0.07) : 'background.paper',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                            <Box sx={{ color: active ? 'primary.main' : 'text.secondary', display: 'flex' }}>
                              {card.icon}
                            </Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                              {card.title}
                            </Typography>
                          </Stack>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                            {card.desc}
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>

              {/* Custom Prompt / Extra Instructions */}
              <TextField
                label={
                  stylePreset === 'custom'
                    ? t('generateImages.customPromptLabelRequired')
                    : t('generateImages.customPromptLabelOptional')
                }
                placeholder={t('generateImages.customPromptPlaceholder')}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                multiline
                minRows={2}
                maxRows={4}
                fullWidth
                disabled={loading}
              />

              {/* Output Count & Aspect Ratio */}
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="ai-img-count-label">{t('generateImages.outputCountLabel')}</InputLabel>
                    <Select
                      labelId="ai-img-count-label"
                      label={t('generateImages.outputCountLabel')}
                      value={outputCount}
                      onChange={(e) => setOutputCount(Number(e.target.value))}
                      disabled={loading}
                    >
                      {[1, 2, 3, 4].map((num) => (
                        <MenuItem key={num} value={num}>
                          {t('generateImages.outputCountOption', { count: num })}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="ai-img-ratio-label">{t('generateImages.aspectRatioLabel')}</InputLabel>
                    <Select
                      labelId="ai-img-ratio-label"
                      label={t('generateImages.aspectRatioLabel')}
                      value={aspectRatio}
                      onChange={(e) => setAspectRatio(e.target.value as AspectRatioOption)}
                      disabled={loading}
                    >
                      <MenuItem value="1:1">1:1 ({t('generateImages.ratioSquare')})</MenuItem>
                      <MenuItem value="4:5">4:5 ({t('generateImages.ratioPortrait')})</MenuItem>
                      <MenuItem value="4:3">4:3 ({t('generateImages.ratioLandscape')})</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {loading && (
                <Stack direction="row" spacing={2} sx={{ py: 2, alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress size={28} sx={{ color: (theme) => (theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5') }} />
                  <Typography variant="body2" color="text.secondary">
                    {t('generateImages.generatingLoading')}
                  </Typography>
                </Stack>
              )}
            </Stack>
          ) : (
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <Alert severity="success" sx={{ '& .MuiAlert-message': { fontSize: '0.875rem' } }}>
                {t('generateImages.uploadedNotice', { count: generatedItems.length })}
              </Alert>

              {warnings.length > 0 && (
                <Alert severity="warning">
                  {warnings.map((w, idx) => (
                    <Typography key={idx} variant="caption" sx={{ display: 'block' }}>
                      {w}
                    </Typography>
                  ))}
                </Alert>
              )}

              <Grid container spacing={2}>
                {generatedItems.map((item) => {
                  const fileId = item.file.id;
                  const isChecked = selectedFileIds.includes(fileId);
                  const isCover = coverFileId === fileId;

                  return (
                    <Grid key={fileId} size={{ xs: 12, sm: 6, md: generatedItems.length >= 3 ? 4 : 6 }}>
                      <Paper
                        variant="outlined"
                        sx={{
                          borderRadius: 2,
                          overflow: 'hidden',
                          borderWidth: isCover ? 2 : 1,
                          borderColor: isCover ? 'warning.main' : isChecked ? 'primary.main' : 'divider',
                          opacity: isChecked ? 1 : 0.65,
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <Box sx={{ position: 'relative', pt: '100%', bgcolor: 'grey.100' }}>
                          <Box
                            component="img"
                            src={GetImage(item.file)}
                            alt={item.file.alt || item.file.fileName}
                            sx={{
                              position: 'absolute',
                              inset: 0,
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                          />

                          {isCover && (
                            <Chip
                              icon={<StarIcon sx={{ fontSize: 16 }} />}
                              label={t('generateImages.coverBadge')}
                              color="warning"
                              size="small"
                              sx={{ position: 'absolute', top: 8, left: 8, fontWeight: 700 }}
                            />
                          )}

                          <Stack
                            direction="row"
                            spacing={0.5}
                            sx={{ position: 'absolute', top: 8, right: 8 }}
                          >
                            <Tooltip title={t('generateImages.zoomTooltip')}>
                              <IconButton
                                size="small"
                                onClick={() => setZoomFile(item.file)}
                                sx={{ bgcolor: 'rgba(0,0,0,0.58)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}
                              >
                                <ZoomInIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={t('generateImages.deleteFileTooltip')}>
                              <IconButton
                                size="small"
                                disabled={loading}
                                onClick={() => handleDeleteSingleGenerated(fileId)}
                                sx={{ bgcolor: 'rgba(0,0,0,0.58)', color: '#fff', '&:hover': { bgcolor: 'rgba(220,38,38,0.85)' } }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Box>

                        <Stack
                          direction="row"
                           sx={{ px: 1.25, py: 0.75, alignItems: 'center', justifyContent: 'space-between' }}
                        >
                          <FormControlLabel
                            sx={{ m: 0 }}
                            control={
                              <Checkbox
                                size="small"
                                checked={isChecked}
                                onChange={() => handleToggleIncludeGenerated(fileId)}
                              />
                            }
                            label={<Typography variant="body2">{t('generateImages.includeCheckbox')}</Typography>}
                          />

                          <Button
                            size="small"
                            color={isCover ? 'warning' : 'inherit'}
                            variant={isCover ? 'contained' : 'text'}
                            startIcon={isCover ? <StarIcon fontSize="small" /> : <StarBorderIcon fontSize="small" />}
                            onClick={() => handleToggleCover(fileId)}
                            sx={{ borderRadius: 1.5, textTransform: 'none', fontSize: '0.75rem' }}
                          >
                            {t('generateImages.setAsCoverButton')}
                          </Button>
                        </Stack>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>

              <Divider />

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
              >
                {coverFileId && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={alsoAddCoverToGallery}
                        onChange={(e) => setAlsoAddCoverToGallery(e.target.checked)}
                      />
                    }
                    label={<Typography variant="caption">{t('generateImages.alsoAddCoverToGallery')}</Typography>}
                  />
                )}

                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={deleteDiscardedOnClose}
                      onChange={(e) => setDeleteDiscardedOnClose(e.target.checked)}
                    />
                  }
                  label={<Typography variant="caption">{t('generateImages.cleanupUnselectedLabel')}</Typography>}
                />
              </Stack>

              {loading && (
                <Stack direction="row" spacing={2} sx={{ py: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress size={24} />
                  <Typography variant="body2" color="text.secondary">
                    {t('generateImages.generatingLoading')}
                  </Typography>
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          {generatedItems ? (
            <>
              <Stack direction="row" spacing={1}>
                <Button
                  onClick={() => setGeneratedItems(null)}
                  disabled={loading}
                  color="inherit"
                  startIcon={<ArrowBackIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  {t('generateImages.backToSettingsButton')}
                </Button>
                <Button
                  onClick={() => handleGenerate(true)}
                  disabled={loading}
                  color="secondary"
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  {t('generateImages.regenerateButton')}
                </Button>
              </Stack>

              <Stack direction="row" spacing={1.5}>
                <Button onClick={handleCancelAndClose} disabled={loading} color="inherit" sx={{ borderRadius: 2 }}>
                  {t('common.cancel')}
                </Button>
                <Button
                  onClick={handleApplyToProduct}
                  disabled={loading || selectedFileIds.length === 0}
                  variant="contained"
                  color="primary"
                  startIcon={<CheckCircleIcon />}
                  sx={{ borderRadius: 2, fontWeight: 600, px: 2.5 }}
                >
                  {t('generateImages.applyButton', { count: selectedFileIds.length })}
                </Button>
              </Stack>
            </>
          ) : (
            <>
              <Button onClick={handleCancelAndClose} disabled={loading} color="inherit" sx={{ borderRadius: 2 }}>
                {t('common.cancel')}
              </Button>
              <Button
                onClick={() => handleGenerate(false)}
                variant="contained"
                disabled={totalReferenceCount < 1 || loading || (stylePreset === 'custom' && !customPrompt.trim())}
                startIcon={
                  loading ? (
                    <CircularProgress size={16} sx={{ color: '#ffffff' }} />
                  ) : (
                    <AutoAwesomeIcon sx={{ color: '#ffffff' }} />
                  )
                }
                sx={{
                  borderRadius: 2,
                  fontWeight: 600,
                  color: '#ffffff !important',
                  background: (theme) =>
                    theme.palette.mode === 'dark'
                      ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                      : 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                  boxShadow: (theme) =>
                    theme.palette.mode === 'dark'
                      ? '0 2px 8px rgba(99, 102, 241, 0.35)'
                      : '0 2px 8px rgba(79, 70, 229, 0.25)',
                  '&:hover': {
                    background: (theme) =>
                      theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)'
                        : 'linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)'
                  },
                  '&.Mui-disabled': {
                    color: (theme) => theme.palette.text.disabled + ' !important',
                    background: (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
                    boxShadow: 'none'
                  }
                }}
              >
                {t('generateImages.generateActionButton')}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Fullscreen Lightbox Preview Dialog */}
      <Dialog open={Boolean(zoomFile)} onClose={() => setZoomFile(null)} maxWidth="md">
        {zoomFile && (
          <Box sx={{ position: 'relative', bgcolor: '#0f172a', p: 1 }}>
            <IconButton
              onClick={() => setZoomFile(null)}
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                bgcolor: 'rgba(0,0,0,0.6)',
                color: '#fff',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' }
              }}
            >
              <CloseIcon />
            </IconButton>
            <Box
              component="img"
              src={GetImage(zoomFile)}
              alt={zoomFile.alt || zoomFile.fileName}
              sx={{ maxWidth: '100%', maxHeight: '82vh', display: 'block', borderRadius: 1 }}
            />
          </Box>
        )}
      </Dialog>
    </>
  );
}
