
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sprout,
  Heart
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import BrandLogo from '../components/BrandLogo'
import Footer from '../components/Footer'


// ==========================================
// BOTANICAL GARDEN ILLUSTRATION
// ==========================================

function GardenArt() {

  return (

    <svg
      viewBox="0 0 420 300"
      className="w-full max-w-[360px] mx-auto"
      aria-hidden="true"
    >

      {/* Soft background */}

      <circle
        cx="210"
        cy="135"
        r="115"
        fill="#FFF8F1"
      />

      <circle
        cx="300"
        cy="65"
        r="30"
        fill="#EBC6B6"
      />

      <ellipse
        cx="210"
        cy="283"
        rx="100"
        ry="10"
        fill="#B77E69"
        opacity="0.25"
      />


      {/* Growing plant */}

      <g className="day-sway">

        <path
          d="M210 225 Q175 130 220 45"
          stroke="#78865C"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />

        <path
          d="M197 190 Q120 180 125 120
             Q190 130 197 190"
          fill="#E1E8D8"
          stroke="#78865C"
          strokeWidth="1.8"
        />

        <path
          d="M195 145 Q270 135 280 80
             Q210 85 195 145"
          fill="#A3B294"
          stroke="#78865C"
          strokeWidth="1.8"
        />

        <path
          d="M203 105 Q145 100 150 55
             Q195 60 203 105"
          fill="#E1E8D8"
          stroke="#78865C"
          strokeWidth="1.8"
        />


        {/* Flower petals */}

        <g className="day-bloom">

          {Array.from({ length: 7 }).map((_, i) => {

            const angle = i * Math.PI * 2 / 7

            return (

              <ellipse
                key={i}
                cx={220 + Math.cos(angle) * 24}
                cy={45 + Math.sin(angle) * 24}
                rx="20"
                ry="16"
                fill="#DDB19F"
              />

            )

          })}

          <circle
            cx="220"
            cy="45"
            r="14"
            fill="#925B48"
          />

        </g>

      </g>


      {/* Terracotta plant pot */}

      <path
        d="M145 220 H275 L258 280 H162Z"
        fill="#B77E69"
      />

      <rect
        x="137"
        y="211"
        width="146"
        height="17"
        rx="6"
        fill="#DDB19F"
      />

      <path
        d="M195 247 Q210 263 225 247"
        stroke="#F3D8CA"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />


      {/* Floating decorations */}

      <g
        className="day-float"
        fill="#B77E69"
      >

        <path
          d="M75 75 L80 90 L95 95
             L80 100 L75 115 L70 100
             L55 95 L70 90Z"
        />

        <path
          d="M340 145 L344 156 L355 160
             L344 164 L340 175 L336 164
             L325 160 L336 156Z"
        />

        <circle cx="110" cy="45" r="4" />

        <circle cx="320" cy="210" r="4" />

        <circle cx="80" cy="185" r="3" />

      </g>

    </svg>

  )

}


// ==========================================
// REUSABLE SIGNUP INPUT
// ==========================================

function SignupField({
  id,
  label,
  icon: Icon,
  type = 'text',
  placeholder,
  value,
  onChange,
  autoComplete,
  minLength,
  children
}) {

  return (

    <div>

      <label
        htmlFor={id}
        className="text-sm font-semibold text-cocoa"
      >

        {label}

      </label>

      <div className="flex items-center gap-3
                      bg-cream/60
                      border border-warm-border
                      rounded-2xl px-4 py-3.5 mt-2
                      focus-within:border-peach-dark
                      focus-within:ring-2
                      focus-within:ring-soft-peach
                      transition-all">

        <Icon
          size={19}
          strokeWidth={1.7}
          className="text-peach-dark shrink-0"
        />

        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          className="w-full min-w-0
                     bg-transparent text-cocoa
                     text-sm outline-none
                     focus-visible:outline-none"
        />

        {children}

      </div>

    </div>

  )

}


// ==========================================
// MAIN SIGNUP PAGE
// ==========================================

