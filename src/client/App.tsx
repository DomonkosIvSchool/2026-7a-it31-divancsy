import { useEffect, useState } from 'preact/hooks'
import type { Item } from '../shared/schemas'
import { api } from './api'

// Basslab-Thema: a practice log. Three buttons speak to the backend via api,
// everything else stays in the browser (Preact State).
const CATEGORIES = ['Gebra', 'Repertoire', 'Equipment', 'Allgemein']

export function App() {
  // ---- State -------------------------------------------------------------
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[3])
  const [note, setNote] = useState('')

  // ---- List-Laden from the API (also after every Action) -----------------
  function reload() {
    api
      .list()
      .then((fresh) => setItems(fresh))
      .catch((e: Error) => setError(`API not answering: ${e.message}`))
  }

  useEffect(() => {
    reload()
  }, [])

  // ---- Actions: Create / Done / Delete (api in src/client/api.ts) --------
  async function addEntry() {
    if (!title.trim()) {
      setError('Title needed. Type it in the input first.')
      return
    }
    try {
      await api.create({
        title: title.trim(),
        category: category.trim() || 'Allgemein',
        note: note.trim(),
        rating: 3,
      })
      setError('')
      setTitle('')
      setNote('')
      reload()
    } catch (e) {
      setError(`Could not create entry: ${(e as Error).message}`)
    }
  }

  async function toggleDone(id: number, done: boolean) {
    try {
      await api.update(id, { done })
      reload()
    } catch (e) {
      setError(`Could not change entry ${id}: ${(e as Error).message}`)
    }
  }

  async function deleteEntry(id: number) {
    try {
      await api.remove(id)
      reload()
    } catch (e) {
      setError(`Could not delete entry ${id}: ${(e as Error).message}`)
    }
  }

  // ---- Render -------------------------------------------------------------
  return (
    <main class="mx-auto max-w-2xl p-6">
      <header class="mb-6 border-b-2 border-brand/20 pb-4">
        <h1 class="text-3xl font-bold tracking-tight text-brand">Basslab</h1>
        <p class="mt-1 text-sm text-slate-600">
          Practise-Log: New below, done with checkbox, delete with ✕.
        </p>
      </header>

      {error && (
        <p role="alert" class="mb-4 rounded-lg border border-red-300 bg-red-100 p-3 text-sm text-red-800">
          ⚠ {error}
        </p>
      )}

      <section class="mb-6 rounded-xl bg-brand-soft p-4">
        <h2 class="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-dark">
          New Entry
        </h2>
        <label class="mb-3 block text-xs uppercase tracking-wide text-slate-500" htmlFor="title">
          Title
        </label>
        <input
          id="title"
          class="mb-4 w-full rounded-md border border-slate-300 bg-white p-2 text-sm outline-none focus:border-brand"
          type="text"
          placeholder="e.g. Scale practice G string"
          value={title}
          onInput={(e) => setTitle((e.currentTarget as HTMLInputElement).value)}
        />
        <label class="mb-3 block text-xs uppercase tracking-wide text-slate-500" htmlFor="note">
          Note
        </label>
        <input
          id="note"
          class="mb-4 w-full rounded-md border border-slate-300 bg-white p-2 text-sm outline-none focus:border-brand"
          type="text"
          placeholder="short comment"
          value={note}
          onInput={(e) => setNote((e.currentTarget as HTMLInputElement).value)}
        />
        <label class="mb-3 block text-xs uppercase tracking-wide text-slate-500" htmlFor="category">
          Category
        </label>
        <select
          class="mb-4 rounded-md border border-slate-300 bg-white p-2 text-sm"
          id="category"
          value={category}
          onChange={(e) => setCategory((e.currentTarget as HTMLSelectElement).value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          class="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          type="button"
          onClick={() => {
            void addEntry()
          }}
        >
          ➕ Create Entry
        </button>
      </section>

      <p class="mb-3 text-xs text-slate-500">{items.length} Entries</p>

      <ul class="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            class="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <span class="text-xs uppercase tracking-wide text-brand">{item.category}</span>
              <h2
                class={`font-semibold text-slate-800 ${item.done ? 'text-slate-400 line-through' : ''}`}
              >
                {item.title}
              </h2>
              {item.note && <p class="text-sm text-slate-600">{item.note}</p>}
              <div class="mt-2 flex items-center gap-2">
                <input
                  class="mr-2 accent-brand"
                  type="checkbox"
                  checked={item.done}
                  onChange={() => {
                    void toggleDone(item.id, !item.done)
                  }}
                />
                <span class="text-xs text-slate-500">{item.done ? 'finished' : 'open'}</span>
              </div>
            </div>
            <button
              class="rounded-md border border-red-300 px-2 py-1 text-sm text-red-700 hover:bg-red-100"
              type="button"
              title="delete"
              onClick={() => {
                void deleteEntry(item.id)
              }}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
