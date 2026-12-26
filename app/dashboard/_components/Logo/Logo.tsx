'use client';

import { useTheme } from '@mui/material/styles';
import CONFIG from '@root/config';

// ==============================|| LOGO ||============================== //

const Logo = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <a
      href="/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={CONFIG.APP_NAME}
      style={{display: 'inline-flex', alignItems: 'center', gap: 10, textDecorationLine: 'none'}}
    >
      <img
        src="/images/clothshop.svg"
        alt=""
        width={36}
        height={36}
        style={{width: 36, height: 36, display: 'block'}}
      />
      <span className="font-qilka" style={{fontSize: 20, lineHeight: 1}}>
        <span style={{color: isDark ? '#f3f4f6' : '#1B2F5B'}}>{CONFIG.APP_NAME}</span>
      </span>
    </a>
  );
};

export default Logo;
