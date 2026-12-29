
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import {
  AuthProvider,
  useAuth
} from './context/AuthContext'

import { BrandMark } from './components/BrandLogo'

import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'


// ==========================================
// NEW BRANDED LOADING SCREEN
// ==========================================

function LoadingScreen() {

  return (
    <div className="min-h-screen bg-cream
                    flex items-center justify-center">

      <div
        role="status"
        className="text-center day-rise"
      >

        <BrandMark
          className="w-20 h-20 mx-auto day-breathe"
        />

        <h1 className="brand-wordmark
                       text-4xl mt-6">

          day by{' '}

          <span className="brand-accent">
            day.
          </span>

        </h1>

        <p className="text-muted text-sm mt-4">

          Preparing your little space...

        </p>

        <div className="flex justify-center gap-2 mt-6">

          {[0, 1, 2].map(index => (

            <span
              key={index}
              className="w-2 h-2 rounded-full
                         bg-peach-dark animate-pulse"
              style={{
                animationDelay: `${index * 180}ms`
              }}
            />

          ))}

        </div>

      </div>

    </div>
  )
}


// ==========================================
// PROTECTED ROUTES
// ==========================================

function ProtectedRoute({ children }) {

  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />

  if (!user) {

    return <Navigate to="/login" replace />

  }

  return children
}


// ==========================================
// LOGIN AND SIGNUP ROUTES
// ==========================================

function PublicRoute({ children }) {

  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />

  if (user) {

    return <Navigate to="/dashboard" replace />

  }

  return children
}


// ==========================================
// AUTHENTICATION CALLBACK
// ==========================================

function AuthCallback() {

  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />

  return (
    <Navigate
      to={user ? '/dashboard' : '/login'}
      replace
    />
  )
}


// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {

  return (

    <BrowserRouter>

      <AuthProvider>

        <Routes>

          {/* NEW PUBLIC LANDING PAGE */}

          <Route
            path="/"
            element={<LandingPage />}
          />


          {/* LOGIN */}

          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />


          {/* SIGNUP */}

          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />


          {/* FORGOT PASSWORD */}

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />


          {/* RESET PASSWORD */}

          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />


          {/* AUTH CALLBACK */}

          <Route
            path="/auth/callback"
            element={<AuthCallback />}
          />


          {/* PROTECTED DASHBOARD */}

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />


          {/* UNKNOWN ROUTES */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </AuthProvider>

    </BrowserRouter>

  )
}

export default App
