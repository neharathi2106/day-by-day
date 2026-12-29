
import { useEffect, useState } from 'react'
import {
  ListTodo, CheckCircle2, Clock,
  Flag, Circle, MessageSquare
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  getDailyPlan,
  getTasks,
  updateTaskStatus,
  calculateTaskStats
} from '../services/taskService'

export default function MyTasks() {
  const { user } = useAuth()

  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [reasons, setReasons] = useState({})
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!user?.id) return

    let active = true

    async function loadTasks() {
      try {
        const plan = await getDailyPlan(user.id)
        const data = await getTasks(plan.id)

        if (!active) return

        setTasks(data)

        setReasons(
          Object.fromEntries(
            data.map(task => [
              task.id,
              task.reason_incomplete || ''
            ])
          )
        )
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadTasks()

    return () => {
      active = false
    }
  }, [user?.id])

  const stats = calculateTaskStats(tasks)

  const filteredTasks = tasks.filter(task =>
    filter === 'all' || task.status === filter
  )

  async function changeStatus(task, status) {
    if (busy) return

    const reason =
      status === 'completed'
        ? null
        : (reasons[task.id] || '').trim()

    if (status === 'skipped' && !reason) {
      setError('Please enter a reason before skipping this task.')
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const updated = await updateTaskStatus(
        task.id,
        status,
        reason
      )

      setTasks(previous =>
        previous.map(item =>
          item.id === task.id ? updated : item
        )
      )

      if (status === 'completed') {
        setReasons(previous => ({
          ...previous,
          [task.id]: ''
        }))
      }

      setMessage('Task updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="p-10 text-purple-600">
        Loading your tasks...
      </div>
    )
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center gap-3">
        <ListTodo size={32} className="text-purple-500" />

        <div>
          <h1 className="text-3xl font-bold">
            My Tasks
          </h1>

          <p className="text-gray-500 mt-2">
            Track your progress throughout the day.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="bg-red-50 text-red-600 p-4 rounded-xl">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="bg-green-50 text-green-700 p-4 rounded-xl">
          {message}
        </p>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

        {[
          ['Total tasks', stats.total],
          ['Completed', stats.completed],
          ['Pending', stats.pending],
          ['Skipped', stats.skipped]
        ].map(([label, value]) => (
          <div
            key={label}
            className="bg-white rounded-2xl p-6 border border-purple-100"
          >
            <p className="text-gray-500 text-sm">
              {label}
            </p>

            <h2 className="text-3xl font-bold mt-2 text-purple-700">
              {value}
            </h2>
          </div>
        ))}

      </div>

      {/* Progress */}

      <div className="bg-white rounded-2xl p-6">

        <div className="flex justify-between mb-4">
          <h2 className="font-semibold">
            Daily progress
          </h2>

          <span className="text-purple-600 font-bold">
            {stats.completionRate}%
          </span>
        </div>

        <div className="h-3 bg-purple-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#B77E69] rounded-full transition-all"
            style={{
              width: `${stats.completionRate}%`
            }}
          />
        </div>

      </div>

      {/* Filters */}

      <div className="flex flex-wrap gap-3">

        {['all', 'pending', 'completed', 'skipped'].map(item => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-5 py-2 rounded-full capitalize ${
              filter === item
                ? 'bg-[#80503F] text-white'
                : 'bg-white text-gray-500'
            }`}
          >
            {item}
          </button>
        ))}

      </div>

      {/* Tasks */}

      {filteredTasks.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center text-gray-400">
          <ListTodo size={40} className="mx-auto mb-4" />
          No tasks in this category.
        </div>
      )}

      {filteredTasks.map(task => (
        <div
          key={task.id}
          className="bg-white rounded-2xl p-6 border border-purple-100"
        >

          <div className="flex items-start gap-4">

            {task.status === 'completed' ? (
              <CheckCircle2
                className="text-green-500"
                size={28}
              />
            ) : (
              <Circle
                className="text-purple-300"
                size={28}
              />
            )}

            <div className="flex-1">

              <h3 className={`text-lg font-semibold ${
                task.status === 'completed'
                  ? 'line-through text-gray-400'
                  : ''
              }`}>
                {task.title}
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                {task.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">

                <span>{task.category}</span>

                {task.estimated_minutes && (
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {task.estimated_minutes} min
                  </span>
                )}

                {task.is_compulsory && (
                  <span className="flex items-center gap-1 text-purple-600">
                    <Flag size={14} />
                    Compulsory
                  </span>
                )}

                <span className="capitalize">
                  {task.priority} priority
                </span>

              </div>

            </div>

            <span className={`px-3 py-1 rounded-full text-xs capitalize ${
              task.status === 'completed'
                ? 'bg-green-50 text-green-700'
                : task.status === 'skipped'
                  ? 'bg-red-50 text-red-600'
                  : 'bg-amber-50 text-amber-700'
            }`}>
              {task.status}
            </span>

          </div>

          {/* Reason for incomplete task */}

          {task.status !== 'completed' && (
            <div className="mt-5 bg-purple-50 p-4 rounded-xl">

              <label className="flex items-center gap-2 text-sm font-medium">
                <MessageSquare size={17} />
                What is stopping you from completing this task?
              </label>

              <textarea
                value={reasons[task.id] || ''}
                onChange={e =>
                  setReasons(previous => ({
                    ...previous,
                    [task.id]: e.target.value
                  }))
                }
                placeholder="I felt tired, distracted, overwhelmed, or didn't have enough time..."
                rows={3}
                className="w-full bg-white rounded-xl p-3 mt-3 outline-none"
              />

              <button
                disabled={busy}
                onClick={() =>
                  changeStatus(task, task.status)
                }
                className="mt-2 text-sm text-purple-700 font-medium disabled:opacity-50"
              >
                Save reason
              </button>

            </div>
          )}

          {/* Task actions */}

          <div className="flex flex-wrap gap-3 mt-5">

            <button
              disabled={busy || task.status === 'completed'}
              onClick={() => changeStatus(task, 'completed')}
              className="bg-green-50 text-green-700 px-4 py-2 rounded-xl disabled:opacity-50"
            >
              Mark completed
            </button>

            <button
              disabled={busy || task.status === 'pending'}
              onClick={() => changeStatus(task, 'pending')}
              className="bg-amber-50 text-amber-700 px-4 py-2 rounded-xl disabled:opacity-50"
            >
              Mark pending
            </button>

            <button
              disabled={busy || task.status === 'skipped'}
              onClick={() => changeStatus(task, 'skipped')}
              className="bg-red-50 text-red-600 px-4 py-2 rounded-xl disabled:opacity-50"
            >
              Skip task
            </button>

          </div>

        </div>
      ))}

    </div>
  )
}
