'use client';

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { FilePond, registerPlugin } from 'react-filepond';
import FilePondPluginFileValidateSize from 'filepond-plugin-file-validate-size';
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';
import FilePondPluginFilePoster from 'filepond-plugin-file-poster';
import FilePondPluginGetFile from 'filepond-plugin-get-file';
import 'filepond/dist/filepond.min.css';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css';
import 'filepond-plugin-file-poster/dist/filepond-plugin-file-poster.css';
import 'filepond-plugin-get-file/dist/filepond-plugin-get-file.css';

import { Box, Button, Stack } from '@mui/material';
import { PhotoLibraryOutlined } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { FileOrigin, FilePondFile, FilePondInitialFile } from 'filepond';

import CONFIG from '@root/config';
import FileStorageService from '@dashboard/(filestorage)/_service/FileStorageService';
import FileUploadModel from '@dashboard/(filestorage)/_types/FileUploadModel';
import FileImageModel from '@root/app/types/FileImageModel';
import { GetImage } from '@root/app/(home)/_lib/utils';
import FileStoragePickerDialog from './FileStoragePickerDialog';

registerPlugin(
  FilePondPluginFileValidateSize,
  FilePondPluginFileValidateType,
  FilePondPluginImagePreview,
  FilePondPluginFilePoster,
  FilePondPluginGetFile
);

interface ImageUploadProps {
  name: string;
  setFieldValue?: (field: string, value: any) => void;
  value: FileImageModel | FileImageModel[] | number | number[] | null;
  minFileSize?: string;
  maxFileSize?: string;
  disabled?: boolean;
  filePosterMaxHeight?: number;
  allowMultiple?: boolean;
  allowReorder?: boolean;
  valueType?: 'FileImageModel' | 'number';
  allowGalleryPicker?: boolean;
  persistedId?: number | number[] | null;
}

function buildInitialFile(fileInfo: FileUploadModel): FilePondInitialFile {
  const fileUrl = GetImage(fileInfo);
  const isVideo = CONFIG.VIDEOS_EXTENSIONS.includes((fileInfo.extension || '').toLowerCase());
  const posterUrl = GetImage(fileInfo, true);

  return {
    source: fileInfo.id.toString(),
    options: {
      type: 'local',
      file: {
        name: fileInfo.fileName,
        type: isVideo ? 'video/*' : 'image/*',
        size: fileInfo.size
      },
      metadata: {
        poster: posterUrl,
        url: fileUrl
      }
    }
  };
}

function extractFileId(file: FilePondFile): number | null {
  if (!file) return null;

  const rawServerId = file.serverId;
  if (typeof rawServerId === 'string' && rawServerId.trim() !== '') {
    const direct = Number(rawServerId);
    if (Number.isInteger(direct) && direct > 0) {
      return direct;
    }
    try {
      const parsed = JSON.parse(rawServerId);
      const parsedId = Number(parsed?.data?.id);
      if (Number.isInteger(parsedId) && parsedId > 0) {
        return parsedId;
      }
    } catch {
      // ignore non-JSON serverId
    }
  }

  if (typeof file.source === 'string' && file.source.trim() !== '') {
    const fromSource = Number(file.source);
    if (Number.isInteger(fromSource) && fromSource > 0) {
      return fromSource;
    }
  }

  return null;
}

function getError(errorCode: number): string {
  switch (errorCode) {
    case 401: return 'Is Not Authorized';
    case 404: return 'Not Found';
    case 500: return 'Operation Failed';
    case 501: return 'Invalid Validation';
    case 502: return 'File Type Is Not Allowed';
    case 503: return 'It"s Duplicate';
    case 504: return 'Exception Throwed';
    case 505: return 'File Is Too Large';
    case 506: return 'File Is Too Small';
    default: return 'Error During Upload';
  }
}

