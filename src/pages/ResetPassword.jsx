
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Lock,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Heart,
  Sprout,
  Loader2,
  CheckCircle,
  Clock
} from 'lucide-react'

import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

import BrandLogo, {
  BrandMark
} from '../components/BrandLogo'

import Footer from '../components/Footer'


// ==========================================
// REUSABLE PAGE LAYOUT
// ==========================================

function ResetLayout({ children }) {

  return (

    <div className="min-h-screen bg-cream
                    text-cocoa flex flex-col">

      {/* Top navigation */}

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


      {/* Main content */}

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


        {/* Main card */}

        <div className="relative z-10
                        w-full max-w-lg
                        bg-ivory
                        border border-warm-border
                        rounded-[32px]
                        p-7 sm:p-10 md:p-12
                        shadow-[0_20px_70px_rgba(101,72,62,0.08)]
                        day-rise">

          {children}


          {/* Comforting reminder */}

          <div className="border-t
                          border-warm-border
                          mt-8 pt-6">

            <div className="flex items-center
                            justify-center gap-2
                            text-peach-dark">

              <Heart
                size={17}
                className="shrink-0"
              />

              <p className="font-serif
                            italic text-sm
                            text-center">

                Every day is a chance to begin again.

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


      {/* Personalized developer footer */}

      <Footer />

    </div>

  )

}


// ==========================================
// MAIN RESET PASSWORD PAGE
// ==========================================

