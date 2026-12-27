'use client';

import {useState, useCallback, useEffect} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {signIn} from 'next-auth/react';
import {
  Phone,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  Send,
  CheckCircle2,
} from 'lucide-react';
import {Button} from '@(home)/_components/ui/button';
import {Input} from '@(home)/_components/ui/input';
import {Label} from '@(home)/_components/ui/label';
import {Checkbox} from '@(home)/_components/ui/checkbox';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@(home)/_components/ui/tabs';
import {PhoneInput} from '@(home)/_components/shared/phone-input';
import {INPUT_LIMITS} from '@(home)/_lib/input-limits';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import Fetch from '@root/utils/Fetch';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';
import {parseCredentialAuthError} from '@root/utils/authCredentialError';
import CONFIG from '@root/config';

interface LoginFormProps {
  onLoginSuccess?: () => void;
  onError?: (msg: string) => void;
  onForgotPassword?: () => void;
  /** @deprecated Errors always show inline above the submit button */
  showInlineError?: boolean;
  idPrefix?: string;
  /** NextAuth redirect errors land on /login?error=AUTH_STATUS_… */
  initialError?: string | null;
}

export default function LoginForm({
  onLoginSuccess,
  onError,
  onForgotPassword,
  idPrefix = 'login',
  initialError = null,
}: LoginFormProps) {
  const t = useTranslations('homepage.auth.login');
  const phoneLoginEnabled = CONFIG.ENABLE_PHONE_LOGIN;
  const googleLoginEnabled = CONFIG.ENABLE_GOOGLE_LOGIN;

  // Shared state
  const [activeTab, setActiveTab] = useState<'email' | 'phone'>('email');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Email + password state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Phone + OTP state (kept for when ENABLE_PHONE_LOGIN is turned on)
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);

  const resetForm = useCallback(() => {
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setRememberMe(true);
    setPhone('');
    setOtpCode('');
    setOtpSent(false);
    setOtpSending(false);
    setOtpCountdown(0);
    setLoading(false);
    setGoogleLoading(false);
    setError(null);
  }, []);

  const handleError = useCallback(
    (msg: string) => {
      setError(msg);
      onError?.(msg);
    },
    [onError],
  );

  const handleGoogleLogin = useCallback(async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signIn('google', {callbackUrl: window.location.href});
    } catch {
      handleError(t('errorGoogle'));
      setGoogleLoading(false);
    }
  }, [handleError, t]);

  const mapLoginStatusMessage = useCallback(
    (
      status: ResultStatusEnum | null,
      fallbackKey: 'errorInvalid' | 'errorOtpInvalid' | 'errorGeneric' = 'errorInvalid',
    ) => {
      switch (status) {
        case ResultStatusEnum.NotFound:
          return t('errorUserNotFound');
        case ResultStatusEnum.IsNotAuthorized:
          return t('errorInvalid');
        case ResultStatusEnum.IsLockedOut:
          return t('errorLockedOut');
        case ResultStatusEnum.IsNotAllowed:
          return t('errorNotAllowed');
        case ResultStatusEnum.RequiresTwoFactor:
          return t('errorRequiresTwoFactor');
        case ResultStatusEnum.Failed:
        case ResultStatusEnum.ExceptionThrowed:
          return t('errorGeneric');
        default:
          return t(fallbackKey);
      }
    },
    [t],
  );

  useEffect(() => {
    if (!initialError) return;
    setError(
      mapLoginStatusMessage(
        parseCredentialAuthError(initialError),
        'errorInvalid',
      ),
    );
  }, [initialError, mapLoginStatusMessage]);

  const mapOtpSendError = useCallback(
    (response: AccountResult) => {
      if (response.errors?.length) {
        return response.errors[0];
      }
      switch (response.status) {
        case AccountStatusEnum.PhoneNotFound:
          return t('errorPhoneNotFound');
        case AccountStatusEnum.IsLockedOut:
          return t('errorLockedOut');
        case AccountStatusEnum.IsNotAllowed:
          return t('errorNotAllowed');
        case AccountStatusEnum.InvalidCode:
          return t('errorOtpInvalid');
        default:
          return response.message || t('errorOtpSend');
      }
    },
    [t],
  );

  // ── Email + Password login ──
  const handleEmailLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!email.trim()) {
        handleError(t('errorEmail'));
        return;
      }
      if (!password || password.length < 4) {
        handleError(t('errorInvalid'));
        return;
      }

      setLoading(true);
      try {
        const result = await signIn('credentials', {
          redirect: false,
          username: email,
          password,
          rememberMe: String(rememberMe),
        });

        if (result?.error) {
          handleError(
            mapLoginStatusMessage(
              parseCredentialAuthError(result.error),
              'errorInvalid',
            ),
          );
          return;
        }

        toast.success(t('success'));
        resetForm();
        onLoginSuccess?.();
      } catch {
        handleError(t('errorGeneric'));
      } finally {
        setLoading(false);
      }
    },
    [
      email,
      password,
      rememberMe,
      t,
      handleError,
      mapLoginStatusMessage,
      onLoginSuccess,
      resetForm,
    ],
  );

  // ── Phone OTP: send code ──
  const handleSendOtp = useCallback(async () => {
    if (!phoneLoginEnabled) return;

    if (!phone.trim()) {
      handleError(t('errorPhone'));
      return;
    }

    setOtpSending(true);
    setError(null);
    try {
      const config: RequestInit = {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      };

      const response = await Fetch.Post<AccountResult>(
        CONFIG.AUTH_BASE_PATH + '/send-otp',
        {phoneNumber: phone},
        config,
      );

      // Backend sets Status = OtpSent on success (Succeeded may be false)
      const otpSentOk =
        response.status === AccountStatusEnum.OtpSent || response.succeeded === true;

      if (!otpSentOk) {
        handleError(mapOtpSendError(response));
        return;
      }

      setOtpSent(true);
      toast.success(t('otpSent'));

      // Start countdown (matches backend 60s throttle)
      setOtpCountdown(60);
      const interval = setInterval(() => {
        setOtpCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      handleError(t('errorGeneric'));
    } finally {
      setOtpSending(false);
    }
  }, [phone, phoneLoginEnabled, t, handleError, mapOtpSendError]);

  // ── Phone OTP: verify and login ──
  const handleOtpLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!phoneLoginEnabled) return;
      setError(null);

      if (!otpCode.trim() || otpCode.length < 4) {
        handleError(t('errorOtpInvalid'));
        return;
      }

      setLoading(true);
      try {
        const result = await signIn('otp', {
          redirect: false,
          phone,
          code: otpCode,
          rememberMe: String(rememberMe),
        });

        if (result?.error) {
          handleError(
            mapLoginStatusMessage(
              parseCredentialAuthError(result.error),
              'errorOtpInvalid',
            ),
          );
          return;
        }

        toast.success(t('success'));
        resetForm();
        onLoginSuccess?.();
      } catch {
        handleError(t('errorGeneric'));
      } finally {
        setLoading(false);
      }
    },
    [
      phoneLoginEnabled,
      phone,
      otpCode,
      rememberMe,
      t,
      handleError,
      mapLoginStatusMessage,
      onLoginSuccess,
      resetForm,
    ],
  );

  const emailForm = (
    <form onSubmit={handleEmailLogin} className="space-y-4">
      {/* Email */}
      <div className="space-y-2">
        <Label
          htmlFor={`${idPrefix}-email`}
          className="text-sm font-medium text-ecommerce-text-secondary">
          {t('emailLabel')}
        </Label>
        <div className="relative">
          <Input
            id={`${idPrefix}-email`}
            type="email"
            inputMode="email"
            placeholder={t('emailPlaceholder')}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            className="h-11 pe-10 px-10 border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary rounded-md"
            autoComplete="email"
            disabled={loading}
            dir="ltr"
            maxLength={INPUT_LIMITS.userEmail}
          />
          <div className="absolute end-3 top-1/2 -translate-y-1/2 text-ecommerce-text-muted pointer-events-none">
            <Mail className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label
          htmlFor={`${idPrefix}-password`}
          className="text-sm font-medium text-ecommerce-text-secondary">
          {t('password')}{' '}
          <span className="text-ecommerce-text-muted font-normal text-xs">
            ({t('passwordPlaceholder')})
          </span>
        </Label>
        <div className="relative">
          <Input
            id={`${idPrefix}-password`}
            type={showPassword ? 'text' : 'password'}
            placeholder={t('passwordPlaceholder')}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            className="h-11 px-10 border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary rounded-md"
            autoComplete="current-password"
            disabled={loading}
            dir="ltr"
            maxLength={INPUT_LIMITS.password}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-ecommerce-text-muted hover:text-ecommerce-text-secondary transition-colors"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Remember me + Forgot Password */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Checkbox
            id={`${idPrefix}-remember-me`}
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked === true)}
            className="border-ecommerce-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
          <Label
            htmlFor={`${idPrefix}-remember-me`}
            className="text-ecommerce-text-muted text-sm cursor-pointer select-none">
            {t('rememberMe')}
          </Label>
        </div>
        {onForgotPassword && (
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-sm text-primary hover:text-primary/80 transition-colors">
            {t('forgotPassword')}
          </button>
        )}
      </div>

      {/* Inline Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{opacity: 0, height: 0}}
            animate={{opacity: 1, height: 'auto'}}
            exit={{opacity: 0, height: 0}}
            className="text-destructive text-sm"
            role="alert">
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit */}
      <Button
        type="submit"
        disabled={loading || googleLoading}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-lg transition-all duration-200 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30">
        {loading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            {t('loggingIn')}
          </span>
        ) : (
          <span className="flex items-center gap-2">{t('submit')}</span>
        )}
      </Button>

      {googleLoginEnabled && (
        <>
          <div className="flex items-center gap-3 text-xs text-ecommerce-text-muted pt-1">
            <div className="flex-1 border-t border-ecommerce-border" />
            <span>{t('orContinueWith')}</span>
            <div className="flex-1 border-t border-ecommerce-border" />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={loading || googleLoading}
            onClick={handleGoogleLogin}
            className="w-full h-11 rounded-lg border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary hover:bg-ecommerce-surface-hover">
            {googleLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t('loggingIn')}
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                {t('continueWithGoogle')}
              </span>
            )}
          </Button>
        </>
      )}
    </form>
  );

  if (!phoneLoginEnabled) {
    return <div>{emailForm}</div>;
  }

  return (
    <div>
      <Tabs
        value={activeTab}
        onValueChange={(v) => {
          setActiveTab(v as 'email' | 'phone');
          setError(null);
        }}>
        <TabsList className="w-full grid grid-cols-2 mb-4 bg-ecommerce-surface border-b border-ecommerce-border">
          <TabsTrigger value="email" className="flex items-center gap-1.5">
            <Mail className="w-4 h-4" />
            {t('tabEmail')}
          </TabsTrigger>
          <TabsTrigger value="phone" className="flex items-center gap-1.5">
            <Phone className="w-4 h-4" />
            {t('tabPhone')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="email">{emailForm}</TabsContent>

        <TabsContent value="phone">
          <form
            onSubmit={
              otpSent
                ? handleOtpLogin
                : (e) => {
                    e.preventDefault();
                    handleSendOtp();
                  }
            }
            className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor={`${idPrefix}-phone`}
                className="text-sm font-medium text-ecommerce-text-secondary">
                {t('phoneLabel')}
              </Label>
              <PhoneInput
                id={`${idPrefix}-phone`}
                value={phone}
                onChange={(v) => {
                  setPhone(v);
                  if (error) setError(null);
                }}
                placeholder={t('phonePlaceholder')}
                disabled={loading || otpSending || otpSent}
                maxLength={INPUT_LIMITS.phone}
              />
            </div>

            {otpSent && (
              <motion.div
                initial={{opacity: 0, height: 0}}
                animate={{opacity: 1, height: 'auto'}}
                className="space-y-2">
                <Label
                  htmlFor={`${idPrefix}-otp-code`}
                  className="text-sm font-medium text-ecommerce-text-secondary">
                  {t('otpCodeLabel')}
                </Label>
                <Input
                  id={`${idPrefix}-otp-code`}
                  type="text"
                  inputMode="numeric"
                  placeholder={t('otpCodePlaceholder')}
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (error) setError(null);
                  }}
                  className="h-11 border-ecommerce-border bg-ecommerce-surface text-ecommerce-text-primary rounded-md tracking-[0.3em] text-center text-lg"
                  autoComplete="one-time-code"
                  disabled={loading}
                  dir="ltr"
                  autoFocus
                />

                <div className="flex items-center justify-between text-xs">
                  <span className="text-ecommerce-text-muted flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    {t('otpSentTo')} {phone}
                  </span>
                  {otpCountdown > 0 ? (
                    <span className="text-ecommerce-text-muted">
                      {t('resendIn')} {otpCountdown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpSending}
                      className="text-primary font-medium hover:text-primary/80 transition-colors">
                      {t('resendCode')}
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{opacity: 0, height: 0}}
                  animate={{opacity: 1, height: 'auto'}}
                  exit={{opacity: 0, height: 0}}
                  className="text-destructive text-sm"
                  role="alert">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <Button
              type="submit"
              disabled={
                loading ||
                otpSending ||
                (!otpSent && !phone.trim()) ||
                (otpSent && !otpCode.trim())
              }
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-lg transition-all duration-200 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30">
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('loggingIn')}
                </span>
              ) : otpSending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('sendingCode')}
                </span>
              ) : otpSent ? (
                <span className="flex items-center gap-2">{t('verifyAndLogin')}</span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  {t('sendCode')}
                </span>
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
