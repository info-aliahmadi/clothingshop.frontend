// material-ui
import { Chip, Link as MuiLink } from '@mui/material';
import NextLink from 'next/link';

// project import
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import { AttachFile } from '@mui/icons-material';
import Notify from '@dashboard/_components/@extended/Notify';
import MessageService from '@dashboard/(crm)/_service/MessageService';
import { MessageTypes } from './MessageType';
import { useSession } from 'next-auth/react';
import { MRT_Column } from '@root/app/types/MRT_Column';
import { MRT_Row } from 'material-react-table';

import MessageModel from '../../_types/MessageModel';
import GridDataBound from '@root/app/types/GridDataBound';

function MessagesPublicInboxDataGrid() {
  const t = useTranslations("");
  const { data: session } = useSession();
  const jwt = session?.accessToken;

  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [notify, setNotify] = useState<NotifyProps>({ open: false });

  const fieldsName = 'fields.message.messageInbox.';

  const columns = useMemo<MRT_Column<MessageModel>[]>(
    () => [
      {
        accessorKey: 'messageType',
        header: t(fieldsName + 'messageType.messageType'),
        enableClickToCopy: true,
        type: 'number',
        enableResizing: true,
        size: 50,
        filterVariant: 'select',
        filterSelectOptions: MessageTypes.filter((x) => x.id == 1).map((a) => ({
          value: a.id,
          text: t('fields.message.messageInbox.messageType.' + a.title)
        })),
        Cell: () => (
          <Chip color="success" label={t(fieldsName + 'messageType.public')} sx={{ borderRadius: '16px' }} variant="filled" size="medium" />
        )
      },
      {
        accessorKey: 'subject',
        header: t(fieldsName + 'subject'),
        enableClickToCopy: false,
        type: 'string',
        enableResizing: true,
        Cell: ({ renderedCellValue, row }: { renderedCellValue: ReactNode; row: MRT_Row<MessageModel> }) => (
          <MuiLink component={NextLink} href={'/dashboard/message/inbox/' + row.original.id} underline="none" variant="subtitle1">
            {renderedCellValue}
            {row.original.haveAttachment && <AttachFile fontSize="medium" sx={{ verticalAlign: 'middle' }} />}
          </MuiLink>
        )
      },
      {
        accessorKey: 'fromUser',
        header: t(fieldsName + 'fromUser'),
        enableClickToCopy: false,
        type: 'string',
        enableResizing: true,
        maxSize: 100,
        Cell: ({ renderedCellValue, row }: { renderedCellValue: ReactNode; row: MRT_Row<MessageModel> }) => (
          <MuiLink
            component={NextLink}
            href={'/dashboard/message/inbox/' + row.original.id}
            underline="none"
            title={row.original.fromUser?.email}
            variant="subtitle1"
          >
            {row.original.fromUser?.name}
          </MuiLink>
        )
      },
      {
        accessorKey: 'registerDate',
        header: t(fieldsName + 'registerDate'),
        type: 'dateTime',
        maxSize: 60
      }
    ],
    [t]
  );

  const handleMessageList = useCallback(async (filters: GridDataBound) => {
    const service = new MessageService(jwt ?? '');
    return await service.getPublicInboxMessages(filters);
  }, [jwt]);

  return (
    <>
      <Notify notify={notify} setNotify={setNotify}></Notify>
      <MaterialTable refetch={refetch} columns={columns} dataApi={handleMessageList} defaultDensity="compact" enableRowActions={false} />
    </>
  );
}

export default MessagesPublicInboxDataGrid;
