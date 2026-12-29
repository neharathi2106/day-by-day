
import { supabase } from '../lib/supabase'


// Format a local date without UTC conversion

export function formatDateKey(date) {
  const year = date.getFullYear()

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0')

  const day = String(
    date.getDate()
  ).padStart(2, '0')

  return `${year}-${month}-${day}`
}


// Retrieve actual monthly mood records

export async function getMonthlyMoodData(
  userId,
  year,
  month
) {

  if (!userId) {
    throw new Error('Authentication required.')
  }

  const startDate = formatDateKey(
    new Date(year, month, 1)
  )

  const endDate = formatDateKey(
    new Date(year, month + 1, 1)
  )


  // Step 1: Retrieve daily plans

  const {
    data: plans,
    error: planError
  } = await supabase
    .from('daily_plans')
    .select('id, plan_date')
    .eq('user_id', userId)
    .gte('plan_date', startDate)
    .lt('plan_date', endDate)
    .order('plan_date', { ascending: true })

  if (planError) throw planError

  if (!plans?.length) return []


  // Step 2: Retrieve daily reflections

  const planIds = plans.map(plan => plan.id)

  const {
    data: reflections,
    error: reflectionError
  } = await supabase
    .from('daily_reflections')
    .select(`
      id,
      plan_id,
      mood_self_report,
      stress_self_report,
      created_at
    `)
    .eq('user_id', userId)
    .in('plan_id', planIds)
    .order('created_at', { ascending: false })

  if (reflectionError) throw reflectionError

  if (!reflections?.length) return []


  // Step 3: Retrieve AI mood analysis

  const reflectionIds = reflections.map(
    reflection => reflection.id
  )

  const {
    data: analyses,
    error: analysisError
  } = await supabase
    .from('mood_analysis')
    .select(`
      id,
      reflection_id,
      detected_mood,
      sentiment_score,
      stress_score,
      detected_emotions,
      keywords,
      detected_obstacles,
      analysis_summary,
      created_at
    `)
    .eq('user_id', userId)
    .in('reflection_id', reflectionIds)
    .order('created_at', { ascending: false })

  if (analysisError) throw analysisError


  // Step 4: Connect records by their IDs

  const planMap = new Map(
    plans.map(plan => [
      plan.id,
      plan.plan_date
    ])
  )

  const analysisMap = new Map()

  for (const analysis of analyses || []) {

    if (!analysisMap.has(analysis.reflection_id)) {

      analysisMap.set(
        analysis.reflection_id,
        analysis
      )

    }

  }


  // Step 5: Create one record per calendar date

  const records = new Map()

  for (const reflection of reflections) {

    const date = planMap.get(reflection.plan_id)

    if (!date || records.has(date)) continue

    const analysis =
      analysisMap.get(reflection.id)

    records.set(date, {

      date,

      reflection_id: reflection.id,

      self_reported_mood:
        reflection.mood_self_report || null,

      self_reported_stress:
        reflection.stress_self_report ?? null,

      detected_mood:
        analysis?.detected_mood || null,

      sentiment_score:
        analysis?.sentiment_score ?? null,

      stress_score:
        analysis?.stress_score ?? null,

      detected_emotions:
        analysis?.detected_emotions || [],

      keywords:
        analysis?.keywords || [],

      detected_obstacles:
        analysis?.detected_obstacles || [],

      analysis_summary:
        analysis?.analysis_summary || '',

      has_analysis: Boolean(analysis)

    })

  }

  return Array.from(records.values()).sort(
    (a, b) => a.date.localeCompare(b.date)
  )

}


// Convert VADER score into sentiment label

export function getSentimentLabel(score) {

  if (score == null) return 'Unknown'

  if (score >= 0.05) return 'Positive'

  if (score <= -0.05) return 'Negative'

  return 'Neutral'

}


// Calculate monthly mood distribution

export function getMoodDistribution(records) {

  const counts = {}

  for (const record of records) {

    if (!record.has_analysis) continue

    const mood =
      record.detected_mood || 'Uncertain'

    counts[mood] = (counts[mood] || 0) + 1

  }

  return Object.entries(counts)
    .map(([mood, count]) => ({
      mood,
      count
    }))
    .sort((a, b) => b.count - a.count)

}
