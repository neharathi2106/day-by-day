
import { useEffect, useState } from 'react'

import {
  BarChart3, CheckCircle2, Clock,
  ListTodo, TrendingUp, Loader2
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from 'recharts'

import { useAuth } from '../context/AuthContext'
import { getAnalytics } from '../services/analyticsService'

export default function Analytics() {

  const { user } = useAuth()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    if (!user?.id) return

    let active = true

    getAnalytics(user.id)
      .then(result => {
        if (active) setData(result)
      })
      .catch(err => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }

  }, [user?.id])

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-10 text-purple-600">
        <Loader2 className="animate-spin" />
        Loading analytics...
      </div>
    )
  }

  if (error || !data) {
    return (
      <p className="bg-red-50 text-red-600 p-4 rounded-xl">
        {error || 'Analytics unavailable.'}
      </p>
    )
  }

  const stats = [
    {
      label: 'Total tasks',
      value: data.totalTasks,
      icon: ListTodo
    },
    {
      label: 'Completed tasks',
      value: data.completedTasks,
      icon: CheckCircle2
    },
    {
      label: 'Incomplete tasks',
      value: data.incompleteTasks,
      icon: Clock
    },
    {
      label: 'Completion rate',
      value: `${data.completionRate}%`,
      icon: TrendingUp
    }
  ]

  return (

    <div className="space-y-6">

      <div className="flex items-center gap-4">

        <BarChart3 size={34} className="text-purple-500" />

        <div>
          <h1 className="text-3xl font-bold">
            Analytics
          </h1>

          <p className="text-gray-500 mt-2">
            Discover your progress and recurring patterns.
          </p>
        </div>

      </div>

      <div className="bg-gradient-to-r from-[#925B48] to-[#80503F] rounded-3xl p-8 text-white">

        <TrendingUp size={32} />

        <h2 className="text-3xl font-bold mt-4">
          Your growth journey
        </h2>

        <p className="text-purple-100 mt-3">
          Every small step contributes to meaningful progress.
        </p>

      </div>

      {/* Statistics */}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map(({ label, value, icon: Icon }) => (

          <div
            key={label}
            className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm"
          >

            <Icon className="text-purple-500" />

            <p className="text-gray-500 text-sm mt-4">
              {label}
            </p>

            <h2 className="text-3xl font-bold text-purple-700 mt-2">
              {value}
            </h2>

          </div>

        ))}

      </div>

      {/* Task completion chart */}

      <div className="bg-white rounded-2xl p-6 border border-purple-100">

        <h2 className="text-xl font-semibold mb-6">
          Daily task completion
        </h2>

        {data.dailyProgress.length ? (

          <ResponsiveContainer width="100%" height={300}>

            <BarChart data={data.dailyProgress}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="date" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Legend />

              <Bar
                dataKey="completed"
                fill="#B77E69"
                radius={[6, 6, 0, 0]}
              />

              <Bar
                dataKey="incomplete"
                fill="#E9A23B"
                radius={[6, 6, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        ) : (
          <p className="text-gray-500">
            No daily task records yet.
          </p>
        )}

      </div>

      {/* Stress chart */}

      <div className="bg-white rounded-2xl p-6 border border-purple-100">

        <h2 className="text-xl font-semibold mb-6">
          Stress indicator trends
        </h2>

        {data.moodHistory.some(item => item.stress != null) ? (

          <ResponsiveContainer width="100%" height={300}>

            <LineChart data={data.moodHistory}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="date" />

              <YAxis domain={[0, 10]} />

              <Tooltip />

              <Line
                type="linear"
                dataKey="stress"
                stroke="#B77E69"
                strokeWidth={3}
                connectNulls={false}
                dot={{ r: 5 }}
              />

            </LineChart>

          </ResponsiveContainer>

        ) : (
          <p className="text-gray-500">
            No stress estimates available yet.
          </p>
        )}

        <p className="text-xs text-gray-400 mt-4">
          Experimental text-based indicators, not clinical
          stress measurements.
        </p>

      </div>

      {/* Sentiment chart */}

      <div className="bg-white rounded-2xl p-6 border border-purple-100">

        <h2 className="text-xl font-semibold mb-6">
          Sentiment trends
        </h2>

        {data.moodHistory.some(item => item.sentiment != null) ? (

          <ResponsiveContainer width="100%" height={300}>

            <LineChart data={data.moodHistory}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="date" />

              <YAxis domain={[-1, 1]} />

              <Tooltip />

              <Line
                type="linear"
                dataKey="sentiment"
                stroke="#80503F"
                strokeWidth={3}
                connectNulls={false}
                dot={{ r: 5 }}
              />

            </LineChart>

          </ResponsiveContainer>

        ) : (
          <p className="text-gray-500">
            No sentiment analysis available yet.
          </p>
        )}

      </div>

      {/* Mood history */}

      <div className="bg-white rounded-2xl p-6 border border-purple-100">

        <h2 className="text-xl font-semibold mb-5">
          Mood history
        </h2>

        {data.moodHistory.map((item, index) => (

          <div
            key={index}
            className="flex justify-between bg-purple-50 rounded-xl p-4 mb-3"
          >

            <span>{item.date}</span>

            <span className="font-semibold text-purple-700">
              {item.mood || 'Uncertain'}
            </span>

          </div>

        ))}

        {!data.moodHistory.length && (
          <p className="text-gray-500">
            Analyze your first night reflection.
          </p>
        )}

      </div>

      {/* Obstacles */}

      <div className="bg-white rounded-2xl p-6 border border-purple-100">

        <h2 className="text-xl font-semibold mb-5">
          Recurring obstacles
        </h2>

        {data.obstacles.map(item => (

          <div key={item.name} className="mb-5">

            <div className="flex justify-between mb-2">

              <span>{item.name}</span>

              <span className="text-purple-600">
                {item.count} times
              </span>

            </div>

            <div className="bg-purple-100 rounded-full h-3">

              <div
                className="bg-purple-500 rounded-full h-3"
                style={{
                  width: `${
                    item.count /
                    data.obstacles[0].count * 100
                  }%`
                }}
              />

            </div>

          </div>

        ))}

        {!data.obstacles.length && (
          <p className="text-gray-500">
            No recurring obstacles identified yet.
          </p>
        )}

      </div>

      {/* Recommendation feedback */}

      <div className="bg-white rounded-2xl p-6 border border-purple-100">

        <h2 className="text-xl font-semibold mb-5">
          Recommendation effectiveness
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {[
            ['Recommendations', data.totalRecommendations],
            ['Helpful', data.helpful],
            ['Not helpful', data.notHelpful],
            [
              'Helpful rate',
              data.helpfulRate == null
                ? 'No feedback'
                : `${data.helpfulRate}%`
            ]
          ].map(([label, value]) => (

            <div
              key={label}
              className="bg-purple-50 rounded-xl p-5"
            >

              <p className="text-gray-500 text-sm">
                {label}
              </p>

              <h3 className="text-2xl font-bold text-purple-700 mt-2">
                {value}
              </h3>

            </div>

          ))}

        </div>

      </div>

    </div>

  )
}
