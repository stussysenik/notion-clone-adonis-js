import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'pages'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.integer('parent_id').unsigned().nullable().references('id').inTable('pages').onDelete('CASCADE')
      table.string('title').notNullable().defaultTo('Untitled')
      table.string('icon').nullable()
      table.text('cover_url').nullable()
      table.boolean('is_favorite').notNullable().defaultTo(false)
      table.boolean('is_archived').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
