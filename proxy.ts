// export { default } from "next-auth/middleware"
import { withAuth } from 'next-auth/middleware';
import AllRoutes from './app/dashboard/_lib/routes';
import CONFIG from './config';
import { NextRequest } from 'next/server';
import {
  REFRESH_ACCESS_TOKEN_ERROR,
  isAccessTokenExpired,
} from './utils/authToken';



// const intlHomepageMiddleware = createIntlMiddleware({
//   LOCALES,
//   DEFAULT_LOCALE,
//   localePrefix: 'as-needed',
//   localeDetection: true
// });

export default withAuth(
  // function middleware(request: NextRequestWithAuth) {
  //   // Skip internationalization for dashboard pages and login page
  //   // if (request.nextUrl.pathname.startsWith('/dashboard')) {
  //   //   return intlHomepageMiddleware(request);
  //   //   // return NextResponse.next();
  //   // }
  //   // Handle internationalization for other pages
  //   return NextResponse.next();
  // },

  {
    pages: {
      // Must be a relative path — absolute URLs break OAuth cookie/state in production.
      signIn: '/login',
    },
    callbacks: {
      authorized: async ({ token, req }: { token: any; req: NextRequest }) => {
        if (token) {
          if (
            token.error === REFRESH_ACCESS_TOKEN_ERROR ||
            isAccessTokenExpired(token.accessToken, token.accessTokenExpires)
          ) {
            return false;
          }

          // Check if user has admin role
          const userRoles = token.user?.roles || [];
          const hasAdminRole = userRoles.some((role: string) =>
            CONFIG.ADMIN_ROLES.includes(role),
          );

          if (!hasAdminRole) {
            // Regular users cannot access dashboard
            return false;
          }

          const path = req.nextUrl.pathname;
          const jwt = token.accessToken;

          const route = AllRoutes.routes.find((item) => item.path == path);

          if (route) {
            if (route.permission != null) {
              const Authorized = await isAuthorized(route.permission, jwt);
              if (!Authorized) {
                return false;
              }
            } else if (route.permission == null) {
              return true;
            }
          }
          return true;
        }
        return false;
      },
    },
  },
);

// Do NOT run on /internal/auth/* — withAuth on the Google callback causes error=OAuthCallback.
export const config = {
  matcher: ['/dashboard/:path*'],
};

async function isAuthorized(permission: string, jwt: string): Promise<boolean> {
  const apiResult = await fetch(CONFIG.API_BASEPATH_INTERNAL + '/Auth/GetPermissionsOfCurrentUser', {
    headers: {
      Authorization: `Bearer ${jwt}`,
      credentials: 'include'
    },
    next: { revalidate: 4000 }
  });
  if (apiResult.ok) {
    const permissions = await apiResult.json();
    let result = permissions.findIndex((element: string) => element === permission);
    return result >= 0;
  } else {
    return false;
  }
}
