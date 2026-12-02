import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import Page from '#models/page'

const pageValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(1),
    icon: vine.string().trim().optional().nullable(),
  })
)

const pageUpdateValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(1).optional(),
    icon: vine.string().trim().optional().nullable(),
    isFavorite: vine.boolean().optional(),
    isArchived: vine.boolean().optional(),
  })
)

export default class PagesController {
  private serializePage(page: Page) {
    return {
      id: page.id,
      title: page.title,
      icon: page.icon,
      isFavorite: page.isFavorite,
      isArchived: page.isArchived,
      updatedAt: page.updatedAt?.toISO(),
    }
  }

  async index({ inertia, auth }: HttpContext) {
    const user = auth.user!
    const pages = await Page.query()
      .where('userId', user.id)
      .where('isArchived', false)
      .orderBy('isFavorite', 'desc')
      .orderBy('updatedAt', 'desc')
    return inertia.render('app/index', { pages: pages.map((p) => this.serializePage(p)) })
  }

  async store({ request, response, auth }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(pageValidator)
    const page = await Page.create({
      title: payload.title,
      icon: payload.icon ?? null,
      userId: user.id,
    })
    await page.related('blocks').create({
      type: 'paragraph',
      content: { text: '' },
      position: 0,
    })
    return response.redirect(`/app/pages/${page.id}`)
  }

  async show({ params, inertia, auth, response }: HttpContext) {
    const user = auth.user!
    const page = await Page.query()
      .where('id', params.id)
      .where('userId', user.id)
      .preload('blocks', (q) => q.orderBy('position'))
      .first()
    if (!page) return response.notFound('Page not found')

    const pages = await Page.query()
      .where('userId', user.id)
      .where('isArchived', false)
      .orderBy('isFavorite', 'desc')
      .orderBy('updatedAt', 'desc')

    return inertia.render('app/page', {
      page: {
        id: page.id,
        title: page.title,
        icon: page.icon,
        isFavorite: page.isFavorite,
        isArchived: page.isArchived,
        updatedAt: page.updatedAt?.toISO(),
        blocks: page.blocks.map((b) => ({
          id: b.id,
          type: b.type,
          content: b.content ?? {},
          position: b.position,
        })),
      },
      pages: pages.map((p) => this.serializePage(p)),
    })
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.user!
    const page = await Page.query().where('id', params.id).where('userId', user.id).first()
    if (!page) return response.notFound('Page not found')
    const payload = await request.validateUsing(pageUpdateValidator)
    page.merge(payload)
    await page.save()
    return response.redirect().back()
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.user!
    const page = await Page.query().where('id', params.id).where('userId', user.id).first()
    if (!page) return response.notFound('Page not found')
    page.isArchived = true
    await page.save()
    return response.redirect('/app')
  }
}
