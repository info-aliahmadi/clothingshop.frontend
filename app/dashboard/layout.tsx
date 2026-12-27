"use client"
// types
import { Provider as ReduxProvider } from 'react-redux';
import DashboardThemeCustomization from '@root/app/dashboard/_theme';
import DashboardLayout from './_layout/Index';
import { store } from '@root/store';
import { Suspense, useEffect, useState } from 'react';
import Loader from './_components/Loader';
import { SessionProvider } from 'next-auth/react'
import AuthorizationProvider from './_components/Authorization/AuthorizationProvider';
import { QueryProvider } from '@root/app/(home)/_components/query-provider';
import '@root/utils/extensions/numberExtensions';
import '@root/public/css/customStyle/dashboard.css'
import CONFIG from '@root/config';
import PushNotificationEnabler from '@root/app/_components/push-notification-enabler';
import AuthSessionGuard from '@root/app/_components/auth-session-guard';
import { NavigationProgress } from '@root/app/_components/navigation-progress';

// Plain HTML fallback — must not use Emotion/MUI, which SSR-injects
// <style> tags that don't match the client's hydrated DOM.
function ClientOnlyFallback() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 2001,
        width: '100%',
        height: 3,
        backgroundColor: '#4318FF',
        opacity: 0.85,
      }}
    />
  );
}

// Client-side wrapper to prevent hydration issues
function ClientOnly({ children }: { children: any }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    // set title for this page
    document.title = 'Dashboard | ' + CONFIG.APP_HEADER;
  }, []);

  if (!hasMounted) {
    return <ClientOnlyFallback />;
  }

  return children;
}

// ==============================|| MAIN LAYOUT ||============================== //

export default function DashboardThemeLayout({ children }: { children: any }) {
  return (
    <SessionProvider basePath={CONFIG.AUTH_BASE_PATH} refetchOnWindowFocus refetchInterval={4 * 60}>
      <AuthSessionGuard>
        <ReduxProvider store={store}>
          <QueryProvider>
            <ClientOnly>
              <Suspense fallback={<Loader />}>
                <Suspense fallback={<Loader />}>
                  <AuthorizationProvider>
                    <Suspense fallback={<Loader />}>
                      <DashboardThemeCustomization>
                        <NavigationProgress color="#4318FF" />
                        <PushNotificationEnabler client="dashboard" />
                        <DashboardLayout>
                          {children}
                        </DashboardLayout>
                      </DashboardThemeCustomization>
                    </Suspense>
                  </AuthorizationProvider>
                </Suspense>
              </Suspense>
            </ClientOnly>
          </QueryProvider>
        </ReduxProvider>
      </AuthSessionGuard>
    </SessionProvider>
    /* <link rel="preconnect" href="https://fonts.gstatic.com" /> */
    /* <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap&family=Gloock:wght@400;500;600;700"
          rel="stylesheet"
        /> */

  );
}
