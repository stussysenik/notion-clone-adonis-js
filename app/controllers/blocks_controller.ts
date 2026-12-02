import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import Block from '#models/block'
import Page from '#models/page'

const blockValidator = vine.compile(
  vine.object({
    type: vine.string().trim(),
    content: vine.any(),
    position: vine.number().optional(),
  })
)

export default class BlocksController {
  async store({ params, request, response, auth }: HttpContext) {
    const user = auth.user!
    const page = await Page.query().where('id', params.pageId).where('userId', user.id).first()
    if (!page) return response.notFound()
    const payload = await request.validateUsing(blockValidator)
    await Block.create({
      pageId: page.id,
      type: payload.type,
      content: payload.content as Record<string, unknown>,
      position: payload.position ?? 0,
    })
    return response.redirect().back()
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.user!
    const block = await Block.query().where('id', params.id).whereHas('page', (q) => q.where('userId', user.id)).first()
    if (!block) return response.notFound()
    const payload = await request.validateUsing(blockValidator)
    block.merge({ type: payload.type, content: payload.content as Record<string, unknown>, position: payload.position ?? block.position })
    await block.save()
    return response.redirect().back()
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.user!
    const block = await Block.query().where('id', params.id).whereHas('page', (q) => q.where('userId', user.id)).first()
    if (!block) return response.notFound()
    await block.delete()
    return response.redirect().back()
  }
}
