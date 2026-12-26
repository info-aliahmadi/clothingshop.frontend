import 'next-auth';
import {DefaultSession} from 'next-auth';
import ThemeType from './enums/ThemeType';
import LanguageType from './enums/LanguageType';

declare module 'next-auth' {
  interface User {
    id: number;
    email?: string;
    phoneNumber?: string;
    name: string;
    userName?: string;
    avatar: string;
    defaultLanguage: LanguageType;
    defaultTheme: ThemeType;
    roles: Array<string>;
    accessToken: string;
    accessTokenExpires: number | string;
  }

  interface Session extends DefaultSession {
    user: User;
    expires: string;
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    error?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    user?: {
      id?: number;
      name?: string | null;
      userName?: string;
      email?: string | null;
      defaultLanguage?: LanguageType;
      defaultTheme?: ThemeType;
      avatar?: string;
      roles?: string[];
    };
    accessToken?: string;
    accessTokenExpires?: number;
    error?: string;
  }
}
