import CONFIG from '@root/config';
import {absoluteUrl, defaultOgImage, siteDescription} from '../../_lib/seo';
import {JsonLd} from './json-ld';

export function OrganizationJsonLd() {
  const origin = absoluteUrl('/'); 
  return (
    <JsonLd
      data={[
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: CONFIG.APP_HEADER,
          url: origin,
          logo: defaultOgImage(),
          description: siteDescription(),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: CONFIG.APP_HEADER,
          url: origin,
          description: siteDescription(),
          inLanguage: 'fa-IR',
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${absoluteUrl('/products')}?search={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        },
      ]}
    />
  );
}
