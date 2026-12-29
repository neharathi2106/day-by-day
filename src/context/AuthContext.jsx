
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)


// ==========================================
// DAY BY DAY — AUTHENTICATION PROVIDER
// ==========================================

export function AuthProvider({ children }) {

  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  // ========================================
  // INITIALIZE AUTHENTICATION
  // ========================================

  useEffect(() => {

    let active = true

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {

        if (!active) return

        setSession(currentSession)
        setLoading(false)

      }
    )

    return () => {

      active = false
      subscription.unsubscribe()

    }

  }, [])


  // ========================================
  // CREATE ACCOUNT
  // ========================================

  async function signUp(fullName, email, password) {

    return supabase.auth.signUp({

      email: email.trim(),

      password,

      options: {

        data: {
          full_name: fullName.trim()
        },

        emailRedirectTo:
          `${window.location.origin}/auth/callback`

      }

    })

  }


  // ========================================
  // SIGN IN
  // ========================================

  async function signIn(email, password) {

    return supabase.auth.signInWithPassword({

      email: email.trim(),

      password

    })

  }


  // ========================================
  // SIGN OUT
  // ========================================

  async function signOut() {

    return supabase.auth.signOut()

  }


  // ========================================
  // PASSWORD RECOVERY
  // ========================================

  async function resetPassword(email) {

    return supabase.auth.resetPasswordForEmail(

      email.trim(),

      {
        redirectTo:
          `${window.location.origin}/reset-password`
      }

    )

  }


  // ========================================
  // AUTHENTICATION CONTEXT
  // ========================================

  return (

    <AuthContext.Provider
      value={{

        session,

        user: session?.user ?? null,

        loading,

        signUp,

        signIn,

        signOut,

        resetPassword

      }}
    >

      {children}

    </AuthContext.Provider>

  )

}


// ==========================================
// REUSABLE AUTHENTICATION HOOK
// ==========================================

export function useAuth() {

  const context = useContext(AuthContext)

  if (!context) {

    throw new Error(
      'useAuth must be used within AuthProvider'
    )

  }

  return context

}
