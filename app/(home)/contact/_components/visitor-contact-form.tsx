'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {Loader2, Send} from 'lucide-react';
import {useSession} from 'next-auth/react';

import {Button} from '@(home)/_components/ui/button';
import {Input} from '@(home)/_components/ui/input';
import {Label} from '@(home)/_components/ui/label';
import {Textarea} from '@(home)/_components/ui/textarea';
import ContactService from '@(home)/_services/ContactService';
import {INPUT_LIMITS} from '@(home)/_lib/input-limits';

const KNOWING_KEYS = [
  'search',
  'instagram',
  'friend',
  'ads',
  'other',
] as const;

export function VisitorContactForm() {
  const t = useTranslations('homepage.contact');
  const {data: session} = useSession();

  const [name, setName] = useState('');
  const [family, setFamily] = useState('');
  const [email, setEmail] = useState('');
  const [knowing, setKnowing] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (prefilled || !session?.user) return;
    const fullName = session.user.name?.trim() ?? '';
    const parts = fullName ? fullName.split(/\s+/) : [];
    setName(parts[0] ?? '');
    setFamily(parts.slice(1).join(' ') || '');
    setEmail(session.user.email ?? '');
    setPrefilled(true);
  }, [session, prefilled]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t('required');
    if (!email.trim()) next.email = t('required');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = t('invalidEmail');
    }
    if (!subject.trim()) next.subject = t('required');
    if (!content.trim()) next.content = t('required');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const service = new ContactService();
      const res = await service.sendContactMessage({
        name: name.trim(),
        family: family.trim() || '-',
        email: email.trim(),
        knowing: knowing || undefined,
        subject: subject.trim(),
        content: content.trim(),
      });

      if (res.succeeded) {
        toast.success(t('success'));
        setSubject('');
        setContent('');
        setKnowing('');
        if (!session) {
          setName('');
          setFamily('');
          setEmail('');
        }
      } else {
        toast.error(res.message || t('error'));
      }
    } catch {
      toast.error(t('error'));
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass = (key: string) =>
    `h-11 rounded-xl bg-ecommerce-surface-hover border-ecommerce-border text-sm ${
      errors[key] ? 'border-red-500 focus-visible:ring-red-500/20' : ''
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name" className="text-xs font-medium text-ecommerce-text-secondary">
            {t('name')}
          </Label>
          <Input
            id="contact-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass('name')}
            autoComplete="given-name"
            maxLength={INPUT_LIMITS.contactName}
          />
          {errors.name && <p className="text-[11px] text-red-500">{errors.name}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-family" className="text-xs font-medium text-ecommerce-text-secondary">
            {t('family')}
          </Label>
          <Input
            id="contact-family"
            value={family}
            onChange={(e) => setFamily(e.target.value)}
            className={fieldClass('family')}
            autoComplete="family-name"
            maxLength={INPUT_LIMITS.contactFamily}
          />
          {errors.family && <p className="text-[11px] text-red-500">{errors.family}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-email" className="text-xs font-medium text-ecommerce-text-secondary">
          {t('email')}
        </Label>
        <Input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={fieldClass('email')}
          autoComplete="email"
          maxLength={INPUT_LIMITS.messageEmail}
        />
        {errors.email && <p className="text-[11px] text-red-500">{errors.email}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-knowing" className="text-xs font-medium text-ecommerce-text-secondary">
          {t('knowing')}
        </Label>
        <select
          id="contact-knowing"
          value={knowing}
          onChange={(e) => setKnowing(e.target.value)}
          className="flex h-11 w-full rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="">{t('knowingPlaceholder')}</option>
          {KNOWING_KEYS.map((key) => (
            <option key={key} value={t(`knowingOptions.${key}`)}>
              {t(`knowingOptions.${key}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-subject" className="text-xs font-medium text-ecommerce-text-secondary">
          {t('subject')}
        </Label>
        <Input
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={fieldClass('subject')}
          maxLength={INPUT_LIMITS.messageSubject}
        />
        {errors.subject && <p className="text-[11px] text-red-500">{errors.subject}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-content" className="text-xs font-medium text-ecommerce-text-secondary">
          {t('message')}
        </Label>
        <Textarea
          id="contact-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          maxLength={INPUT_LIMITS.messageContent}
          className={`rounded-xl bg-ecommerce-surface-hover border-ecommerce-border text-sm min-h-28 ${
            errors.content ? 'border-red-500' : ''
          }`}
        />
        <p className="text-[10px] text-ecommerce-text-muted text-end">
          {content.length}/{INPUT_LIMITS.messageContent}
        </p>
        {errors.content && <p className="text-[11px] text-red-500">{errors.content}</p>}
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto h-11 rounded-xl bg-ecommerce-red hover:bg-ecommerce-red/90 text-white gap-2"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        {submitting ? t('sending') : t('submit')}
      </Button>
    </form>
  );
}