export default function ImageUpload({
  name,
  setFieldValue,
  value,
  minFileSize,
  maxFileSize,
  disabled = false,
  filePosterMaxHeight = 300,
  allowMultiple = false,
  allowReorder = false,
  valueType = 'number',
  allowGalleryPicker = false,
  persistedId = null
}: Readonly<ImageUploadProps>) {
  const t = useTranslations('');
  const [files, setFiles] = useState<Array<FilePondInitialFile | Blob | string>>([]);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const { data: session } = useSession();
  const jwt = session?.accessToken;

  const fileService = useMemo(() => new FileStorageService(jwt ?? ''), [jwt]);

  // Track file IDs uploaded during this form session so removing unreferenced fresh uploads cleans up server storage,
  // while removing existing or gallery-picked files only unlinks them from the form.
  const freshUploadedIdsRef = useRef<Set<number>>(new Set());
  const hydratedSingleIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (Array.isArray(persistedId)) {
      persistedId.forEach((id) => {
        if (typeof id === 'number' && id > 0) {
          freshUploadedIdsRef.current.delete(id);
        }
      });
    } else if (typeof persistedId === 'number' && persistedId > 0) {
      freshUploadedIdsRef.current.delete(persistedId);
    }
  }, [persistedId]);

  const currentSingleId = useMemo<number | null>(() => {
    if (allowMultiple) return null;
    const rawId =
      valueType === 'FileImageModel'
        ? (value as FileImageModel | null)?.imageId
        : (value as number | null);
    return typeof rawId === 'number' && rawId > 0 ? rawId : null;
  }, [allowMultiple, value, valueType]);

  const currentSelectedIds = useMemo<number[]>(() => {
    if (allowMultiple) {
      if (valueType === 'FileImageModel') {
        return ((value as FileImageModel[] | null) ?? [])
          .map((item) => item.imageId)
          .filter((id) => id > 0);
      }
      return ((value as number[] | null) ?? []).filter((id) => id > 0);
    }
    return currentSingleId ? [currentSingleId] : [];
  }, [allowMultiple, value, valueType, currentSingleId]);

  const loadMultipleFilesByIds = useCallback(async (fileIds: number[]) => {
    if (!fileIds || fileIds.length === 0) {
      setFiles([]);
      return;
    }
    const result = await fileService.getFilesInfoById(fileIds);
    if (result.data) {
      setFiles(result.data.map(buildInitialFile));
    }
  }, [fileService]);

  const loadMultipleFilesByModels = useCallback(async (imageModels: FileImageModel[]) => {
    if (!imageModels || imageModels.length === 0) {
      setFiles([]);
      return;
    }
    const fileIds = imageModels.map(img => img.imageId);
    const result = await fileService.getFilesInfoById(fileIds);
    if (result.data) {
      const sortedFiles = imageModels
        .map(img => {
          const fileInfo = result.data?.find(f => f.id === img.imageId);
          return fileInfo ? { initialFile: buildInitialFile(fileInfo), displayOrder: img.displayOrder } : null;
        })
        .filter(Boolean)
        .sort((a, b) => a!.displayOrder - b!.displayOrder)
        .map(item => item!.initialFile);
      setFiles(sortedFiles);
    }
  }, [fileService]);

  const loadSingleFile = useCallback(async (fileId: number) => {
    const result = await fileService.getFileInfoById(fileId);
    if (result.data) {
      hydratedSingleIdRef.current = fileId;
      setFiles([buildInitialFile(result.data)]);
    }
  }, [fileService]);

  useEffect(() => {
    if (allowMultiple) {
      const listEmpty =
        valueType === 'FileImageModel'
          ? !((value as FileImageModel[] | null)?.length)
          : !((value as number[] | null)?.length);
      if (listEmpty) {
        freshUploadedIdsRef.current.clear();
        setFiles([]);
        return;
      }
      if (valueType === 'FileImageModel') {
        loadMultipleFilesByModels((value as FileImageModel[] | null) ?? []);
      } else if (valueType === 'number') {
        loadMultipleFilesByIds((value as number[] | null) ?? []);
      } else {
        setFiles([]);
      }
    } else {
      if (currentSingleId && currentSingleId > 0) {
        if (hydratedSingleIdRef.current === currentSingleId) {
          return;
        }
        loadSingleFile(currentSingleId);
      } else {
        hydratedSingleIdRef.current = null;
        freshUploadedIdsRef.current.clear();
        setFiles([]);
      }
    }
  }, [
    value,
    allowMultiple,
    valueType,
    currentSingleId,
    loadMultipleFilesByModels,
    loadMultipleFilesByIds,
    loadSingleFile
  ]);

  const handleUpdateFiles = useCallback((fileItems: FilePondFile[]) => {
    const fileInfosData: Array<FilePondInitialFile | Blob | string> = fileItems.map(fileInfo => {
      if (fileInfo.origin === FileOrigin.LOCAL) {
        return {
          source: fileInfo.source.toString(),
          options: {
            type: 'local',
            file: {
              name: fileInfo.filename,
              type: fileInfo.fileType,
              size: fileInfo.fileSize
            },
            metadata: {
              poster: fileInfo.getMetadata('poster'),
              url: fileInfo.getMetadata('url')
            }
          }
        };
      }
      return fileInfo.file;
    });
    setFiles(fileInfosData);
  }, []);

  const handleBeforeRemoveFile = useCallback(async (file: FilePondFile): Promise<boolean> => {
    if (!file) return false;

    const fileId = extractFileId(file);
    if (fileId === null) {
      return true;
    }

    if (!setFieldValue) return false;

    if (freshUploadedIdsRef.current.has(fileId)) {
      freshUploadedIdsRef.current.delete(fileId);
      try {
        await fileService.deleteFile(fileId);
      } catch {
        // still unlink from form if server delete fails
      }
    }

    if (allowMultiple) {
      if (valueType === 'FileImageModel') {
        const current = (value as FileImageModel[] | null) ?? [];
        const remaining = current
          .filter(img => img.imageId !== fileId)
          .map((img, index) => ({ ...img, displayOrder: index }));
        setFieldValue(name, remaining);
      } else if (valueType === 'number') {
        const current = (value as number[] | null) ?? [];
        setFieldValue(name, current.filter(id => id !== fileId));
      } else {
        setFieldValue(name, []);
      }
    } else {
      hydratedSingleIdRef.current = null;
      setFieldValue(name, null);
    }
    return true;
  }, [fileService, setFieldValue, allowMultiple, valueType, value, name]);

  const handleProcessFile = useCallback((error: any, file: FilePondFile) => {
    if (!setFieldValue || error) return;

    let response: any;
    try {
      response = JSON.parse(file.serverId);
    } catch {
      return;
    }
    if (!response?.succeeded || !response?.data?.id) return;

    const fileInfo: FileUploadModel = response.data;

    if (!allowMultiple && currentSingleId && currentSingleId !== fileInfo.id && freshUploadedIdsRef.current.has(currentSingleId)) {
      freshUploadedIdsRef.current.delete(currentSingleId);
      void fileService.deleteFile(currentSingleId).catch(() => undefined);
    }

    freshUploadedIdsRef.current.add(fileInfo.id);

    if (allowMultiple) {
      if (valueType === 'FileImageModel') {
        const existing = (value as FileImageModel[] | null) ?? [];
        const newImage: FileImageModel = {
          imageId: fileInfo.id,
          displayOrder: existing.length
        };
        setFieldValue(name, [...existing, newImage]);
      } else if (valueType === 'number') {
        const existing = (value as number[] | null) ?? [];
        setFieldValue(name, [...existing, fileInfo.id]);
      } else {
        setFieldValue(name, [fileInfo.id]);
      }
    } else {
      setFieldValue(name, valueType === 'FileImageModel' ? { imageId: fileInfo.id, displayOrder: 0 } : fileInfo.id);
    }
  }, [setFieldValue, allowMultiple, valueType, value, name, currentSingleId, fileService]);

  const handleReorder = useCallback((newOrderedFiles: FilePondFile[]) => {
    if (!setFieldValue || !allowMultiple) return;

    const reorderedIds = newOrderedFiles
      .map(extractFileId)
      .filter((id): id is number => id !== null);

    if (valueType === 'FileImageModel') {
      const updatedImages = reorderedIds.map((id, index) => ({
        imageId: id,
        displayOrder: index
      }));
      setFieldValue(name, updatedImages);
    } else if (valueType === 'number') {
      setFieldValue(name, reorderedIds);
    }
  }, [setFieldValue, allowMultiple, valueType, name]);

  const handleGallerySelect = useCallback((pickedFiles: FileUploadModel[]) => {
    if (!setFieldValue || pickedFiles.length === 0) return;

    if (allowMultiple) {
      if (valueType === 'FileImageModel') {
        const existing = (value as FileImageModel[] | null) ?? [];
        const existingIds = new Set(existing.map((img) => img.imageId));
        const appended: FileImageModel[] = pickedFiles
          .filter((f) => !existingIds.has(f.id))
          .map((f, idx) => ({
            imageId: f.id,
            displayOrder: existing.length + idx
          }));
        if (appended.length > 0) {
          setFieldValue(name, [...existing, ...appended]);
        }
      } else {
        const existing = (value as number[] | null) ?? [];
        const existingIds = new Set(existing);
        const appendedIds = pickedFiles
          .map((f) => f.id)
          .filter((id) => !existingIds.has(id));
        if (appendedIds.length > 0) {
          setFieldValue(name, [...existing, ...appendedIds]);
        }
      }
    } else {
      const picked = pickedFiles[0];
      if (!picked) return;

      if (currentSingleId && currentSingleId !== picked.id && freshUploadedIdsRef.current.has(currentSingleId)) {
        freshUploadedIdsRef.current.delete(currentSingleId);
        void fileService.deleteFile(currentSingleId).catch(() => undefined);
      }

      hydratedSingleIdRef.current = picked.id;
      setFiles([buildInitialFile(picked)]);
      setFieldValue(
        name,
        valueType === 'FileImageModel' ? { imageId: picked.id, displayOrder: 0 } : picked.id
      );
    }
  }, [setFieldValue, allowMultiple, valueType, value, name, currentSingleId, fileService]);

  const showGalleryButton = allowGalleryPicker && !disabled && Boolean(setFieldValue);

  const pond = (
    <FilePond
      disabled={disabled}
      id={name || 'fileId'}
      allowImagePreview
      allowReorder={allowReorder}
      onreorderfiles={handleReorder}
      filePosterMaxHeight={filePosterMaxHeight}
      allowDownloadByUrl
      allowFilePoster
      allowFileTypeValidation
      acceptedFileTypes={['image/png', 'image/jpeg', 'video/*']}
      labelFileTypeNotAllowed={"نوع فایل مجاز نیست"}
      fileValidateTypeLabelExpectedTypes={"انتظار می‌رود {allButLastType} یا {lastType}"}
      allowFileSizeValidation
      minFileSize={minFileSize ?? '5KB'}
      maxFileSize={maxFileSize ?? '200MB'}
      labelMaxFileSizeExceeded={"فایل خیلی بزرگ است"}
      labelMaxFileSize={"حداکثر اندازه فایل {filesize} است"}
      labelMinFileSizeExceeded={"فایل خیلی کوچک است"}
      labelMinFileSize={"حداقل اندازه فایل {filesize} است"}
      labelIdle={"فایل‌های خود را بکشید و رها کنید یا <span class='filepond--label-action'>مرور کنید</span>"}
      allowReplace
      instantUpload
      allowMultiple={allowMultiple ?? false}
      credits={false}
      name="file"
      files={files}
      onupdatefiles={handleUpdateFiles}
      beforeRemoveFile={handleBeforeRemoveFile}
      server={{
        url: CONFIG.API_BASEPATH + '/FileStorage/UploadFile',
        headers: { Authorization: `Bearer ${jwt}`, UploadAction: 'Rename' }
      }}
      onprocessfile={handleProcessFile}
      labelFileProcessingError={(error: any) => getError(error.code)}
    />
  );

  if (!showGalleryButton) {
    return pond;
  }

  return (
    <Stack spacing={1.25}>
      <Box sx={{ '& .filepond--root': { mb: 0 } }}>{pond}</Box>
      <Button
        type="button"
        variant="outlined"
        color="primary"
        size="small"
        fullWidth
        startIcon={<PhotoLibraryOutlined fontSize="small" />}
        onClick={() => setGalleryOpen(true)}
        sx={{ borderRadius: 2, fontWeight: 600 }}
      >
        {t('buttons.fileStorage.selectFromGallery')}
      </Button>
      <FileStoragePickerDialog
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onSelect={handleGallerySelect}
        allowMultiple={allowMultiple}
        selectedIds={currentSelectedIds}
      />
    </Stack>
  );
}
