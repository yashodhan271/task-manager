import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import './App.css'

type Priority = 'Low' | 'Medium' | 'High'
type Filter = 'All' | 'Active' | 'Completed'
type Task = { id: number; title: string; category: string; priority: Priority; due: string; completed: boolean }

const starterTasks: Task[] = [
  { id: 1, title: 'Review project proposal', category: 'Work', priority: 'High', due: 'Today', completed: false },
  { id: 2, title: 'Book dentist appointment', category: 'Personal', priority: 'Medium', due: 'Tomorrow', completed: false },
  { id: 3, title: 'Send weekly progress update', category: 'Work', priority: 'Medium', due: 'Fri', completed: true },
  { id: 4, title: 'Pick up groceries', category: 'Personal', priority: 'Low', due: 'Sat', completed: false },
]

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    check: <path d="m5 12 4 4L19 6" />,
    grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    inbox: <><path d="M4 4h16v16H4z" /><path d="M4 14h5l2 3h2l2-3h5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('task-manager-tasks')
    return saved ? JSON.parse(saved) : starterTasks
  })
  const [filter, setFilter] = useState<Filter>('All')
  const [query, setQuery] = useState('')
  const [composerOpen, setComposerOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Work')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [due, setDue] = useState('Today')

  useEffect(() => { localStorage.setItem('task-manager-tasks', JSON.stringify(tasks)) }, [tasks])

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesFilter = filter === 'All' || (filter === 'Completed' ? task.completed : !task.completed)
    return matchesFilter && (task.title.toLowerCase().includes(query.toLowerCase()) || task.category.toLowerCase().includes(query.toLowerCase()))
  }), [tasks, filter, query])

  const completedCount = tasks.filter((task) => task.completed).length
  const completion = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0

  function addTask(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    setTasks((current) => [{ id: Date.now(), title: trimmed, category, priority, due, completed: false }, ...current])
    setTitle('')
    setComposerOpen(false)
  }

  function toggleTask(id: number) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  function deleteTask(id: number) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Icon name="check" size={18} /></span>Daymark</div>
        <nav aria-label="Task views">
          <button className={filter === 'All' ? 'nav-item active' : 'nav-item'} onClick={() => setFilter('All')}><Icon name="grid" />My tasks<span>{tasks.length}</span></button>
          <button className={filter === 'Active' ? 'nav-item active' : 'nav-item'} onClick={() => setFilter('Active')}><Icon name="inbox" />Active<span>{tasks.filter((task) => !task.completed).length}</span></button>
          <button className="nav-item" onClick={() => setFilter('All')}><Icon name="calendar" />Today</button>
          <button className={filter === 'Completed' ? 'nav-item active' : 'nav-item'} onClick={() => setFilter('Completed')}><Icon name="check" />Completed<span>{completedCount}</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="progress-label"><span>Weekly progress</span><strong>{completion}%</strong></div>
          <div className="progress-track"><div style={{ width: `${completion}%` }} /></div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div className="search"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" aria-label="Search tasks" /></div>
          <button className="create-button" onClick={() => setComposerOpen((open) => !open)}><Icon name="plus" size={18} />New task</button>
        </header>
        <div className="content">
          <div className="page-heading">
            <div><p className="eyebrow">YOUR WORKSPACE</p><h1>{filter === 'All' ? 'My tasks' : filter}</h1></div>
            <p className="date">Thursday, December 17</p>
          </div>

          {composerOpen && (
            <form className="composer" onSubmit={addTask}>
              <input className="task-title-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to be done?" autoFocus />
              <div className="composer-controls">
                <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category"><option>Work</option><option>Personal</option><option>Study</option></select>
                <select value={priority} onChange={(event) => setPriority(event.target.value as Priority)} aria-label="Priority"><option>Low</option><option>Medium</option><option>High</option></select>
                <select value={due} onChange={(event) => setDue(event.target.value)} aria-label="Due date"><option>Today</option><option>Tomorrow</option><option>Fri</option><option>Sat</option></select>
                <button type="submit" className="add-button" disabled={!title.trim()}>Add task</button>
              </div>
            </form>
          )}

          <div className="task-list" aria-live="polite">
            {visibleTasks.map((task) => (
              <article className={task.completed ? 'task-row completed' : 'task-row'} key={task.id}>
                <button className="check-button" onClick={() => toggleTask(task.id)} aria-label={task.completed ? `Mark ${task.title} active` : `Complete ${task.title}`}>{task.completed && <Icon name="check" size={15} />}</button>
                <div className="task-main"><h2>{task.title}</h2><div className="task-meta"><span className="category-dot" />{task.category}</div></div>
                <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><span className="due">{task.due}</span>
                <button className="delete-button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Icon name="trash" size={18} /></button>
              </article>
            ))}
            {visibleTasks.length === 0 && <div className="empty-state"><span><Icon name="check" size={28} /></span><h2>You're all clear</h2><p>No tasks match this view.</p></div>}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
