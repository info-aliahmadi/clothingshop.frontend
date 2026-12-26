'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import StorageIcon from '@mui/icons-material/Storage';
import AddIcon from '@mui/icons-material/Add';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { useLocale, useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { MRT_Row } from 'material-react-table';

import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import Notify from '@dashboard/_components/@extended/Notify';
import { DateTimeViewer, showDistanceToNow } from '@root/utils/DateViewer';
import { MRT_Column } from '@root/app/types/MRT_Column';
import DatabaseBackupService from '../../_service/DatabaseBackupService';
import DatabaseBackupModel, {
  BackupScheduleInterval,
  DatabaseBackupScheduleModel,
} from '../../_types/DatabaseBackupModel';
import DeleteDatabaseBackup from './DeleteDatabaseBackup';
import DatabaseBackupLoading from '../../database-backup/loading';

function formatBytes(bytes?: number | string): string {
  if (bytes === undefined || bytes === null || bytes === '') return '-';
  const num = typeof bytes === 'string' ? parseFloat(bytes) : bytes;
  if (isNaN(num) || num <= 0) return typeof bytes === 'string' ? bytes : '-';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(num) / Math.log(1024));
  const formatted = (num / Math.pow(1024, i)).toFixed(2);
  return `${formatted} ${units[i] || 'B'}`;
}

