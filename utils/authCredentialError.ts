import ResultStatusEnum from '@root/app/types/enums/ResultStatusEnum';

/** Prefix for CredentialsProvider errors; survives NextAuth URL transport. */
export const AUTH_CREDENTIAL_ERROR_PREFIX = 'AUTH_STATUS_';

type AuthFailureResult = {
  status?: ResultStatusEnum | number;
  Status?: ResultStatusEnum | number;
  message?: string;
  Message?: string;
  errors?: Array<{description?: string; Description?: string}>;
  Errors?: Array<{description?: string; Description?: string}>;
};

export function getAuthFailureStatus(
  result: AuthFailureResult | null | undefined,
  fallback: ResultStatusEnum = ResultStatusEnum.IsNotAuthorized,
): ResultStatusEnum {
  const raw = result?.status ?? result?.Status;
  if (typeof raw === 'number' && !Number.isNaN(raw)) {
    return raw as ResultStatusEnum;
  }
  return fallback;
}

export function throwCredentialAuthError(
  result: AuthFailureResult | null | undefined,
  fallback: ResultStatusEnum = ResultStatusEnum.IsNotAuthorized,
): never {
  throw new Error(
    `${AUTH_CREDENTIAL_ERROR_PREFIX}${getAuthFailureStatus(result, fallback)}`,
  );
}

export function parseCredentialAuthError(
  error?: string | null,
): ResultStatusEnum | null {
  if (!error) return null;

  let decoded = error;
  try {
    decoded = decodeURIComponent(error);
  } catch {
    // keep raw
  }

  const match =
    decoded.match(new RegExp(`${AUTH_CREDENTIAL_ERROR_PREFIX}(\\d+)`)) ||
    decoded.match(/AuthStatus:(\d+)/);
  if (!match) {
    if (decoded === 'CredentialsSignin') {
      return ResultStatusEnum.IsNotAuthorized;
    }
    return null;
  }
  return Number(match[1]) as ResultStatusEnum;
}
