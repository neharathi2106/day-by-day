
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Heart,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sprout
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import BrandLogo from '../components/BrandLogo'
import Footer from '../components/Footer'


// ==========================================
// BOTANICAL ARTWORK
// ==========================================

function BotanicalArt() {

  return (

    <svg
      viewBox="0 0 420 300"
      className="w-full max-w-[420px] mx-auto"
      aria-hidden="true"
    >

      {/* Soft sun */}

      <circle
        cx="245"
        cy="120"
        r="105"
        fill="#FFF8F1"
        opacity="0.9"
      />

      <circle
        cx="315"
        cy="65"
        r="32"
        fill="#EBC6B6"
      />


      {/* Landscape */}

      <path
        d="M10 220 Q100 130 210 220
           T410 185 V290 H10Z"
        fill="#DDB19F"
        opacity="0.8"
      />

      <path
        d="M10 260 Q100 185 210 250
           T410 230 V290 H10Z"
        fill="#B77E69"
        opacity="0.45"
      />


      {/* Main botanical plant */}

      <g
        className="day-sway"
        stroke="#925B48"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >

        <path d="M200 280 Q165 160 230 35" />

        <path
          d="M184 220 Q105 210 105 145
             Q175 150 184 220"
          fill="#F3D8CA"
        />

        <path
          d="M185 175 Q270 165 280 95
             Q205 100 185 175"
          fill="#E1E8D8"
        />

        <path
          d="M200 115 Q130 110 140 50
             Q195 60 200 115"
          fill="#EBC6B6"
        />

        <path
          d="M220 65 Q285 60 290 10
             Q235 20 220 65"
          fill="#F3D8CA"
        />

      </g>


      {/* Smaller botanical plant */}

      <g
        className="day-sway"
        stroke="#78865C"
        strokeWidth="2"
        fill="#E1E8D8"
        strokeLinecap="round"
      >

        <path
          d="M330 280 Q305 220 340 160"
          fill="none"
        />

        <path
          d="M322 240 Q275 235 275 195
             Q315 200 322 240"
        />

        <path
          d="M325 215 Q375 205 380 165
             Q340 170 325 215"
        />

      </g>


      {/* Floating decorative stars */}

      <g className="day-float" fill="#B77E69">

        <path
          d="M70 65 L75 80 L90 85
             L75 90 L70 105 L65 90
             L50 85 L65 80Z"
        />

        <path
          d="M365 100 L369 111 L380 115
             L369 119 L365 130 L361 119
             L350 115 L361 111Z"
        />

        <circle cx="95" cy="130" r="4" />
        <circle cx="350" cy="45" r="3" />
        <circle cx="115" cy="35" r="3" />

      </g>

    </svg>

  )

}


// ==========================================
// LOGIN PAGE
// ==========================================

