
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Sparkles,
  Sun,
  Moon,
  Brain,
  ListTodo,
  LogOut,
  LayoutDashboard,
  CalendarDays,
  CalendarHeart,
  BarChart3,
  Heart,
  Loader2,
  RefreshCw,
  Flower2,
  Menu,
  X,
  ArrowUpRight,
  Timer
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import MorningPlanner from './MorningPlanner'
import MyTasks from './MyTasks'
import NightReflection from './NightReflection'
import AIInsights from './AIInsights'
import Recommendations from './Recommendations'
import Analytics from './Analytics'

import BrandLogo from '../components/BrandLogo'
import Footer from '../components/Footer'

import DailyWelcome from '../components/DailyWelcome'
import DailyAffirmation from '../components/DailyAffirmation'
import GrowthGarden from '../components/GrowthGarden'
import FocusTimer from '../components/FocusTimer'
import MoodCalendar from '../components/MoodCalendar'

import { getTodayInsights } from '../services/overviewService'

import {
  getDailyPlan,
  getTasks,
  calculateTaskStats
} from '../services/taskService'


// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

const menu = [
  { icon: LayoutDashboard, label: 'Overview' },
  { icon: Sun, label: 'Morning Planner' },
  { icon: ListTodo, label: 'My Tasks' },
  { icon: Timer, label: 'Focus Space' },
  { icon: Moon, label: 'Night Reflection' },
  { icon: Brain, label: 'AI Insights' },
  { icon: CalendarHeart, label: 'Mood Calendar' },
  { icon: Sparkles, label: 'Recommendations' },
  { icon: BarChart3, label: 'Analytics' }
]


// ==========================================
// QUICK NAVIGATION CARDS
// ==========================================

const quickActions = [
  {
    icon: Sun,
    title: 'Morning Planner',
    description:
      'Begin your day with clarity and intention.'
  },
  {
    icon: ListTodo,
    title: 'My Tasks',
    description:
      'Celebrate every little achievement.'
  },
  {
    icon: Timer,
    title: 'Focus Space',
    description:
      'Make time for gentle focus and intentional rest.'
  },
  {
    icon: Moon,
    title: 'Night Reflection',
    description:
      'Make space for your thoughts and feelings.'
  },
  {
    icon: Brain,
    title: 'AI Insights',
    description:
      'Understand your daily patterns.'
  },
  {
    icon: CalendarHeart,
    title: 'Mood Calendar',
    description:
      'Explore your emotional journey with kindness.'
  },
  {
    icon: Sparkles,
    title: 'Recommendations',
    description:
      'Discover activities that may support you.'
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description:
      'Explore your growth over time.'
  }
]


// ==========================================
// BRAND LOGO AND TAGLINE
// ==========================================




// ==========================================
// REUSABLE STATISTICS CARD
// ==========================================

function StatCard({
  icon: Icon,
  label,
  value,
  description,
  loading
}) {

  return (

    <div className="day-card p-6 hover:-translate-y-1 transition-all duration-300">

      <div className="bg-[#FFF0E6] rounded-2xl p-3 w-fit">

        <Icon
          size={24}
          className="text-peach-dark"
        />

      </div>

      <p className="text-[#80675E] text-sm mt-5">

        {label}

      </p>

      <h3 className="text-2xl font-bold mt-2 text-cocoa break-words">

        {loading ? (

          <Loader2
            size={24}
            className="animate-spin text-peach-dark"
          />

        ) : value}

      </h3>

      <p className="text-xs text-[#80675E] mt-3">

        {description}

      </p>

    </div>

  )

}


// ==========================================
// MAIN DASHBOARD
// ==========================================

