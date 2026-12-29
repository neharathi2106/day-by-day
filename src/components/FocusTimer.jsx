
import { useEffect, useState, useRef } from 'react'

import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Sprout,
  Heart,
  CheckCircle,
  Loader2,
  Clock,
  Sparkles
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  startFocusSession,
  manageFocusSession,
  getActiveFocusSession,
  getFocusHistory,
  getRemainingSeconds
} from '../services/focusService'


const MODES = [
  {
    id: 'focus',
    label: 'Focus',
    minutes: 25
  },
  {
    id: 'short_break',
    label: 'Short break',
    minutes: 5
  },
  {
    id: 'long_break',
    label: 'Long break',
    minutes: 15
  }
]


function formatTime(seconds) {

  const minutes = Math.floor(seconds / 60)
  const remaining = seconds % 60

  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(remaining).padStart(2, '0')
  )

}


export default function FocusTimer() {

  const { user } = useAuth()

  const [mode, setMode] = useState('focus')
  const [duration, setDuration] = useState(25)

  const [session, setSession] = useState(null)
  const [history, setHistory] = useState([])

  const [now, setNow] = useState(Date.now())

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [autoCompleteFailed, setAutoCompleteFailed] =
    useState(false)

  const requestLock = useRef(false)


  // Recover active session and history

  useEffect(() => {

    if (!user?.id) return

    let active = true

    async function loadFocusSpace() {

      setLoading(true)
      setError('')

      try {

        const [savedSession, savedHistory] =
          await Promise.all([

            getActiveFocusSession(user.id),
            getFocusHistory(user.id)

          ])

        if (!active) return

        setHistory(savedHistory)
        setSession(savedSession)

        if (savedSession) {

          setMode(savedSession.session_type)

          setDuration(
            savedSession.duration_minutes
          )

        }

        setNow(Date.now())

      } catch (err) {

        if (active) {

          setError(
            err.message ||
            'Unable to load your focus space.'
          )

        }

      } finally {

        if (active) {
          setLoading(false)
        }

      }

    }

    loadFocusSpace()

    return () => {
      active = false
    }

  }, [user?.id])


  // Update countdown using actual timestamps

  useEffect(() => {

    if (session?.status !== 'running') {
      return
    }

    const timer = setInterval(() => {

      setNow(Date.now())

    }, 250)

    return () => clearInterval(timer)

  }, [session?.status, session?.id])


  const isRunning =
    session?.status === 'running'

  const isPaused =
    session?.status === 'paused'

  const isActive =
    isRunning || isPaused

  const totalSeconds =
    (session?.duration_minutes || duration) * 60

  const remaining = session

    ? getRemainingSeconds(session, now)

    : duration * 60

  const progress = Math.max(
    0,
    Math.min(1, remaining / totalSeconds)
  )

  const circumference = 2 * Math.PI * 94


  // Complete session when countdown reaches zero

  useEffect(() => {

    if (
      !isActive ||
      remaining > 0 ||
      busy ||
      autoCompleteFailed ||
      requestLock.current
    ) {
      return
    }

    completeSession()

  }, [
    remaining,
    isActive,
    busy,
    autoCompleteFailed
  ])


  // Select session mode

  function selectMode(item) {

    if (isActive || busy) return

    setMode(item.id)
    setDuration(item.minutes)
    setSession(null)
    setMessage('')
    setError('')
    setAutoCompleteFailed(false)

  }


  // Start a new session

  async function beginSession() {

    if (requestLock.current || isActive) return

    requestLock.current = true

    setBusy(true)
    setError('')
    setMessage('')
    setAutoCompleteFailed(false)

    try {

      const result = await startFocusSession(
        mode,
        duration
      )

      setSession(result)
      setNow(Date.now())

    } catch (err) {

      setError(
        err.message ||
        'Unable to start your session.'
      )

    } finally {

      requestLock.current = false
      setBusy(false)

    }

  }


  // Pause or resume

  async function updateSession(action) {

    if (!session?.id || requestLock.current) {
      return
    }

    requestLock.current = true

    setBusy(true)
    setError('')

    try {

      const result = await manageFocusSession(
        session.id,
        action
      )

      setSession(result)
      setNow(Date.now())
      setAutoCompleteFailed(false)

    } catch (err) {

      setError(
        err.message ||
        'Unable to update your session.'
      )

    } finally {

      requestLock.current = false
      setBusy(false)

    }

  }


  // Complete session and receive garden reward

  async function completeSession() {

    if (!session?.id || requestLock.current) {
      return
    }

    requestLock.current = true

    setBusy(true)
    setError('')

    try {

      const result = await manageFocusSession(
        session.id,
        'complete'
      )

      setSession(result)

      if (result.status === 'completed') {

        setMessage(

          result.session_type === 'focus'

            ? 'Beautiful work! You earned 2 garden growth points.'

            : 'Your rest break is complete. Take your next step whenever you are ready.'

        )

        try {

          const updatedHistory =
            await getFocusHistory(user.id)

          setHistory(updatedHistory)

        } catch {

          setError(
            'Session saved, but history could not refresh.'
          )

        }

      } else {

        setMessage(
          'This session is no longer active.'
        )

      }

    } catch (err) {

      setAutoCompleteFailed(true)

      setError(
        err.message ||
        'Unable to complete your session. Please retry.'
      )

    } finally {

      requestLock.current = false
      setBusy(false)

    }

  }


  // Reset or cancel session

  async function resetSession() {

    if (requestLock.current) return

    requestLock.current = true

    setBusy(true)
    setError('')
    setMessage('')

    try {

      if (session?.id && isActive) {

        await manageFocusSession(
          session.id,
          'cancel'
        )

      }

      setSession(null)
      setNow(Date.now())
      setAutoCompleteFailed(false)

    } catch (err) {

      setError(
        err.message ||
        'Unable to reset your session.'
      )

    } finally {

      requestLock.current = false
      setBusy(false)

    }

  }


  if (loading) {

    return (

      <div className="flex items-center justify-center gap-3 py-24 text-peach-dark">

        <Loader2 className="animate-spin" />

        Preparing your focus space...

      </div>

    )

  }


  return (

    <div className="gentle-fade max-w-6xl mx-auto">

      {/* Page heading */}

      <div className="flex items-center gap-4">

        <div className="bg-soft-peach rounded-2xl p-4">

          <Timer
            size={30}
            className="text-peach-dark"
          />

        </div>

        <div>

          <p className="text-xs tracking-widest text-peach-dark font-semibold">

            YOUR MOMENT OF CALM

          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-cocoa mt-2">

            My focus space

          </h1>

        </div>

      </div>

      <p className="text-[#80675E] mt-4">

        One moment. One task. One gentle step.

      </p>


      {/* Main layout */}

      <div className="grid xl:grid-cols-[1.3fr_1fr] gap-6 mt-8">


        {/* Timer card */}

        <section className="mivelle-card p-6 md:p-8">


          {/* Session modes */}

          <div className="grid grid-cols-3 gap-2">

            {MODES.map(item => (

              <button
                key={item.id}
                onClick={() => selectMode(item)}
                disabled={isActive || busy}
                aria-pressed={mode === item.id}
                className={`rounded-xl px-2 py-3 text-xs sm:text-sm font-medium transition ${
                  mode === item.id
                    ? 'bg-soft-peach text-cocoa'
                    : 'bg-cream text-[#80675E]'
                } disabled:cursor-not-allowed`}
              >

                {item.label}

              </button>

            ))}

          </div>


          {/* Circular timer */}

          <div className="max-w-[340px] mx-auto mt-7">

            <svg
              viewBox="0 0 300 280"
              className="w-full"
              aria-hidden="true"
            >

              <circle
                cx="150"
                cy="140"
                r="116"
                fill="#FFF8F1"
              />

              <circle
                cx="150"
                cy="140"
                r="94"
                fill="none"
                stroke="#F3D8CA"
                strokeWidth="9"
              />

              <circle
                cx="150"
                cy="140"
                r="94"
                fill="none"
                stroke="#B77E69"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={
                  `${circumference * progress} ${circumference}`
                }
                transform="rotate(-90 150 140)"
                className="transition-all duration-300"
              />

              <g
                fill="none"
                stroke="#819B89"
                strokeWidth="2"
                strokeLinecap="round"
                className="mivelle-sway"
              >

                <path d="M150 96 Q142 78 154 62" />

                <path d="M148 84 Q129 80 133 66 Q148 70 148 84" />

                <path d="M152 75 Q171 73 172 59 Q156 61 152 75" />

              </g>

              <text
                x="150"
                y="153"
                textAnchor="middle"
                fontSize="46"
                fontWeight="600"
                fill="#65483E"
              >

                {formatTime(remaining)}

              </text>

              <text
                x="150"
                y="178"
                textAnchor="middle"
                fontSize="12"
                fill="#80675E"
              >

                {session?.status === 'completed'

                  ? 'Session complete'

                  : isPaused

                    ? 'Paused'

                    : mode === 'focus'

                      ? 'Time to focus'

                      : 'Time to rest'}

              </text>

            </svg>

          </div>

          <p className="sr-only" role="timer">
            {formatTime(remaining)}
          </p>


          {/* Timer controls */}

          <div className="flex flex-wrap justify-center gap-3">

            {isActive && remaining === 0 ? (

              <button
                onClick={completeSession}
                disabled={busy}
                className="mivelle-button flex items-center gap-2"
              >

                <CheckCircle size={19} />

                Finish session

              </button>

            ) : isRunning ? (

              <button
                onClick={() => updateSession('pause')}
                disabled={busy}
                className="mivelle-button flex items-center gap-2"
              >

                <Pause size={19} />

                Pause

              </button>

            ) : isPaused ? (

              <button
                onClick={() => updateSession('resume')}
                disabled={busy}
                className="mivelle-button flex items-center gap-2"
              >

                <Play size={19} />

                Resume

              </button>

            ) : (

              <button
                onClick={beginSession}
                disabled={busy}
                className="mivelle-button flex items-center gap-2"
              >

                <Play size={19} />

                Begin session

              </button>

            )}


            <button
              onClick={resetSession}
              disabled={busy}
              className="flex items-center gap-2 border border-[#EBD7CA] bg-cream text-cocoa px-5 py-3 rounded-xl hover:bg-soft-peach"
            >

              <RotateCcw size={19} />

              Reset

            </button>

          </div>


          {busy && (

            <div className="flex items-center justify-center gap-2 text-sm text-peach-dark mt-4">

              <Loader2
                size={16}
                className="animate-spin"
              />

              Saving session...

            </div>

          )}


          {/* Custom duration */}

          <div className="mt-8 bg-cream rounded-2xl p-5">

            <div className="flex justify-between items-center">

              <label
                htmlFor="focus-duration"
                className="text-sm font-medium text-cocoa"
              >

                Session duration

              </label>

              <span className="font-bold text-peach-dark">

                {duration} min

              </span>

            </div>

            <input
              id="focus-duration"
              type="range"
              min="1"
              max="60"
              step="1"
              value={duration}
              disabled={isActive || busy}
              onChange={e => {

                setDuration(Number(e.target.value))
                setSession(null)
                setMessage('')
                setAutoCompleteFailed(false)

              }}
              className="w-full mt-5 accent-[#925B48]"
            />

            <div className="flex justify-between text-xs text-[#80675E] mt-2">

              <span>1 minute</span>
              <span>60 minutes</span>

            </div>

          </div>


          {/* Error message */}

          {error && (

            <p
              role="alert"
              className="bg-red-50 text-red-700 rounded-xl p-4 mt-5 text-sm"
            >

              {error}

            </p>

          )}


          {/* Completion message */}

          {message && (

            <div
              role="status"
              className="flex items-center gap-3 bg-[#E1E8D8] text-[#52694D] rounded-2xl p-5 mt-5"
            >

              <CheckCircle
                size={24}
                className="shrink-0"
              />

              <p className="text-sm font-medium">

                {message}

              </p>

            </div>

          )}

        </section>


        {/* Right panel */}

        <div className="space-y-6">


          {/* Garden rewards */}

          <section className="mivelle-card p-6">

            <div className="bg-[#E1E8D8] rounded-2xl p-4 w-fit">

              <Sprout
                size={30}
                className="text-[#52694D]"
              />

            </div>

            <h2 className="text-xl font-bold text-cocoa mt-5">

              Focus and bloom

            </h2>

            <p className="text-sm text-[#80675E] mt-3">

              Every completed focus session helps
              your little garden grow.

            </p>

            <div className="bg-[#E1E8D8] rounded-2xl p-5 mt-5">

              <p className="text-3xl font-bold text-[#52694D]">

                +2

              </p>

              <p className="text-sm text-[#52694D] mt-1">

                Growth points per completed focus session

              </p>

            </div>

          </section>


          {/* Focus tips */}

          <section className="mivelle-card p-6">

            <div className="flex items-center gap-3">

              <Sparkles
                size={22}
                className="text-peach-dark"
              />

              <h2 className="text-lg font-semibold text-cocoa">

                Gentle focus tips

              </h2>

            </div>

            <div className="space-y-4 mt-5">

              {[
                'Choose one task to focus on.',
                'Keep distractions out of reach.',
                'Take breaks when you need them.',
                'Celebrate effort, not perfection.'
              ].map(tip => (

                <div
                  key={tip}
                  className="flex items-start gap-3"
                >

                  <CheckCircle
                    size={18}
                    className="text-peach-dark shrink-0 mt-0.5"
                  />

                  <p className="text-sm text-[#80675E]">

                    {tip}

                  </p>

                </div>

              ))}

            </div>

          </section>


          {/* Reminder */}

          <section className="bg-soft-peach/60 rounded-3xl p-6 border border-[#EBD7CA]">

            <Heart
              size={25}
              className="text-peach-dark"
            />

            <h3 className="font-semibold text-cocoa mt-4">

              Focus gently. Rest intentionally.

            </h3>

            <p className="text-sm text-[#80675E] mt-3">

              You are allowed to pause.
              Rest is part of meaningful progress.

            </p>

          </section>

        </div>

      </div>


      {/* Session history */}

      <section className="mivelle-card p-6 md:p-8 mt-8">

        <div className="flex items-center gap-3">

          <Clock
            size={24}
            className="text-peach-dark"
          />

          <h2 className="text-xl font-bold text-cocoa">

            Recent focus sessions

          </h2>

        </div>

        {history.length === 0 ? (

          <div className="bg-cream rounded-2xl p-6 text-center mt-5">

            <Coffee
              size={30}
              className="mx-auto text-peach-dark"
            />

            <p className="text-sm text-[#80675E] mt-3">

              Your completed sessions will appear here.

            </p>

          </div>

        ) : (

          <div className="space-y-3 mt-6">

            {history.map(item => (

              <div
                key={item.id}
                className="flex items-center gap-4 bg-cream border border-[#EBD7CA] rounded-2xl p-4"
              >

                <div className="bg-soft-peach rounded-xl p-3">

                  {item.session_type === 'focus'

                    ? <Timer
                        size={21}
                        className="text-peach-dark"
                      />

                    : <Coffee
                        size={21}
                        className="text-peach-dark"
                      />}

                </div>

                <div className="flex-1 min-w-0">

                  <p className="font-semibold text-cocoa">

                    {MODES.find(
                      m => m.id === item.session_type
                    )?.label || 'Session'}

                  </p>

                  <p className="text-xs text-[#80675E] mt-1">

                    {item.duration_minutes} minutes

                    {' · '}

                    {new Date(
                      item.completed_at
                    ).toLocaleDateString('en-IN')}

                  </p>

                </div>

                <span className="text-sm font-semibold text-[#52694D]">

                  {item.session_type === 'focus'

                    ? '+2 points'

                    : 'Completed'}

                </span>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>

  )

}
