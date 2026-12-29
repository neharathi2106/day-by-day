
import { useEffect, useState } from 'react'

import {
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Heart,
  Brain,
  Sparkles,
  RefreshCw,
  Loader2,
  Flower2,
  CalendarDays
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  formatDateKey,
  getMonthlyMoodData,
  getSentimentLabel,
  getMoodDistribution
} from '../services/moodCalendarService'


// ==========================================
// MOOD COLOURS
// ==========================================

const MOODS = {

  Happy: {
    emoji: '😊',
    color: '#F7E5B9'
  },

  Calm: {
    emoji: '😌',
    color: '#DCE8DD'
  },

  Tired: {
    emoji: '😴',
    color: '#E8DFEE'
  },

  Stressed: {
    emoji: '😣',
    color: '#F3D8CA'
  },

  Sad: {
    emoji: '😔',
    color: '#DDE8F2'
  },

  Motivated: {
    emoji: '🌱',
    color: '#E6EACB'
  },

  Overwhelmed: {
    emoji: '😟',
    color: '#EBC6B6'
  },

  Uncertain: {
    emoji: '♡',
    color: '#EEE6DD'
  }

}


const WEEKDAYS = [
  'Mon', 'Tue', 'Wed',
  'Thu', 'Fri', 'Sat', 'Sun'
]


function getMoodStyle(mood) {

  const normalized = Object.keys(MOODS).find(
    name =>
      name.toLowerCase() ===
      String(mood || '').toLowerCase()
  )

  return MOODS[normalized] || MOODS.Uncertain

}


// ==========================================
// MAIN COMPONENT
// ==========================================

