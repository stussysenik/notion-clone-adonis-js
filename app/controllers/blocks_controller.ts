import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import Block from '#models/block'
import Page from '#models/page'

const blockValidator = vine.compile(
  vine.object({
    type: vine.string().trim().optional(),
    content: vine.any().optional(),
    position: vine.number().optional(),
  })
)

export default class BlocksController {
  async store({ params, request, response, auth }: HttpContext) {
    const user = auth.user!
    const page = await Page.query().where('id', params.pageId).where('userId', user.id).first()
    if (!page) return response.notFound()

    const payload = await request.validateUsing(blockValidator)
    const position = payload.position ?? 0

    // Shift blocks at/after position
    const siblings = await Block.query().where('pageId', page.id).where('position', '>=', position).orderBy('position', 'desc')
    for (const sibling of siblings) {
      sibling.position = sibling.position + 1
      await sibling.save()
    }

    const block = await Block.create({
      pageId: page.id,
      type: payload.type ?? 'paragraph',
      content: (payload.content as Record<string, unknown>) ?? { text: '' },
      position,
    })

    if (request.accepts(['json'])) {
      return response.json({ block: block.serialize() })
    }
    return response.redirect().back()
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.user!
    const block = await Block.query()
      .where('id', params.id)
      .whereHas('page', (q) => q.where('userId', user.id))
      .first()
    if (!block) return response.notFound()

    const payload = await request.validateUsing(blockValidator)
    block.merge({
      type: payload.type ?? block.type,
      content: (payload.content as Record<string, unknown>) ?? block.content,
      position: payload.position ?? block.position,
    })
    await block.save()

    if (request.accepts(['json'])) {
      return response.json({ block: block.serialize() })
    }
    return response.redirect().back()
  }

  async destroy({ params, request, response, auth }: HttpContext) {
    const user = auth.user!
    const block = await Block.query()
      .where('id', params.id)
      .whereHas('page', (q) => q.where('userId', user.id))
      .first()
    if (!block) return response.notFound()

    const pageId = block.pageId
    const pos = block.position
    await block.delete()

    const siblings = await Block.query().where('pageId', pageId).where('position', '>', pos).orderBy('position')
    for (const sibling of siblings) {
      sibling.position = sibling.position - 1
      await sibling.save()
    }

    if (request.accepts(['json'])) {
      return response.json({ ok: true })
    }
    return response.redirect().back()
  }
}
