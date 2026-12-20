import { z } from 'zod'

import { contentBlockListSchema } from './content'

export const managedPageKeySchema = z.enum([
  'HOME', 'COFFEE', 'RESTAURANTS', 'DELIVERY', 'APP', 'LOYALTY', 'CERTIFICATES', 'BAKERY',
  'FRANCHISE', 'JOBS', 'CONTACTS', 'ABOUT', 'BANQUETS', 'PROMOTIONS',
])
export type ManagedPageKey = z.infer<typeof managedPageKeySchema>

export const coffeeTasteSchema = z.object({
  title: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(300),
  imageUrl: z.string().trim().min(1).max(2_048).refine((value) => value.startsWith('/') || /^https?:\/\//.test(value), 'Expected an absolute URL or a site-relative path'),
}).strict()
export type CoffeeTaste = z.infer<typeof coffeeTasteSchema>

export const appChoiceSchema = z.object({
  id: z.uuid(),
  label: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(500),
  imageUrl: z.string().trim().min(1).max(2_048).refine((value) => value.startsWith('/') || /^https?:\/\//.test(value), 'Expected an absolute URL or a site-relative path'),
  imageAlt: z.string().trim().min(1).max(240),
}).strict()
export type AppChoice = z.infer<typeof appChoiceSchema>

export const managedPageImageSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  imageUrl: z.string().trim().min(1).max(2_048).refine((value) => value.startsWith('/') || /^https?:\/\//.test(value), 'Expected an absolute URL or a site-relative path'),
  imageAlt: z.string().trim().max(240),
}).strict()
export type ManagedPageImage = z.infer<typeof managedPageImageSchema>

const nullableHeroText = (max: number) => z.string().trim().min(1).max(max).nullable()
const nullableHeroUrl = z.string().trim().min(1).max(2_048).refine((value) => value.startsWith('/') || /^https?:\/\//.test(value), 'Expected an absolute URL or a site-relative path').nullable()

export const managedPageSchema = z.object({
  id: z.uuid(),
  key: managedPageKeySchema,
  title: z.string().trim().min(1).max(180),
  heroTitle: nullableHeroText(180),
  heroDescription: nullableHeroText(500),
  heroImageUrl: nullableHeroUrl,
  seoTitle: nullableHeroText(180),
  seoDescription: nullableHeroText(320),
  seoImageUrl: nullableHeroUrl,
  coffeeTastes: z.array(coffeeTasteSchema).min(1).max(12).nullable(),
  appChoices: z.array(appChoiceSchema).min(1).max(6).nullable(),
  images: z.array(managedPageImageSchema).max(24),
  blocks: contentBlockListSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type ManagedPage = z.infer<typeof managedPageSchema>
export const upsertManagedPageRequestSchema = managedPageSchema.omit({ id: true, createdAt: true, updatedAt: true }).extend({
  heroTitle: nullableHeroText(180).optional(),
  heroDescription: nullableHeroText(500).optional(),
  heroImageUrl: nullableHeroUrl.optional(),
  seoTitle: nullableHeroText(180).optional(),
  seoDescription: nullableHeroText(320).optional(),
  seoImageUrl: nullableHeroUrl.optional(),
  coffeeTastes: z.array(coffeeTasteSchema).min(1).max(12).nullable().optional(),
  appChoices: z.array(appChoiceSchema).min(1).max(6).nullable().optional(),
  images: z.array(managedPageImageSchema).max(24).optional(),
}).strict()
export type UpsertManagedPageRequest = z.infer<typeof upsertManagedPageRequestSchema>
export const managedPageListResponseSchema = z.object({ pages: z.array(managedPageSchema) })
export const managedPageResponseSchema = z.object({ page: managedPageSchema })

// Previously the editor persisted its initial copy even when only the photo changed.
export function resolveFranchiseHero(page?: Partial<Pick<ManagedPage, 'heroTitle' | 'heroDescription'>> | null) {
  const title = page?.heroTitle
  const description = page?.heroDescription
  return {
    heroTitle: !title || title.replace(/\s+/g, ' ') === 'Открывайте место, куда хочется вернуться'
      ? 'Франшиза кофейни\n«Чашка кофе»'
      : title,
    heroDescription: !description || description === 'Не просто точку с кофе — живой ресторан с характером, понятной моделью и поддержкой на каждом шаге.'
      ? 'Откройте кофейню с готовым меню, технологиями кухни и кофе нашей обжарки. Поможем оценить помещение, обучить команду и наладить работу после открытия.'
      : description,
  }
}

export function resolveFranchiseImages(saved: ManagedPageImage[] = []) {
  const photo = (fallback: ManagedPageImage) => saved.find(image => image.id === fallback.id) ?? fallback
  return {
    roastery: photo({ id: 'roastery', label: 'Блок о собственной обжарке', imageUrl: '/images/stock/franchise-roastery.jpg', imageAlt: 'Обжарка кофе Чашки кофе' }),
    project: photo({ id: 'project', label: 'От идеи до готового ресторана', imageUrl: '/images/franchise/design.jpg', imageAlt: 'Команда за изучением плана помещения' }),
    support: photo({ id: 'support', label: 'До открытия. И дальше — вместе', imageUrl: '/images/franchise/kitchen.jpg', imageAlt: 'Повара за работой на кухне ресторана' }),
  }
}