export default function MoodCalendar() {

  const { user } = useAuth()

  const [monthDate, setMonthDate] = useState(
    () => {
      const today = new Date()

      return new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      )
    }
  )

  const [selectedDate, setSelectedDate] =
    useState(() => formatDateKey(new Date()))

  const [records, setRecords] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [refreshKey, setRefreshKey] =
    useState(0)


  const year = monthDate.getFullYear()

  const month = monthDate.getMonth()

  const today = formatDateKey(new Date())


  // ========================================
  // LOAD MONTHLY MOOD RECORDS
  // ========================================

  useEffect(() => {

    if (!user?.id) return

    let active = true

    async function loadMoodData() {

      setLoading(true)
      setError('')
      setRecords([])

      try {

        const data = await getMonthlyMoodData(
          user.id,
          year,
          month
        )

        if (active) {
          setRecords(data)
        }

      } catch (err) {

        if (active) {

          setError(
            err.message ||
            'Unable to load mood history.'
          )

        }

      } finally {

        if (active) {
          setLoading(false)
        }

      }

    }

    loadMoodData()

    return () => {
      active = false
    }

  }, [
    user?.id,
    year,
    month,
    refreshKey
  ])


  // ========================================
  // CALENDAR CALCULATIONS
  // ========================================

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate()

  const firstDay = (
    new Date(year, month, 1).getDay() + 6
  ) % 7

  const recordMap = new Map(
    records.map(record => [
      record.date,
      record
    ])
  )

  const selectedRecord =
    recordMap.get(selectedDate)

  const distribution =
    getMoodDistribution(records)

  const analyzedDays = records.filter(
    record => record.has_analysis
  ).length


  const stressRecords = records.filter(
    record => record.stress_score != null
  )

  const averageStress = stressRecords.length

    ? (
        stressRecords.reduce(
          (sum, record) =>
            sum + record.stress_score,
          0
        ) / stressRecords.length
      ).toFixed(1)

    : null


  // ========================================
  // MONTH NAVIGATION
  // ========================================

  function changeMonth(amount) {

    const next = new Date(
      year,
      month + amount,
      1
    )

    setMonthDate(next)

    setSelectedDate(
      formatDateKey(next)
    )

  }


  function goToToday() {

    const now = new Date()

    setMonthDate(
      new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      )
    )

    setSelectedDate(
      formatDateKey(now)
    )

  }


  const selectedDateLabel = new Date(
    `${selectedDate}T12:00:00`
  ).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })


  return (

    <div className="max-w-7xl mx-auto gentle-fade">


      {/* PAGE HEADER */}

      <div className="flex items-center gap-4">

        <div className="bg-soft-peach rounded-2xl p-4">

          <CalendarHeart
            size={30}
            className="text-peach-dark"
          />

        </div>

        <div>

          <p className="text-xs font-semibold tracking-widest text-peach-dark">

            YOUR EMOTIONAL JOURNEY

          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-cocoa mt-2">

            My mood calendar

          </h1>

        </div>

      </div>

      <p className="text-[#80675E] mt-4">

        Every feeling has a place here.
        Explore your emotional patterns with kindness.

      </p>


      {/* MONTHLY STATISTICS */}

      <div className="grid sm:grid-cols-3 gap-5 mt-8">

        {[
          {
            icon: CalendarDays,
            label: 'Reflection days',
            value: records.length
          },
          {
            icon: Heart,
            label: 'Days analyzed',
            value: analyzedDays
          },
          {
            icon: Brain,
            label: 'Average AI stress indicator',
            value: averageStress === null
              ? '—'
              : `${averageStress}/10`
          }
        ].map(({ icon: Icon, label, value }) => (

          <div
            key={label}
            className="mivelle-card p-5"
          >

            <div className="bg-soft-peach rounded-xl p-3 w-fit">

              <Icon
                size={23}
                className="text-peach-dark"
              />

            </div>

            <p className="text-sm text-[#80675E] mt-4">

              {label}

            </p>

            <h3 className="text-3xl font-bold text-cocoa mt-2">

              {loading || error ? '—' : value}

            </h3>

          </div>

        ))}

      </div>


      {/* ERROR MESSAGE */}

      {error && (

        <p
          role="alert"
          className="bg-red-50 text-red-700 rounded-xl p-4 mt-6"
        >

          {error}

        </p>

      )}


      {/* CALENDAR AND DETAILS */}

      <div className="grid xl:grid-cols-[1.5fr_1fr] gap-6 mt-8">


        {/* CALENDAR CARD */}

        <section className="mivelle-card p-4 sm:p-6 md:p-8">


          {/* MONTH CONTROLS */}

          <div className="flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-xl font-bold text-cocoa">

              {monthDate.toLocaleDateString(
                'en-IN',
                {
                  month: 'long',
                  year: 'numeric'
                }
              )}

            </h2>

            <div className="flex items-center gap-2">

              <button
                type="button"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
                className="p-2 rounded-xl bg-cream hover:bg-soft-peach"
              >

                <ChevronLeft size={21} />

              </button>

              <button
                type="button"
                onClick={goToToday}
                className="px-3 py-2 rounded-xl bg-soft-peach text-sm font-medium"
              >

                Today

              </button>

              <button
                type="button"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
                className="p-2 rounded-xl bg-cream hover:bg-soft-peach"
              >

                <ChevronRight size={21} />

              </button>

              <button
                type="button"
                aria-label="Refresh calendar"
                disabled={loading}
                onClick={() =>
                  setRefreshKey(value => value + 1)
                }
                className="p-2 rounded-xl bg-cream hover:bg-soft-peach"
              >

                <RefreshCw
                  size={19}
                  className={
                    loading ? 'animate-spin' : ''
                  }
                />

              </button>

            </div>

          </div>


          {/* WEEKDAY LABELS */}

          <div className="grid grid-cols-7 gap-1 sm:gap-2 mt-7">

            {WEEKDAYS.map(day => (

              <div
                key={day}
                className="text-center text-[10px] sm:text-xs font-semibold text-[#80675E] py-2"
              >

                {day}

              </div>

            ))}

          </div>


          {/* CALENDAR DAYS */}

          {loading ? (

            <div className="flex items-center justify-center gap-3 py-24 text-peach-dark">

              <Loader2 className="animate-spin" />

              Loading your mood calendar...

            </div>

          ) : (

            <div className="grid grid-cols-7 gap-1 sm:gap-2">

              {Array.from({
                length: firstDay
              }).map((_, index) => (

                <div key={`empty-${index}`} />

              ))}


              {Array.from({
                length: daysInMonth
              }).map((_, index) => {

                const day = index + 1

                const date = formatDateKey(
                  new Date(year, month, day)
                )

                const record = recordMap.get(date)

                const mood =
                  record?.detected_mood ||
                  record?.self_reported_mood

                const style = getMoodStyle(mood)

                const selected =
                  selectedDate === date

                return (

                  <button
                    type="button"
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    aria-pressed={selected}
                    aria-current={
                      date === today
                        ? 'date'
                        : undefined
                    }
                    aria-label={
                      `${date}, ${mood || 'No mood recorded'}`
                    }
                    className={`min-h-[55px] sm:min-h-[80px] rounded-xl border flex flex-col items-center justify-center gap-1 transition hover:-translate-y-0.5 ${
                      selected
                        ? 'ring-2 ring-peach-dark border-peach-dark'
                        : 'border-[#EBD7CA]'
                    }`}
                    style={{
                      background: record
                        ? style.color
                        : '#FFF8F1'
                    }}
                  >

                    <span className={`text-xs sm:text-sm ${
                      date === today
                        ? 'font-bold underline'
                        : 'font-medium'
                    }`}>

                      {day}

                    </span>

                    {record && (

                      <span
                        className="text-lg sm:text-2xl"
                        aria-hidden="true"
                      >

                        {style.emoji}

                      </span>

                    )}

                    {record && (

                      <span className="hidden sm:block text-[9px] text-cocoa">

                        {mood || 'Uncertain'}

                      </span>

                    )}

                  </button>

                )

              })}

            </div>

          )}


          {/* MOOD LEGEND */}

          <div className="flex flex-wrap gap-3 mt-7">

            {Object.entries(MOODS).map(
              ([mood, style]) => (

                <div
                  key={mood}
                  className="flex items-center gap-2"
                >

                  <span
                    className="w-3 h-3 rounded-full border border-[#EBD7CA]"
                    style={{
                      background: style.color
                    }}
                  />

                  <span className="text-xs text-[#80675E]">

                    {mood}

                  </span>

                </div>

              )
            )}

          </div>

          <p className="text-xs text-[#80675E] mt-5">

            Calendar colours use the AI-estimated mood
            when available, otherwise your self-reported mood.

          </p>

        </section>


        {/* SELECTED DAY DETAILS */}

        <section className="mivelle-card p-6 md:p-8">

          <p className="text-xs tracking-widest font-semibold text-peach-dark">

            A MOMENT OF REFLECTION

          </p>

          <h2 className="text-xl font-bold text-cocoa mt-3">

            {selectedDateLabel}

          </h2>


          {loading ? (

            <p className="text-sm text-[#80675E] mt-6">

              Loading selected day...

            </p>

          ) : error ? (

            <p className="text-sm text-[#80675E] mt-6">

              Mood details are currently unavailable.

            </p>

          ) : !selectedRecord ? (

            <div className="bg-cream rounded-2xl p-6 mt-6 text-center">

              <Flower2
                size={38}
                className="mx-auto text-peach-dark"
              />

              <h3 className="font-semibold text-cocoa mt-4">

                A little quiet space

              </h3>

              <p className="text-sm text-[#80675E] mt-3">

                No reflection has been recorded
                for this day.

              </p>

            </div>

          ) : (

            <>


              {/* SELF-REPORTED MOOD */}

              <div className="bg-cream rounded-2xl p-5 mt-6">

                <div className="flex items-center gap-2">

                  <Heart
                    size={20}
                    className="text-peach-dark"
                  />

                  <p className="text-sm font-semibold">

                    How you felt

                  </p>

                </div>

                <h3 className="text-2xl font-bold text-cocoa mt-3">

                  {selectedRecord.self_reported_mood ||
                    'Not recorded'}

                </h3>

                <p className="text-sm text-[#80675E] mt-2">

                  Self-reported stress: {

                    selectedRecord.self_reported_stress == null

                      ? 'Not recorded'

                      : `${selectedRecord.self_reported_stress}/10`

                  }

                </p>

              </div>


              {/* AI-ESTIMATED MOOD */}

              <div
                className="rounded-2xl p-5 mt-4"
                style={{
                  background: getMoodStyle(
                    selectedRecord.detected_mood
                  ).color
                }}
              >

                <div className="flex items-center gap-2">

                  <Brain size={20} />

                  <p className="text-sm font-semibold">

                    AI-estimated mood

                  </p>

                </div>

                <h3 className="text-2xl font-bold text-cocoa mt-3">

                  {selectedRecord.has_analysis

                    ? selectedRecord.detected_mood ||
                      'Uncertain'

                    : 'Not analyzed yet'}

                </h3>

              </div>


              {/* AI STATISTICS */}

              <div className="grid grid-cols-2 gap-3 mt-4">

                <div className="bg-cream rounded-xl p-4">

                  <p className="text-xs text-[#80675E]">

                    AI stress indicator

                  </p>

                  <h3 className="text-xl font-bold mt-2">

                    {selectedRecord.stress_score == null

                      ? '—'

                      : `${selectedRecord.stress_score}/10`}

                  </h3>

                </div>

                <div className="bg-cream rounded-xl p-4">

                  <p className="text-xs text-[#80675E]">

                    Sentiment

                  </p>

                  <h3 className="text-xl font-bold mt-2">

                    {getSentimentLabel(
                      selectedRecord.sentiment_score
                    )}

                  </h3>

                </div>

              </div>


              {/* DETECTED OBSTACLES */}

              <div className="mt-6">

                <h3 className="font-semibold text-cocoa">

                  Possible obstacles

                </h3>

                <div className="flex flex-wrap gap-2 mt-3">

                  {selectedRecord.detected_obstacles.length

                    ? selectedRecord.detected_obstacles.map(
                        (obstacle, index) => (

                          <span
                            key={`${obstacle}-${index}`}
                            className="bg-soft-peach text-cocoa rounded-full px-3 py-2 text-xs"
                          >

                            {obstacle}

                          </span>

                        )
                      )

                    : (

                      <p className="text-sm text-[#80675E]">

                        No obstacles identified.

                      </p>

                    )}

                </div>

              </div>


              {/* KEYWORDS */}

              <div className="mt-6">

                <h3 className="font-semibold text-cocoa">

                  Reflection keywords

                </h3>

                <div className="flex flex-wrap gap-2 mt-3">

                  {selectedRecord.keywords.length

                    ? selectedRecord.keywords.map(
                        (keyword, index) => (

                          <span
                            key={`${keyword}-${index}`}
                            className="bg-cream border border-[#EBD7CA] rounded-full px-3 py-2 text-xs"
                          >

                            {keyword}

                          </span>

                        )
                      )

                    : (

                      <p className="text-sm text-[#80675E]">

                        No keywords available.

                      </p>

                    )}

                </div>

              </div>


              {/* ANALYSIS SUMMARY */}

              {selectedRecord.analysis_summary && (

                <div className="bg-soft-peach/50 rounded-2xl p-5 mt-6">

                  <div className="flex items-center gap-2">

                    <Sparkles
                      size={19}
                      className="text-peach-dark"
                    />

                    <h3 className="font-semibold">

                      AI reflection summary

                    </h3>

                  </div>

                  <p className="text-sm text-cocoa mt-3 leading-relaxed">

                    {selectedRecord.analysis_summary}

                  </p>

                </div>

              )}

            </>

          )}

        </section>

      </div>


      {/* MONTHLY MOOD DISTRIBUTION */}

      <section className="mivelle-card p-6 md:p-8 mt-8">

        <h2 className="text-xl font-bold text-cocoa">

          Your month in feelings

        </h2>

        <p className="text-sm text-[#80675E] mt-2">

          A gentle overview of your AI-estimated moods.

        </p>


        {loading ? (

          <p className="text-sm mt-6">

            Loading monthly patterns...

          </p>

        ) : error ? (

          <p className="text-sm text-[#80675E] mt-6">

            Monthly patterns are unavailable.

          </p>

        ) : distribution.length === 0 ? (

          <div className="bg-cream rounded-2xl p-6 mt-6">

            <p className="text-sm text-[#80675E]">

              Your mood patterns will appear here
              after you analyze your daily reflections.

            </p>

          </div>

        ) : (

          <div className="space-y-5 mt-7">

            {distribution.map(item => {

              const style = getMoodStyle(item.mood)

              const percentage = Math.round(
                item.count / analyzedDays * 100
              )

              return (

                <div key={item.mood}>

                  <div className="flex items-center justify-between gap-3">

                    <div className="flex items-center gap-2">

                      <span>{style.emoji}</span>

                      <span className="font-medium text-sm">

                        {item.mood}

                      </span>

                    </div>

                    <span className="text-sm text-[#80675E]">

                      {item.count} days · {percentage}%

                    </span>

                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${item.mood} distribution`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percentage}
                    className="w-full bg-cream rounded-full h-3 mt-3 overflow-hidden"
                  >

                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        background: style.color,
                        width: `${percentage}%`
                      }}
                    />

                  </div>

                </div>

              )

            })}

          </div>

        )}

      </section>


      {/* GENTLE REMINDER */}

      <section className="bg-soft-peach/60 rounded-3xl border border-[#EBD7CA] p-6 mt-8">

        <Heart
          size={26}
          className="text-peach-dark"
        />

        <h3 className="text-xl font-semibold text-cocoa mt-4">

          Every emotion deserves space.

        </h3>

        <p className="text-sm text-cocoa mt-3">

          Your feelings are not a performance score.
          This calendar is a space for understanding
          yourself, not judging yourself.

        </p>

        <p className="text-xs text-[#80675E] mt-4">

          AI mood and stress indicators are experimental
          text-based estimates, not medical or
          psychological assessments.

        </p>

      </section>

    </div>

  )

}
