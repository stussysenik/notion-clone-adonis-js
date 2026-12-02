import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'blocks'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('page_id').unsigned().references('id').inTable('pages').onDelete('CASCADE').notNullable()
      table.integer('parent_block_id').unsigned().nullable().references('id').inTable('blocks').onDelete('CASCADE')
      table.string('type').notNullable().defaultTo('paragraph')
      table.json('content').notNullable()
      table.integer('position').notNullable().defaultTo(0)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
