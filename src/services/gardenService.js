
import { supabase } from '../lib/supabase'


// Retrieve the user's saved garden progress

export async function getGardenProgress(userId) {

  if (!userId) {
    throw new Error('Authentication required.')
  }

  const { data, error } = await supabase
    .from('garden_progress')
    .select('growth_points, updated_at')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error

  return data || {
    growth_points: 0,
    updated_at: null
  }

}


// Retrieve recent growth activities

export async function getGardenEvents(userId) {

  if (!userId) {
    throw new Error('Authentication required.')
  }

  const { data, error } = await supabase
    .from('garden_events')
    .select('id, event_type, points, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(5)

  if (error) throw error

  return data || []

}


// Determine the plant's current growth stage

export function getGrowthStage(points = 0) {

  if (points >= 20) {
    return {
      level: 4,
      name: 'Blooming',
      next: null,
      message:
        'Your little efforts have blossomed beautifully.'
    }
  }

  if (points >= 12) {
    return {
      level: 3,
      name: 'Flourishing',
      next: 20,
      message:
        'Your kindness and effort are helping you flourish.'
    }
  }

  if (points >= 6) {
    return {
      level: 2,
      name: 'Growing',
      next: 12,
      message:
        'Look how far you have come.'
    }
  }

  if (points >= 2) {
    return {
      level: 1,
      name: 'Seedling',
      next: 6,
      message:
        'Your first little leaves are appearing.'
    }
  }

  return {
    level: 0,
    name: 'Little seed',
    next: 2,
    message:
      'Every beautiful garden begins with a seed.'
  }

}
