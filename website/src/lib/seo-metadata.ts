export type SeoOverride = { title: string | null; description: string | null; seoImageUrl?: string | null }

export function resolveSeoMetadata(base: { title: string; description: string; image: string }, override: SeoOverride | null) {
  const title = override?.title?.trim() || base.title
  const description = override?.description?.trim() || base.description
  return { title, description, shareTitle: title, shareDescription: description, image: override?.seoImageUrl?.trim() || base.image }
}

export function pageJsonLd(canonical: URL, name: string, description: string, image: string, breadcrumbLabel: string) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: canonical.href,
    name,
    description,
    image: new URL(image, canonical.origin).href,
    inLanguage: 'ru-RU',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Главная', item: new URL('/', canonical).href },
        { '@type': 'ListItem', position: 2, name: breadcrumbLabel, item: canonical.href },
      ],
    },
  }).replace(/</g, '\\u003c')
}
