
import { Link } from 'react-router-dom'

import {
  ArrowUpRight,
  ArrowRight,
  Sunrise,
  Moon,
  Timer,
  Sprout,
  Brain,
  Heart,
  Sparkles,
  CalendarHeart,
  BarChart3,
  Flower2
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import BrandLogo from '../components/BrandLogo'
import Footer from '../components/Footer'


// ==========================================
// DAILY JOURNEY FEATURES
// ==========================================

const JOURNEY = [
  {
    number: '01',
    icon: Sunrise,
    title: 'Plan.',
    description:
      'Give your mornings a little direction. Organize your priorities and make space for what matters.',
    color: '#F5E5D5'
  },
  {
    number: '02',
    icon: Timer,
    title: 'Focus.',
    description:
      'One task, one moment, one gentle step. Find your rhythm with a thoughtful focus timer.',
    color: '#F3D8CA'
  },
  {
    number: '03',
    icon: Moon,
    title: 'Reflect.',
    description:
      'Make room for your thoughts and feelings. Understand your day without judgment.',
    color: '#EADCD1'
  },
  {
    number: '04',
    icon: Sprout,
    title: 'Grow.',
    description:
      'Celebrate your little wins and watch your personal growth garden come to life.',
    color: '#E1E8D8'
  }
]


// ==========================================
// INTELLIGENT FEATURES
// ==========================================

const AI_FEATURES = [
  {
    icon: Brain,
    title: 'Understand your emotions',
    description:
      'Explore possible moods, sentiment and obstacles through AI-powered reflection analysis.'
  },
  {
    icon: Sparkles,
    title: 'Personalized recommendations',
    description:
      'Discover supportive activities based on your reflections and previous experiences.'
  },
  {
    icon: CalendarHeart,
    title: 'Your mood calendar',
    description:
      'Explore your emotional journey and notice patterns across your everyday life.'
  },
  {
    icon: BarChart3,
    title: 'Meaningful progress',
    description:
      'Understand your task completion and recurring patterns with thoughtful analytics.'
  }
]


// ==========================================
// BOTANICAL HERO ILLUSTRATION
// ==========================================

function BotanicalIllustration() {
  return (
    <svg
      viewBox="0 0 500 540"
      className="w-full max-w-[500px] mx-auto"
      aria-hidden="true"
    >

      <circle
        cx="275"
        cy="210"
        r="175"
        fill="#FFF8F1"
        opacity="0.85"
      />

      <circle
        cx="355"
        cy="105"
        r="48"
        fill="#EBC6B6"
      />

      <path
        d="M20 420 Q150 290 280 410
           Q390 480 480 350 V510 H20Z"
        fill="#DDB19F"
        opacity="0.65"
      />

      <path
        d="M20 460 Q160 360 280 455
           Q390 520 480 420 V510 H20Z"
        fill="#B77E69"
        opacity="0.4"
      />

      {/* Main botanical stem */}

      <g
        className="day-sway"
        stroke="#925B48"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >

        <path d="M260 470 Q205 270 290 80" />

        <path
          d="M237 350 Q130 345 120 245
             Q220 250 237 350"
          fill="#F3D8CA"
        />

        <path
          d="M235 290 Q350 275 365 175
             Q260 185 235 290"
          fill="#E1E8D8"
        />

        <path
          d="M245 220 Q150 210 155 130
             Q235 140 245 220"
          fill="#EBC6B6"
        />

        <path
          d="M268 150 Q350 140 360 60
             Q290 75 268 150"
          fill="#F3D8CA"
        />

      </g>

      {/* Small plant */}

      <g
        stroke="#78865C"
        strokeWidth="2.5"
        fill="none"
        className="day-sway"
      >

        <path d="M390 475 Q365 400 400 320" />

        <path
          d="M382 410 Q330 400 325 355
             Q370 360 382 410"
          fill="#E1E8D8"
        />

        <path
          d="M385 385 Q435 380 445 330
             Q400 340 385 385"
          fill="#E1E8D8"
        />

      </g>

      {/* Floating decorative details */}

      <g
        className="day-float"
        fill="#B77E69"
      >

        <path d="M85 95 L90 110 L105 115
                 L90 120 L85 135 L80 120
                 L65 115 L80 110Z" />

        <path d="M420 180 L424 192 L436 196
                 L424 200 L420 212 L416 200
                 L404 196 L416 192Z" />

        <circle cx="95" cy="190" r="4" />
        <circle cx="390" cy="255" r="5" />
        <circle cx="180" cy="70" r="3" />

      </g>

    </svg>
  )
}


// ==========================================
// GROWTH GARDEN ILLUSTRATION
// ==========================================

function GardenIllustration() {
  return (
    <svg
      viewBox="0 0 360 320"
      className="w-full max-w-[360px] mx-auto"
      aria-hidden="true"
    >

      <circle
        cx="180"
        cy="135"
        r="115"
        fill="#E1E8D8"
      />

      <circle
        cx="255"
        cy="65"
        r="28"
        fill="#FFF8F1"
      />

      <ellipse
        cx="180"
        cy="292"
        rx="95"
        ry="10"
        fill="#DDB19F"
        opacity="0.6"
      />

      <g className="day-sway">

        <path
          d="M180 230 Q155 150 180 70"
          stroke="#78865C"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />

        {Array.from({ length: 6 }).map((_, i) => {

          const x =
            180 + (i % 2 === 0 ? -24 : 24)

          const y = 205 - i * 22

          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx="30"
              ry="14"
              fill={
                i % 2 === 0
                  ? '#819B89'
                  : '#A3B294'
              }
              transform={
                `rotate(${i % 2 === 0 ? 30 : -30} ${x} ${y})`
              }
            />
          )
        })}

        <g className="day-bloom">

          {Array.from({ length: 7 }).map((_, i) => {

            const angle = i * Math.PI * 2 / 7

            return (
              <ellipse
                key={i}
                cx={180 + Math.cos(angle) * 23}
                cy={65 + Math.sin(angle) * 23}
                rx="20"
                ry="16"
                fill="#DDB19F"
              />
            )
          })}

          <circle
            cx="180"
            cy="65"
            r="13"
            fill="#925B48"
          />

        </g>
      </g>

      <path
        d="M120 225 H240 L225 290 H135Z"
        fill="#B77E69"
      />

      <rect
        x="112"
        y="217"
        width="136"
        height="16"
        rx="6"
        fill="#DDB19F"
      />

      <path
        d="M160 251 Q180 275 200 251"
        stroke="#F3D8CA"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

    </svg>
  )
}


