
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Mail,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Heart,
  Sprout,
  Loader2,
  CheckCircle
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import BrandLogo from '../components/BrandLogo'
import Footer from '../components/Footer'


// ==========================================
// FORGOT PASSWORD PAGE
// ==========================================

export default function ForgotPassword() {

  const { resetPassword } = useAuth()

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)


  // ========================================
  // SUPABASE PASSWORD RECOVERY
  // ========================================

  async function handleSubmit(e) {

    e.preventDefault()

    if (loading) return

    setLoading(true)
    setError('')
    setSuccess(false)

    try {

      const { error } = await resetPassword(
        email.trim()
      )

      if (error) throw error

      setSuccess(true)

    } catch (err) {

      setError(
        err.message ||
        'Unable to send the reset link. Please try again.'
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
          MAIN CONTENT
      ================================== */}

      <main className="relative flex-1
                       flex items-center
                       justify-center
                       overflow-hidden
                       px-4 py-12 md:py-20">


        {/* Decorative background */}

        <div
          aria-hidden="true"
          className="absolute -top-20
                     -left-32 w-96 h-96
                     bg-soft-peach/50
                     rounded-full blur-3xl
                     pointer-events-none"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-20
                     -right-32 w-96 h-96
                     bg-sage/50
                     rounded-full blur-3xl
                     pointer-events-none"
        />


        {/* ==================================
            PASSWORD RECOVERY CARD
        ================================== */}

        <div className="relative z-10
                        w-full max-w-lg
                        bg-ivory
                        border border-warm-border
                        rounded-[32px]
                        p-7 sm:p-10 md:p-12
                        shadow-[0_20px_70px_rgba(101,72,62,0.08)]
                        day-rise">


          {success ? (


            /* ==============================
               SUCCESS SCREEN
            ============================== */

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

                A little step forward

              </p>

              <h1 className="editorial-heading
                             text-4xl sm:text-5xl
                             mt-4">

                Check your

                <span className="brand-accent">

                  {' '}email.

                </span>

              </h1>

              <p className="text-muted mt-6">

                If an account exists for this email,
                you will receive a password reset link.

                Follow the instructions in the email
                to create a new password.

              </p>


              {/* Helpful reminder */}

              <div className="bg-sage/40
                              border border-sage
                              rounded-2xl
                              p-5 mt-6">

                <CheckCircle
                  size={22}
                  className="text-sage-dark
                             mx-auto mb-3"
                />

                <p className="text-sm
                              text-sage-dark">

                  Can't find the email?
                  Check your spam or junk folder.

                </p>

              </div>


              <Link
                to="/login"
                className="day-pill-button
                           w-full mt-8"
              >

                Back to sign in

                <ArrowRight size={18} />

              </Link>


              <button
                type="button"
                onClick={() => {
                  setSuccess(false)
                  setError('')
                }}
                className="text-sm
                           text-peach-dark
                           hover:underline
                           mt-5"
              >

                Use another email address

              </button>

            </div>

          ) : (


            /* ==============================
               PASSWORD RECOVERY FORM
            ============================== */

            <>

              <div className="w-16 h-16
                              bg-soft-peach/70
                              rounded-2xl
                              flex items-center
                              justify-center
                              mb-7">

                <KeyRound
                  size={30}
                  strokeWidth={1.6}
                  className="text-peach-dark"
                />

              </div>


              <p className="section-eyebrow">

                A fresh start

              </p>


              <h1 className="editorial-heading
                             text-4xl sm:text-5xl
                             mt-4">

                Forgot your

                <br />

                <span className="brand-accent">

                  password?

                </span>

              </h1>


              <p className="text-muted
                            mt-5 mb-8">

                It happens. Let's help you find
                your way back to your personal space.

                Enter your email address to request
                a password reset link.

              </p>


              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                aria-busy={loading}
              >


                {/* Email address */}

                <div>

                  <label
                    htmlFor="recovery-email"
                    className="text-sm
                               font-semibold
                               text-cocoa"
                  >

                    Email address

                  </label>

                  <div className="flex items-center
                                  gap-3 bg-cream/60
                                  border border-warm-border
                                  rounded-2xl
                                  px-4 py-4 mt-2
                                  focus-within:border-peach-dark
                                  focus-within:ring-2
                                  focus-within:ring-soft-peach
                                  transition-all">

                    <Mail
                      size={20}
                      strokeWidth={1.7}
                      className="text-peach-dark
                                 shrink-0"
                    />

                    <input
                      id="recovery-email"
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


                {/* Submit button */}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full
                             flex items-center
                             justify-center gap-3
                             bg-cocoa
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

                      Sending reset link...

                    </>

                  ) : (

                    <>

                      Send reset link

                      <ArrowRight size={19} />

                    </>

                  )}

                </button>

              </form>


              {/* Back to login */}

              <Link
                to="/login"
                className="flex items-center
                           justify-center gap-2
                           text-peach-dark
                           hover:underline
                           text-sm font-medium
                           mt-7"
              >

                <ArrowLeft size={17} />

                Back to sign in

              </Link>

            </>

          )}


          {/* ==================================
              COMFORTING REMINDER
          ================================== */}

          <div className="border-t
                          border-warm-border
                          mt-8 pt-6">

            <div className="flex items-center
                            justify-center gap-2
                            text-peach-dark">

              <Heart size={17} />

              <p className="font-serif
                            italic text-sm">

                It's always okay to begin again.

              </p>

            </div>

            <div className="flex items-center
                            justify-center gap-2
                            mt-4">

              <Sprout
                size={14}
                className="text-sage-dark"
              />

              <span className="text-xs text-muted">

                One meaningful moment at a time.

              </span>

            </div>

          </div>

        </div>

      </main>


      {/* ==================================
          PERSONALIZED DEVELOPER FOOTER
      ================================== */}

      <Footer />

    </div>

  )

}
