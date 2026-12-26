'use client';

import {useEffect, useState} from 'react';
import {Download, FileText, Loader2} from 'lucide-react';
import {useSession} from 'next-auth/react';

import ContactService from '../../_services/ContactService';
import {MessageAttachmentFile} from '../../_types/ContactMessagePayload';
import CONFIG from '@root/config';
import {fileSizeViewer} from '@root/utils/fileSizeViewer';

type ChatMessageAttachmentsProps = {
  messageId: number;
  /** Sent bubble (red) uses light-on-color styles */
  onPrimary?: boolean;
};

function fileUrl(file: MessageAttachmentFile) {
  const path = file.fullPath || `/${file.directory}/${file.fileName}`;
  return `${CONFIG.API_BASEPATH}${path}`;
}

function thumbUrl(file: MessageAttachmentFile) {
  const path =
    file.thumbnailFullPath ||
    (file.thumbnail ? `/${file.directory}/${file.thumbnail}` : null);
  return path ? `${CONFIG.API_BASEPATH}${path}` : null;
}

/**
 * Loads and renders downloadable attachments for a support-chat message.
 */
export function ChatMessageAttachments({
  messageId,
  onPrimary = false,
}: Readonly<ChatMessageAttachmentsProps>) {
  const {data: session} = useSession();
  const jwt = session?.user?.accessToken;
  const [files, setFiles] = useState<MessageAttachmentFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!jwt || messageId <= 0) {
      setFiles([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    new ContactService(jwt)
      .getMyMessageAttachments(messageId)
      .then((res) => {
        if (!cancelled) setFiles(res.succeeded ? res.data ?? [] : []);
      })
      .catch(() => {
        if (!cancelled) setFiles([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [jwt, messageId]);

  if (loading) {
    return (
      <div className="mt-2 flex justify-center py-1">
        <Loader2
          className={`w-4 h-4 animate-spin ${
            onPrimary ? 'text-white/80' : 'text-ecommerce-text-muted'
          }`}
        />
      </div>
    );
  }

  if (!files.length) return null;

  const border = onPrimary
    ? 'border-white/30 hover:bg-white/10'
    : 'border-ecommerce-border hover:bg-ecommerce-surface-hover';
  const text = onPrimary ? 'text-white' : 'text-ecommerce-text-primary';
  const muted = onPrimary ? 'text-white/75' : 'text-ecommerce-text-muted';

  return (
    <div className="mt-2.5 space-y-1.5">
      {files.map((file) => {
        const isImage = CONFIG.IMAGES_EXTENSIONS.includes(
          file.extension?.startsWith('.')
            ? file.extension
            : `.${file.extension}`,
        );
        const thumb = isImage ? thumbUrl(file) : null;
        const href = fileUrl(file);

        return (
          <a
            key={file.id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            download={file.fileName}
            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors ${border} ${text}`}
          >
            {thumb ? (
              <img
                src={thumb}
                alt={file.fileName}
                className="w-9 h-9 rounded-lg object-cover shrink-0"
              />
            ) : (
              <FileText className={`w-5 h-5 shrink-0 opacity-80 ${muted}`} />
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-medium truncate">
                {file.fileName}
              </span>
              <span className={`block text-[10px] ${muted}`}>
                {fileSizeViewer(file.size, true)}
              </span>
            </span>
            <Download className="w-4 h-4 shrink-0 opacity-90" />
          </a>
        );
      })}
    </div>
  );
}
