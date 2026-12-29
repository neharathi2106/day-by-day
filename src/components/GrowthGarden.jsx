
import { useEffect, useState } from 'react'

import {
  Sprout,
  Heart,
  Flower2,
  RefreshCw,
  Loader2,
  CheckCircle,
  Moon,
  Timer,
  Sparkles
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  getGardenProgress,
  getGardenEvents,
  getGrowthStage
} from '../services/gardenService'


// ==========================================
// GROWTH ACTIVITY DETAILS
// ==========================================

const EVENT_DETAILS = {

  task_completed: {
    label: 'Completed a task',
    icon: CheckCircle
  },

  reflection_saved: {
    label: 'Saved a reflection',
    icon: Moon
  },

  focus_completed: {
    label: 'Completed a focus session',
    icon: Timer
  },

  recommendation_completed: {
    label: 'Completed a recommended activity',
    icon: Heart
  }

}


// ==========================================
// GARDEN REWARDS
// ==========================================

const REWARDS = [
  {
    label: 'Complete a task',
    value: '+1',
    icon: CheckCircle
  },
  {
    label: 'Save reflection',
    value: '+3',
    icon: Moon
  },
  {
    label: 'Focus session',
    value: '+2',
    icon: Timer
  },
  {
    label: 'Self-care activity',
    value: '+1',
    icon: Heart
  }
]


const GROWTH_STAGES = [
  ['Seed', 0],
  ['Seedling', 2],
  ['Growing', 6],
  ['Flourishing', 12],
  ['Blooming', 20]
]


// ==========================================
// ANIMATED PLANT ILLUSTRATION
// ==========================================

function GardenPlant({ level }) {

  const top = 150 - level * 28

  return (

    <svg
      viewBox="0 0 340 240"
      className="w-full max-w-[340px] mx-auto"
      aria-hidden="true"
    >

      {/* Background */}

      <circle
        cx="170"
        cy="105"
        r="100"
        fill="#F3D8CA"
        opacity="0.45"
      />

      <circle
        cx="240"
        cy="45"
        r="22"
        fill="#FFFCF8"
      />

      <ellipse
        cx="170"
        cy="218"
        rx="90"
        ry="10"
        fill="#EBC6B6"
      />


      {/* Floating decorative sparkles */}

      <g
        fill="#B77E69"
        opacity="0.6"
        className="mivelle-float"
      >

        <circle cx="80" cy="70" r="3" />
        <circle cx="260" cy="100" r="4" />
        <circle cx="100" cy="125" r="2" />
        <circle cx="215" cy="25" r="3" />

      </g>


      {/* Soil */}

      <ellipse
        cx="170"
        cy="165"
        rx="45"
        ry="12"
        fill="#65483E"
      />


      {/* Seed stage */}

      {level === 0 && (

        <ellipse
          cx="170"
          cy="157"
          rx="9"
          ry="6"
          fill="#DDB19F"
          transform="rotate(-25 170 157)"
        />

      )}


      {/* Growing plant */}

      {level > 0 && (

        <g className="mivelle-sway">

          <path
            d={`M170 165 Q155 115 170 ${top}`}
            stroke="#78865C"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />


          {/* Plant leaves */}

          {Array.from({
            length: level * 2
          }).map((_, index) => {

            const x =
              170 + (index % 2 === 0 ? -16 : 16)

            const y = 150 - index * 14

            const rotation =
              index % 2 === 0 ? 30 : -30

            return (

              <ellipse
                key={index}
                cx={x}
                cy={y}
                rx="22"
                ry="10"
                fill={
                  index % 2 === 0
                    ? '#819B89'
                    : '#A3B294'
                }
                transform={
                  `rotate(${rotation} ${x} ${y})`
                }
              />

            )

          })}


          {/* Fully bloomed flower */}

          {level === 4 && (

            <g className="mivelle-bloom">

              {Array.from({
                length: 7
              }).map((_, index) => {

                const angle =
                  index * Math.PI * 2 / 7

                return (

                  <ellipse
                    key={index}
                    cx={170 + Math.cos(angle) * 19}
                    cy={38 + Math.sin(angle) * 19}
                    rx="15"
                    ry="12"
                    fill="#DDB19F"
                  />

                )

              })}

              <circle
                cx="170"
                cy="38"
                r="11"
                fill="#925B48"
              />

            </g>

          )}

        </g>

      )}


      {/* Terracotta plant pot */}

      <path
        d="M125 165 H215 L203 215 H137Z"
        fill="#B77E69"
      />

      <rect
        x="119"
        y="159"
        width="102"
        height="13"
        rx="5"
        fill="#DDB19F"
      />

      <path
        d="M150 185 Q170 207 190 185"
        fill="none"
        stroke="#F3D8CA"
        strokeWidth="2"
        strokeLinecap="round"
      />

    </svg>

  )

}


