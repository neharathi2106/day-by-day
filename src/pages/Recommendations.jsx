 
import { useEffect, useState } from 'react'

import {
  Sparkles,
  Clock,
  ThumbsUp,
  ThumbsDown,
  History,
  Loader2,
  Heart
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

import {
  getRecommendations,
  getRecommendationFeedback,
  saveRecommendationFeedback
} from '../services/aiService'

export default function Recommendations() {

  const { user } = useAuth()

  const [recommendations, setRecommendations] = useState([])
  const [feedback, setFeedback] = useState({})
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {

    if (!user?.id) return

    let active = true

    async function loadData() {

      try {

        const [items, responses] = await Promise.all([
          getRecommendations(user.id),
          getRecommendationFeedback(user.id)
        ])

        if (!active) return

        setRecommendations(items)

        setFeedback(
          Object.fromEntries(
            responses.map(item => [
              item.recommendation_id,
              item.was_helpful
            ])
          )
        )

      } catch (err) {

        if (active) setError(err.message)

      } finally {

        if (active) setLoading(false)

      }
    }

    loadData()

    return () => {
      active = false
    }

  }, [user?.id])


  async function handleFeedback(id, helpful) {

    if (busy || !user?.id) return

    setBusy(id)
    setError('')
    setMessage('')

    try {

      await saveRecommendationFeedback(
        user.id,
        id,
        helpful
      )

      setFeedback(previous => ({
        ...previous,
        [id]: helpful
      }))

      setMessage(
        'Feedback saved! Your future recommendations can use this experience.'
      )

    } catch (err) {

      setError(err.message)

    } finally {

      setBusy(null)

    }
  }


  const helpfulCount = Object.values(feedback)
    .filter(value => value === true).length

  const feedbackCount = Object.values(feedback)
    .filter(value => typeof value === 'boolean').length


  if (loading) {
    return (
      <div className="flex items-center gap-3 p-10 text-purple-600">

        <Loader2 className="animate-spin" />

        Loading your recommendations...

      </div>
    )
  }


  return (

    <div className="space-y-6">

      {/* Heading */}

      <div className="flex items-center gap-4">

        <Sparkles
          size={34}
          className="text-purple-500"
        />

        <div>

          <h1 className="text-3xl font-bold">
            Recommendations
          </h1>

          <p className="text-gray-500 mt-2">
            Small activities for meaningful growth.
          </p>

        </div>

      </div>


      {/* Banner */}

      <div className="bg-gradient-to-r from-[#925B48] to-[#80503F] rounded-3xl p-8 text-white">

        <Heart size={32} />

        <h2 className="text-3xl font-bold mt-4">
          Find a better way forward.
        </h2>

        <p className="text-purple-100 mt-3">
          Explore alternative activities based on your
          reflections, challenges and previous experiences.
        </p>

        <p className="text-sm text-purple-100 mt-4">
          These activities support your compulsory tasks,
          rather than automatically replacing them.
        </p>

      </div>


      {/* Statistics */}

      <div className="grid sm:grid-cols-3 gap-4">

        {[
          ['Recommendations loaded', recommendations.length],
          ['Helpful activities', helpfulCount],
          ['Feedback submitted', feedbackCount]
        ].map(([label, value]) => (

          <div
            key={label}
            className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm"
          >

            <p className="text-gray-500 text-sm">
              {label}
            </p>

            <h2 className="text-3xl font-bold text-purple-700 mt-3">
              {value}
            </h2>

          </div>

        ))}

      </div>


      {error && (
        <p
          role="alert"
          className="bg-red-50 text-red-600 p-4 rounded-xl"
        >
          {error}
        </p>
      )}


      {message && (
        <p
          role="status"
          className="bg-green-50 text-green-700 p-4 rounded-xl"
        >
          {message}
        </p>
      )}


      {/* Empty state */}

      {recommendations.length === 0 && (

        <div className="bg-white rounded-2xl p-12 text-center">

          <Sparkles
            size={48}
            className="mx-auto text-purple-300"
          />

          <h2 className="text-xl font-semibold mt-4">
            No recommendations yet
          </h2>

          <p className="text-gray-500 mt-3">
            Save your Night Reflection and click
            Analyze my day in AI Insights.
          </p>

        </div>

      )}


      {/* Recommendation cards */}

      <div className="grid lg:grid-cols-2 gap-5">

        {recommendations.map(item => (

          <div
            key={item.id}
            className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm"
          >

            <div className="bg-purple-50 rounded-xl p-3 w-fit">

              <Sparkles
                size={25}
                className="text-purple-600"
              />

            </div>


            <h2 className="text-xl font-semibold mt-4">
              {item.suggested_task}
            </h2>


            <p className="flex items-center gap-2 text-sm text-gray-500 mt-3">

              <Clock size={16} />

              {item.estimated_minutes} minutes

            </p>


            <div className="bg-purple-50 rounded-xl p-4 mt-5">

              <h3 className="font-semibold text-purple-700">
                Why this activity?
              </h3>

              <p className="text-sm text-gray-600 mt-2">
                {item.recommendation_reason}
              </p>

            </div>


            {item.similarity_score != null && (

              <div className="mt-5">

                <p className="flex items-center gap-2 text-sm text-purple-600">

                  <History size={16} />

                  Historical text similarity:
                  {' '}
                  {Math.round(item.similarity_score * 100)}%

                </p>

                <div className="bg-purple-100 h-2 rounded-full mt-3 overflow-hidden">

                  <div
                    className="bg-purple-500 h-full rounded-full"
                    style={{
                      width: `${item.similarity_score * 100}%`
                    }}
                  />

                </div>

              </div>

            )}


            <div className="border-t border-purple-100 mt-6 pt-5">

              <p className="text-sm font-medium">
                After trying this activity, was it helpful?
              </p>

              <div className="flex flex-wrap gap-3 mt-4">

                <button
                  disabled={busy !== null}
                  aria-pressed={feedback[item.id] === true}
                  onClick={() => handleFeedback(item.id, true)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl ${
                    feedback[item.id] === true
                      ? 'bg-green-600 text-white'
                      : 'bg-green-50 text-green-700'
                  }`}
                >

                  <ThumbsUp size={18} />

                  Helpful

                </button>


                <button
                  disabled={busy !== null}
                  aria-pressed={feedback[item.id] === false}
                  onClick={() => handleFeedback(item.id, false)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl ${
                    feedback[item.id] === false
                      ? 'bg-purple-600 text-white'
                      : 'bg-purple-50 text-purple-700'
                  }`}
                >

                  <ThumbsDown size={18} />

                  Not helpful

                </button>

              </div>

              {typeof feedback[item.id] === 'boolean' && (
                <p className="text-xs text-gray-500 mt-3">
                  Your feedback has been recorded.
                </p>
              )}

            </div>

          </div>

        ))}

      </div>

    </div>

  )
}
