
import { db, schema } from '@/db'
import { desc } from 'drizzle-orm'

export async function GET() {
  const rows = await db.select().from(schema.todos).orderBy(desc(schema.todos.createdAt))
  return Response.json(rows)
}

export async function POST(req: Request) {
  const { title } = await req.json()
  const t = String(title || '').trim()
  if (!t) return new Response('Bad Request', { status: 400 })
  await db.insert(schema.todos).values({ title: t })
  return new Response(null, { status: 201 })
}
