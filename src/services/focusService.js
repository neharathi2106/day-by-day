
import { supabase } from '../lib/supabase'


// Start a new focus or break session

export async function startFocusSession(
  sessionType,
  durationMinutes
) {

  const { data, error } = await supabase.rpc(
    'start_focus_session',
    {
      p_session_type: sessionType,
      p_duration_minutes: durationMinutes
    }
  )

  if (error) throw error

  return data

}


// Manage an existing session

export async function manageFocusSession(
  sessionId,
  action
) {

  const { data, error } = await supabase.rpc(
    'manage_focus_session',
    {
      p_session_id: sessionId,
      p_action: action
    }
  )

  if (error) throw error

  return data

}


// Retrieve an active session

export async function getActiveFocusSession(userId) {

  const { data, error } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('user_id', userId)
    .in('status', ['running', 'paused'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw error

  return data

}


// Retrieve completed session history

export async function getFocusHistory(userId) {

  const { data, error } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .order('completed_at', { ascending: false })
    .limit(10)

  if (error) throw error

  return data || []

}


// Calculate remaining time

export function getRemainingSeconds(
  session,
  now = Date.now()
) {

  if (!session) return 0

  if (session.status === 'completed') return 0

  let elapsed = session.elapsed_seconds || 0

  if (
    session.status === 'running' &&
    session.resumed_at
  ) {

    elapsed += Math.max(
      0,
      Math.floor(
        (
          now -
          new Date(session.resumed_at).getTime()
        ) / 1000
      )
    )

  }

  return Math.max(
    0,
    session.duration_minutes * 60 - elapsed
  )

}
