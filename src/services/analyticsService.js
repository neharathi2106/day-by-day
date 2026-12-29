
import { supabase } from '../lib/supabase'

export async function getAnalytics(userId) {

  const tables = [
    'daily_plans',
    'tasks',
    'daily_reflections',
    'mood_analysis',
    'recommendations',
    'recommendation_feedback'
  ]

  const responses = await Promise.all(
    tables.map(table =>
      supabase
        .from(table)
        .select('*')
        .eq('user_id', userId)
    )
  )

  for (const response of responses) {
    if (response.error) throw response.error
  }

  const [
    plans,
    tasks,
    reflections,
    analyses,
    recommendations,
    feedback
  ] = responses.map(response => response.data || [])

  const completed = tasks.filter(
    task => task.status === 'completed'
  ).length

  const completionRate = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0

  const dailyProgress = plans.map(plan => {

    const dailyTasks = tasks.filter(
      task => task.plan_id === plan.id
    )

    return {
      date: plan.plan_date,
      completed: dailyTasks.filter(
        task => task.status === 'completed'
      ).length,
      incomplete: dailyTasks.filter(
        task => task.status !== 'completed'
      ).length
    }

  }).sort((a, b) => a.date.localeCompare(b.date))

  const reflectionMap = new Map(
    reflections.map(item => [item.id, item])
  )

  const planMap = new Map(
    plans.map(item => [item.id, item])
  )

  const moodHistory = analyses.map(item => {

    const reflection = reflectionMap.get(
      item.reflection_id
    )

    const plan = planMap.get(reflection?.plan_id)

    return {
      date: plan?.plan_date ||
        item.created_at?.slice(0, 10) || '',
      mood: item.detected_mood,
      sentiment: item.sentiment_score,
      stress: item.stress_score
    }

  }).sort((a, b) => a.date.localeCompare(b.date))

  const obstacleCounts = {}

  analyses.forEach(item => {
    (item.detected_obstacles || []).forEach(obstacle => {
      obstacleCounts[obstacle] =
        (obstacleCounts[obstacle] || 0) + 1
    })
  })

  const obstacles = Object.entries(obstacleCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)

  const helpful = feedback.filter(
    item => item.was_helpful === true
  ).length

  const notHelpful = feedback.filter(
    item => item.was_helpful === false
  ).length

  return {
    totalTasks: tasks.length,
    completedTasks: completed,
    incompleteTasks: tasks.length - completed,
    completionRate,
    dailyProgress,
    moodHistory,
    obstacles,
    totalRecommendations: recommendations.length,
    helpful,
    notHelpful,
    helpfulRate: helpful + notHelpful
      ? Math.round(
          helpful / (helpful + notHelpful) * 100
        )
      : null
  }
}