export default function Signup() {

  const { signUp } = useAuth()

  const [fullName, setFullName] =
    useState('')

  const [email, setEmail] =
    useState('')

  const [password, setPassword] =
    useState('')

  const [confirmPassword, setConfirmPassword] =
    useState('')

  const [showPassword, setShowPassword] =
    useState(false)

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [success, setSuccess] =
    useState(false)


  // ========================================
  // SUPABASE REGISTRATION
  // ========================================

  async function handleSignup(e) {

    e.preventDefault()

    if (loading) return

    setError('')


    // Validate full name

    if (!fullName.trim()) {

      setError('Please enter your full name.')

      return

    }


    // Validate password length

    if (password.length < 12) {

      setError(
        'Password must contain at least 12 characters.'
      )

      return

    }


    // Confirm matching passwords

    if (password !== confirmPassword) {

      setError('Passwords do not match.')

      return

    }

    setLoading(true)

    try {

      const { error } = await signUp(
        fullName.trim(),
        email.trim(),
        password
      )

      if (error) throw error

      setPassword('')
      setConfirmPassword('')
      setSuccess(true)

    } catch (err) {

      setError(
        err.message ||
        'Unable to create your account. Please try again.'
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
          MAIN SIGNUP CONTAINER
      ================================== */}

      <main className="flex-1 flex items-center
                       justify-center px-4
                       sm:px-6 py-6 md:py-10">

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


            {/* Brand identity */}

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

                Your story starts here

              </p>


              {/* Editorial typography */}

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


            {/* Animated growth garden */}

            <div className="hidden md:block
                            relative z-10 mt-5">

              <GardenArt />

            </div>


            {/* Welcome message */}

            <div className="relative z-10 mt-6">

              <h2 className="editorial-heading
                             text-3xl lg:text-4xl">

                Beautiful things begin

                <span className="brand-accent">

                  {' '}with small steps.

                </span>

              </h2>

              <p className="text-muted text-sm
                            mt-4 leading-relaxed">

                Every day is a new opportunity
                to understand yourself, build
                meaningful habits and grow
                at your own pace.

              </p>


              {/* Feature highlights */}

              <div className="hidden md:grid
                              grid-cols-1
                              gap-3 mt-6">

                {[
                  'Plan with intention',
                  'Focus without pressure',
                  'Reflect with kindness',
                  'Grow at your own pace'
                ].map(item => (

                  <div
                    key={item}
                    className="flex items-center
                               gap-3"
                  >

                    <CheckCircle
                      size={18}
                      strokeWidth={1.7}
                      className="text-peach-dark
                                 shrink-0"
                    />

                    <span className="text-sm
                                     text-cocoa">

                      {item}

                    </span>

                  </div>

                ))}

              </div>


              {/* Gentle reminder */}

              <div className="hidden md:flex
                              items-center gap-3
                              bg-ivory/60
                              rounded-2xl p-4 mt-6">

                <Heart
                  size={20}
                  className="text-peach-dark
                             shrink-0"
                />

                <p className="font-serif italic
                              text-sm text-cocoa">

                  You are allowed to grow slowly.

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
              RIGHT SIGNUP PANEL
          ============================== */}

          <section className="bg-ivory
                              p-7 sm:p-10 lg:p-14
                              flex flex-col
                              justify-center">


            {success ? (


              /* ==========================
                 EMAIL CONFIRMATION SCREEN
              ========================== */

              <div
                role="status"
                className="text-center day-bloom"
              >

                <div className="w-24 h-24
                                bg-sage
                                rounded-full
                                flex items-center
                                justify-center
                                mx-auto mb-7">

                  <Mail
                    size={42}
                    strokeWidth={1.5}
                    className="text-sage-dark"
                  />

                </div>

                <p className="section-eyebrow">

                  A beautiful beginning

                </p>

                <h1 className="editorial-heading
                               text-4xl
                               sm:text-5xl mt-4">

                  Check your

                  <span className="brand-accent">

                    {' '}email.

                  </span>

                </h1>

                <p className="text-muted mt-6">

                  If registration is available
                  for this email, you will receive
                  a confirmation link.

                  Verify your email before signing in.

                </p>

                <div className="bg-cream
                                border border-warm-border
                                rounded-2xl p-5 mt-6">

                  <p className="text-sm text-muted">

                    Can't find the email?
                    Check your spam or junk folder.

                  </p>

                </div>

                <Link
                  to="/login"
                  className="day-pill-button
                             w-full mt-8"
                >

                  Back to login

                  <ArrowRight size={18} />

                </Link>

                <Link
                  to="/"
                  className="inline-block
                             text-sm text-peach-dark
                             mt-5 hover:underline"
                >

                  Return to homepage

                </Link>

                <div className="flex items-center
                                justify-center
                                gap-2 mt-8
                                text-peach-dark">

                  <Sprout size={18} />

                  <p className="font-serif
                                italic text-sm">

                    Every journey begins somewhere.

                  </p>

                </div>

              </div>

            ) : (


              /* ==========================
                 REGISTRATION FORM
              ========================== */

              <>

                <div className="w-14 h-14
                                bg-soft-peach/60
                                rounded-2xl
                                flex items-center
                                justify-center mb-6">

                  <Sprout
                    size={28}
                    strokeWidth={1.6}
                    className="text-peach-dark"
                  />

                </div>

                <p className="section-eyebrow">

                  A new beginning

                </p>

                <h1 className="editorial-heading
                               text-4xl
                               sm:text-5xl mt-4">

                  Let's

                  <span className="brand-accent">

                    {' '}begin.

                  </span>

                </h1>

                <p className="text-muted
                              mt-4 mb-8">

                  Create a little space for yourself.
                  Your growth journey starts here.

                </p>


                <form
                  onSubmit={handleSignup}
                  className="space-y-5"
                  aria-busy={loading}
                >


                  {/* Full name */}

                  <SignupField
                    id="full-name"
                    label="Full name"
                    icon={User}
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={e =>
                      setFullName(e.target.value)
                    }
                    autoComplete="name"
                  />


                  {/* Email address */}

                  <SignupField
                    id="signup-email"
                    label="Email address"
                    icon={Mail}
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e =>
                      setEmail(e.target.value)
                    }
                    autoComplete="email"
                  />


                  {/* Password */}

                  <div>

                    <SignupField
                      id="signup-password"
                      label="Password"
                      icon={Lock}
                      type={
                        showPassword
                          ? 'text'
                          : 'password'
                      }
                      placeholder="Create a password"
                      value={password}
                      onChange={e =>
                        setPassword(e.target.value)
                      }
                      autoComplete="new-password"
                      minLength={12}
                    >

                      <button
                        type="button"
                        aria-label={
                          showPassword
                            ? 'Hide passwords'
                            : 'Show passwords'
                        }
                        onClick={() =>
                          setShowPassword(
                            value => !value
                          )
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

                    </SignupField>


                    {/* Password length indicator */}

                    <div className="flex
                                    items-center
                                    gap-2 mt-3">

                      <div className="flex-1
                                      h-1.5
                                      rounded-full
                                      bg-soft-peach
                                      overflow-hidden">

                        <div
                          className={`h-full
                                      rounded-full
                                      transition-all
                                      duration-300 ${
                            password.length >= 12
                              ? 'bg-sage-dark'
                              : 'bg-peach-dark'
                          }`}
                          style={{
                            width: `${
                              Math.min(
                                password.length / 12,
                                1
                              ) * 100
                            }%`
                          }}
                        />

                      </div>

                      <span className="text-[10px]
                                       text-muted">

                        {Math.min(
                          password.length,
                          12
                        )}/12

                      </span>

                    </div>

                    <p className="text-xs
                                  text-muted mt-2">

                      Minimum 12 characters

                    </p>

                  </div>


                  {/* Confirm password */}

                  <SignupField
                    id="confirm-password"
                    label="Confirm password"
                    icon={Lock}
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={e =>
                      setConfirmPassword(
                        e.target.value
                      )
                    }
                    autoComplete="new-password"
                    minLength={12}
                  />


                  {/* Live password match feedback */}

                  {confirmPassword && (

                    <div aria-live="polite">

                      {password === confirmPassword ? (

                        <p className="flex
                                      items-center
                                      gap-2 text-xs
                                      text-sage-dark">

                          <CheckCircle size={15} />

                          Passwords match

                        </p>

                      ) : (

                        <p className="text-xs
                                      text-red-600">

                          Passwords do not match

                        </p>

                      )}

                    </div>

                  )}


                  {/* Error message */}

                  {error && (

                    <p
                      role="alert"
                      className="bg-red-50
                                 text-red-700
                                 border border-red-100
                                 rounded-xl
                                 p-4 text-sm"
                    >

                      {error}

                    </p>

                  )}


                  {/* Registration button */}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex
                               items-center
                               justify-center
                               gap-3 bg-cocoa
                               hover:bg-[#80503F]
                               text-ivory
                               rounded-full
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

                        Creating your space...

                      </>

                    ) : (

                      <>

                        Begin my journey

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

                  <span className="text-xs
                                   text-muted">

                    Already growing with us?

                  </span>

                  <div className="flex-1 h-px
                                  bg-warm-border" />

                </div>


                {/* Login link */}

                <p className="text-center
                              text-muted text-sm">

                  Already have an account?{' '}

                  <Link
                    to="/login"
                    className="text-peach-dark
                               font-bold
                               hover:underline
                               underline-offset-4"
                  >

                    Sign in

                  </Link>

                </p>


                {/* Comforting reminder */}

                <div className="mt-8
                                flex items-center
                                justify-center
                                gap-2
                                text-peach-dark">

                  <Heart size={16} />

                  <span className="font-serif
                                   italic text-sm">

                    Small steps. Meaningful growth.

                  </span>

                </div>

              </>

            )}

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
