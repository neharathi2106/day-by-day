
import { useEffect, useState } from 'react'
import {
  Moon, CheckCircle2, Clock,
  BookOpen, Heart, Save
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  getDailyPlan,
  getTasks
} from '../services/taskService'

import {
  getReflection,
  generateDailySummary,
  saveReflection
} from '../services/reflectionService'

const moods = [
  { label: 'Happy', emoji: '😊' },
  { label: 'Calm', emoji: '😌' },
  { label: 'Neutral', emoji: '😐' },
  { label: 'Tired', emoji: '😴' },
  { label: 'Sad', emoji: '😔' },
  { label: 'Stressed', emoji: '😣' },
  { label: 'Overwhelmed', emoji: '😵‍💫' },
  { label: 'Motivated', emoji: '🤩' }
]

export default function NightReflection() {
  const { user } = useAuth()

  const [plan, setPlan] = useState(null)
  const [summary, setSummary] = useState(null)
  const [reflection, setReflection] = useState('')
  const [reasons, setReasons] = useState('')
  const [mood, setMood] = useState('')
  const [stress, setStress] = useState(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!user?.id) return

    let active = true

    async function loadReflection() {
      try {
        const dailyPlan = await getDailyPlan(user.id)
        const tasks = await getTasks(dailyPlan.id)
        const existing = await getReflection(dailyPlan.id)

        const generated = generateDailySummary(tasks)

        if (!active) return

        setPlan(dailyPlan)
        setSummary(generated)

        setReflection(existing?.daily_summary || '')
        setReasons(
          existing?.incomplete_reasons ?? generated.reasons
        )
        setMood(existing?.mood_self_report || '')
        setStress(existing?.stress_self_report ?? null)

      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadReflection()

    return () => {
      active = false
    }
  }, [user?.id])

  async function handleSave(e) {
    e.preventDefault()

    if (!plan || saving) return

    setError('')
    setMessage('')
    setSaving(true)

    try {
      await saveReflection(
        user.id,
        plan.id,
        {
          daily_summary: reflection.trim(),
          incomplete_reasons: reasons.trim(),
          mood_self_report: mood || null,
          stress_self_report: stress
        }
      )

      setMessage('Your night reflection has been saved!')

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-10 text-purple-600">
        Preparing your daily reflection...
      </div>
    )
  }

  if (!summary) {
    return (
      <p className="text-red-600">
        {error || 'Unable to load your daily plan.'}
      </p>
    )
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex items-center gap-4">
        <Moon size={34} className="text-purple-500" />

        <div>
          <h1 className="text-3xl font-bold">
            Night Reflection
          </h1>

          <p className="text-gray-500 mt-2">
            Reflect on your day with kindness.
          </p>
        </div>
      </div>

      {/* Automatic summary */}
      <div className="bg-gradient-to-r from-[#65483E] to-[#925B48] rounded-3xl p-8 text-white">

        <Moon size={28} />

        <h2 className="text-2xl font-bold mt-4">
          Your day in review
        </h2>

        <p className="mt-3 text-purple-100">
          You completed {summary.completed} of{' '}
          {summary.total} planned tasks today.
        </p>

        <div className="text-5xl font-bold mt-5">
          {summary.completionRate}%
        </div>

        <div className="h-3 bg-white/20 rounded-full mt-5 overflow-hidden">
          <div
            className="h-full bg-white rounded-full"
            style={{
              width: `${summary.completionRate}%`
            }}
          />
        </div>

      </div>

      {/* Task summary */}
      <div className="grid md:grid-cols-2 gap-5">

        <div className="bg-white rounded-2xl p-6 border border-purple-100">

          <h2 className="flex items-center gap-2 font-semibold text-lg">
            <CheckCircle2 className="text-green-500" />
            Completed tasks
          </h2>

          <div className="space-y-3 mt-5">

            {summary.completedTasks.length === 0 && (
              <p className="text-gray-400 text-sm">
                No completed tasks recorded.
              </p>
            )}

            {summary.completedTasks.map((task, index) => (
              <div
                key={index}
                className="bg-green-50 text-green-700 p-3 rounded-xl"
              >
                ✓ {task}
              </div>
            ))}

          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-purple-100">

          <h2 className="flex items-center gap-2 font-semibold text-lg">
            <Clock className="text-amber-500" />
            Incomplete tasks
          </h2>

          <div className="space-y-3 mt-5">

            {summary.incompleteTasks.length === 0 && (
              <p className="text-gray-400 text-sm">
                No incomplete tasks recorded.
              </p>
            )}

            {summary.incompleteTasks.map((task, index) => (
              <div
                key={index}
                className="bg-amber-50 p-3 rounded-xl"
              >
                <p className="font-medium text-amber-800">
                  {task.title}
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  Reason: {task.reason}
                </p>
              </div>
            ))}

          </div>
        </div>

      </div>

      {/* Reflection form */}
      <form onSubmit={handleSave} className="space-y-6">

        <div className="bg-white rounded-2xl p-6 border border-purple-100">

          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <BookOpen className="text-purple-500" />
            How was your day?
          </h2>

          <p className="text-gray-500 text-sm mt-2">
            Write about your achievements, challenges
            and experiences.
          </p>

          <textarea
            value={reflection}
            onChange={e => setReflection(e.target.value)}
            rows={5}
            placeholder="Today I felt... I managed to..."
            className="w-full bg-purple-50 rounded-xl p-4 mt-4 outline-none"
          />

        </div>

        <div className="bg-white rounded-2xl p-6 border border-purple-100">

          <h2 className="text-xl font-semibold">
            What held you back?
          </h2>

          <p className="text-gray-500 text-sm mt-2">
            Describe why some tasks remained incomplete.
            Be honest without judging yourself.
          </p>

          <textarea
            value={reasons}
            onChange={e => setReasons(e.target.value)}
            rows={5}
            placeholder="I was tired, distracted, overwhelmed..."
            className="w-full bg-purple-50 rounded-xl p-4 mt-4 outline-none"
          />

        </div>

        {/* Mood selection */}
        <div className="bg-white rounded-2xl p-6 border border-purple-100">

          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Heart className="text-purple-500" />
            How are you feeling?
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Optional: choose the mood that best describes you.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">

            {moods.map(item => (
              <button
                key={item.label}
                type="button"
                aria-pressed={mood === item.label}
                onClick={() =>
                  setMood(mood === item.label ? '' : item.label)
                }
                className={`p-4 rounded-2xl border transition ${
                  mood === item.label
                    ? 'bg-purple-100 border-purple-500'
                    : 'bg-purple-50 border-transparent'
                }`}
              >
                <div className="text-3xl">
                  {item.emoji}
                </div>

                <p className="text-sm mt-2">
                  {item.label}
                </p>
              </button>
            ))}

          </div>

        </div>

        {/* Stress level */}
        <div className="bg-white rounded-2xl p-6 border border-purple-100">

          <h2 className="text-xl font-semibold">
            How stressed did you feel today?
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Optional self-reported stress level
          </p>

          <div className="text-center text-4xl font-bold text-purple-600 mt-6">
            {stress === null ? '—' : `${stress}/10`}
          </div>

          <input
            type="range"
            min="1"
            max="10"
            value={stress ?? 5}
            onChange={e => setStress(Number(e.target.value))}
            className="w-full accent-purple-600 mt-6"
            aria-label="Stress level"
          />

          <div className="flex justify-between text-sm text-gray-500 mt-2">
            <span>Very low</span>
            <span>Very high</span>
          </div>

          <div className="flex gap-4 mt-4">
            <button
              type="button"
              onClick={() => setStress(5)}
              className="text-sm text-purple-600"
            >
              Select 5
            </button>

            <button
              type="button"
              onClick={() => setStress(null)}
              className="text-sm text-gray-500"
            >
              Clear rating
            </button>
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

        <button
          type="submit"
          disabled={saving || !plan}
          className="flex items-center justify-center gap-3 w-full bg-[#80503F] text-white p-4 rounded-xl font-semibold disabled:opacity-50"
        >
          <Save size={20} />

          {saving ? 'Saving...' : 'Save Night Reflection'}
        </button>

      </form>

    </div>
  )
}
