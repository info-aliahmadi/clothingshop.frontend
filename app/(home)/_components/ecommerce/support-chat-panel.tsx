'use client';

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {useSession} from 'next-auth/react';
import {Loader2, MessageSquare, Send} from 'lucide-react';

import {Button} from '../ui/button';
import {Label} from '../ui/label';
import {Textarea} from '../ui/textarea';
import ContactService from '../../_services/ContactService';
import {UserMessageItem} from '../../_types/ContactMessagePayload';
import CONFIG from '@root/config';
import {showDistanceToNow} from '@root/utils/DateViewer';
import {useUnreadMessages} from '../../_hooks/use-unread-messages';
import {ChatMessageAttachments} from './chat-message-attachments';
import {INPUT_LIMITS} from '../../_lib/input-limits';

const TOPIC_KEYS = [
  'order',
  'product',
  'payment',
  'shipping',
  'account',
  'other',
] as const;

function messageTime(msg: UserMessageItem) {
  return msg.registerDate ? new Date(msg.registerDate).getTime() : 0;
}

/** Backend still requires Subject — derive it so the user does not enter one. */
function buildSubject(knowing: string, content: string, fallback: string) {
  if (knowing.trim()) return knowing.trim().slice(0, 250);
  const plain = content.trim().replace(/\s+/g, ' ');
  if (!plain) return fallback;
  return plain.length > 60 ? `${plain.slice(0, 57)}…` : plain;
}

const emptyPage = {pageIndex: 0, pageSize: 50, addFilter: () => undefined};

type SupportChatPanelProps = {
  /** When false, skip loading (e.g. widget closed) */
  active?: boolean;
  /** Compact layout for floating widget */
  compact?: boolean;
  idPrefix?: string;
  className?: string;
  headerExtra?: React.ReactNode;
};

