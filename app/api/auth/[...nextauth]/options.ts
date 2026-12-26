import type { Account, NextAuthOptions, Profile, Session, User } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import type { OAuthConfig } from 'next-auth/providers/oauth';
import AuthenticationService from '@root/app/dashboard/(auth)/_service/AuthenticationService';
import { JWT } from 'next-auth/jwt';
import { AdapterUser } from 'next-auth/adapters';
import CONFIG from '@root/config';
import ThemeType from '@root/app/types/enums/ThemeType';
import LanguageType from '@root/app/types/enums/LanguageType';
import {
  AUTH_SESSION_MAX_AGE_SECONDS,
  REFRESH_ACCESS_TOKEN_ERROR,
  isAccessTokenExpired,
  resolveAccessTokenExpires,
  shouldRefreshAccessToken,
} from '@root/utils/authToken';
import {
  AUTH_CREDENTIAL_ERROR_PREFIX,
  throwCredentialAuthError,
} from '@root/utils/authCredentialError';
import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';

type TokenUser = {
  id?: number;
  name?: string | null;
  userName?: string;
  email?: string | null;
  defaultLanguage?: LanguageType;
  defaultTheme?: ThemeType;
  avatar?: string;
  roles?: string[];
};

function applyBackendUserToToken(token: JWT, backendUser: User): JWT {
  token.user = {
    id: backendUser.id as number,
    name: backendUser.name,
    userName: backendUser.userName,
    email: backendUser.email,
    defaultLanguage: backendUser.defaultLanguage || CONFIG.DEFAULT_LANGUAGE,
    defaultTheme: backendUser.defaultTheme || CONFIG.DEFAULT_THEME,
    avatar: backendUser.avatar,
    roles: backendUser.roles,
  };
  token.accessToken = backendUser.accessToken;
  token.accessTokenExpires = resolveAccessTokenExpires(
    backendUser.accessToken,
    backendUser.accessTokenExpires,
  );
  token.error = undefined;
  return token;
}

async function exchangeGoogleIdToken(
  token: JWT,
  idToken: string,
): Promise<JWT> {
  try {
    const authenticationService = new AuthenticationService();
    const result = await authenticationService.googleLogin({
      idToken,
      rememberMe: true,
    });
    if (result.succeeded === true && result.data) {
      return applyBackendUserToToken(token, result.data);
    }
  } catch {
    // fall through
  }
  return {
    ...token,
    accessToken: undefined,
    accessTokenExpires: undefined,
    error: REFRESH_ACCESS_TOKEN_ERROR,
  };
}

