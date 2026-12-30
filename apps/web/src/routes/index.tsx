import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, type FormEvent } from 'react'
import {
  healthCheck,
  todoCreate,
  todoDelete,
  todoList,
  todoToggle,
  type HealthData,
  type TodoItem,
} from '../lib/api'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const [health, setHealth] = useState<HealthData | null>(null)
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const [healthRes, todosRes] = await Promise.all([
        healthCheck(),
        todoList(),
      ])
      if (healthRes.error || healthRes.data?.code !== 0) {
        throw new Error(healthRes.data?.msg || 'Health check failed')
      }
      if (todosRes.error || todosRes.data?.code !== 0) {
        throw new Error(todosRes.data?.msg || 'Failed to load todos')
      }
      setHealth(healthRes.data.data ?? null)
      setTodos(todosRes.data.data?.items ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach go-zero API (:8888)')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || submitting) return

    setSubmitting(true)
    setError(null)
    try {
      const res = await todoCreate({ body: { title: trimmed } })
      if (res.error || res.data?.code !== 0 || !res.data.data) {
        throw new Error(res.data?.msg || 'Failed to create todo')
      }
      const created = res.data.data
      setTodos((prev) => [created, ...prev])
      setTitle('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create todo')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(id: number) {
    setError(null)
    try {
      const res = await todoToggle({ path: { id } })
      if (res.error || res.data?.code !== 0 || !res.data.data) {
        throw new Error(res.data?.msg || 'Failed to toggle todo')
      }
      const updated = res.data.data
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle todo')
    }
  }

  async function handleDelete(id: number) {
    setError(null)
    try {
      const res = await todoDelete({ path: { id } })
      if (res.error || res.data?.code !== 0) {
        throw new Error(res.data?.msg || 'Failed to delete todo')
      }
      setTodos((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete todo')
    }
  }

  return (
    <main>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>
            TanStack Start + go-zero
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#64748b' }}>
            Polyglot Monorepo MVP · 类型来自 <code>@repo/api-client</code>
          </p>
        </div>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.3rem 0.7rem',
            borderRadius: 999,
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: health?.status === 'ok' ? '#dcfce7' : '#fee2e2',
            color: health?.status === 'ok' ? '#166534' : '#991b1b',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: health?.status === 'ok' ? '#16a34a' : '#dc2626',
            }}
          />
          {health?.status === 'ok' ? 'API Online' : 'API Offline'}
        </span>
      </header>

      <section
        style={{
          backgroundColor: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '1.25rem',
          boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
        }}
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="新增一条待办..."
            style={{
              flex: 1,
              padding: '0.55rem 0.75rem',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              fontSize: '0.95rem',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: 8,
              border: 'none',
              backgroundColor: '#0f172a',
              color: '#fff',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: submitting || !title.trim() ? 'not-allowed' : 'pointer',
              opacity: submitting || !title.trim() ? 0.6 : 1,
            }}
          >
            {submitting ? '添加中...' : '添加'}
          </button>
        </form>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              marginBottom: '1rem',
              padding: '0.6rem 0.8rem',
              borderRadius: 8,
              backgroundColor: '#fef2f2',
              color: '#991b1b',
              fontSize: '0.875rem',
            }}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadData()}
              style={{
                border: '1px solid #fecaca',
                backgroundColor: '#fff',
                color: '#991b1b',
                borderRadius: 6,
                padding: '0.2rem 0.55rem',
                fontSize: '0.8rem',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              重试
            </button>
          </div>
        )}

        {loading ? (
          <p style={{ margin: '1rem 0', color: '#64748b', fontSize: '0.9rem' }}>加载中...</p>
        ) : todos.length === 0 ? (
          <p style={{ margin: '1rem 0', color: '#64748b', fontSize: '0.9rem' }}>暂无待办事项</p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {todos.map((todo) => (
              <li
                key={todo.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    cursor: 'pointer',
                    flex: 1,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => void handleToggle(todo.id)}
                  />
                  <span
                    style={{
                      textDecoration: todo.completed ? 'line-through' : 'none',
                      color: todo.completed ? '#94a3b8' : '#0f172a',
                      fontSize: '0.95rem',
                    }}
                  >
                    {todo.title}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => void handleDelete(todo.id)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#ef4444',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    padding: '0.25rem 0.45rem',
                  }}
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
