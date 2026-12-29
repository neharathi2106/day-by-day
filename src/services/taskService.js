
import { supabase } from '../lib/supabase'

// Get today's date in local timezone
export function getTodayDate() {
  const date = new Date()

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Get or create a daily plan
export async function getDailyPlan(userId, date = getTodayDate()) {
  const { data: existing, error } = await supabase
    .from('daily_plans')
    .select('*')
    .eq('user_id', userId)
    .eq('plan_date', date)
    .maybeSingle()

  if (error) throw error

  if (existing) return existing

  const { data, error: createError } = await supabase
    .from('daily_plans')
    .upsert(
      {
        user_id: userId,
        plan_date: date
      },
      {
        onConflict: 'user_id,plan_date'
      }
    )
    .select()
    .single()

  if (createError) throw createError

  return data
}

// Save today's intention
export async function updateDailyGoal(planId, goal) {
  const { data, error } = await supabase
    .from('daily_plans')
    .update({
      daily_goal: goal
    })
    .eq('id', planId)
    .select()
    .single()

  if (error) throw error

  return data
}

// Fetch all tasks for a daily plan
export async function getTasks(planId) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('plan_id', planId)
    .order('created_at', { ascending: true })

  if (error) throw error

  return data
}

// Create a new task
export async function addTask(userId, planId, task) {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: userId,
      plan_id: planId,
      title: task.title.trim(),
      description: task.description || null,
      category: task.category || 'Other',
      priority: task.priority || 'medium',
      is_compulsory: task.is_compulsory || false,
      estimated_minutes: task.estimated_minutes
        ? Number(task.estimated_minutes)
        : null,
      status: 'pending'
    })
    .select()
    .single()

  if (error) throw error

  return data
}

// Update an existing task
export async function updateTask(taskId, task) {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      title: task.title.trim(),
      description: task.description || null,
      category: task.category || 'Other',
      priority: task.priority || 'medium',
      is_compulsory: Boolean(task.is_compulsory),
      estimated_minutes: task.estimated_minutes
        ? Number(task.estimated_minutes)
        : null
    })
    .eq('id', taskId)
    .select()
    .single()

  if (error) throw error

  return data
}

// Mark task completed, pending or skipped
export async function updateTaskStatus(
  taskId,
  status,
  reason = null
) {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      status,
      completed_at:
        status === 'completed'
          ? new Date().toISOString()
          : null,
      reason_incomplete:
        status === 'completed' ? null : reason
    })
    .eq('id', taskId)
    .select()
    .single()

  if (error) throw error

  return data
}

// Delete a task
export async function deleteTask(taskId) {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)

  if (error) throw error
}

// Calculate daily productivity statistics
export function calculateTaskStats(tasks) {
  const total = tasks.length

  const completed = tasks.filter(
    task => task.status === 'completed'
  ).length

  const pending = tasks.filter(
    task => task.status === 'pending'
  ).length

  const skipped = tasks.filter(
    task => task.status === 'skipped'
  ).length

  const compulsory = tasks.filter(
    task => task.is_compulsory
  ).length

  const completionRate = total
    ? Math.round((completed / total) * 100)
    : 0

  return {
    total,
    completed,
    pending,
    skipped,
    compulsory,
    completionRate
  }
}
