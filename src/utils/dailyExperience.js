
const AFFIRMATIONS = [
  'I am allowed to grow at my own pace.',
  'Small steps are still steps forward.',
  'Rest is a meaningful part of progress.',
  'I can begin again whenever I need to.',
  'My worth is not measured by my productivity.',
  'I can make room for both effort and rest.',
  'I choose progress over perfection.',
  'Today, I will treat myself with kindness.',
  'I do not need to have everything figured out.',
  'Every little achievement deserves recognition.',
  'I can take things one moment at a time.',
  'My journey does not need to look like anyone else’s.',
  'I can learn from challenges without judging myself.',
  'It is okay to ask for help.',
  'I am making space for meaningful growth.',
  'I can celebrate effort, not just results.',
  'A difficult day does not erase my progress.',
  'I deserve moments of peace.',
  'I can choose a pace that works for me.',
  'Today is an opportunity, not a competition.',
  'I can be ambitious and gentle with myself.',
  'I am learning what works for me.',
  'I can pause without giving up.',
  'There is room for all of my feelings.',
  'I can focus on what is within my control.',
  'My progress can be quiet and meaningful.',
  'I can create space for the things I enjoy.',
  'I welcome new beginnings.',
  'I can move forward with patience.',
  'I am becoming, one day at a time.',
  'Beautiful things grow with time.'
]


export function getDailyAffirmation(date = new Date()) {

  const dayNumber = Math.floor(
    Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    ) / 86400000
  )

  return AFFIRMATIONS[
    dayNumber % AFFIRMATIONS.length
  ]
}


export function getDailyExperience(date = new Date()) {

  const hour = date.getHours()

  if (hour >= 5 && hour < 12) {

    return {
      period: 'morning',
      greeting: 'Good morning',
      message:
        'A fresh start, a little intention, and room to grow.',
      description:
        'Begin your day with clarity and kindness.',
      action: 'Plan my day',
      page: 'Morning Planner',
      background:
        'linear-gradient(135deg, #FFF0E6, #F3D8CA)',
      foreground: '#65483E',
      secondary: '#80675E',
      sun: '#FFF8F1',
      landscape: '#DDB19F'
    }

  }

  if (hour >= 12 && hour < 17) {

    return {
      period: 'afternoon',
      greeting: 'Good afternoon',
      message:
        'Take a moment to breathe.',
      description:
        'Check your progress and make space for a gentle break.',
      action: 'Check my tasks',
      page: 'My Tasks',
      background:
        'linear-gradient(135deg, #FFF8F1, #F7E5CF)',
      foreground: '#65483E',
      secondary: '#80675E',
      sun: '#FFFCF8',
      landscape: '#DDB19F'
    }

  }

  if (hour >= 17 && hour < 21) {

    return {
      period: 'evening',
      greeting: 'Good evening',
      message:
        'Celebrate the little things you did today.',
      description:
        'Reflect on your achievements, challenges and feelings.',
      action: 'Reflect on my day',
      page: 'Night Reflection',
      background:
        'linear-gradient(135deg, #F3D8CA, #DDB19F)',
      foreground: '#65483E',
      secondary: '#65483E',
      sun: '#FFF0E6',
      landscape: '#B77E69'
    }

  }

  return {
    period: 'night',
    greeting: 'A peaceful night',
    message:
      'Give yourself permission to rest.',
    description:
      'Let go of today’s pressure and make room for tomorrow.',
    action: 'Reflect and unwind',
    page: 'Night Reflection',
    background:
      'linear-gradient(135deg, #65483E, #805A4D)',
    foreground: '#FFF8F1',
    secondary: '#F3D8CA',
    sun: '#F3D8CA',
    landscape: '#925B48'
  }

}
