import { requestUrl } from '@root/utils/runtime';
import {AUTH_TOKEN_EXPIRED_EVENT} from '@root/utils/authToken';

function notifyTokenExpired(response: Response) {
  if (typeof window === 'undefined') {
    return;
  }
  if (response.status !== 401) {
    return;
  }
  const expired = response.headers.get('IS-TOKEN-EXPIRED');
  if (expired?.toLowerCase() === 'true') {
    window.dispatchEvent(new CustomEvent(AUTH_TOKEN_EXPIRED_EVENT));
  }
}

function authError(response: Response): Error {
  notifyTokenExpired(response);
  if (response.status === 401) {
    return new Error('Your session has expired. Please sign in again.');
  }
  return new Error('Access denied. You are not allowed to do this.');
}

export default class Fetch {
  static SetDefaultHeader(
    token?: string,
    contentType: string = 'application/json',
    language: string = 'fa',
  ): RequestInit {

    let config: RequestInit = {
      headers: {
        Accept: 'application/json',
        'Content-Type': contentType,
        'Accept-Language': language,
      },
    };
    if (token) {
      let tokenBearer: string = token ? 'Bearer ' + token : '';
      config.headers = {
        ...config.headers,
        Authorization: tokenBearer,
      };
    }

    return config;
  }

  static async Get<T>(url: string, config?: RequestInit): Promise<T> {
    return new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(requestUrl(url), {
          method: 'GET',
          ...config,
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            reject(authError(response));
            return;
          }
          let message = `GET request failed with status: ${response.status}`;
          try {
            const errorJson = await response.json();
            if (errorJson?.message) message = errorJson.message;
            else if (errorJson?.title) message = errorJson.title;
          } catch {
            // ignore non-json error bodies
          }
          reject(new Error(message));
          return;
        }

        const data = await response.json();
        resolve(data as T);
      } catch (error) {
        //console.error('Error in GET request:', error);
        reject(error);
      }
    });
  }

  static async Post<T>(
    url: string,
    body?: any,
    config?: RequestInit,
  ): Promise<T> {
    return new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(requestUrl(url), {
          method: 'POST',
          headers: {
            ...config?.headers,
          },
          body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
          ...config,
        });
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            reject(authError(response));
            return;
          }
          const errorText = await response.json();
          reject(errorText as T);
        }

        const data = await response.json();
        resolve(data as T);
      } catch (error) {
        reject(error);
      }
    });
  }

  static async Delete<T>(url: string, config?: RequestInit): Promise<T> {
    return new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(requestUrl(url), {
          method: 'DELETE',
          ...config,
        });
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            reject(authError(response));
            return;
          }
          const errorText = await response.json();
          resolve(errorText as T);
        }

        const data = await response.json();
        resolve(data as T);
      } catch (error) {
        reject(error as T);
      }
    });
  }

  static async GetFile(
    url: string,
    config?: RequestInit,
    fileName?: string,
  ): Promise<void> {
    const response = await fetch(requestUrl(url), {
      method: 'GET',
      ...config,
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw authError(response);
      }

      let message = `Download failed with status: ${response.status}`;
      try {
        const errorJson = await response.json();
        if (errorJson?.message) message = errorJson.message;
      } catch {
        // ignore non-json error bodies
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const urlBlob = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = urlBlob;
    link.download = fileName ?? 'file.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(urlBlob);
  }

  static async PostFile(
    url: string,
    body?: any,
    config?: RequestInit,
    fileName?: string,
  ): Promise<void> {
    const response = await fetch(requestUrl(url), {
      method: 'POST',
      ...config,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw authError(response);
      }

      let message = `Download failed with status: ${response.status}`;
      try {
        const errorJson = await response.json();
        if (errorJson?.message) message = errorJson.message;
      } catch {
        // ignore non-json error bodies
      }
      throw new Error(message);
    }

    const disposition = response.headers.get('Content-Disposition') ?? '';
    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
    const resolvedName = match
      ? decodeURIComponent(match[1])
      : (fileName ?? 'download');

    const blob = await response.blob();
    const urlBlob = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = urlBlob;
    link.download = resolvedName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(urlBlob);
  }
}