export function SupportChatPanel({
  active = true,
  compact = false,
  idPrefix = 'chat',
  className = '',
  headerExtra,
}: SupportChatPanelProps) {
  const t = useTranslations('homepage.contact');
  const {data: session} = useSession();
  const jwt = session?.user?.accessToken;
  const {refreshUnread, setUnreadCount} = useUnreadMessages();

  const [content, setContent] = useState('');
  const [knowing, setKnowing] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeline, setTimeline] = useState<UserMessageItem[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const locale = session?.user?.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;

  const loadMessages = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const service = new ContactService(jwt);
      const [inboxRes, sentRes] = await Promise.all([
        service.getMyInboxMessages(emptyPage as any),
        service.getMySentMessages(emptyPage as any),
      ]);

      const inboxItems: UserMessageItem[] =
        inboxRes.succeeded && inboxRes.data?.items
          ? inboxRes.data.items.map((m) => ({...m, direction: 'inbox' as const}))
          : [];
      const sentItems: UserMessageItem[] =
        sentRes.succeeded && sentRes.data?.items
          ? sentRes.data.items.map((m) => ({...m, direction: 'sent' as const}))
          : [];

      const merged = [...inboxItems, ...sentItems].sort(
        (a, b) => messageTime(a) - messageTime(b),
      );
      setTimeline(merged);

      const unread = inboxItems.filter((m) => m.toUser?.isRead === false);
      if (unread.length > 0) {
        await Promise.allSettled(unread.map((m) => service.readMyMessage(m.id)));
        setTimeline((prev) =>
          prev.map((m) =>
            m.direction === 'inbox'
              ? {...m, toUser: {...m.toUser, isRead: true}}
              : m,
          ),
        );
        setUnreadCount(0);
        refreshUnread();
      }
    } catch {
      setTimeline([]);
    } finally {
      setLoading(false);
    }
  }, [jwt, refreshUnread, setUnreadCount]);

  useEffect(() => {
    if (active && jwt) {
      loadMessages();
    }
  }, [active, jwt, loadMessages]);

  useEffect(() => {
    if (active && !loading) {
      bottomRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [active, loading, timeline.length]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!content.trim()) next.content = t('required');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jwt || !validate()) return;

    setSubmitting(true);
    try {
      const service = new ContactService(jwt);
      const res = await service.sendMyRequestMessage({
        subject: buildSubject(knowing, content, t('chatTitle')),
        content: content.trim(),
        knowing: knowing || undefined,
      });

      if (res.succeeded) {
        toast.success(t('ticketSuccess'));
        setContent('');
        setKnowing('');
        await loadMessages();
      } else {
        toast.error(res.message || t('error'));
      }
    } catch {
      toast.error(t('error'));
    } finally {
      setSubmitting(false);
    }
  };

  const hasMessages = useMemo(() => timeline.length > 0, [timeline.length]);

  return (
    <div
      className={`bg-ecommerce-surface border border-ecommerce-border rounded-2xl overflow-hidden flex flex-col ${
        compact ? 'h-full min-h-0' : 'min-h-[520px] max-h-[70vh]'
      } ${className}`}
    >
      <div
        className={`border-b border-ecommerce-border shrink-0 flex items-start justify-between gap-2 ${
          compact ? 'px-3 py-2' : 'px-4 py-3 sm:px-5'
        }`}
      >
        <div className="min-w-0">
          <h3
            className={`font-semibold text-ecommerce-text-primary flex items-center gap-2 ${
              compact ? 'text-xs' : 'text-base'
            }`}
          >
            <MessageSquare
              className={`text-ecommerce-red shrink-0 ${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'}`}
            />
            {t('chatTitle')}
          </h3>
          {!compact && (
            <p className="text-xs text-ecommerce-text-muted mt-1">{t('chatDescription')}</p>
          )}
        </div>
        {headerExtra}
      </div>

      <div
        className={`flex-1 overflow-y-auto bg-gradient-to-b from-ecommerce-surface-hover/30 to-transparent min-h-0 ${
          compact ? 'space-y-2 p-2' : 'space-y-2.5 p-3 sm:p-4'
        }`}
      >
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 text-ecommerce-red animate-spin" />
          </div>
        ) : !hasMessages ? (
          <div className="text-center py-12">
            <MessageSquare className="w-10 h-10 text-ecommerce-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-xs font-medium text-ecommerce-text-primary">{t('noChat')}</p>
            <p className="text-[11px] text-ecommerce-text-muted mt-1">{t('noChatDesc')}</p>
          </div>
        ) : (
          timeline.map((msg) => {
            const isSent = msg.direction === 'sent';
            const fromLabel = isSent
              ? t('you')
              : msg.fromUser?.name ||
                msg.fromUser?.userName ||
                t('supportTeam');

            return (
              <div
                key={`${msg.direction}-${msg.id}`}
                className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${
                  isSent ? 'ms-auto items-end' : 'me-auto items-start'
                }`}
              >
                <span className="text-[10px] text-ecommerce-text-muted mb-1 px-1">
                  {fromLabel}
                  {msg.registerDate
                    ? ` · ${showDistanceToNow(locale, new Date(msg.registerDate))}`
                    : ''}
                </span>
                <div
                  className={`rounded-[16px] rounded-ss-[16px] rounded-se-[16px] text-xs shadow-sm ${
                    compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                  } ${
                    isSent
                      ? 'bg-ecommerce-red text-white rounded-ee-[4px] rounded-es-[16px]'
                      : 'bg-white dark:bg-ecommerce-surface border border-ecommerce-border text-ecommerce-text-primary rounded-ee-[16px] rounded-es-[4px]'
                  }`}
                >
                  {msg.content ? (
                    <div
                      className={`prose prose-sm max-w-none text-xs leading-snug break-words [&_p]:my-0 [&_p]:text-xs [&_p+p]:mt-1.5 [&_ul]:my-1 [&_ol]:my-1 [&_li]:my-0.5 [&_li]:text-xs [&_img]:max-w-full [&_img]:rounded-lg [&_.ql-align-right]:text-right [&_.ql-align-left]:text-left [&_.ql-align-center]:text-center [&_.ql-direction-rtl]:rtl [&_.ql-direction-rtl]:text-right [&_.ql-direction-ltr]:ltr ${
                        isSent
                          ? 'prose-invert text-white/95 [&_a]:text-white'
                          : 'dark:prose-invert text-ecommerce-text-secondary [&_a]:text-ecommerce-red'
                      }`}
                      dangerouslySetInnerHTML={{__html: msg.content}}
                    />
                  ) : null}
                  {(msg.haveAttachment ||
                    (msg.attachments && msg.attachments.length > 0)) && (
                    <ChatMessageAttachments
                      messageId={msg.id}
                      onPrimary={isSent}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div
        className={`border-t border-ecommerce-border shrink-0 bg-ecommerce-surface ${
          compact ? 'p-2' : 'p-3 sm:p-4'
        }`}
      >
        <form onSubmit={handleSubmit} className="space-y-2" noValidate>
          <div>
            <select
              id={`${idPrefix}-topic`}
              value={knowing}
              onChange={(e) => setKnowing(e.target.value)}
              className={`flex w-full rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover px-3 text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${
                compact ? 'h-9' : 'h-10'
              }`}
            >
              <option value="">{t('topicPlaceholder')}</option>
              {TOPIC_KEYS.map((key) => (
                <option key={key} value={t(`topicOptions.${key}`)}>
                  {t(`topicOptions.${key}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1 space-y-1">
              <Textarea
                id={`${idPrefix}-content`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={compact ? 2 : 3}
                maxLength={INPUT_LIMITS.messageContent}
                className={`rounded-xl bg-ecommerce-surface-hover border-ecommerce-border text-xs ${
                  compact ? 'min-h-[64px]' : 'min-h-[88px]'
                } ${errors.content ? 'border-red-500' : ''}`}
                placeholder={t('chatPlaceholder')}
              />
              <p className="text-[10px] text-ecommerce-text-muted text-end leading-none">
                {content.length}/{INPUT_LIMITS.messageContent}
              </p>
              {errors.content && (
                <p className="text-[11px] text-red-500">{errors.content}</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className={`shrink-0 rounded-xl bg-ecommerce-red hover:bg-ecommerce-red/90 text-white p-0 ${
                compact ? 'h-10 w-10' : 'h-11 w-11'
              }`}
              aria-label={t('submit')}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