export default function Login() {

  const { signIn } = useAuth()

  const navigate = useNavigate()

  const [email, setEmail] = useState('')

  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] =
    useState(false)

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')


  // ========================================
  // SUPABASE AUTHENTICATION
  // ========================================

  async function handleLogin(e) {

    e.preventDefault()

    if (loading) return

    setLoading(true)
    setError('')

    try {

      const { error } = await signIn(
        email.trim(),
        password
      )

      if (error) throw error

      navigate('/dashboard', {
        replace: true
      })

    } catch (err) {

      setError(
        err.message ||
        'Unable to sign in. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }


  return (

    <div className="min-h-screen bg-cream
                    text-cocoa flex flex-col">


      {/* ==================================
          TOP NAVIGATION
      ================================== */}

      <header className="landing-container
                         py-5 md:py-7">

        <nav className="flex items-center
                        justify-between
                        flex-wrap gap-4">

          <BrandLogo showTagline={false} />

          <Link
            to="/"
            className="flex items-center gap-2
                       text-sm text-muted
                       hover:text-cocoa transition"
          >

            <ArrowLeft size={17} />

            Back to home

          </Link>

        </nav>

      </header>


      {/* ==================================
          MAIN LOGIN CONTAINER
      ================================== */}

      <main className="flex-1 flex items-center
                       justify-center
                       px-4 sm:px-6 py-6 md:py-10">

        <div className="w-full max-w-6xl
                        grid md:grid-cols-2
                        bg-ivory rounded-[32px]
                        overflow-hidden
                        border border-warm-border
                        shadow-[0_20px_70px_rgba(101,72,62,0.08)]
                        day-rise">


          {/* ==============================
              LEFT BRAND PANEL
          ============================== */}

          <section className="relative
                              overflow-hidden
                              bg-soft-peach
                              p-7 sm:p-10 lg:p-12
                              flex flex-col
                              justify-between">

            <div
              aria-hidden="true"
              className="absolute -top-24
                         -right-24 w-64 h-64
                         rounded-full bg-ivory/30"
            />


            {/* Brand message */}

            <div className="relative z-10">

              <div className="inline-flex
                              items-center gap-2
                              bg-ivory/70
                              rounded-full
                              px-4 py-2">

                <Sprout
                  size={16}
                  className="text-peach-dark"
                />

                <span className="text-xs text-cocoa">

                  Your everyday growth companion

                </span>

              </div>

              <p className="section-eyebrow mt-8">

                A little space for yourself

              </p>


              {/* Editorial brand typography */}

              <div
                aria-label="Day by Day"
                className="font-serif
                           text-[clamp(3.8rem,7vw,7rem)]
                           font-medium
                           leading-[0.95]
                           tracking-[-0.075em]
                           mt-5"
              >

                day by

                <br />

                <span className="brand-accent">

                  day.

                </span>

              </div>

              <p className="font-serif text-xl
                            sm:text-2xl mt-6">

                One meaningful moment at a time.

              </p>

            </div>


            {/* Animated botanical illustration */}

            <div className="hidden md:block
                            relative z-10 mt-5">

              <BotanicalArt />

            </div>


            {/* Comforting message */}

            <div className="relative z-10 mt-6">

              <h2 className="editorial-heading
                             text-3xl lg:text-4xl">

                Every day is a

                <span className="brand-accent">

                  {' '}fresh beginning.

                </span>

              </h2>

              <p className="text-muted
                            text-sm mt-4
                            leading-relaxed">

                A little planning, a little reflection,
                and a little more understanding
                of yourself.

              </p>

              <div className="hidden md:flex
                              items-center gap-3
                              bg-ivory/60
                              rounded-2xl p-4 mt-6">

                <Heart
                  size={22}
                  className="text-peach-dark shrink-0"
                />

                <p className="font-serif italic
                              text-sm text-cocoa">

                  You don't have to do it all today.

                </p>

              </div>

              <p className="text-[10px]
                            tracking-[0.18em]
                            text-muted mt-6">

                PLAN · FOCUS · REFLECT · GROW

              </p>

            </div>

          </section>


          {/* ==============================
              RIGHT LOGIN PANEL
          ============================== */}

          <section className="bg-ivory
                              p-7 sm:p-10 lg:p-14
                              flex flex-col
                              justify-center">


            {/* Welcome icon */}

            <div className="w-14 h-14
                            bg-soft-peach/60
                            rounded-2xl
                            flex items-center
                            justify-center mb-6">

              <Heart
                size={27}
                strokeWidth={1.6}
                className="text-peach-dark"
              />

            </div>

            <p className="section-eyebrow">

              Your personal space

            </p>

            <h1 className="editorial-heading
                           text-4xl sm:text-5xl
                           mt-4">

              Welcome

              <span className="brand-accent">

                {' '}back.

              </span>

            </h1>

            <p className="text-muted mt-4 mb-8">

              A little time for yourself starts here.
              We're glad you're here.

            </p>


            {/* ============================
                LOGIN FORM
            ============================ */}

            <form
              onSubmit={handleLogin}
              className="space-y-5"
              aria-busy={loading}
            >


              {/* Email address */}

              <div>

                <label
                  htmlFor="login-email"
                  className="text-sm font-semibold
                             text-cocoa"
                >

                  Email address

                </label>

                <div className="flex items-center
                                gap-3 bg-cream/60
                                border border-warm-border
                                rounded-2xl px-4 py-4 mt-2
                                focus-within:border-peach-dark
                                focus-within:ring-2
                                focus-within:ring-soft-peach
                                transition-all">

                  <Mail
                    size={20}
                    strokeWidth={1.7}
                    className="text-peach-dark shrink-0"
                  />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e =>
                      setEmail(e.target.value)
                    }
                    className="w-full min-w-0
                               bg-transparent
                               text-cocoa text-sm
                               outline-none
                               focus-visible:outline-none"
                    autoComplete="email"
                    required
                  />

                </div>

              </div>


              {/* Password */}

              <div>

                <label
                  htmlFor="login-password"
                  className="text-sm font-semibold
                             text-cocoa"
                >

                  Password

                </label>

                <div className="flex items-center
                                gap-3 bg-cream/60
                                border border-warm-border
                                rounded-2xl px-4 py-4 mt-2
                                focus-within:border-peach-dark
                                focus-within:ring-2
                                focus-within:ring-soft-peach
                                transition-all">

                  <Lock
                    size={20}
                    strokeWidth={1.7}
                    className="text-peach-dark shrink-0"
                  />

                  <input
                    id="login-password"
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    placeholder="Enter your password"
                    value={password}
                    onChange={e =>
                      setPassword(e.target.value)
                    }
                    className="w-full min-w-0
                               bg-transparent
                               text-cocoa text-sm
                               outline-none
                               focus-visible:outline-none"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    onClick={() =>
                      setShowPassword(value => !value)
                    }
                    className="text-muted
                               hover:text-peach-dark
                               transition shrink-0"
                  >

                    {showPassword

                      ? <EyeOff size={19} />

                      : <Eye size={19} />

                    }

                  </button>

                </div>

              </div>


              {/* Forgot password */}

              <div className="text-right">

                <Link
                  to="/forgot-password"
                  className="text-sm
                             text-peach-dark
                             font-medium
                             hover:underline
                             underline-offset-4"
                >

                  Forgot password?

                </Link>

              </div>


              {/* Error message */}

              {error && (

                <p
                  role="alert"
                  className="bg-red-50
                             text-red-700
                             border border-red-100
                             rounded-xl p-4 text-sm"
                >

                  {error}

                </p>

              )}


              {/* Sign in button */}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex
                           items-center
                           justify-center gap-3
                           bg-cocoa
                           hover:bg-[#80503F]
                           text-ivory rounded-full
                           py-4 font-semibold
                           transition-all
                           shadow-sm
                           hover:shadow-md
                           disabled:opacity-60"
              >

                {loading ? (

                  <>

                    <Loader2
                      size={20}
                      className="animate-spin"
                    />

                    Signing in...

                  </>

                ) : (

                  <>

                    Sign in

                    <ArrowRight size={19} />

                  </>

                )}

              </button>

            </form>


            {/* Divider */}

            <div className="flex items-center
                            gap-4 my-8">

              <div className="flex-1 h-px
                              bg-warm-border" />

              <span className="text-xs text-muted">

                A new beginning

              </span>

              <div className="flex-1 h-px
                              bg-warm-border" />

            </div>


            {/* Signup navigation */}

            <p className="text-center
                          text-muted text-sm">

              New to Day by Day?{' '}

              <Link
                to="/signup"
                className="text-peach-dark
                           font-bold
                           hover:underline
                           underline-offset-4"
              >

                Create account

              </Link>

            </p>


            {/* Gentle reminder */}

            <div className="mt-9
                            flex items-center
                            justify-center gap-2
                            text-peach-dark">

              <Sprout size={17} />

              <span className="font-serif
                               italic text-sm">

                Your journey. Your rhythm.

              </span>

            </div>

          </section>

        </div>

      </main>


      {/* ==================================
          PERSONALIZED DEVELOPER FOOTER
      ================================== */}

      <Footer />

    </div>

  )

}
