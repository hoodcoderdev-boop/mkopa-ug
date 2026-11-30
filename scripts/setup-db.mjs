#!/usr/bin/env node
// Applies supabase/migrations/*.sql then supabase/seed.sql to your Supabase project
// through the Management API. Usage: npm run db:push
import { readFile, readdir } from 'node:fs/promises'
import dns from 'node:dns'
import path from 'node:path'

// Some sandboxes have no working IPv6 route; Node keeps trying IPv6 first.
dns.setDefaultResultOrder('ipv4first')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const token = process.env.SUPABASE_ACCESS_TOKEN
const adminEmail = process.env.ADMIN_EMAIL

if (!url || !token) {
  console.error('Need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_ACCESS_TOKEN in .env.local')
  process.exit(1)
}

const ref = new URL(url).hostname.split('.')[0]

async function sql(query) {
  let lastError
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      const text = await res.text()
      if (!res.ok) throw new Error(`${res.status} ${text}`)
      return text
    } catch (error) {
      lastError = error
      // The sandbox network drops connections now and then; retrying is cheaper than a manual re-run.
      if (attempt < 4) await new Promise((r) => setTimeout(r, attempt * 1500))
    }
  }
  throw lastError
}

const root = path.resolve(import.meta.dirname, '..')
const migrationsDir = path.join(root, 'supabase/migrations')

for (const file of (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort()) {
  process.stdout.write(`migration ${file} ... `)
  await sql(await readFile(path.join(migrationsDir, file), 'utf8'))
  console.log('ok')
}

process.stdout.write('seed ... ')
await sql(await readFile(path.join(root, 'supabase/seed.sql'), 'utf8'))
console.log('ok')

if (adminEmail) {
  process.stdout.write(`admin ${adminEmail} ... `)
  await sql(
    `update public.profiles set is_admin = true where lower(email) = lower(${JSON.stringify(adminEmail)});`,
  )
  console.log('ok')
}

const [{ count }] = JSON.parse(await sql('select count(*)::int as count from public.products;'))
console.log(`done — ${count} products in the catalogue.`)
