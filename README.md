# Notion Clone

AdonisJS 6 + Inertia + Vue 3 + Tailwind starter for a Notion-like workspace.

## Run

```bash
npm install
cp .env.example .env
node ace generate:key
node ace migration:run
npm run dev
```

App: http://localhost:3333 (Adonis may pick another port if busy).

## Current

- Auth: register/login/logout (session)
- Pages: create/list/view/update title
- Blocks: basic paragraph create/update/delete
- Stack: AdonisJS, Lucid/SQLite, Inertia, Vue 3, Tailwind v4

## Next

- Rich block editor, slash commands, drag/drop
- Databases/views, search, sharing/permissions
- MCP server for workspace/tools
