import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import Page from '#models/page'

const pageValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(1),
    icon: vine.string().trim().optional(),
  })
)

export default class PagesController {
  async index({ inertia, auth }: HttpContext) {
    const user = auth.user!
    const pages = await Page.query().where('userId', user.id).whereNull('parentId').orderBy('updatedAt', 'desc')
    return inertia.render('app/index', { pages: pages.map((p) => p.serialize()) })
  }

  async store({ request, response, auth }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(pageValidator)
    const page = await Page.create({ ...payload, userId: user.id })
    await page.related('blocks').create({
      type: 'paragraph',
      content: { text: '' },
      position: 0,
    })
    return response.redirect(`/app/pages/${page.id}`)
  }

  async show({ params, inertia, auth, response }: HttpContext) {
    const user = auth.user!
    const page = await Page.query().where('id', params.id).where('userId', user.id).preload('blocks', (q) => q.orderBy('position')).first()
    if (!page) return response.notFound('Page not found')
    const pages = await Page.query().where('userId', user.id).whereNull('parentId').orderBy('updatedAt', 'desc')
    return inertia.render('app/page', { page: page.serialize(), pages: pages.map((p) => p.serialize()) })
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.user!
    const page = await Page.query().where('id', params.id).where('userId', user.id).first()
    if (!page) return response.notFound('Page not found')
    const payload = await request.validateUsing(pageValidator)
    page.merge(payload)
    await page.save()
    return response.redirect().back()
  }
}
