import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Page from '#models/page'

export default class Block extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare pageId: number

  @column()
  declare parentBlockId: number | null

  @column()
  declare type: string

  @column({
    prepare: (value: unknown) => JSON.stringify(value ?? {}),
    consume: (value: unknown) => {
      if (typeof value === 'string') {
        try { return JSON.parse(value) } catch { return value }
      }
      return value ?? {}
    },
  })
  declare content: Record<string, unknown>

  @column()
  declare position: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => Page)
  declare page: BelongsTo<typeof Page>
}
