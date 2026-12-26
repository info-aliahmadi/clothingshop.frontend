'use client';

import {useCallback, useEffect, useSyncExternalStore} from 'react';
import {useSession} from 'next-auth/react';
import ContactService from '../_services/ContactService';

const POLL_MS = 60_000;

type Listener = () => void;

let unreadCount = 0;
const listeners = new Set<Listener>();
let subscriberCount = 0;
let pollId: number | null = null;
let focusAttached = false;
let activeJwt: string | undefined;

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return unreadCount;
}

function setSharedUnreadCount(count: number) {
  if (unreadCount === count) return;
  unreadCount = count;
  listeners.forEach((l) => l());
}

async function fetchUnread(jwt: string) {
  try {
    const res = await new ContactService(jwt).getMyUnreadMessageCount();
    if (res.succeeded) {
      setSharedUnreadCount(res.data ?? 0);
    }
  } catch {
    /* ignore */
  }
}

function onFocus() {
  if (activeJwt) void fetchUnread(activeJwt);
}

function startPolling(jwt: string) {
  activeJwt = jwt;
  void fetchUnread(jwt);
  if (pollId == null) {
    pollId = window.setInterval(() => {
      if (activeJwt) void fetchUnread(activeJwt);
    }, POLL_MS);
  }
  if (!focusAttached) {
    window.addEventListener('focus', onFocus);
    focusAttached = true;
  }
}

function stopPolling() {
  activeJwt = undefined;
  if (pollId != null) {
    window.clearInterval(pollId);
    pollId = null;
  }
  if (focusAttached) {
    window.removeEventListener('focus', onFocus);
    focusAttached = false;
  }
  setSharedUnreadCount(0);
}

/**
 * Shared unread support-message count for the logged-in storefront user.
 * Multiple components (header, profile nav, messages tab) stay in sync.
 */
export function useUnreadMessages() {
  const {data: session, status} = useSession();
  const jwt = session?.user?.accessToken;
  const count = useSyncExternalStore(subscribe, getSnapshot, () => 0);

  const refreshUnread = useCallback(async () => {
    if (!jwt) {
      setSharedUnreadCount(0);
      return;
    }
    await fetchUnread(jwt);
  }, [jwt]);

  useEffect(() => {
    if (status !== 'authenticated' || !jwt) {
      return;
    }

    subscriberCount += 1;
    startPolling(jwt);

    return () => {
      subscriberCount = Math.max(0, subscriberCount - 1);
      if (subscriberCount === 0) {
        stopPolling();
      }
    };
  }, [status, jwt]);

  return {
    unreadCount: status === 'authenticated' && jwt ? count : 0,
    refreshUnread,
    setUnreadCount: setSharedUnreadCount,
  };
}
