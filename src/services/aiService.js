
import { supabase } from '../lib/supabase'

// ==========================================
// DAY BY DAY — AI API CONFIGURATION
// ==========================================

const API_URL = (
  import.meta.env.VITE_AI_API_URL?.trim() ||
  (import.meta.env.DEV
    ? 'http://127.0.0.1:8000'
    : '')
).replace(/\/+$/, '')

const HEALTH_TIMEOUT = 60000
const ANALYSIS_TIMEOUT = 120000
const MAX_HEALTH_ATTEMPTS = 3
const RETRY_DELAY = 3000


// ==========================================
// DELAY HELPER
// ==========================================

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms)
  })
}


// ==========================================
// CHECK AI SERVER HEALTH
// ==========================================

export async function checkAIHealth() {

  if (!API_URL) {
    return false
  }

  const controller = new AbortController()

  const timeout = setTimeout(() => {
    controller.abort()
  }, HEALTH_TIMEOUT)

  try {

    const response = await fetch(
      `${API_URL}/health`,
      {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      }
    )

    if (!response.ok) {
      return false
    }

    const result = await response.json()

    return result.status === 'healthy'

  } catch {

    return false

  } finally {

    clearTimeout(timeout)

  }

}


// ==========================================
// WAIT FOR AI SERVER TO WAKE UP
// ==========================================

export async function waitForAIServer(
  onStatus = () => {}
) {

  if (!API_URL) {
    throw new Error(
      'AI server configuration is missing.'
    )
  }

  for (
    let attempt = 1;
    attempt <= MAX_HEALTH_ATTEMPTS;
    attempt++
  ) {

    onStatus({
      stage: 'waking',
      attempt,
      maxAttempts: MAX_HEALTH_ATTEMPTS,
      message:
        'Your AI companion is getting ready...'
    })

    const healthy = await checkAIHealth()

    if (healthy) {

      onStatus({
        stage: 'ready',
        message: 'Your AI companion is ready.'
      })

      return true

    }

    if (attempt < MAX_HEALTH_ATTEMPTS) {
      await delay(RETRY_DELAY)
    }

  }

  throw new Error(
    'Your AI companion is temporarily unavailable. ' +
    'Please wait a moment and try again. ' +
    'Your saved tasks and reflections are unchanged.'
  )

}


// ==========================================
// ANALYZE DAILY REFLECTION
// ==========================================

export async function analyzeDay(
  planId,
  onStatus = () => {}
) {

  if (!API_URL) {
    throw new Error(
      'AI server configuration is missing.'
    )
  }

  if (!planId) {
    throw new Error(
      'Please create your daily plan first.'
    )
  }


  // Wait for Render backend

  await waitForAIServer(onStatus)


  // Retrieve current authenticated session

  const { data, error } =
    await supabase.auth.getSession()

  if (error) throw error

  const token = data.session?.access_token

  if (!token) {
    throw new Error('Please sign in again.')
  }


  // Analysis loading status

  onStatus({
    stage: 'analyzing',
    message:
      'Understanding your day and preparing personalized insights...'
  })


  const controller = new AbortController()

  const timeout = setTimeout(() => {
    controller.abort()
  }, ANALYSIS_TIMEOUT)

  try {

    const response = await fetch(
      `${API_URL}/analyze-day`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          plan_id: planId
        }),

        signal: controller.signal
      }
    )


    // Authentication errors

    if (response.status === 401) {
      throw new Error(
        'Your session has expired. Please sign in again.'
      )
    }

    if (response.status === 403) {
      throw new Error(
        'You do not have permission to access this analysis.'
      )
    }


    // Rate limiting

    if (response.status === 429) {
      throw new Error(
        'Too many analysis requests. Please wait before trying again.'
      )
    }


    // Hosting availability errors

    if ([502, 503, 504].includes(response.status)) {
      throw new Error(
        'The AI server is temporarily unavailable. ' +
        'Please try again in a moment.'
      )
    }


    // Parse backend response

    let result

    try {

      result = await response.json()

    } catch (err) {

      if (err.name === 'AbortError') {
        throw err
      }

      throw new Error(
        `AI server returned an unexpected response (${response.status}).`
      )

    }


    // Handle remaining API errors

    if (!response.ok) {

      throw new Error(
        typeof result?.detail === 'string'
          ? result.detail
          : `AI analysis failed (${response.status})`
      )

    }


    // Successful analysis

    onStatus({
      stage: 'complete',
      message: 'Your personalized insights are ready.'
    })

    return result

  } catch (err) {

    if (err.name === 'AbortError') {

      throw new Error(
        'The AI analysis is taking longer than expected. ' +
        'Please check your insights before trying again.'
      )

    }

    if (err instanceof TypeError) {

      throw new Error(
        'Unable to connect to your AI companion. ' +
        'Please check your connection and try again.'
      )

    }

    throw err

  } finally {

    clearTimeout(timeout)

  }

}


// ==========================================
// GET PERSONALIZED RECOMMENDATIONS
// ==========================================

export async function getRecommendations(userId) {

  const { data, error } = await supabase
    .from('recommendations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) throw error

  return data || []

}


// ==========================================
// GET RECOMMENDATION FEEDBACK
// ==========================================

export async function getRecommendationFeedback(userId) {

  const { data, error } = await supabase
    .from('recommendation_feedback')
    .select('*')
    .eq('user_id', userId)

  if (error) throw error

  return data || []

}


// ==========================================
// SAVE RECOMMENDATION FEEDBACK
// ==========================================

export async function saveRecommendationFeedback(
  userId,
  recommendationId,
  wasHelpful
) {

  const { data, error } = await supabase
    .from('recommendation_feedback')
    .upsert(
      {
        user_id: userId,
        recommendation_id: recommendationId,
        was_helpful: wasHelpful
      },
      {
        onConflict: 'recommendation_id,user_id'
      }
    )
    .select()
    .single()

  if (error) throw error

  return data

}