export default function Dashboard() {

  const { user, signOut } = useAuth()

  const navigate = useNavigate()

  const [activePage, setActivePage] =
    useState('Overview')

  const [error, setError] =
    useState('')

  const [stats, setStats] =
    useState(null)

  const [currentMood, setCurrentMood] =
    useState('—')

  const [stressLevel, setStressLevel] =
    useState('—')

  const [loading, setLoading] =
    useState(true)

  const [refreshKey, setRefreshKey] =
    useState(0)

  const [loggingOut, setLoggingOut] =
    useState(false)

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false)

  const [now, setNow] =
    useState(() => new Date())


  const name =
    user?.user_metadata?.full_name || 'Friend'


  const date = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })


  const localDay = [
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate()
  ].join('-')


  // ========================================
  // AUTOMATIC DATE UPDATE
  // ========================================

  useEffect(() => {

    const timer = setInterval(() => {

      setNow(new Date())

    }, 30000)

    return () => clearInterval(timer)

  }, [])


  // ========================================
  // LOAD LIVE TASKS AND AI INSIGHTS
  // ========================================

  useEffect(() => {

    if (!user?.id || activePage !== 'Overview') {
      return
    }

    let active = true

    async function loadDashboard() {

      setLoading(true)
      setError('')
      setStats(null)
      setCurrentMood('—')
      setStressLevel('—')

      try {

        const plan = await getDailyPlan(user.id)

        if (!plan?.id) {

          throw new Error(
            'Unable to retrieve today’s daily plan.'
          )

        }

        const [taskResult, insightResult] =
          await Promise.allSettled([

            getTasks(plan.id),

            getTodayInsights(
              user.id,
              plan.id
            )

          ])

        if (!active) return

        const errors = []


        // Task statistics

        if (taskResult.status === 'fulfilled') {

          setStats(
            calculateTaskStats(taskResult.value)
          )

        } else {

          errors.push(
            taskResult.reason?.message ||
            'Unable to load task statistics.'
          )

        }


        // AI mood and stress indicators

        if (insightResult.status === 'fulfilled') {

          const analysis = insightResult.value

          setCurrentMood(
            analysis?.detected_mood || '—'
          )

          setStressLevel(
            analysis?.stress_score == null
              ? '—'
              : `${analysis.stress_score}/10`
          )

        } else {

          errors.push(
            insightResult.reason?.message ||
            'Unable to load AI insights.'
          )

        }

        if (errors.length) {

          setError(errors.join(' '))

        }

      } catch (err) {

        if (active) {

          setStats(null)
          setCurrentMood('—')
          setStressLevel('—')

          setError(
            err.message ||
            'Unable to load dashboard.'
          )

        }

      } finally {

        if (active) {

          setLoading(false)

        }

      }

    }

    loadDashboard()

    return () => {

      active = false

    }

  }, [
    user?.id,
    activePage,
    refreshKey,
    localDay
  ])


  // ========================================
  // PAGE NAVIGATION
  // ========================================

  function changePage(page) {

    setError('')
    setActivePage(page)
    setMobileMenuOpen(false)

    window.scrollTo({
      top: 0,
      behavior: 'instant'
    })

  }


  // ========================================
  // LOGOUT
  // ========================================

  async function handleLogout() {

    if (loggingOut) return

    setLoggingOut(true)
    setError('')

    try {

      const { error } = await signOut()

      if (error) throw error

      navigate('/login', {
        replace: true
      })

    } catch (err) {

      setError(
        err.message || 'Unable to log out.'
      )

    } finally {

      setLoggingOut(false)

    }

  }


  // ========================================
  // DASHBOARD STATISTICS
  // ========================================

  const dashboardCards = [

    {
      icon: ListTodo,
      label: 'Total Tasks',
      value: stats?.total ?? '—',
      description: 'Tasks planned today'
    },

    {
      icon: Sun,
      label: 'Completed Tasks',
      value: stats?.completed ?? '—',
      description: 'Little wins to celebrate'
    },

    {
      icon: Heart,
      label: 'Current Mood',
      value: currentMood,
      description: 'Possible mood from AI analysis'
    },

    {
      icon: Brain,
      label: 'Stress Indicator',
      value: stressLevel,
      description: 'Experimental text-based estimate'
    }

  ]


  return (

    <div className="min-h-screen bg-cream text-cocoa flex flex-col md:flex-row">


      {/* ==================================
          MOBILE HEADER
      ================================== */}

      <header className="md:hidden sticky top-0 z-30 bg-ivory border-b border-[#EBD7CA] px-4 py-4 flex items-center justify-between gap-3">

        <BrandLogo to={null} />

        <button
          onClick={() =>
            setMobileMenuOpen(value => !value)
          }
          aria-label={
            mobileMenuOpen
              ? 'Close menu'
              : 'Open menu'
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="day-by-day-sidebar"
          className="p-2 rounded-xl bg-soft-peach text-cocoa shrink-0"
        >

          {mobileMenuOpen
            ? <X />
            : <Menu />}

        </button>

      </header>


      {/* ==================================
          SIDEBAR
      ================================== */}

      <aside
        id="day-by-day-sidebar"
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } md:flex w-full md:w-72 md:shrink-0 md:sticky md:top-0 md:h-screen md:overflow-y-auto bg-ivory border-r border-[#EBD7CA] p-5 flex-col`}
      >


        {/* Logo and tagline */}

        <div className="hidden md:block mb-10">

          <BrandLogo to={null} />

        </div>


        <p className="text-[11px] text-[#80675E] font-semibold tracking-[0.18em] mb-5">

          YOUR PERSONAL SPACE

        </p>


        {/* Navigation menu */}

        <nav className="space-y-2">

          {menu.map(({ icon: Icon, label }) => (

            <button
              key={label}
              onClick={() => changePage(label)}
              aria-current={
                activePage === label
                  ? 'page'
                  : undefined
              }
              className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-left transition-all duration-200 ${
                activePage === label
                  ? 'bg-soft-peach text-cocoa font-semibold'
                  : 'text-[#80675E] hover:bg-[#FFF0E6] hover:text-cocoa'
              }`}
            >

              <Icon size={20} />

              <span>{label}</span>

            </button>

          ))}

        </nav>


        {/* Sidebar footer */}

        <div className="mt-auto pt-10">


          {/* Comforting message */}

          <div className="bg-[#FFF0E6] rounded-2xl p-4 mb-5">

            <Heart
              size={18}
              className="text-peach-dark"
            />

            <p className="text-sm text-cocoa mt-2 font-medium">

              Your pace is your own.

            </p>

            <p className="text-xs text-[#80675E] mt-1">

              Small steps still count.

            </p>

          </div>


          {/* User profile */}

          <div className="flex items-center gap-3 bg-soft-peach/40 rounded-xl p-3 mb-3">

            <div className="w-11 h-11 rounded-full bg-peach-dark text-ivory flex items-center justify-center font-bold shrink-0">

              {name.charAt(0).toUpperCase()}

            </div>

            <div className="min-w-0">

              <p className="font-semibold text-sm truncate">

                {name}

              </p>

              <p className="text-xs text-[#80675E] truncate">

                {user?.email}

              </p>

            </div>

          </div>


          {/* Logout button */}

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-3 w-full text-[#80675E] hover:text-red-600 hover:bg-red-50 rounded-xl p-3 transition disabled:opacity-50"
          >

            <LogOut size={20} />

            {loggingOut
              ? 'Logging out...'
              : 'Logout'}

          </button>

        </div>

      </aside>


      {/* ==================================
          MAIN CONTENT
      ================================== */}

      <main className="flex-1 min-w-0 p-5 md:p-8 xl:p-10">


        {/* Error message */}

        {error && (

          <p
            role="alert"
            className="bg-red-50 text-red-700 border border-red-100 p-4 rounded-xl mb-5"
          >

            {error}

          </p>

        )}


        <div
          key={activePage}
          className="day-rise"
        >


          {/* Morning Planner */}

          {activePage === 'Morning Planner' && (

            <MorningPlanner />

          )}


          {/* My Tasks */}

          {activePage === 'My Tasks' && (

            <MyTasks />

          )}


          {/* Focus Space */}

          {activePage === 'Focus Space' && (

            <FocusTimer key={user?.id} />

          )}


          {/* Night Reflection */}

          {activePage === 'Night Reflection' && (

            <NightReflection />

          )}


          {/* AI Insights */}

          {activePage === 'AI Insights' && (

            <AIInsights />

          )}


          {/* ==================================
              NEW MOOD CALENDAR PAGE
          ================================== */}

          {activePage === 'Mood Calendar' && (

            <MoodCalendar key={user?.id} />

          )}


          {/* Recommendations */}

          {activePage === 'Recommendations' && (

            <Recommendations />

          )}


          {/* Analytics */}

          {activePage === 'Analytics' && (

            <Analytics />

          )}


          {/* ==================================
              OVERVIEW PAGE
          ================================== */}

          {activePage === 'Overview' && (

            <>


              {/* Date and refresh */}

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-2 text-[#80675E] text-sm">

                  <CalendarDays size={18} />

                  {date}

                </div>

                <button
                  onClick={() =>
                    setRefreshKey(key => key + 1)
                  }
                  disabled={loading}
                  className="flex items-center gap-2 bg-ivory border border-[#EBD7CA] text-peach-dark px-4 py-2.5 rounded-xl text-sm hover:bg-soft-peach transition disabled:opacity-50"
                >

                  <RefreshCw
                    size={16}
                    className={
                      loading
                        ? 'animate-spin'
                        : ''
                    }
                  />

                  Refresh

                </button>

              </div>


              {/* Welcome heading */}

              <p className="text-[11px] font-semibold tracking-[0.2em] text-peach-dark mt-8">

                YOUR PERSONAL SPACE

              </p>

              <h2 className="editorial-heading text-4xl md:text-5xl xl:text-6xl mt-3 text-cocoa">

                Welcome back,{' '}
<span className="brand-accent">{name}.</span>

              </h2>

              <p className="text-[#80675E] mt-3">

                Today is another opportunity
                to grow gently.

              </p>


              {/* Dynamic time-based welcome */}

              <DailyWelcome
                name={name}
                onNavigate={changePage}
              />


              {/* Daily affirmation */}

              <DailyAffirmation />


              {/* ==================================
                  LIVE STATISTICS
              ================================== */}

              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">

                {dashboardCards.map(card => (

                  <StatCard
                    key={card.label}
                    {...card}
                    loading={loading}
                  />

                ))}

              </div>


              {/* ==================================
                  PERSONAL GROWTH GARDEN
              ================================== */}

              <GrowthGarden
                key={user?.id}
                refreshKey={refreshKey}
              />


              {/* ==================================
                  FOCUS AND MOOD SHORTCUTS
              ================================== */}

              <div className="grid lg:grid-cols-2 gap-5 mt-8">


                {/* Focus Space shortcut */}

                <section className="day-card p-6 md:p-7">

                  <div className="flex items-center justify-between">

                    <div className="bg-soft-peach rounded-2xl p-4">

                      <Timer
                        size={28}
                        className="text-peach-dark"
                      />

                    </div>

                    <Flower2
                      size={24}
                      className="text-peach"
                    />

                  </div>

                  <p className="text-[10px] tracking-widest text-peach-dark font-semibold mt-5">

                    A MOMENT FOR YOURSELF

                  </p>

                  <h3 className="editorial-heading text-3xl text-cocoa mt-2">

                    Find your focus.

                  </h3>

                  <p className="text-sm text-[#80675E] mt-3">

                    Make space for one meaningful task.
                    Complete a focus session and help
                    your little garden grow.

                  </p>

                  <div className="inline-flex items-center gap-2 bg-[#E1E8D8] text-[#52694D] px-3 py-2 rounded-full text-xs font-medium mt-4">

                    <Flower2 size={15} />

                    +2 growth points per focus session

                  </div>

                  <button
                    onClick={() =>
                      changePage('Focus Space')
                    }
                    className="day-button flex items-center gap-2 mt-6"
                  >

                    <Timer size={18} />

                    Start focusing

                  </button>

                </section>


                {/* NEW Mood Calendar shortcut */}

                <section className="day-card p-6 md:p-7">

                  <div className="flex items-center justify-between">

                    <div className="bg-soft-peach rounded-2xl p-4">

                      <CalendarHeart
                        size={28}
                        className="text-peach-dark"
                      />

                    </div>

                    <Heart
                      size={24}
                      className="text-peach"
                    />

                  </div>

                  <p className="text-[10px] tracking-widest text-peach-dark font-semibold mt-5">

                    YOUR EMOTIONAL JOURNEY

                  </p>

                  <h3 className="editorial-heading text-3xl text-cocoa mt-2">

                    Make room for feelings.

                  </h3>

                  <p className="text-sm text-[#80675E] mt-3">

                    Explore your mood history,
                    reflect on emotional patterns
                    and understand yourself with kindness.

                  </p>


                  {/* Decorative mood colours */}

                  <div
                    aria-hidden="true"
                    className="flex items-center gap-2 mt-4"
                  >

                    {[
                      '#F7E5B9',
                      '#DCE8DD',
                      '#E8DFEE',
                      '#F3D8CA',
                      '#DDE8F2',
                      '#E6EACB'
                    ].map(color => (

                      <span
                        key={color}
                        className="w-7 h-7 rounded-lg border border-[#EBD7CA]"
                        style={{
                          background: color
                        }}
                      />

                    ))}

                  </div>

                  <button
                    onClick={() =>
                      changePage('Mood Calendar')
                    }
                    className="day-button flex items-center gap-2 mt-6"
                  >

                    <CalendarHeart size={18} />

                    Explore my moods

                  </button>

                </section>

              </div>


              {/* ==================================
                  DAILY TASK PROGRESS
              ================================== */}

              <section className="mt-8 day-card p-6 md:p-8">

                <div className="flex justify-between items-center gap-3">

                  <div>

                    <h3 className="editorial-heading text-2xl text-cocoa">

                      Today's little wins

                    </h3>

                    <p className="text-sm text-[#80675E] mt-1">

                      Every little achievement matters.

                    </p>

                  </div>

                  <span className="bg-soft-peach text-cocoa font-bold px-4 py-2 rounded-full">

                    {stats
                      ? `${stats.completionRate}%`
                      : '—'}

                  </span>

                </div>


                {/* Progress bar */}

                <div
                  role="progressbar"
                  aria-label="Daily task completion"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={stats?.completionRate}
                  className="w-full bg-soft-peach h-3 rounded-full mt-6 overflow-hidden"
                >

                  <div
                    className="bg-peach-dark h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${stats?.completionRate ?? 0}%`
                    }}
                  />

                </div>

                <p className="text-[#80675E] mt-4">

                  {stats

                    ? `${stats.completed} of ${stats.total} tasks completed today.`

                    : loading

                      ? 'Loading task statistics...'

                      : 'Task statistics are not available yet.'}

                </p>


                {/* Additional statistics */}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">

                  {[
                    ['Completed', stats?.completed],
                    ['Pending', stats?.pending],
                    ['Skipped', stats?.skipped],
                    ['Compulsory', stats?.compulsory]
                  ].map(([label, value]) => (

                    <div
                      key={label}
                      className="bg-[#FFF0E6] rounded-2xl p-4"
                    >

                      <p className="text-xs text-[#80675E]">

                        {label}

                      </p>

                      <h4 className="editorial-heading text-3xl text-cocoa mt-2">

                        {value ?? '—'}

                      </h4>

                    </div>

                  ))}

                </div>

              </section>


              {/* ==================================
                  QUICK NAVIGATION
              ================================== */}

              <section className="mt-9">

                <h3 className="editorial-heading text-2xl text-cocoa">

                  Your daily journey

                </h3>

                <p className="text-sm text-[#80675E] mt-2 mb-6">

                  Create a little space
                  for yourself today.

                </p>


                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">

                  {quickActions.map(
                    ({ icon: Icon, title, description }) => (

                      <button
                        key={title}
                        onClick={() => changePage(title)}
                        className="day-card p-6 text-left group hover:-translate-y-1 hover:border-peach transition-all duration-300"
                      >

                        <div className="flex items-center justify-between">

                          <div className="bg-[#FFF0E6] p-3 rounded-2xl w-fit">

                            <Icon
                              size={24}
                              className="text-peach-dark"
                            />

                          </div>

                          <ArrowUpRight
                            size={20}
                            className="text-peach-dark group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                          />

                        </div>

                        <h4 className="font-semibold text-lg text-cocoa mt-5">

                          {title}

                        </h4>

                        <p className="text-[#80675E] text-sm mt-2">

                          {description}

                        </p>

                        <p className="text-peach-dark text-sm font-semibold mt-5">

                          Explore →

                        </p>

                      </button>

                    )
                  )}

                </div>

              </section>


              {/* ==================================
                  GENTLE REMINDER
              ================================== */}

              <section className="mt-8 bg-soft-peach/60 border border-[#EBD7CA] rounded-3xl p-6 md:p-8">

                <div className="flex items-center gap-3">

                  <div className="bg-ivory rounded-full p-3">

                    <Heart
                      size={23}
                      className="text-peach-dark"
                    />

                  </div>

                  <div>

                    <p className="text-xs tracking-widest text-peach-dark">

                      A GENTLE REMINDER

                    </p>

                    <h3 className="text-xl font-semibold text-cocoa mt-1">

                      Rest is part of growth, too.

                    </h3>

                  </div>

                </div>

                <p className="text-cocoa text-sm mt-5">

                  Your productivity does not define
                  your worth. Take things one step
                  at a time and celebrate the progress
                  you make along the way.

                </p>

                <p className="text-[#80675E] text-xs mt-4">

                  Day by Day's AI insights support
                  personal reflection. Mood and
                  stress indicators are experimental
                  text-based estimates, not medical
                  or psychological assessments.

                </p>

              </section>


              {/* ==================================
                  FOOTER
              ================================== */}

              <Footer compact />

            </>

          )}

        </div>

      </main>

    </div>

  )

}