// ==========================================
// MAIN GROWTH GARDEN COMPONENT
// ==========================================

export default function GrowthGarden({
  refreshKey = 0
}) {

  const { user } = useAuth()

  const [points, setPoints] = useState(0)
  const [events, setEvents] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [refresh, setRefresh] = useState(0)


  // ========================================
  // LOAD REAL SUPABASE GARDEN DATA
  // ========================================

  useEffect(() => {

    if (!user?.id) {

      setPoints(0)
      setEvents([])
      setLoading(false)
      return

    }

    let active = true

    async function loadGarden() {

      setLoading(true)
      setError('')

      try {

        const [progress, history] =
          await Promise.all([

            getGardenProgress(user.id),

            getGardenEvents(user.id)

          ])

        if (!active) return

        setPoints(progress.growth_points)
        setEvents(history)

      } catch (err) {

        if (active) {

          setError(
            err.message ||
            'Unable to load your garden.'
          )

        }

      } finally {

        if (active) {

          setLoading(false)

        }

      }

    }

    loadGarden()

    return () => {

      active = false

    }

  }, [
    user?.id,
    refresh,
    refreshKey
  ])


  // ========================================
  // CALCULATE GROWTH STAGE
  // ========================================

  const stage = getGrowthStage(points)

  const progress = Math.min(
    100,
    (points / 20) * 100
  )


  if (!user?.id) return null


  return (

    <section className="mivelle-card p-6 md:p-8 mt-8 gentle-fade">


      {/* ==================================
          GARDEN HEADING
      ================================== */}

      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="bg-[#E1E8D8] p-3 rounded-2xl">

            <Sprout
              size={27}
              className="text-[#78865C]"
            />

          </div>

          <div>

            <h2 className="text-xl md:text-2xl font-bold text-cocoa">

              My little garden

            </h2>

            <p className="text-sm text-[#80675E] mt-1">

              Every little effort helps you bloom.

            </p>

          </div>

        </div>


        {/* Refresh button */}

        <button
          type="button"
          aria-label="Refresh garden"
          onClick={() =>
            setRefresh(value => value + 1)
          }
          disabled={loading}
          className="p-3 rounded-xl bg-cream text-peach-dark border border-[#EBD7CA] hover:bg-soft-peach disabled:opacity-50"
        >

          <RefreshCw
            size={18}
            className={
              loading ? 'animate-spin' : ''
            }
          />

        </button>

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


      {/* Loading state */}

      {loading ? (

        <div className="flex items-center justify-center gap-3 py-20 text-peach-dark">

          <Loader2
            size={24}
            className="animate-spin"
          />

          Growing your little garden...

        </div>

      ) : !error && (

        <>


          {/* ==================================
              PLANT AND GROWTH STATISTICS
          ================================== */}

          <div className="grid lg:grid-cols-2 gap-8 items-center mt-6">


            {/* Animated plant */}

            <div className="bg-cream rounded-3xl p-5">

              <GardenPlant
                key={stage.level}
                level={stage.level}
              />

              <h3 className="text-center text-2xl font-bold text-cocoa mt-4">

                {stage.name}

              </h3>

              <p className="text-center text-sm text-[#80675E] mt-2">

                {stage.message}

              </p>

            </div>


            {/* Garden statistics */}

            <div>

              <p className="text-xs font-semibold tracking-widest text-peach-dark">

                YOUR GROWTH JOURNEY

              </p>

              <div className="flex items-end gap-2 mt-4">

                <span className="text-5xl font-bold text-cocoa">

                  {points}

                </span>

                <span className="text-[#80675E] mb-1">

                  growth points

                </span>

              </div>


              {/* Growth progress bar */}

              <div className="flex justify-between text-sm mt-7">

                <span>Plant growth</span>

                <span className="font-semibold text-peach-dark">

                  {Math.round(progress)}%

                </span>

              </div>

              <div
                role="progressbar"
                aria-label="Plant growth"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                className="w-full h-3 rounded-full bg-soft-peach mt-3 overflow-hidden"
              >

                <div
                  className="h-full bg-[#819B89] rounded-full transition-all duration-700"
                  style={{
                    width: `${progress}%`
                  }}
                />

              </div>


              {/* Next growth milestone */}

              <p className="text-sm text-[#80675E] mt-3">

                {stage.next !== null

                  ? `${stage.next - points} more points until your next growth stage.`

                  : 'Your plant has reached full bloom!'}

              </p>


              {/* ==================================
                  UPDATED GROWTH REWARDS
              ================================== */}

              <div className="grid grid-cols-2 gap-3 mt-6">

                {REWARDS.map((item) => {

                  const Icon = item.icon

                  return (

                    <div
                      key={item.label}
                      className={`rounded-2xl p-4 border transition ${
                        item.label === 'Focus session'

                          ? 'bg-[#E1E8D8] border-[#C9D5BF]'

                          : 'bg-cream border-[#EBD7CA]'
                      }`}
                    >

                      <Icon
                        size={20}
                        className={
                          item.label === 'Focus session'

                            ? 'text-[#52694D]'

                            : 'text-peach-dark'
                        }
                      />

                      <p className="text-xs text-[#80675E] mt-3">

                        {item.label}

                      </p>

                      <p className="font-bold text-cocoa mt-1">

                        {item.value}

                      </p>

                    </div>

                  )

                })}

              </div>


              {/* Focus reward information */}

              <div className="flex items-start gap-3 bg-[#E1E8D8] rounded-xl p-4 mt-4">

                <Timer
                  size={19}
                  className="text-[#52694D] shrink-0 mt-0.5"
                />

                <p className="text-xs text-[#52694D]">

                  Every completed focus session
                  earns 2 growth points automatically.
                  Break sessions are for rest and
                  do not award points.

                </p>

              </div>

            </div>

          </div>


          {/* ==================================
              GROWTH STAGE TIMELINE
          ================================== */}

          <div className="mt-8">

            <h3 className="font-semibold text-cocoa mb-4">

              Your blooming journey

            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">

              {GROWTH_STAGES.map(
                ([label, required], index) => (

                  <div
                    key={label}
                    className={`rounded-2xl p-3 text-center border ${
                      points >= required

                        ? 'bg-[#E1E8D8] border-[#C9D5BF]'

                        : 'bg-cream border-[#EBD7CA]'
                    }`}
                  >

                    {index === 4 ? (

                      <Flower2
                        size={23}
                        className="mx-auto text-[#78865C]"
                      />

                    ) : (

                      <Sprout
                        size={23}
                        className="mx-auto text-[#78865C]"
                      />

                    )}

                    <p className="text-xs font-semibold mt-2">

                      {label}

                    </p>

                    <p className="text-xs text-[#80675E] mt-1">

                      {required} pts

                    </p>

                    {points >= required && (

                      <p className="text-[10px] text-[#52694D] mt-2">

                        Unlocked

                      </p>

                    )}

                  </div>

                )
              )}

            </div>

          </div>


          {/* ==================================
              RECENT GROWTH ACTIVITIES
          ================================== */}

          <div className="mt-8">

            <div className="flex items-center gap-2 mb-4">

              <Sparkles
                size={20}
                className="text-peach-dark"
              />

              <h3 className="font-semibold text-cocoa">

                Recent little wins

              </h3>

            </div>


            {events.length === 0 ? (

              <p className="text-sm text-[#80675E] bg-cream rounded-xl p-4">

                Your garden is waiting for its first
                little moment of growth.

              </p>

            ) : (

              <div className="space-y-3">

                {events.map(event => {

                  const detail =
                    EVENT_DETAILS[event.event_type] || {
                      label: 'Growth activity',
                      icon: Sprout
                    }

                  const Icon = detail.icon

                  const isFocus =
                    event.event_type === 'focus_completed'

                  return (

                    <div
                      key={event.id}
                      className={`flex items-center gap-3 rounded-xl p-4 border ${
                        isFocus

                          ? 'bg-[#E1E8D8]/50 border-[#C9D5BF]'

                          : 'bg-cream border-[#EBD7CA]'
                      }`}
                    >

                      <div className={`rounded-xl p-2 ${
                        isFocus

                          ? 'bg-[#E1E8D8]'

                          : 'bg-soft-peach'
                      }`}>

                        <Icon
                          size={19}
                          className={
                            isFocus

                              ? 'text-[#52694D]'

                              : 'text-peach-dark'
                          }
                        />

                      </div>


                      <div className="flex-1 min-w-0">

                        <p className="text-sm font-medium text-cocoa">

                          {detail.label}

                        </p>

                        <p className="text-xs text-[#80675E] mt-1">

                          {new Date(
                            event.created_at
                          ).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}

                        </p>

                      </div>


                      <span className="text-[#52694D] font-semibold">

                        +{event.points}

                      </span>

                    </div>

                  )

                })}

              </div>

            )}

          </div>


          {/* ==================================
              COMFORTING REMINDER
          ================================== */}

          <div className="flex items-center gap-3 bg-soft-peach/60 rounded-2xl p-5 mt-7">

            <Heart
              size={23}
              className="text-peach-dark shrink-0"
            />

            <p className="text-sm italic text-cocoa">

              Your garden grows with kindness,
              not pressure. Taking time to rest
              will never erase your progress.

            </p>

          </div>

        </>

      )}

    </section>

  )

}
