'use client'
import React, { useEffect, useState } from 'react';

import ViewEmailInbox from '@dashboard/(crm)/_components/Email/Inbox/ViewEmailInbox';
import EmailInboxService from '@dashboard/(crm)/_service/EmailInboxService';
import { useSession } from 'next-auth/react';
import EmailInboxModel from '../../../_types/EmailInboxModel';
import EmailInboxLoading from './loading';

export default function ViewInboxEmail({params}: { readonly params: Promise<{ id: number}> }) {
  const { id } = React.use(params);

  const { data: session } = useSession();
  const jwt = session?.accessToken;

  let emailInboxService = new EmailInboxService(jwt ?? '');
  const [emailInbox, setEmailInbox] = useState<EmailInboxModel>();
  const [isLoading, setIsLoading] = useState(true);

  const loadEmailInbox = () => {
    setIsLoading(true);
    emailInboxService.getEmailInboxById(id).then(async (result) => {
      setEmailInbox(result.data);
      const readResult = await emailInboxService.readEmailInbox(id);
      if (readResult?.succeeded) {
        setEmailInbox((prev) => (prev ? {...prev, isRead: true} : prev));
      }
    }).finally(() => setIsLoading(false));
  };
  useEffect(() => {
    if (id > 0) loadEmailInbox();
  }, [id]);

  if (isLoading) return <EmailInboxLoading />;
  return emailInbox ? <ViewEmailInbox emailInbox={emailInbox} /> : null;
}