// ==========================================
// MAIN LANDING PAGE
// ==========================================

export default function LandingPage() {

  const { user } = useAuth()

  const startPath = user
    ? '/dashboard'
    : '/signup'

  return (
    <div className="landing-page">

      {/* ==================================
          NAVIGATION
      ================================== */}

      <header className="landing-container py-5 md:py-7">

        <nav className="flex items-center
                        justify-between gap-4 flex-wrap">

          <BrandLogo showTagline={false} />

          <div className="hidden lg:flex items-center
                          gap-8 text-sm text-muted">

            <a
              href="#philosophy"
              className="hover:text-cocoa"
            >
              Our philosophy
            </a>

            <a
              href="#features"
              className="hover:text-cocoa"
            >
              Your journey
            </a>

            <a
              href="#intelligence"
              className="hover:text-cocoa"
            >
              Our AI
            </a>

          </div>

          <div className="flex items-center gap-4">

            {!user && (
              <Link
                to="/login"
                className="text-sm font-medium text-cocoa"
              >
                Sign in
              </Link>
            )}

            <Link
              to={startPath}
              className="day-pill-button text-sm"
            >
              {user ? 'My space' : 'Get started'}

              <ArrowUpRight size={17} />
            </Link>

          </div>

        </nav>
      </header>


      {/* ==================================
          HERO SECTION
      ================================== */}

      <main>

        <section className="landing-container">

          <div className="landing-hero
                          grid lg:grid-cols-2
                          items-center
                          px-7 py-12
                          md:px-14 md:py-20">

            <div className="relative z-10 day-rise">

              <div className="inline-flex items-center
                              gap-2 bg-ivory/70
                              rounded-full px-4 py-2">

                <Flower2
                  size={16}
                  className="text-peach-dark"
                />

                <span className="text-xs text-cocoa">
                  Your everyday growth companion
                </span>

              </div>

              <p className="section-eyebrow mt-8">
                The art of everyday growth
              </p>

              <h1 className="hero-wordmark mt-5">

                day by

                <br />

                <span className="hero-wordmark-accent">
                  day.
                </span>

              </h1>

              <h2 className="editorial-heading
                             text-2xl md:text-3xl
                             mt-8">

                One meaningful moment at a time.

              </h2>

              <p className="text-muted
                            max-w-lg mt-5
                            text-base md:text-lg">

                Life is more than a to-do list.
                Make space for your goals,
                your feelings and the person
                you're becoming.

              </p>

              <div className="flex flex-wrap gap-3 mt-8">

                <Link
                  to={startPath}
                  className="day-pill-button"
                >
                  Begin your journey
                  <ArrowRight size={19} />
                </Link>

                <a
                  href="#features"
                  className="day-outline-button"
                >
                  Explore more
                </a>

              </div>

              <p className="text-xs text-muted mt-5">

                Your journey. Your rhythm. Your space.

              </p>

            </div>


            {/* Animated botanical artwork */}

            <div className="day-rise delay-2">

              <BotanicalIllustration />

              <p className="font-serif italic
                            text-center text-peach-dark
                            text-lg">

                Growth has its own rhythm.

              </p>

            </div>

          </div>

        </section>


        {/* ==================================
            PHILOSOPHY
        ================================== */}

        <section
          id="philosophy"
          className="landing-container
                     landing-section
                     text-center"
        >

          <p className="section-eyebrow">
            Our philosophy
          </p>

          <Heart
            size={32}
            className="mx-auto text-peach-dark mt-6"
          />

          <h2 className="editorial-heading
                         text-4xl md:text-6xl
                         max-w-4xl mx-auto mt-6">

            You are a person,

            <br />

            <span className="editorial-italic">
              not a productivity machine.
            </span>

          </h2>

          <p className="text-muted text-lg
                        max-w-2xl mx-auto mt-7">

            Some days are busy. Some days are quiet.
            Every day deserves kindness.
            Day by Day helps you move forward
            without forgetting to take care
            of yourself along the way.

          </p>

        </section>


        {/* ==================================
            FOUR DAILY JOURNEY CARDS
        ================================== */}

        <section
          id="features"
          className="landing-container pb-20"
        >

          <p className="section-eyebrow">
            Four little steps
          </p>

          <h2 className="editorial-heading
                         text-4xl md:text-5xl mt-4">

            Make every day your own.

          </h2>

          <p className="text-muted mt-4">

            A thoughtful rhythm for your everyday life.

          </p>

          <div className="grid sm:grid-cols-2
                          xl:grid-cols-4 gap-5 mt-10">

            {JOURNEY.map(
              ({ number, icon: Icon, title,
                 description, color }) => (

                <article
                  key={number}
                  className="editorial-card
                             min-h-[290px]
                             flex flex-col"
                  style={{ backgroundColor: color }}
                >

                  <div className="flex items-center
                                  justify-between">

                    <Icon
                      size={34}
                      strokeWidth={1.5}
                      className="text-peach-dark"
                    />

                    <span className="text-xs text-muted">
                      {number} / 04
                    </span>

                  </div>

                  <h3 className="editorial-heading
                                 text-4xl mt-10">

                    {title}

                  </h3>

                  <p className="text-sm text-cocoa mt-5">

                    {description}

                  </p>

                </article>

              )
            )}

          </div>

        </section>


        {/* ==================================
            AI FEATURE SHOWCASE
        ================================== */}

        <section
          id="intelligence"
          className="bg-cocoa text-ivory py-16 md:py-24"
        >

          <div className="landing-container">

            <div className="grid lg:grid-cols-2
                            gap-12 items-center">

              <div>

                <div className="bg-white/10 rounded-2xl
                                p-4 w-fit">

                  <Brain
                    size={36}
                    className="text-soft-peach"
                  />

                </div>

                <p className="text-xs tracking-[0.2em]
                              uppercase text-soft-peach mt-6">

                  Thoughtful technology

                </p>

                <h2 className="editorial-heading
                               text-4xl md:text-6xl mt-5">

                  A little intelligence.

                  <br />

                  <span className="font-serif italic
                                   text-soft-peach">

                    A lot of kindness.

                  </span>

                </h2>

                <p className="text-soft-peach mt-6
                              max-w-lg">

                  Technology should help you
                  understand yourself, not judge you.
                  Discover meaningful insights
                  from your everyday experiences.

                </p>

              </div>


              <div className="grid sm:grid-cols-2 gap-4">

                {AI_FEATURES.map(
                  ({ icon: Icon, title, description }) => (

                    <article
                      key={title}
                      className="bg-white/10
                                 border border-white/15
                                 rounded-3xl p-6"
                    >

                      <Icon
                        size={27}
                        className="text-soft-peach"
                      />

                      <h3 className="font-semibold
                                     text-lg mt-5">

                        {title}

                      </h3>

                      <p className="text-soft-peach
                                    text-sm mt-3">

                        {description}

                      </p>

                    </article>

                  )
                )}

              </div>

            </div>

            <p className="text-xs text-soft-peach
                          opacity-90 mt-10">

              AI mood and stress indicators are
              experimental text-based estimates,
              not medical or psychological assessments.

            </p>

          </div>

        </section>


        {/* ==================================
            PERSONAL GROWTH GARDEN
        ================================== */}

        <section className="landing-container
                            landing-section">

          <div className="grid lg:grid-cols-2
                          gap-10 items-center">

            <div className="bg-sage/50
                            rounded-[36px] p-8">

              <GardenIllustration />

              <p className="text-center font-serif
                            italic text-sage-dark mt-5">

                Every little effort helps you bloom.

              </p>

            </div>

            <div>

              <p className="section-eyebrow">

                Your little garden

              </p>

              <h2 className="editorial-heading
                             text-4xl md:text-6xl mt-5">

                Little efforts.

                <br />

                <span className="editorial-italic">

                  Beautiful growth.

                </span>

              </h2>

              <p className="text-muted text-lg mt-6">

                Your personal garden grows as you
                complete tasks, reflect on your day
                and make time for focused work.

                Every little effort matters.

              </p>

              <div className="grid grid-cols-2 gap-4 mt-7">

                {[
                  ['Complete a task', '+1'],
                  ['Save a reflection', '+3'],
                  ['Focus session', '+2'],
                  ['Self-care activity', '+1']
                ].map(([label, points]) => (

                  <div
                    key={label}
                    className="day-card p-5"
                  >

                    <Sprout
                      size={22}
                      className="text-sage-dark"
                    />

                    <p className="text-sm text-muted mt-3">

                      {label}

                    </p>

                    <p className="text-2xl font-bold mt-1">

                      {points}

                    </p>

                  </div>

                ))}

              </div>

              <p className="text-sm italic
                            text-muted mt-6">

                Resting never takes away your growth.

              </p>

            </div>

          </div>

        </section>


        {/* ==================================
            FINAL INVITATION
        ================================== */}

        <section className="landing-container pb-10">

          <div className="bg-soft-peach
                          rounded-[36px]
                          text-center
                          px-6 py-16 md:py-24">

            <Flower2
              size={40}
              strokeWidth={1.5}
              className="mx-auto text-peach-dark"
            />

            <p className="section-eyebrow mt-6">

              A little space for you

            </p>

            <h2 className="editorial-heading
                           text-4xl md:text-6xl mt-5">

              You don't have to

              <br />

              <span className="editorial-italic">

                do it all today.

              </span>

            </h2>

            <p className="text-muted mt-6
                          max-w-xl mx-auto">

              Start with one meaningful moment.
              We'll be here as you plan,
              focus, reflect and grow.

            </p>

            <Link
              to={startPath}
              className="day-pill-button mt-8"
            >

              {user
                ? 'Return to my space'
                : 'Begin your journey'}

              <ArrowRight size={19} />

            </Link>

          </div>

        </section>

      </main>


      {/* PERSONALIZED FOOTER */}

      <Footer />

    </div>
  )
}
