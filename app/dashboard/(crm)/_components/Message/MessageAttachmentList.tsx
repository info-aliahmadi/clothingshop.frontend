'use client';

import {useEffect, useState} from 'react';
import {
  Box,
  CircularProgress,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import {Download, InsertDriveFile} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';

import FileStorageService from '@dashboard/(filestorage)/_service/FileStorageService';
import FileUploadModel from '@dashboard/(filestorage)/_types/FileUploadModel';
import {GetFile, GetImage} from '@root/app/(home)/_lib/utils';
import CONFIG from '@root/config';
import {fileSizeViewer} from '@root/utils/fileSizeViewer';

type MessageAttachmentListProps = {
  fileIds: number[];
  /** Contrast for sent (primary) bubbles */
  contrast?: 'default' | 'onPrimary';
};

/**
 * Read-only attachment list with download links for conversation bubbles.
 */
export default function MessageAttachmentList({
  fileIds,
  contrast = 'default',
}: Readonly<MessageAttachmentListProps>) {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const [files, setFiles] = useState<FileUploadModel[]>([]);
  const [loading, setLoading] = useState(false);

  const idsKey = fileIds.filter((id) => id > 0).join(',');

  useEffect(() => {
    const ids = idsKey
      ? idsKey.split(',').map((x) => Number(x)).filter((n) => n > 0)
      : [];
    if (!jwt || ids.length === 0) {
      setFiles([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    new FileStorageService(jwt)
      .getFilesInfoById(ids)
      .then((res) => {
        if (!cancelled) setFiles(res.data ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [jwt, idsKey]);

  if (!fileIds?.length) return null;

  const muted = contrast === 'onPrimary' ? 'rgba(255,255,255,0.85)' : 'text.secondary';
  const fg = contrast === 'onPrimary' ? 'primary.contrastText' : 'text.primary';
  const border =
    contrast === 'onPrimary' ? 'rgba(255,255,255,0.35)' : 'divider';
  const hoverBg =
    contrast === 'onPrimary' ? 'rgba(255,255,255,0.12)' : 'action.hover';

  if (loading) {
    return (
      <Box sx={{display: 'flex', justifyContent: 'center', py: 1}}>
        <CircularProgress size={18} color={contrast === 'onPrimary' ? 'inherit' : 'primary'} />
      </Box>
    );
  }

  if (!files.length) {
    return (
      <Typography variant="caption" sx={{color: muted}}>
        {t('fields.message.messageInbox.attachments')} ({fileIds.length})
      </Typography>
    );
  }

  return (
    <Stack spacing={0.75} sx={{mt: 0.5}}>
      {files.map((file) => {
        const url = GetFile(file);
        const isImage = CONFIG.IMAGES_EXTENSIONS.includes(file.extension);
        const thumb = isImage ? GetImage(file, true) : undefined;

        return (
          <Link
            key={file.id}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            underline="none"
            download={file.fileName}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1,
              py: 0.75,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: border,
              color: fg,
              bgcolor: 'transparent',
              transition: 'background-color 0.15s',
              '&:hover': {bgcolor: hoverBg},
            }}
          >
            {thumb ? (
              <Box
                component="img"
                src={thumb}
                alt={file.fileName}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1,
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
            ) : (
              <InsertDriveFile sx={{fontSize: 22, opacity: 0.85, flexShrink: 0}} />
            )}
            <Box sx={{minWidth: 0, flex: 1}}>
              <Typography variant="body2" noWrap sx={{fontWeight: 500, color: 'inherit'}}>
                {file.fileName}
              </Typography>
              <Typography variant="caption" sx={{color: muted}}>
                {fileSizeViewer(file.size, true)}
              </Typography>
            </Box>
            <Download sx={{fontSize: 18, opacity: 0.9, flexShrink: 0}} />
          </Link>
        );
      })}
    </Stack>
  );
}