export default function ResetPassword() {

  const navigate = useNavigate()

  const {
    session,
    loading: authLoading
  } = useAuth()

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

  const [passwordUpdated, setPasswordUpdated] =
    useState(false)


  // ========================================
  // PASSWORD VALIDATION
  // ========================================

  const passwordLength = Math.min(
    password.length,
    12
  )

  const lengthProgress =
    passwordLength / 12 * 100

  const passwordsMatch =
    password === confirmPassword


  // ========================================
  // SUPABASE PASSWORD UPDATE
  // ========================================

  async function handleReset(e) {

    e.preventDefault()

    if (loading || passwordUpdated) return

    setError('')


    // Verify authenticated session

    if (!session) {

      setError(
        'Your session has expired. Please request a new reset link.'
      )

      return

    }


    // Validate password length

    if (password.length < 12) {

      setError(
        'Password must contain at least 12 characters.'
      )

      return

    }


    // Validate matching passwords

    if (!passwordsMatch) {

      setError('Passwords do not match.')

      return

    }

    setLoading(true)

    try {

      const { error: updateError } =
        await supabase.auth.updateUser({
          password
        })

      if (updateError) throw updateError


      // Password has been successfully updated

      setPasswordUpdated(true)

      setPassword('')
      setConfirmPassword('')


      // Sign out after updating password

      const { error: signOutError } =
        await supabase.auth.signOut()

      if (signOutError) {

        setError(
          'Your password was updated, but automatic sign-out failed. Please try signing out again.'
        )

        return

      }

      navigate('/login', {
        replace: true
      })

    } catch (err) {

      setError(
        err.message ||
        'Unable to update your password. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }


  // ========================================
  // RETRY SIGN-OUT IF REQUIRED
  // ========================================

  async function retrySignOut() {

    if (loading) return

    setLoading(true)
    setError('')

    try {

      const { error } =
        await supabase.auth.signOut()

      if (error) throw error

      navigate('/login', {
        replace: true
      })

    } catch {

      setError(
        'Unable to sign out. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }


  // ========================================
  // SESSION LOADING SCREEN
  // ========================================

  if (authLoading) {

    return (

      <div className="min-h-screen bg-cream
                      flex items-center
                      justify-center p-6">

        <div
          role="status"
          className="text-center day-rise"
        >

          <BrandMark
            className="w-20 h-20
                       mx-auto day-breathe"
          />

          <h1 className="brand-wordmark
                         text-4xl mt-6">

            day by{' '}

            <span className="brand-accent">

              day.

            </span>

          </h1>

          <Loader2
            size={25}
            className="animate-spin
                       mx-auto mt-7
                       text-peach-dark"
          />

          <p className="text-muted
                        text-sm mt-4">

            Verifying your session...

          </p>

        </div>

      </div>

    )

  }


  // ========================================
  // PASSWORD UPDATED SCREEN
  // ========================================

  if (passwordUpdated) {

    return (

      <ResetLayout>

        <div className="text-center">

          <div className="w-24 h-24
                          bg-sage
                          rounded-full
                          flex items-center
                          justify-center
                          mx-auto mb-7">

            <CheckCircle
              size={42}
              strokeWidth={1.5}
              className="text-sage-dark"
            />

          </div>

          <p className="section-eyebrow">

            A fresh beginning

          </p>

          <h1 className="editorial-heading
                         text-4xl mt-4">

            Password

            <span className="brand-accent">

              {' '}updated.

            </span>

          </h1>

          <p className="text-muted mt-5">

            Your new password has been saved
            successfully.

          </p>

          {error && (

            <p
              role="alert"
              className="bg-red-50
                         text-red-700
                         rounded-xl
                         p-4 text-sm mt-5"
            >

              {error}

            </p>

          )}

          <button
            type="button"
            onClick={retrySignOut}
            disabled={loading}
            className="day-button
                       w-full mt-7"
          >

            {loading ? (

              <>

                <Loader2
                  size={19}
                  className="animate-spin"
                />

                Signing out...

              </>

            ) : (

              <>

                Continue to sign in

                <ArrowRight size={18} />

              </>

            )}

          </button>

        </div>

      </ResetLayout>

    )

  }


  // ========================================
  // INVALID OR EXPIRED SESSION
  // ========================================

  if (!session) {

    return (

      <ResetLayout>

        <div className="text-center">

          <div className="w-24 h-24
                          bg-soft-peach
                          rounded-full
                          flex items-center
                          justify-center
                          mx-auto mb-7">

            <Clock
              size={40}
              strokeWidth={1.5}
              className="text-peach-dark"
            />

          </div>

          <p className="section-eyebrow">

            A little interruption

          </p>

          <h1 className="editorial-heading
                         text-4xl mt-4">

            This link has

            <span className="brand-accent">

              {' '}expired.

            </span>

          </h1>

          <p className="text-muted mt-6">

            Your reset link may be invalid,
            expired or already used.

            You can request a fresh link
            to continue.

          </p>

          <Link
            to="/forgot-password"
            className="day-pill-button
                       w-full mt-8"
          >

            Request a new reset link

            <ArrowRight size={18} />

          </Link>

          <Link
            to="/login"
            className="flex items-center
                       justify-center gap-2
                       text-sm text-peach-dark
                       hover:underline mt-6"
          >

            <ArrowLeft size={17} />

            Back to sign in

          </Link>

        </div>

      </ResetLayout>

    )

  }


  // ========================================
  // RESET PASSWORD FORM
  // ========================================

  return (

    <ResetLayout>

      {/* Header icon */}

      <div className="w-16 h-16
                      bg-sage
                      rounded-2xl
                      flex items-center
                      justify-center mb-7">

        <LockKeyhole
          size={30}
          strokeWidth={1.6}
          className="text-sage-dark"
        />

      </div>

      <p className="section-eyebrow">

        Begin again

      </p>

      <h1 className="editorial-heading
                     text-4xl sm:text-5xl
                     mt-4">

        A fresh

        <br />

        <span className="brand-accent">

          beginning.

        </span>

      </h1>

      <p className="text-muted mt-5 mb-8">

        Create a new secure password
        for your personal space.

      </p>


      {/* ==================================
          PASSWORD FORM
      ================================== */}

      <form
        onSubmit={handleReset}
        className="space-y-5"
        aria-busy={loading}
      >


        {/* New password */}

        <div>

          <label
            htmlFor="new-password"
            className="text-sm
                       font-semibold
                       text-cocoa"
          >

            New password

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

            <Lock
              size={20}
              strokeWidth={1.7}
              className="text-peach-dark
                         shrink-0"
            />

            <input
              id="new-password"
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              placeholder="Create a new password"
              value={password}
              onChange={e =>
                setPassword(e.target.value)
              }
              className="w-full min-w-0
                         bg-transparent
                         text-cocoa text-sm
                         outline-none
                         focus-visible:outline-none"
              autoComplete="new-password"
              minLength={12}
              required
            />

            <button
              type="button"
              aria-label={
                showPassword
                  ? 'Hide passwords'
                  : 'Show passwords'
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


          {/* Password length indicator */}

          <div className="flex items-center
                          gap-3 mt-3">

            <div
              role="progressbar"
              aria-label="Minimum password length"
              aria-valuemin={0}
              aria-valuemax={12}
              aria-valuenow={passwordLength}
              className="flex-1 h-1.5
                         rounded-full
                         bg-soft-peach
                         overflow-hidden"
            >

              <div
                className={`h-full rounded-full
                            transition-all
                            duration-300 ${
                  password.length >= 12

                    ? 'bg-sage-dark'

                    : 'bg-peach-dark'
                }`}
                style={{
                  width: `${lengthProgress}%`
                }}
              />

            </div>

            <span className="text-[10px]
                             text-muted">

              {passwordLength}/12

            </span>

          </div>

          <p className="text-xs text-muted mt-2">

            Minimum 12 characters

          </p>

        </div>


        {/* Confirm password */}

        <div>

          <label
            htmlFor="confirm-new-password"
            className="text-sm
                       font-semibold
                       text-cocoa"
          >

            Confirm new password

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

            <Lock
              size={20}
              strokeWidth={1.7}
              className="text-peach-dark
                         shrink-0"
            />

            <input
              id="confirm-new-password"
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              placeholder="Confirm your new password"
              value={confirmPassword}
              onChange={e =>
                setConfirmPassword(e.target.value)
              }
              className="w-full min-w-0
                         bg-transparent
                         text-cocoa text-sm
                         outline-none
                         focus-visible:outline-none"
              autoComplete="new-password"
              minLength={12}
              required
            />

          </div>

        </div>


        {/* Live password matching */}

        {confirmPassword && (

          <div aria-live="polite">

            {passwordsMatch ? (

              <p className="flex items-center
                            gap-2 text-xs
                            text-sage-dark">

                <CheckCircle size={15} />

                Passwords match

              </p>

            ) : (

              <p className="text-xs text-red-600">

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


        {/* Update password button */}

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

              Updating password...

            </>

          ) : (

            <>

              Update password

              <ArrowRight size={19} />

            </>

          )}

        </button>

      </form>


      {/* Request another reset link */}

      <Link
        to="/forgot-password"
        className="flex items-center
                   justify-center gap-2
                   text-peach-dark
                   text-sm font-medium
                   hover:underline mt-7"
      >

        <ArrowLeft size={17} />

        Request another reset link

      </Link>

    </ResetLayout>

  )

}
