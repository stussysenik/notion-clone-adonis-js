import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Block from '#models/block'

export default class Page extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare parentId: number | null

  @column()
  declare title: string

  @column()
  declare icon: string | null

  @column()
  declare coverUrl: string | null

  @column()
  declare isFavorite: boolean

  @column()
  declare isArchived: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Page, { foreignKey: 'parentId' })
  declare parent: BelongsTo<typeof Page>

  @hasMany(() => Page, { foreignKey: 'parentId' })
  declare children: HasMany<typeof Page>

  @hasMany(() => Block)
  declare blocks: HasMany<typeof Block>
}
