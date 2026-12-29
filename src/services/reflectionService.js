
import { supabase } from '../lib/supabase'

// Retrieve an existing reflection
export async function getReflection(planId) {
  const { data, error } = await supabase
    .from('daily_reflections')
    .select('*')
    .eq('plan_id', planId)
    .maybeSingle()

  if (error) throw error

  return data
}

// Generate automatic daily summary
export function generateDailySummary(tasks) {
  const completed = tasks.filter(
    task => task.status === 'completed'
  )

  const incomplete = tasks.filter(
    task => task.status !== 'completed'
  )

  const rate = tasks.length
    ? Math.round(completed.length / tasks.length * 100)
    : 0

  return {
    total: tasks.length,
    completed: completed.length,
    incomplete: incomplete.length,
    completionRate: rate,

    completedTasks: completed.map(task => task.title),

    incompleteTasks: incomplete.map(task => ({
      title: task.title,
      reason: task.reason_incomplete || 'Not provided'
    })),

    summary: `Completed ${completed.length} of ${tasks.length} tasks (${rate}%). Completed tasks: ${
      completed.map(task => task.title).join(', ') || 'None'
    }. Incomplete tasks: ${
      incomplete.map(task => task.title).join(', ') || 'None'
    }.`,

    reasons: incomplete.map(task =>
      `${task.title}: ${task.reason_incomplete || 'Not provided'}`
    ).join('\n')
  }
}

// Save or update the night reflection
export async function saveReflection(
  userId,
  planId,
  reflection
) {
  const { data, error } = await supabase
    .from('daily_reflections')
    .upsert({
      user_id: userId,
      plan_id: planId,
      daily_summary: reflection.daily_summary,
      incomplete_reasons: reflection.incomplete_reasons,
      mood_self_report: reflection.mood_self_report,
      stress_self_report: reflection.stress_self_report
    }, {
      onConflict: 'plan_id'
    })
    .select()
    .single()

  if (error) throw error

  return data
}
