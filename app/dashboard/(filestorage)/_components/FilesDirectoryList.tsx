'use client'
import { Avatar, List, ListItemAvatar, ListItemButton, ListItemText, Skeleton, Stack } from '@mui/material';

// project import
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Folder } from '@mui/icons-material';
import { fileSizeViewer } from '@root/utils/fileSizeViewer';
import Notify from '@dashboard/_components/@extended/Notify';
import MainCard from '@dashboard/_components/MainCard';
import FileStorageService from '@dashboard/(filestorage)/_service/FileStorageService';
import { useSession } from 'next-auth/react';

import DirectoryModel from '../_types/DirectoryModel';
import { Capitalize } from '@root/utils/StringViewer';
// ===============================|| COLOR BOX ||=============================== //

function FilesCategoryList() {
  const t = useTranslations("");
  const { data: session, status } = useSession();
  const jwt = session?.accessToken;

  const [directories, setDirectories] = useState<DirectoryModel[]>([]);
  const [loading, setLoading] = useState(true);

  const [notify, setNotify] = useState<NotifyProps>({ open: false });

  let fileStorageService = new FileStorageService(jwt ?? '');

  const loadDirectories = () => {
    setLoading(true);
    fileStorageService
      .getDirectoriesList()
      .then((result) => {
        setDirectories(result.data ?? []);
      })
      .catch((error) => {
        setNotify({ open: true, type: 'error', description: error });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (status === 'loading') return;
    loadDirectories();
  }, [status, jwt]);

  return (
    <>
      <Notify notify={notify} setNotify={setNotify}></Notify>
      <MainCard title={t('pages.cards.filesDirectory')}>
        {loading || status === 'loading' ? (
          <Stack spacing={1.5} sx={{ width: '100%', maxWidth: 360, py: 0.5 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Stack key={i} direction="row" spacing={2} sx={{ alignItems: 'center', px: 1, py: 0.75 }}>
                <Skeleton animation="wave" variant="circular" width={40} height={40} />
                <Stack spacing={0.5}>
                  <Skeleton animation="wave" variant="text" width={130} height={20} />
                  <Skeleton animation="wave" variant="text" width={160} height={16} />
                </Stack>
              </Stack>
            ))}
          </Stack>
        ) : (
          <List sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
            {directories.map((directory) => (
              <ListItemButton key={'dir-' + directory.directoryName} href={'/dashboard/filestorage/files-list/' + directory.directoryName}>
                <ListItemAvatar>
                  <Avatar>
                    <Folder />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={Capitalize(directory.directoryName)}
                  secondary={
                    directory.filesCount +
                    ' ' +
                    (directory.filesCount > 1 ? t('fields.fileStorage.files') : t('fields.fileStorage.file')) +
                    ' / ' +
                    fileSizeViewer(directory.directorySize, true)
                  }
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </MainCard>
    </>
  );
}

export default FilesCategoryList;
