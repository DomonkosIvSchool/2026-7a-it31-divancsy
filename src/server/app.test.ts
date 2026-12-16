import { describe, expect, it } from 'vitest'
import { createApp } from './app'
import { createMemoryStore } from './store'

describe('API', () => {
  const app = () =>
    createApp(
      createMemoryStore([
        { id: 1, title: 'Test', category: 'A', note: '', rating: 3, done: false, createdAt: '2026-01-01T00:00:00.000Z' },
      ]),
    )

  it('health liefert ok', async () => {
    const res = await app().request('/api/health')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })

  it('GET /api/items liefert die Einträge', async () => {
    const res = await app().request('/api/items')
    const body = (await res.json()) as unknown[]
    expect(body).toHaveLength(1)
  })

  it('POST /api/items legt einen gültigen Eintrag mit Status 201 an', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Basslinie üben' }),
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({
      id: 2,
      title: 'Basslinie üben',
      category: 'Allgemein',
      rating: 3,
      done: false,
    })
  })

  it('POST /api/items weist ungültige Eingaben mit Status 400 zurück', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '' }),
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ error: 'Ungültige Eingabe' })
  })

  it('PATCH /api/items/:id ändert einen Eintrag und validiert die Bewertung', async () => {
    const instance = app()
    const res = await instance.request('/api/items/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: true, rating: 5 }),
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ id: 1, done: true, rating: 5 })

    const invalid = await instance.request('/api/items/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: 6 }),
    })
    expect(invalid.status).toBe(400)
  })

  it('PATCH /api/items/:id liefert 404 für unbekannte Einträge', async () => {
    const res = await app().request('/api/items/9999', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: true }),
    })

    expect(res.status).toBe(404)
  })

  it('DELETE /api/items/:id löscht einen Eintrag und liefert danach 404', async () => {
    const instance = app()
    const deleted = await instance.request('/api/items/1', { method: 'DELETE' })
    expect(deleted.status).toBe(204)

    const missing = await instance.request('/api/items/1', { method: 'DELETE' })
    expect(missing.status).toBe(404)
  })

  it('weist ungültiges JSON mit Status 400 zurück', async () => {
    const res = await app().request('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Ungültiges JSON' })
  })
})
