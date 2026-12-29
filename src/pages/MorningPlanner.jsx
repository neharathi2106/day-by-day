
import { useEffect, useState } from 'react'
import {
  Sun, Plus, ListTodo, CheckCircle2,
  Flag, Trash2, Clock, Circle, Pencil, X
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  getDailyPlan,
  getTasks,
  addTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  updateDailyGoal,
  calculateTaskStats
} from '../services/taskService'

const emptyTask = {
  title: '',
  description: '',
  category: 'Education',
  priority: 'medium',
  estimated_minutes: '',
  is_compulsory: false
}

export default function MorningPlanner() {
  const { user } = useAuth()

  const [plan, setPlan] = useState(null)
  const [tasks, setTasks] = useState([])
  const [goal, setGoal] = useState('')
  const [form, setForm] = useState(emptyTask)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!user?.id) return

    let active = true

    async function loadPlanner() {
      try {
        const dailyPlan = await getDailyPlan(user.id)
        const dailyTasks = await getTasks(dailyPlan.id)

        if (!active) return

        setPlan(dailyPlan)
        setGoal(dailyPlan.daily_goal || '')
        setTasks(dailyTasks)
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadPlanner()

    return () => {
      active = false
    }
  }, [user?.id])

  const stats = calculateTaskStats(tasks)

  function changeField(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyTask)
  }

  async function handleSaveGoal() {
    if (!plan || busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      await updateDailyGoal(plan.id, goal)
      setMessage('Daily intention saved!')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleSaveTask(e) {
    e.preventDefault()

    if (!plan || !form.title.trim() || busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (editingId) {
        const updated = await updateTask(editingId, form)

        setTasks(previous =>
          previous.map(task =>
            task.id === editingId ? updated : task
          )
        )
      } else {
        const created = await addTask(
          user.id,
          plan.id,
          form
        )

        setTasks(previous => [...previous, created])
      }

      closeForm()
      setMessage('Task saved successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function handleEdit(task) {
    setEditingId(task.id)

    setForm({
      title: task.title,
      description: task.description || '',
      category: task.category || 'Other',
      priority: task.priority || 'medium',
      estimated_minutes: task.estimated_minutes || '',
      is_compulsory: Boolean(task.is_compulsory)
    })

    setShowForm(true)
  }

  async function handleToggle(task) {
    if (busy) return

    setBusy(true)
    setError('')

    try {
      const status =
        task.status === 'completed'
          ? 'pending'
          : 'completed'

      const updated = await updateTaskStatus(
        task.id,
        status
      )

      setTasks(previous =>
        previous.map(item =>
          item.id === task.id ? updated : item
        )
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(taskId) {
    if (busy) return

    if (!window.confirm('Delete this task?')) return

    setBusy(true)
    setError('')

    try {
      await deleteTask(taskId)

      setTasks(previous =>
        previous.filter(task => task.id !== taskId)
      )

      if (editingId === taskId) closeForm()

      setMessage('Task deleted.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="p-10 text-purple-600">
        Loading your daily planner...
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="flex items-center gap-3">
            <Sun className="text-purple-500" size={32} />

            <h1 className="text-3xl font-bold">
              Morning Planner
            </h1>
          </div>

          <p className="text-gray-500 mt-2">
            Start your day with intention.
          </p>
        </div>

        <button
          disabled={!plan || busy}
          onClick={() => {
            setForm(emptyTask)
            setEditingId(null)
            setShowForm(true)
          }}
          className="flex items-center gap-2 bg-[#80503F] text-white px-5 py-3 rounded-xl disabled:opacity-50"
        >
          <Plus size={20} />
          Add task
        </button>

      </div>

      {error && (
        <div role="alert" className="bg-red-50 text-red-600 p-4 rounded-xl">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="bg-green-50 text-green-700 p-4 rounded-xl">
          {message}
        </div>
      )}

      {/* Statistics */}
      <div className="grid sm:grid-cols-3 gap-4">

        {[
          {
            icon: ListTodo,
            label: "Today's tasks",
            value: stats.total
          },
          {
            icon: Flag,
            label: 'Compulsory',
            value: stats.compulsory
          },
          {
            icon: CheckCircle2,
            label: 'Completed',
            value: stats.completed
          }
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm"
          >
            <Icon className="text-purple-500" />

            <p className="text-gray-500 mt-3 text-sm">
              {label}
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {value}
            </h2>
          </div>
        ))}

      </div>

      {/* Daily intention */}
      <div className="bg-white p-6 rounded-2xl border border-purple-100">

        <h2 className="text-xl font-semibold">
          Today's intention
        </h2>

        <p className="text-sm text-gray-500 mt-2">
          What would make today meaningful?
        </p>

        <textarea
          value={goal}
          onChange={e => setGoal(e.target.value)}
          placeholder="Today I want to focus on..."
          className="w-full bg-purple-50 rounded-xl p-4 mt-4 outline-none resize-y"
          rows={3}
        />

        <button
          disabled={!plan || busy}
          onClick={handleSaveGoal}
          className="bg-[#80503F] text-white px-5 py-2 rounded-xl mt-3 disabled:opacity-50"
        >
          Save intention
        </button>

      </div>

      {/* Add and edit task form */}
      {showForm && (
        <form
          onSubmit={handleSaveTask}
          className="bg-white rounded-2xl p-6 border border-purple-200 space-y-4"
        >

          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              {editingId ? 'Edit task' : 'Add a new task'}
            </h2>

            <button
              type="button"
              aria-label="Close task form"
              onClick={closeForm}
              disabled={busy}
            >
              <X />
            </button>
          </div>

          <label className="block text-sm font-medium">
            Task name
            <input
              value={form.title}
              onChange={e => changeField('title', e.target.value)}
              placeholder="e.g. Study DSA"
              className="w-full border border-purple-100 rounded-xl p-3 mt-2 outline-none"
              required
            />
          </label>

          <label className="block text-sm font-medium">
            Description
            <textarea
              value={form.description}
              onChange={e => changeField('description', e.target.value)}
              placeholder="Additional details (optional)"
              className="w-full border border-purple-100 rounded-xl p-3 mt-2 outline-none"
              rows={2}
            />
          </label>

          <div className="grid sm:grid-cols-3 gap-4">

            <label className="text-sm font-medium">
              Category
              <select
                value={form.category}
                onChange={e => changeField('category', e.target.value)}
                className="w-full border border-purple-100 rounded-xl p-3 mt-2"
              >
                {[
                  'Education', 'Work', 'Project',
                  'Personal', 'Wellness',
                  'Household', 'Other'
                ].map(category => (
                  <option key={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Priority
              <select
                value={form.priority}
                onChange={e => changeField('priority', e.target.value)}
                className="w-full border border-purple-100 rounded-xl p-3 mt-2"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="text-sm font-medium">
              Estimated minutes
              <input
                type="number"
                min="1"
                step="1"
                value={form.estimated_minutes}
                onChange={e => changeField(
                  'estimated_minutes',
                  e.target.value
                )}
                placeholder="30"
                className="w-full border border-purple-100 rounded-xl p-3 mt-2"
              />
            </label>

          </div>

          <label className="flex items-center gap-3 bg-purple-50 p-4 rounded-xl">
            <input
              type="checkbox"
              checked={form.is_compulsory}
              onChange={e => changeField(
                'is_compulsory',
                e.target.checked
              )}
              className="accent-purple-600 w-5 h-5"
            />

            This is a compulsory task
          </label>

          <button
            type="submit"
            disabled={busy}
            className="bg-[#80503F] text-white px-6 py-3 rounded-xl disabled:opacity-50"
          >
            {busy ? 'Saving...' : 'Save task'}
          </button>

        </form>
      )}

      {/* Task list */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100">

        <h2 className="text-xl font-semibold mb-5">
          My daily tasks
        </h2>

        {tasks.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <ListTodo size={40} className="mx-auto mb-4" />

            <p>No tasks added yet.</p>
            <p className="text-sm mt-2">
              Add your first task to plan your day.
            </p>
          </div>
        )}

        {tasks.map(task => (
          <div
            key={task.id}
            className="flex flex-wrap items-center gap-4 border-b border-purple-50 py-4"
          >

            <button
              disabled={busy}
              aria-label={
                task.status === 'completed'
                  ? 'Mark pending'
                  : 'Mark completed'
              }
              onClick={() => handleToggle(task)}
            >
              {task.status === 'completed' ? (
                <CheckCircle2
                  className="text-green-500"
                  size={26}
                />
              ) : (
                <Circle
                  className="text-purple-300"
                  size={26}
                />
              )}
            </button>

            <div className="flex-1 min-w-[120px]">

              <p className={`font-medium ${
                task.status === 'completed'
                  ? 'line-through text-gray-400'
                  : ''
              }`}>
                {task.title}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-1">

                {task.category}

                {task.estimated_minutes && (
                  <>
                    <Clock size={13} />
                    {task.estimated_minutes} min
                  </>
                )}

                {task.is_compulsory && (
                  <span className="text-purple-600">
                    · Compulsory
                  </span>
                )}

                {task.status === 'skipped' && (
                  <span>· Skipped</span>
                )}

              </div>

            </div>

            <span className={`text-xs px-3 py-1 rounded-full ${
              task.priority === 'high'
                ? 'bg-red-50 text-red-600'
                : task.priority === 'medium'
                ? 'bg-amber-50 text-amber-600'
                : 'bg-green-50 text-green-600'
            }`}>
              {task.priority}
            </span>

            <button
              disabled={busy}
              aria-label="Edit task"
              onClick={() => handleEdit(task)}
              className="text-gray-400 hover:text-purple-600"
            >
              <Pencil size={18} />
            </button>

            <button
              disabled={busy}
              aria-label="Delete task"
              onClick={() => handleDelete(task.id)}
              className="text-gray-400 hover:text-red-500"
            >
              <Trash2 size={18} />
            </button>

          </div>
        ))}

        {/* Progress bar */}
        <div className="mt-6">

          <div className="flex justify-between text-sm mb-3">
            <span className="text-gray-500">
              Daily completion
            </span>

            <span className="text-purple-600 font-semibold">
              {stats.completionRate}%
            </span>
          </div>

          <div className="w-full bg-purple-100 h-3 rounded-full overflow-hidden">
            <div
              className="bg-[#B77E69] h-full rounded-full transition-all duration-500"
              style={{
                width: `${stats.completionRate}%`
              }}
            />
          </div>

        </div>

      </div>

    </div>
  )
}
