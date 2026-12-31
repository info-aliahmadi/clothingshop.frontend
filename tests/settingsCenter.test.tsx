import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {NextIntlClientProvider} from 'next-intl';
import {expect,it,vi} from 'vitest';
import SettingsCenter from '@dashboard/(settings)/settings/page';
import SettingsNavigation from '@dashboard/(settings)/_components/SettingsNavigation';
import SettingTab from '@dashboard/_layout/Header/HeaderContent/Profile/SettingTab';
import {settingsNavigation} from '@dashboard/(settings)/_config/settingsNavigation';
import {AuthorizationContext} from '@dashboard/_components/Authorization/AuthorizationProvider';
import {SETTING_NOTIFICATION_MANAGEMENT, SETTING_LOGS_MANAGEMENT} from '@dashboard/_lib/Permissions';
import routes from '@dashboard/_lib/routes';
import en from '../public/locales/en/translation.json';
import fa from '../public/locales/fa/translation.json';
import ar from '../public/locales/ar/translation.json';

vi.mock('next/navigation',()=>({usePathname:()=>'/dashboard/notification-settings'}));
const permissions = settingsNavigation.map(item=>item.permission);
function show(children:React.ReactNode, granted:string[]=permissions, locale:'en'|'ar'|'fa'='en') {
  return render(<NextIntlClientProvider locale={locale} messages={{en,fa,ar}[locale]} timeZone="UTC">
    <AuthorizationContext.Provider value={{permissions:granted,loading:false}}>
      {children}
    </AuthorizationContext.Provider>
  </NextIntlClientProvider>);
}

it('registers exactly one matching permission for every settings destination',()=>{
  for(const {path,permission} of settingsNavigation)
    expect(routes.routes.filter(item=>item.path===path)).toEqual([{path,permission}]);
});

it.each(['en','fa','ar'] as const)('links each translated card and searches descriptions in %s',async locale=>{
  const user=userEvent.setup();
  show(<SettingsCenter/>,permissions,locale);
  expect(screen.getAllByRole('link')).toHaveLength(settingsNavigation.length);
  for(const item of settingsNavigation){
    expect(document.querySelector('a[href="'+item.path+'"] h3')?.textContent).toBeTruthy();
  }
  const search = screen.getByRole('textbox');
  await user.type(search,'smtp');
  expect(screen.getByRole('link')).toHaveAttribute('href','/dashboard/notification-settings');
  await user.type(search,'!!!');
  expect(screen.getByRole('status')).toBeInTheDocument();
  await user.keyboard('{Escape}');
  expect(screen.getAllByRole('link')).toHaveLength(settingsNavigation.length);
});

it('filters desktop links and the mobile selector by the same permissions',()=>{
  show(<SettingsNavigation>Editor</SettingsNavigation>,[SETTING_NOTIFICATION_MANAGEMENT]);
  expect(screen.getByText('Editor')).toBeInTheDocument();
  const options = within(screen.getByRole('combobox')).getAllByRole('option');
  expect(options.map(o=>o.getAttribute('value'))).toEqual(['/dashboard/settings','/dashboard/notification-settings']);
  expect(document.querySelectorAll('nav a')).toHaveLength(2);
  expect(document.querySelector('nav a[aria-current="page"]')).toHaveAttribute('href','/dashboard/notification-settings');
});

it('keeps the profile menu compact and hides logs without permission',()=>{
  const view=show(<SettingTab/>,[]);
  expect(screen.getAllByRole('link')).toHaveLength(3);
  expect(screen.getByText('Settings Center').closest('a')).toHaveAttribute('href','/dashboard/settings');
  view.unmount();
  show(<SettingTab/>,[...permissions,SETTING_LOGS_MANAGEMENT]);
  expect(screen.getAllByRole('link')).toHaveLength(4);
});

it('does not show protected editors or cards without access',()=>{
  show(<><SettingsCenter/><SettingsNavigation>Editor</SettingsNavigation></>,[]);
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.queryByText('Editor')).toBeNull();
});
