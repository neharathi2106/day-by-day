
import { useState } from 'react'

import {
  Brain, Sparkles, Heart, Activity,
  MessageCircle, AlertCircle, Network,
  History, Clock, Loader2
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { getDailyPlan } from '../services/taskService'
import { analyzeDay } from '../services/aiService'

export default function AIInsights() {

  const { user } = useAuth()

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAnalyze() {

    if (!user?.id || loading) return

    setLoading(true)
    setError('')
    setResult(null)

    try {

      const plan = await getDailyPlan(user.id)

      const data = await analyzeDay(plan.id)

      setResult(data)

    } catch (err) {

      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the AI backend. Make sure FastAPI is running on port 8000.'
          : err.message
      )

    } finally {

      setLoading(false)

    }
  }

  const analysis = result?.analysis

  return (
    <div className="space-y-6">

      {/* Heading */}

      <div className="flex items-center gap-4">

        <Brain size={34} className="text-purple-500" />

        <div>
          <h1 className="text-3xl font-bold">
            AI Insights
          </h1>

          <p className="text-gray-500 mt-2">
            Understand your patterns and grow at your own pace.
          </p>
        </div>

      </div>

      {/* AI analysis banner */}

      <div className="bg-gradient-to-r from-[#925B48] to-[#80503F] rounded-3xl p-8 text-white">

        <Sparkles size={32} />

        <h2 className="text-3xl font-bold mt-4">
          Discover your daily patterns
        </h2>

        <p className="text-purple-100 mt-3">
          Analyze your reflections, incomplete tasks
          and previous experiences.
        </p>

        <button
          onClick={handleAnalyze}
          disabled={loading || !user}
          className="flex items-center gap-2 bg-white text-purple-700 px-6 py-3 rounded-xl mt-6 font-semibold disabled:opacity-50"
        >

          {loading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Sparkles size={20} />
          )}

          {loading ? 'Analyzing your day...' : 'Analyze my day'}

        </button>

      </div>

      {error && (
        <div role="alert" className="bg-red-50 text-red-600 rounded-xl p-4">
          {error}
        </div>
      )}

      {!result && !loading && !error && (

        <div className="bg-white rounded-2xl p-12 text-center border border-purple-100">

          <Brain size={48} className="mx-auto text-purple-300" />

          <h2 className="text-xl font-semibold mt-4">
            Your insights are waiting
          </h2>

          <p className="text-gray-500 mt-3">
            Save your night reflection and analyze your day
            to discover personalized insights.
          </p>

        </div>

      )}

      {analysis && (

        <>

          {/* Mood, sentiment and stress */}

          <div className="grid md:grid-cols-3 gap-5">

            {[
              {
                icon: Heart,
                label: 'Possible mood',
                value: analysis.detected_mood
              },
              {
                icon: MessageCircle,
                label: 'Sentiment',
                value: analysis.sentiment
              },
              {
                icon: Activity,
                label: 'Stress indicator',
                value: analysis.stress_score == null
                  ? 'Uncertain'
                  : `${analysis.stress_score}/10`
              }
            ].map(({ icon: Icon, label, value }) => (

              <div
                key={label}
                className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm"
              >

                <Icon className="text-purple-500" />

                <p className="text-gray-500 text-sm mt-4">
                  {label}
                </p>

                <h2 className="text-2xl font-bold text-purple-700 mt-2">
                  {value}
                </h2>

              </div>

            ))}

          </div>

          {/* Analysis summary */}

          <div className="bg-white rounded-2xl p-6 border border-purple-100">

            <h2 className="text-xl font-semibold">
              AI analysis summary
            </h2>

            <p className="text-gray-600 mt-4">
              {analysis.analysis_summary}
            </p>

            <p className="text-xs text-gray-400 mt-4">
              These are experimental text-based estimates,
              not medical or psychological assessments.
            </p>

          </div>

          {/* Emotions */}

          <div className="bg-white rounded-2xl p-6 border border-purple-100">

            <h2 className="text-xl font-semibold">
              Possible emotional patterns
            </h2>

            <div className="flex flex-wrap gap-3 mt-4">

              {analysis.detected_emotions?.map(emotion => (

                <span
                  key={emotion}
                  className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm"
                >
                  {emotion}
                </span>

              ))}

              {!analysis.detected_emotions?.length && (
                <p className="text-gray-500">
                  No clear emotional pattern identified.
                </p>
              )}

            </div>

          </div>

          {/* Obstacles */}

          <div className="bg-white rounded-2xl p-6 border border-purple-100">

            <h2 className="text-xl font-semibold">
              Possible obstacles
            </h2>

            <div className="space-y-3 mt-5">

              {analysis.detected_obstacles?.map(obstacle => (

                <div
                  key={obstacle}
                  className="flex items-center gap-3 bg-purple-50 rounded-xl p-4"
                >

                  <AlertCircle
                    size={20}
                    className="text-purple-500"
                  />

                  {obstacle}

                </div>

              ))}

              {!analysis.detected_obstacles?.length && (
                <p className="text-gray-500">
                  No clear obstacles identified.
                </p>
              )}

            </div>

          </div>

          {/* Keywords */}

          <div className="bg-white rounded-2xl p-6 border border-purple-100">

            <h2 className="text-xl font-semibold">
              Extracted keywords
            </h2>

            <div className="flex flex-wrap gap-2 mt-4">

              {analysis.keywords?.map(keyword => (

                <span
                  key={keyword}
                  className="bg-gray-100 text-gray-600 px-3 py-2 rounded-lg text-sm"
                >
                  {keyword}
                </span>

              ))}

            </div>

          </div>

          {/* Historical patterns */}

          <div className="bg-white rounded-2xl p-6 border border-purple-100">

            <h2 className="flex items-center gap-3 text-xl font-semibold">

              <Network className="text-purple-500" />

              Historical patterns

            </h2>

            <p className="text-gray-500 mt-3">
              Previous task records analyzed:
              {' '}{result.historical_records}
            </p>

            {result.clustering?.clusters?.length > 0 ? (

              <div className="grid md:grid-cols-2 gap-4 mt-5">

                {result.clustering.clusters.map(cluster => (

                  <div
                    key={cluster.cluster_id}
                    className="bg-purple-50 rounded-xl p-4"
                  >

                    <h3 className="font-semibold capitalize">
                      {cluster.cluster_label}
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      {cluster.task_count} related tasks
                    </p>

                  </div>

                ))}

              </div>

            ) : (

              <p className="text-gray-500 text-sm mt-4">
                More varied historical task records are needed
                to identify meaningful clusters.
              </p>

            )}

          </div>

          {/* Recommendations */}

          <div className="bg-white rounded-2xl p-6 border border-purple-100">

            <h2 className="flex items-center gap-3 text-xl font-semibold">

              <Sparkles className="text-purple-500" />

              Suggested alternative activities

            </h2>

            <div className="space-y-4 mt-5">

              {result.recommendations?.map((item, index) => (

                <div
                  key={index}
                  className="bg-purple-50 rounded-2xl p-5"
                >

                  <p className="text-xs text-gray-500">
                    Original task: {item.original_task}
                  </p>

                  <h3 className="text-lg font-semibold text-purple-700 mt-2">
                    {item.suggested_task}
                  </h3>

                  <p className="flex items-center gap-2 text-sm text-gray-500 mt-2">

                    <Clock size={15} />

                    {item.estimated_minutes} minutes

                  </p>

                  <p className="text-gray-600 text-sm mt-3">
                    {item.recommendation_reason}
                  </p>

                  {item.source === 'historical_feedback' && (

                    <p className="flex items-center gap-2 text-purple-600 text-sm mt-3">

                      <History size={16} />

                      Based on previous helpful experiences

                    </p>

                  )}

                </div>

              ))}

              {!result.recommendations?.length && (
                <p className="text-gray-500">
                  No alternative activities generated.
                </p>
              )}

            </div>

          </div>

          {result.storage_status === 'saved' && (
            <p role="status" className="text-green-700 bg-green-50 rounded-xl p-4">
              AI analysis and recommendations saved successfully.
            </p>
          )}

        </>

      )}

    </div>
  )
}