async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const response = await fetch(
      `${CONFIG.API_BASEPATH_INTERNAL}/Auth/RefreshToken`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token.accessToken}`,
        },
        cache: 'no-store',
      },
    );

    if (!response.ok) {
      throw new Error(`Refresh failed with status ${response.status}`);
    }

    const result = await response.json();
    const accessToken =
      result?.data?.accessToken ??
      (typeof result === 'string' ? result : undefined);
    const accessTokenExpires = resolveAccessTokenExpires(
      accessToken,
      result?.data?.accessTokenExpires,
    );

    if (!accessToken || !accessTokenExpires) {
      throw new Error('Refresh response missing token');
    }

    return {
      ...token,
      accessToken,
      accessTokenExpires,
      error: undefined,
    };
  } catch {
    return {
      ...token,
      accessToken: undefined,
      accessTokenExpires: undefined,
      error: REFRESH_ACCESS_TOKEN_ERROR,
    };
  }
}

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
/** Cloudflare Worker (or any non-Iran proxy) that serves Google's JWKS. */
const googleJwksUrl = process.env.GOOGLE_JWKS_URL?.trim() || undefined;
const googleEnabled =
  CONFIG.ENABLE_GOOGLE_LOGIN &&
  !!googleClientId &&
  !!googleClientSecret;

if (googleEnabled) {
  console.log(
    '[auth] Google login enabled (id_token JWKS skipped; backend validates via',
    googleJwksUrl || 'Authentication:Google:JwksUrl',
    ')',
  );
}

export const options: NextAuthOptions = {
  // Explicit secret avoids production cookie/JWT signing mismatches.
  secret: process.env.NEXTAUTH_SECRET,
  // Relative path only — absolute FRONT_URL/login breaks OAuth state cookies behind HTTPS.
  // Point error at /login so custom authorize errors are not swallowed by NextAuth's
  // generic production error page.
  pages: {
    signIn: '/login',
    error: '/login',
  },
  // Temporary production diagnostics: set NEXTAUTH_DEBUG=true on the VPS, then check PM2/logs.
  debug: process.env.NEXTAUTH_DEBUG === 'true',
  logger: {
    error(code, metadata) {
      console.error('[next-auth:error]', code, metadata);
    },
    warn(code) {
      console.warn('[next-auth:warn]', code);
    },
  },
  callbacks: {
    async jwt({
      token,
      user,
      account,
      trigger,
      session,
    }: {
      token: JWT;
      user: User | AdapterUser;
      account: Account | null;
      profile?: Profile | null;
      trigger?: 'signIn' | 'signUp' | 'update';
      isNewUser?: boolean;
      session?: Session;
    }): Promise<JWT> {
      // Google OAuth → exchange id_token for backend JWT (same shape as credentials).
      if (account?.provider === 'google') {
        if (!account.id_token) {
          return {
            ...token,
            accessToken: undefined,
            accessTokenExpires: undefined,
            error: REFRESH_ACCESS_TOKEN_ERROR,
          };
        }
        return exchangeGoogleIdToken(token, account.id_token);
      }

      if (user) {
        return applyBackendUserToToken(token, user as User);
      }

      // Preference updates (theme/language/profile) must NOT refresh or replace the JWT.
      // Refreshing here was wiping the access token and forcing re-login.
      if (trigger === 'update' && session?.user) {
        const prev = (token.user ?? {}) as TokenUser;

        token.user = {
          id: session.user.id ?? prev.id,
          name: session.user.name ?? prev.name,
          userName: session.user.userName ?? prev.userName,
          email: session.user.email ?? prev.email,
          defaultLanguage:
            session.user.defaultLanguage ??
            prev.defaultLanguage ??
            CONFIG.DEFAULT_LANGUAGE,
          defaultTheme:
            session.user.defaultTheme ??
            prev.defaultTheme ??
            CONFIG.DEFAULT_THEME,
          avatar: session.user.avatar ?? prev.avatar,
          roles: session.user.roles ?? prev.roles,
        };
        // Keep token.accessToken / accessTokenExpires as-is
      }

      // Backfill expiry for sessions created before this fix.
      if (token.accessToken && !token.accessTokenExpires) {
        token.accessTokenExpires = resolveAccessTokenExpires(
          token.accessToken as string,
        );
      }

      if (
        isAccessTokenExpired(
          token.accessToken as string | undefined,
          token.accessTokenExpires,
        )
      ) {
        return {
          ...token,
          accessToken: undefined,
          accessTokenExpires: undefined,
          error: REFRESH_ACCESS_TOKEN_ERROR,
        };
      }

      if (
        shouldRefreshAccessToken(
          token.accessToken as string | undefined,
          token.accessTokenExpires,
        )
      ) {
        return refreshAccessToken(token);
      }

      return token;
    },

    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT;
      user: AdapterUser;
    }) {
      session.user = {
        ...session.user,
        ...(token.user as {
          name: string;
          userName: string;
          email: string;
          defaultLanguage: LanguageType;
          defaultTheme: ThemeType;
          avatar: string;
          roles: string[];
          id: number;
        }),
        accessToken: (token.accessToken as string) ?? '',
      };
      session.accessToken = (token.accessToken as string) ?? '';
      session.accessTokenExpires = token.accessTokenExpires as number;
      session.error = token.error as string;

      return session;
    },
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
        rememberMe: { label: 'Remember Me', type: 'text' },
      },
      async authorize(credentials): Promise<User | null> {
        try {
          const authenticationService = new AuthenticationService();
          const loginModel: LoginModel = {
            username: credentials?.username as string,
            password: credentials?.password as string,
            rememberMe: credentials?.rememberMe === 'true',
          };
          const result = await authenticationService.login(loginModel);
          if (result.succeeded === true && result.data) {
            return result.data;
          }
          // NextAuth surfaces thrown Error.message to signIn({redirect:false}).error
          throwCredentialAuthError(result);
        } catch (error) {
          if (
            error instanceof Error &&
            error.message.startsWith(AUTH_CREDENTIAL_ERROR_PREFIX)
          ) {
            throw error;
          }
          if (error && typeof error === 'object' && 'status' in error) {
            throwCredentialAuthError(
              error as { status?: number },
              ResultStatusEnum.ExceptionThrowed,
            );
          }
          throwCredentialAuthError(null, ResultStatusEnum.ExceptionThrowed);
        }
      },
    }),
    CredentialsProvider({
      id: 'otp',
      name: 'otp',
      credentials: {
        phone: { label: 'Phone', type: 'text' },
        code: { label: 'Code', type: 'text' },
        rememberMe: { label: 'Remember Me', type: 'text' },
      },
      async authorize(credentials): Promise<User | null> {
        try {
          const authenticationService = new AuthenticationService();
          const verifyModel: VerifyPhoneNumberModel = {
            phoneNumber: credentials?.phone as string,
            code: credentials?.code as string,
            rememberMe: credentials?.rememberMe === 'true',
          };
          const result =
            await authenticationService.verifyOtpAndLogin(verifyModel);
          if (result.succeeded === true && result.data) {
            return result.data;
          }
          throwCredentialAuthError(result);
        } catch (error) {
          if (
            error instanceof Error &&
            error.message.startsWith(AUTH_CREDENTIAL_ERROR_PREFIX)
          ) {
            throw error;
          }
          if (error && typeof error === 'object' && 'status' in error) {
            throwCredentialAuthError(
              error as { status?: number },
              ResultStatusEnum.ExceptionThrowed,
            );
          }
          throwCredentialAuthError(null, ResultStatusEnum.ExceptionThrowed);
        }
      },
    }),
    ...(googleEnabled ? [buildGoogleProvider()] : []),
  ],
  session: {
    strategy: 'jwt',
    maxAge: AUTH_SESSION_MAX_AGE_SECONDS,
  },
  jwt: {
    maxAge: AUTH_SESSION_MAX_AGE_SECONDS,
  },
};

type GoogleIdTokenClaims = {
  sub: string;
  name?: string;
  email?: string;
  picture?: string;
  email_verified?: boolean | string;
};

/**
 * Google OAuth for Iran VPS.
 *
 * next-auth/openid-client would call www.googleapis.com/oauth2/v3/certs (403 from Iran)
 * when validating Google's id_token. We therefore:
 * 1. Exchange the auth code ourselves (custom token.request) — avoids oauthCallback/callback
 * 2. Skip idToken JWKS validation (idToken: false)
 * 3. Build the temporary profile from the id_token payload
 *
 * Cryptographic verification still happens in the backend via Authentication:Google:JwksUrl
 * (Cloudflare Worker proxy).
 *
 * @see https://next-auth.js.org/configuration/providers/oauth#token-option
 * @see https://next-auth.js.org/configuration/providers/oauth#userinfo-option
 */
function buildGoogleProvider(): OAuthConfig<GoogleIdTokenClaims> {
  const provider = {
    id: 'google',
    name: 'Google',
    type: 'oauth' as const,
    clientId: googleClientId as string,
    clientSecret: googleClientSecret as string,
    allowDangerousEmailAccountLinking: true,
    issuer: 'https://accounts.google.com',
    authorization: {
      url: 'https://accounts.google.com/o/oauth2/v2/auth',
      params: {
        prompt: 'select_account',
        scope: 'openid email profile',
        response_type: 'code',
      },
    },
    // Custom exchange: do NOT use client.callback() (JWKS) or oauthCallback() (rejects id_token).
    token: {
      url: 'https://oauth2.googleapis.com/token',
      async request(context: {
        params: Record<string, string | undefined>;
        checks: { code_verifier?: string; state?: string };
        provider: { clientId?: string; clientSecret?: string; callbackUrl: string };
      }) {
        const { params, checks, provider: p } = context;
        if (!params.code) {
          throw new Error('Google OAuth code missing');
        }
        if (checks.state && params.state && checks.state !== params.state) {
          throw new Error('Google OAuth state mismatch');
        }

        const body = new URLSearchParams({
          client_id: p.clientId ?? '',
          client_secret: p.clientSecret ?? '',
          code: params.code,
          grant_type: 'authorization_code',
          redirect_uri: p.callbackUrl,
        });
        if (checks.code_verifier) {
          body.set('code_verifier', checks.code_verifier);
        }

        const response = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
          body,
          cache: 'no-store',
        });

        const tokens = await response.json();
        if (!response.ok) {
          throw new Error(
            `Google token exchange failed: ${response.status} ${JSON.stringify(tokens)}`,
          );
        }
        return { tokens };
      },
    },
    idToken: false,
    checks: ['pkce', 'state'] as Array<'pkce' | 'state'>,
    userinfo: {
      url: 'https://openidconnect.googleapis.com/v1/userinfo',
      async request({ tokens }: { tokens: { id_token?: string } }) {
        if (!tokens.id_token) {
          throw new Error('Google id_token missing from token response');
        }
        return decodeJwtPayload(tokens.id_token);
      },
    },
    profile(profile: GoogleIdTokenClaims) {
      // Temporary OAuth shape only — jwt callback replaces this with backend User.
      return {
        id: profile.sub,
        name: profile.name ?? null,
        email: profile.email ?? null,
        image: profile.picture ?? null,
      } as unknown as User;
    },
  };

  return provider as unknown as OAuthConfig<GoogleIdTokenClaims>;
}

function decodeJwtPayload(idToken: string): GoogleIdTokenClaims {
  const part = idToken.split('.')[1];
  if (!part) {
    throw new Error('Invalid Google id_token');
  }
  const padded = part
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(part.length + ((4 - (part.length % 4)) % 4), '=');
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
}
