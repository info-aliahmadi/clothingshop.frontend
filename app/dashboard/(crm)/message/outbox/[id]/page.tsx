'use client'

import React, { useEffect, useState } from 'react';
import MessageService from '@dashboard/(crm)/_service/MessageService';
import ViewMessage from '@dashboard/(crm)/_components/Message/ViewMessage';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import MessageModel from '../../../_types/MessageModel';
import MessageLoading from './loading';

export default function ViewOutboxMessage({ params }: { readonly params: Promise<{ id: number }> }) {
  const t = useTranslations("");
  const { id } = React.use(params);

  const { data: session } = useSession();
  const jwt = session?.accessToken;

  let messageService = new MessageService(jwt ?? '');
  const [message, setMessage] = useState<MessageModel>();
  const [isLoading, setIsLoading] = useState(true);

  const loadMessage = () => {
    setIsLoading(true);
    messageService.getMessageByIdForSender(id).then((result) => {
      setMessage(result.data);
    }).finally(() => setIsLoading(false));
  };
  useEffect(() => {
    if (id > 0) loadMessage();
  }, [id]);

  if (isLoading) return <MessageLoading />;
  return message && <ViewMessage fromPage={'outbox'} message={message} />
}
