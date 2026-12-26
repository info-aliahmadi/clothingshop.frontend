import Link from 'next/link';
import {cn} from '@root/app/(home)/_lib/utils';
import CONFIG from '@root/config';

type BrandLogoProps = {
  href?: string;
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  showWordmark?: boolean;
  /** light headers vs dark footers */
  variant?: 'light' | 'dark';
};

export default function BrandLogo({
  href = '/',
  className,
  markClassName,
  wordmarkClassName,
  showWordmark = true,
  variant = 'light',
}: BrandLogoProps) {
  const wordmarkColor =
    variant === 'dark' ? 'text-white' : 'text-[#1B2F5B] dark:text-white';

  const content = (
    <>
      <img
        src="/images/clothshop.svg"
        alt={showWordmark ? '' : CONFIG.APP_NAME}
        width={36}
        height={36}
        className={cn('w-9 h-9 shrink-0 object-contain', markClassName)}
      />
      {showWordmark && (
        <span className={cn('font-qilka text-[25px] leading-none', wordmarkClassName)}>
          <span className={wordmarkColor}>{CONFIG.APP_NAME}</span>
        </span>
      )}
    </>
  );

  if (!href) {
    return (
      <span className={cn('inline-flex items-center gap-2.5 shrink-0', className)}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn('inline-flex items-center gap-2.5 shrink-0 group', className)}
      aria-label={CONFIG.APP_NAME}>
      {content}
    </Link>
  );
}
