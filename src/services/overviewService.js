
import { supabase } from '../lib/supabase'

export async function getTodayInsights(userId, planId) {

  if (!userId || !planId) return null

  const { data: reflections, error: reflectionError } =
    await supabase
      .from('daily_reflections')
      .select('id')
      .eq('user_id', userId)
      .eq('plan_id', planId)

  if (reflectionError) throw reflectionError

  if (!reflections?.length) return null

  const reflectionIds = reflections.map(item => item.id)

  const { data, error } = await supabase
    .from('mood_analysis')
    .select('*')
    .eq('user_id', userId)
    .in('reflection_id', reflectionIds)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw error

  return data
}

