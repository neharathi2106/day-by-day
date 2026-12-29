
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


// ==========================================
// ANALYZE DAILY REFLECTION
// ==========================================

export async function analyzeDay(planId) {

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

  const { data, error } =
    await supabase.auth.getSession()

  if (error) throw error

  const token = data.session?.access_token

  if (!token) {
    throw new Error('Please sign in again.')
  }

  const controller = new AbortController()

  const timeout = setTimeout(() => {
    controller.abort()
  }, 120000)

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

    let result

    try {
      result = await response.json()
    } catch {
      throw new Error(
        `AI server returned an unexpected response (${response.status}). Please try again.`
      )
    }

    if (!response.ok) {

      if (response.status === 401) {
        throw new Error(
          'Your session has expired. Please sign in again.'
        )
      }

      throw new Error(
        typeof result?.detail === 'string'
          ? result.detail
          : `AI analysis failed (${response.status})`
      )

    }

    return result

  } catch (err) {

    if (err.name === 'AbortError') {
      throw new Error(
        'The AI server is taking longer than expected. Please try again in a moment.'
      )
    }

    if (err instanceof TypeError) {
      throw new Error(
        'Unable to connect to the AI server. Please check your connection and try again.'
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