export default function DatabaseBackupDataGrid() {
  const t = useTranslations('');
  const locale = useLocale();
  const { data: session, status } = useSession();
  const jwt = session?.accessToken;
  const backupService = useMemo(() => new DatabaseBackupService(jwt ?? ''), [jwt]);

  const [data, setData] = useState<DatabaseBackupModel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [creating, setCreating] = useState<boolean>(false);
  const [downloadingId, setDownloadingId] = useState<string | number | null>(null);
  const [openDelete, setOpenDelete] = useState<boolean>(false);
  const [selectedBackup, setSelectedBackup] = useState<DatabaseBackupModel | undefined>();
  const [notify, setNotify] = useState<NotifyProps>({ open: false });

  // Scheduler state
  const [schedule, setSchedule] = useState<DatabaseBackupScheduleModel>({
    isEnabled: false,
    interval: BackupScheduleInterval.Daily,
  });
  const [loadingSchedule, setLoadingSchedule] = useState<boolean>(true);
  const [savingSchedule, setSavingSchedule] = useState<boolean>(false);

  const loadBackups = useCallback(async () => {
    setLoading(true);
    try {
      const result = await backupService.getBackups();
      if (result?.succeeded && Array.isArray(result.data)) {
        setData(result.data);
      } else if (Array.isArray(result)) {
        setData(result as any);
      } else {
        setData([]);
      }
    } catch (error: any) {
      setNotify({
        open: true,
        type: 'error',
        description: error?.message || String(error),
      });
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [backupService]);

  const loadSchedule = useCallback(async () => {
    setLoadingSchedule(true);
    try {
      const res = await backupService.getSchedule();
      if (res?.succeeded && res.data) {
        setSchedule(res.data);
      }
    } catch (error: any) {
      // ignore or show notification
    } finally {
      setLoadingSchedule(false);
    }
  }, [backupService]);

  useEffect(() => {
    if (status === 'loading') return;
    loadBackups().finally(() => setInitialLoading(false));
    loadSchedule();
  }, [status, loadBackups, loadSchedule]);

  const handleToggleSchedule = async (newEnabled: boolean) => {
    const updated: DatabaseBackupScheduleModel = {
      ...schedule,
      isEnabled: newEnabled,
    };
    setSchedule(updated);
    setSavingSchedule(true);
    try {
      const res = await backupService.updateSchedule(updated);
      if (res?.succeeded && res.data) {
        setSchedule(res.data);
        setNotify({
          open: true,
          description: newEnabled
            ? t('pages.databaseBackup.schedule.enabledSuccess')
            : t('pages.databaseBackup.schedule.disabledSuccess'),
        });
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res?.message || t('pages.databaseBackup.schedule.saveError'),
        });
      }
    } catch (err: any) {
      setNotify({
        open: true,
        type: 'error',
        description: err?.message || String(err),
      });
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleIntervalChange = async (newInterval: BackupScheduleInterval) => {
    const updated: DatabaseBackupScheduleModel = {
      ...schedule,
      interval: newInterval,
    };
    setSchedule(updated);
    setSavingSchedule(true);
    try {
      const res = await backupService.updateSchedule(updated);
      if (res?.succeeded && res.data) {
        setSchedule(res.data);
        setNotify({
          open: true,
          description: t('pages.databaseBackup.schedule.updatedSuccess'),
        });
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res?.message || t('pages.databaseBackup.schedule.saveError'),
        });
      }
    } catch (err: any) {
      setNotify({
        open: true,
        type: 'error',
        description: err?.message || String(err),
      });
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleCreateBackup = async () => {
    setCreating(true);
    try {
      const result = await backupService.createBackup();
      if (result?.succeeded ?? true) {
        setNotify({
          open: true,
          description: t('pages.databaseBackup.createSuccess'),
        });
        await loadBackups();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: result?.message || t('pages.databaseBackup.createError'),
        });
      }
    } catch (error: any) {
      setNotify({
        open: true,
        type: 'error',
        description: error?.message || String(error),
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (backup: DatabaseBackupModel) => {
    setDownloadingId(backup.id);
    try {
      await backupService.downloadBackup(backup.id, backup.fileName);
      setNotify({
        open: true,
        description: t('pages.databaseBackup.downloadStarted'),
      });
    } catch (error: any) {
      setNotify({
        open: true,
        type: 'error',
        description: error?.message || String(error),
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteClick = (backup: DatabaseBackupModel) => {
    setSelectedBackup(backup);
    setOpenDelete(true);
  };

  const columns = useMemo<MRT_Column<DatabaseBackupModel>[]>(
    () => [
      {
        accessorKey: 'fileName',
        header: t('fields.databaseBackup.fileName'),
        type: 'string',
        size: 260,
        enableClickToCopy: true,
        Cell: ({ row }: { row: MRT_Row<DatabaseBackupModel> }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StorageIcon fontSize="small" sx={{ color: 'primary.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {row.original.fileName}
            </Typography>
          </Box>
        ),
      },
      {
        accessorKey: 'fileSize',
        header: t('fields.databaseBackup.fileSize'),
        type: 'string',
        size: 140,
        Cell: ({ row }: { row: MRT_Row<DatabaseBackupModel> }) => (
          <Typography variant="body2">
            {typeof row.original.fileSize === 'string' &&
            isNaN(Number(row.original.fileSize))
              ? row.original.fileSize
              : formatBytes(row.original.fileSizeBytes ?? row.original.fileSize)}
          </Typography>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: t('fields.databaseBackup.createdAt'),
        type: 'date',
        size: 220,
        Cell: ({ row }: { row: MRT_Row<DatabaseBackupModel> }) => {
          const rawDate = row.original.createdAt;
          if (!rawDate) return <Typography variant="body2">-</Typography>;
          const dateObj = typeof rawDate === 'string' ? new Date(rawDate) : rawDate;
          const formatted = DateTimeViewer(locale, dateObj);
          const distance = showDistanceToNow(locale, dateObj);

          return (
            <Box>
              <Typography variant="body2">
                {formatted || '-'}
              </Typography>
              {distance && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {distance}
                </Typography>
              )}
            </Box>
          );
        },
      },
      {
        accessorKey: 'creatorName',
        header: t('fields.databaseBackup.creator'),
        type: 'string',
        size: 140,
        Cell: ({ row }: { row: MRT_Row<DatabaseBackupModel> }) => (
          <Typography variant="body2">
            {row.original.creatorName || '-'}
          </Typography>
        ),
      },
    ],
    [locale, t],
  );

  const ActionButtons = useCallback(
    ({ row }: { row: MRT_Row<DatabaseBackupModel> }) => {
      const isDownloading = downloadingId === row.original.id;
      return (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip arrow placement="top-start" title={t('buttons.databaseBackup.download')}>
            <span>
              <IconButton
                color="primary"
                onClick={() => handleDownload(row.original)}
                disabled={isDownloading}
                size="small"
              >
                {isDownloading ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <CloudDownloadIcon />
                )}
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip arrow placement="top-start" title={t('buttons.databaseBackup.delete')}>
            <IconButton
              color="error"
              onClick={() => handleDeleteClick(row.original)}
              size="small"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      );
    },
    [downloadingId, t],
  );

  const AddRow = useCallback(
    () => (
      <Button
        color="primary"
        variant="contained"
        onClick={handleCreateBackup}
        disabled={creating}
        startIcon={
          creating ? (
            <CircularProgress size={18} color="inherit" />
          ) : (
            <AddIcon />
          )
        }
      >
        {creating
          ? t('buttons.databaseBackup.creating')
          : t('buttons.databaseBackup.create')}
      </Button>
    ),
    [creating, handleCreateBackup, t]
  );

  if (initialLoading || status === 'loading') {
    return <DatabaseBackupLoading />;
  }

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />

      {/* Automated Scheduler Card */}
      <MainCard  sx={{ mb: 3 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: schedule.isEnabled ? 'primary.lighter' : 'action.hover',
                  color: schedule.isEnabled ? 'primary.main' : 'text.secondary',
                }}
              >
                <ScheduleIcon />
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {t('pages.databaseBackup.schedule.title')}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {t('pages.databaseBackup.schedule.description')}
                </Typography>
              </Box>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: { xs: 'flex-start', sm: 'flex-end' },
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={schedule.isEnabled}
                    disabled={loadingSchedule || savingSchedule}
                    onChange={(e) => handleToggleSchedule(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {schedule.isEnabled
                      ? t('pages.databaseBackup.schedule.enabled')
                      : t('pages.databaseBackup.schedule.disabled')}
                  </Typography>
                }
              />

              <FormControl size="small" sx={{ minWidth: 150 }}>
                <Select
                  value={schedule.interval}
                  disabled={!schedule.isEnabled || loadingSchedule || savingSchedule}
                  onChange={(e) => handleIntervalChange(Number(e.target.value) as BackupScheduleInterval)}
                  displayEmpty
                  sx={{ borderRadius: '8px' }}
                >
                  <MenuItem value={BackupScheduleInterval.Daily}>
                    {t('pages.databaseBackup.schedule.intervals.daily')}
                  </MenuItem>
                  <MenuItem value={BackupScheduleInterval.Every3Days}>
                    {t('pages.databaseBackup.schedule.intervals.every3Days')}
                  </MenuItem>
                  <MenuItem value={BackupScheduleInterval.Weekly}>
                    {t('pages.databaseBackup.schedule.intervals.weekly')}
                  </MenuItem>
                  <MenuItem value={BackupScheduleInterval.Monthly}>
                    {t('pages.databaseBackup.schedule.intervals.monthly')}
                  </MenuItem>
                </Select>
              </FormControl>

              {savingSchedule && <CircularProgress size={20} />}
            </Stack>
          </Grid>

          {schedule.isEnabled && schedule.nextRunUtc && (
            <Grid size={12}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', pt: 1 }}>
                <Chip
                  size="small"
                  variant="outlined"
                  color="info"
                  label={
                    t('pages.databaseBackup.schedule.nextRun') +
                    ': ' +
                    DateTimeViewer(locale, new Date(schedule.nextRunUtc))
                  }
                />
                {schedule.lastRunUtc && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t('pages.databaseBackup.schedule.lastRun')}:{' '}
                    {DateTimeViewer(locale, new Date(schedule.lastRunUtc))}
                  </Typography>
                )}
              </Stack>
            </Grid>
          )}
        </Grid>
      </MainCard>

      <MainCard title={<AddRow />}>
        <TableCard>
          <MaterialTable
            dataSet={data}
            columns={columns}
            enableRowActions
            defaultDensity="compact"
            renderRowActions={ActionButtons}
            enablePagination={data.length > 10}
            pageSize={10}
            displayColumnDefOptions={{
              'mrt-row-actions': {
                size: 110,
                minSize: 90,
                maxSize: 130,
              },
            }}
          />
        </TableCard>
      </MainCard>
      <DeleteDatabaseBackup
        backup={selectedBackup}
        open={openDelete}
        setOpen={setOpenDelete}
        refetch={loadBackups}
      />
    </>
  );
}
