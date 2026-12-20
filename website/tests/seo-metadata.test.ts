import { expect, test } from 'bun:test'

import { pageJsonLd, resolveSeoMetadata } from '../src/lib/seo-metadata'

test('overrides only filled SEO fields and keeps page defaults', () => {
  expect(resolveSeoMetadata({ title: 'О компании', description: 'История', image: '/default.jpg' }, {
    title: 'Наша история', description: null, seoImageUrl: null,
  })).toEqual({
    title: 'Наша история', description: 'История', shareTitle: 'Наша история',
    shareDescription: 'История', image: '/default.jpg',
  })
})

test('uses existing metadata when there is no override', () => {
  expect(resolveSeoMetadata({ title: 'Кофе', description: 'Свой кофе', image: '/coffee.jpg' }, null)).toEqual({
    title: 'Кофе', description: 'Свой кофе', shareTitle: 'Кофе', shareDescription: 'Свой кофе', image: '/coffee.jpg',
  })
})

test('page JSON-LD uses canonical links and safely embeds editor text in HTML', () => {
  const canonical = new URL('https://example.com/franchise/')
  const name = 'Франшиза </script><script>'
  const json = pageJsonLd(canonical, name, 'Описание', '/cover.jpg', 'Франшиза')
  expect(json).not.toContain('<')
  const page = JSON.parse(json)
  expect(page.name).toBe(name)
  expect(page.url).toBe(canonical.href)
  expect(page.image).toBe('https://example.com/cover.jpg')
  expect(page.breadcrumb.itemListElement).toEqual([
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://example.com/' },
    { '@type': 'ListItem', position: 2, name: 'Франшиза', item: canonical.href },
  ])
})
