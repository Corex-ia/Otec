import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/crm', '/aula-virtual', '/dashboard', '/auth'],
    },
    sitemap: 'https://elpoderdecrear.cl/sitemap.xml',
  };
}
