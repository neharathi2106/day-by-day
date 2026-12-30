
import { useState, useRef } from 'react'

import {
  Brain,
  Sparkles,
  Heart,
  Activity,
  MessageCircle,
  AlertCircle,
  Network,
  History,
  Clock,
  Loader2,
  Sprout,
  RefreshCw,
  Server,
  CheckCircle
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { getDailyPlan } from '../services/taskService'
import { analyzeDay } from '../services/aiService'


// ==========================================
// BOTANICAL LOADING ILLUSTRATION
// ==========================================

function LoadingPlant() {

  return (

    <svg
      viewBox="0 0 180 180"
      className="w-32 h-32 mx-auto"
      aria-hidden="true"
    >

      <circle
        cx="90"
        cy="82"
        r="70"
        fill="#F3D8CA"
      />

      <circle
        cx="137"
        cy="38"
        r="15"
        fill="#FFF8F1"
      />

      <g className="mivelle-sway">

        <path
          d="M90 135 Q70 85 105 30"
          stroke="#78865C"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />

        <path
          d="M85 102 Q40 100 40 60
             Q78 64 85 102"
          fill="#E1E8D8"
          stroke="#78865C"
          strokeWidth="1.5"
        />

        <path
          d="M88 77 Q100 38 140 32
             Q133 72 88 77"
          fill="#A3B294"
          stroke="#78865C"
          strokeWidth="1.5"
        />

      </g>

      <path
        d="M55 128 H125 L115 170 H65Z"
        fill="#B77E69"
      />

      <rect
        x="50"
        y="122"
        width="80"
        height="12"
        rx="5"
        fill="#DDB19F"
      />

      <g className="mivelle-float">

        <path
          d="M30 30 L34 42 L46 46
             L34 50 L30 62 L26 50
             L14 46 L26 42Z"
          fill="#B77E69"
        />

        <circle
          cx="145"
          cy="100"
          r="4"
          fill="#B77E69"
        />

      </g>

    </svg>

  )

}


// ==========================================
// AI LOADING CARD
// ==========================================

function AILoadingCard({ status }) {

  const isAnalyzing =
    status.stage === 'analyzing'

  return (

    <div
      role="status"
      aria-live="polite"
      className="bg-ivory
                 border border-warm-border
                 rounded-[28px]
                 p-7 md:p-10
                 text-center
                 day-rise"
    >

      <LoadingPlant />

      <p className="section-eyebrow mt-5">

        A little moment for yourself

      </p>

      <h2 className="editorial-heading
                     text-3xl md:text-4xl
                     text-cocoa mt-4">

        {isAnalyzing
          ? 'Understanding your day.'
          : 'Good things take a moment.'}

      </h2>

      <p className="text-muted
                    max-w-lg mx-auto mt-4">

        {isAnalyzing

          ? 'We are exploring your reflections and previous experiences to prepare meaningful insights.'

          : 'Your AI companion is getting ready. The server may need a little extra time after being inactive.'}

      </p>

      <div className="flex justify-center
                      items-center mt-7">

        <Loader2
          size={28}
          className="animate-spin
                     text-peach-dark"
        />

      </div>

      <p className="text-sm
                    text-peach-dark
                    font-medium mt-4">

        {status.message ||
          'Preparing your personal space...'}

      </p>

      {status.stage === 'waking' &&
        status.attempt > 1 && (

          <p className="text-xs
                        text-muted mt-2">

            Connection attempt {status.attempt}
            {' '}of {status.maxAttempts}

          </p>

        )}

      <div className="flex items-center
                      justify-center gap-2
                      mt-6 text-muted">

        <Sprout
          size={16}
          className="text-sage-dark"
        />

        <span className="text-xs">

          Your saved tasks and reflections
          are unchanged while connecting.

        </span>

      </div>

    </div>

  )

}


// ==========================================
// MAIN AI INSIGHTS PAGE
// ==========================================

export default function AIInsights() {

  const { user } = useAuth()

  const [result, setResult] =
    useState(null)

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [status, setStatus] =
    useState({
      stage: 'idle',
      message: ''
    })

  const requestInProgress = useRef(false)


  // ========================================
  // GENERATE AI ANALYSIS
  // ========================================

  async function handleAnalyze() {

    if (
      !user?.id ||
      requestInProgress.current
    ) return

    requestInProgress.current = true

    setLoading(true)
    setError('')

    setStatus({
      stage: 'preparing',
      message: 'Loading your daily plan...'
    })

    try {

      const plan = await getDailyPlan(user.id)

      if (!plan?.id) {

        throw new Error(
          'Please save your daily plan first.'
        )

      }

      const data = await analyzeDay(
        plan.id,
        setStatus
      )

      setResult(data)

    } catch (err) {

      setError(
        err?.message ||
        'Unable to generate your insights. Please try again.'
      )

    } finally {

      requestInProgress.current = false

      setLoading(false)

      setStatus({
        stage: 'idle',
        message: ''
      })

    }

  }


  const analysis = result?.analysis


  // ========================================
  // PAGE CONTENT
  // ========================================

  return (

    <div className="space-y-6">


      {/* Page heading */}

      <div className="flex items-center gap-4">

        <div className="bg-soft-peach/60
                        rounded-2xl p-3">

          <Brain
            size={30}
            className="text-peach-dark"
          />

        </div>

        <div>

          <h1 className="editorial-heading
                         text-3xl md:text-4xl
                         text-cocoa">

            AI Insights

          </h1>

          <p className="text-muted mt-2">

            Understand your patterns
            and grow at your own pace.

          </p>

        </div>

      </div>


      {/* AI analysis banner */}

      <div className="bg-gradient-to-r
                      from-[#925B48]
                      to-[#80503F]
                      rounded-3xl
                      p-6 md:p-8
                      text-white">

        <Sparkles size={32} />

        <h2 className="font-serif
                       text-3xl mt-4">

          Discover your daily patterns

        </h2>

        <p className="text-[#F3D8CA] mt-3">

          Analyze your reflections,
          incomplete tasks and
          previous experiences.

        </p>

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={loading || !user}
          aria-busy={loading}
          className="flex items-center
                     justify-center gap-2
                     bg-ivory
                     text-peach-dark
                     px-6 py-3
                     rounded-xl mt-6
                     font-semibold
                     disabled:opacity-60"
        >

          {loading

            ? <Loader2
                size={20}
                className="animate-spin"
              />

            : <Sparkles size={20} />

          }

          {loading

            ? status.stage === 'analyzing'

              ? 'Analyzing your day...'

              : 'Preparing your AI companion...'

            : 'Analyze my day'

          }

        </button>

      </div>


      {/* AI server loading state */}

      {loading && (

        <AILoadingCard status={status} />

      )}


      {/* Error and retry card */}

      {error && !loading && (

        <div
          role="alert"
          className="bg-ivory
                     border border-warm-border
                     rounded-3xl p-6"
        >

          <div className="flex
                          items-start gap-4">

            <div className="bg-soft-peach
                            rounded-xl p-3
                            shrink-0">

              <Server
                size={24}
                className="text-peach-dark"
              />

            </div>

            <div className="min-w-0">

              <h2 className="font-semibold
                             text-cocoa">

                Unable to complete analysis

              </h2>

              <p className="text-sm
                            text-muted mt-2">

                {error}

              </p>

              {result && (

                <p className="text-xs
                              text-muted mt-3">

                  Your previous analysis
                  is displayed below.

                </p>

              )}

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading || !user}
                className="flex items-center
                           gap-2 bg-cocoa
                           hover:bg-peach-dark
                           text-white
                           rounded-xl
                           px-5 py-3 mt-5"
              >

                <RefreshCw size={17} />

                Try again

              </button>

            </div>

          </div>

        </div>

      )}


      {/* Initial empty state */}

      {!result && !loading && !error && (

        <div className="bg-ivory
                        rounded-3xl
                        p-8 md:p-12
                        text-center
                        border border-warm-border">

          <Brain
            size={48}
            className="mx-auto
                       text-peach"
          />

          <h2 className="editorial-heading
                         text-2xl mt-4">

            Your insights are waiting

          </h2>

          <p className="text-muted mt-3">

            Save your night reflection
            and analyze your day to discover
            personalized insights.

          </p>

        </div>

      )}


      {/* ==================================
          AI ANALYSIS RESULTS
      ================================== */}

      {analysis && !loading && (

        <div className="space-y-6 day-rise">


          {/* Mood, sentiment and stress */}

          <div className="grid
                          md:grid-cols-3
                          gap-5">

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
                value:
                  analysis.stress_score == null

                    ? 'Uncertain'

                    : `${analysis.stress_score}/10`
              }

            ].map(({
              icon: Icon,
              label,
              value
            }) => (

              <div
                key={label}
                className="bg-ivory
                           rounded-2xl p-6
                           border border-warm-border
                           shadow-sm"
              >

                <Icon
                  className="text-peach-dark"
                />

                <p className="text-muted
                              text-sm mt-4">

                  {label}

                </p>

                <h2 className="text-2xl
                               font-semibold
                               text-peach-dark
                               mt-2 capitalize">

                  {value ?? 'Uncertain'}

                </h2>

              </div>

            ))}

          </div>


          {/* Analysis summary */}

          <div className="bg-ivory
                          rounded-2xl p-6
                          border border-warm-border">

            <h2 className="editorial-heading
                           text-2xl">

              AI analysis summary

            </h2>

            <p className="text-muted mt-4">

              {analysis.analysis_summary}

            </p>

            <p className="text-xs
                          text-muted mt-4">

              These are experimental text-based
              estimates, not medical or
              psychological assessments.

            </p>

          </div>


          {/* Emotions */}

          <div className="bg-ivory
                          rounded-2xl p-6
                          border border-warm-border">

            <h2 className="editorial-heading
                           text-2xl">

              Possible emotional patterns

            </h2>

            <div className="flex flex-wrap
                            gap-3 mt-4">

              {analysis.detected_emotions?.map(
                emotion => (

                  <span
                    key={emotion}
                    className="bg-soft-peach/60
                               text-peach-dark
                               px-4 py-2
                               rounded-full
                               text-sm"
                  >

                    {emotion}

                  </span>

                )
              )}

              {!analysis.detected_emotions?.length && (

                <p className="text-muted">

                  No clear emotional pattern
                  identified.

                </p>

              )}

            </div>

          </div>


          {/* Obstacles */}

          <div className="bg-ivory
                          rounded-2xl p-6
                          border border-warm-border">

            <h2 className="editorial-heading
                           text-2xl">

              Possible obstacles

            </h2>

            <div className="space-y-3 mt-5">

              {analysis.detected_obstacles?.map(
                obstacle => (

                  <div
                    key={obstacle}
                    className="flex items-center
                               gap-3 bg-cream
                               rounded-xl p-4"
                  >

                    <AlertCircle
                      size={20}
                      className="text-peach-dark
                                 shrink-0"
                    />

                    {obstacle}

                  </div>

                )
              )}

              {!analysis.detected_obstacles?.length && (

                <p className="text-muted">

                  No clear obstacles identified.

                </p>

              )}

            </div>

          </div>


          {/* Keywords */}

          <div className="bg-ivory
                          rounded-2xl p-6
                          border border-warm-border">

            <h2 className="editorial-heading
                           text-2xl">

              Extracted keywords

            </h2>

            <div className="flex flex-wrap
                            gap-2 mt-4">

              {analysis.keywords?.map(
                keyword => (

                  <span
                    key={keyword}
                    className="bg-cream
                               text-muted
                               px-3 py-2
                               rounded-lg
                               text-sm"
                  >

                    {keyword}

                  </span>

                )
              )}

              {!analysis.keywords?.length && (

                <p className="text-muted text-sm">

                  No keywords identified.

                </p>

              )}

            </div>

          </div>


          {/* Historical patterns */}

          <div className="bg-ivory
                          rounded-2xl p-6
                          border border-warm-border">

            <h2 className="flex items-center
                           gap-3
                           editorial-heading
                           text-2xl">

              <Network
                className="text-peach-dark"
              />

              Historical patterns

            </h2>

            <p className="text-muted mt-3">

              Previous task records analyzed:
              {' '}{result.historical_records ?? 0}

            </p>

            {result.clustering?.clusters?.length > 0

              ? (

                <div className="grid
                                md:grid-cols-2
                                gap-4 mt-5">

                  {result.clustering.clusters.map(
                    cluster => (

                      <div
                        key={cluster.cluster_id}
                        className="bg-cream
                                   rounded-xl p-4"
                      >

                        <h3 className="font-semibold
                                       capitalize">

                          {cluster.cluster_label}

                        </h3>

                        <p className="text-sm
                                      text-muted mt-2">

                          {cluster.task_count}
                          {' '}related tasks

                        </p>

                      </div>

                    )
                  )}

                </div>

              )

              : (

                <p className="text-muted
                              text-sm mt-4">

                  More varied historical task
                  records are needed to identify
                  meaningful clusters.

                </p>

              )

            }

          </div>


          {/* Recommendations */}

          <div className="bg-ivory
                          rounded-2xl p-6
                          border border-warm-border">

            <h2 className="flex items-center
                           gap-3
                           editorial-heading
                           text-2xl">

              <Sparkles
                className="text-peach-dark"
              />

              Suggested alternative activities

            </h2>

            <div className="space-y-4 mt-5">

              {result.recommendations?.map(
                (item, index) => (

                  <div
                    key={index}
                    className="bg-cream
                               rounded-2xl p-5"
                  >

                    <p className="text-xs
                                  text-muted">

                      Original task:
                      {' '}{item.original_task}

                    </p>

                    <h3 className="text-lg
                                   font-semibold
                                   text-peach-dark
                                   mt-2">

                      {item.suggested_task}

                    </h3>

                    <p className="flex
                                  items-center
                                  gap-2 text-sm
                                  text-muted mt-2">

                      <Clock size={15} />

                      {item.estimated_minutes}
                      {' '}minutes

                    </p>

                    <p className="text-muted
                                  text-sm mt-3">

                      {item.recommendation_reason}

                    </p>

                    {item.source ===
                      'historical_feedback' && (

                        <p className="flex
                                      items-center
                                      gap-2
                                      text-sage-dark
                                      text-sm mt-3">

                          <History size={16} />

                          Based on previous
                          helpful experiences

                        </p>

                      )}

                  </div>

                )
              )}

              {!result.recommendations?.length && (

                <p className="text-muted">

                  No alternative activities
                  generated.

                </p>

              )}

            </div>

          </div>


          {/* Successful storage status */}

          {result.storage_status === 'saved' && (

            <div
              role="status"
              className="flex items-center
                         gap-3 bg-sage/50
                         text-sage-dark
                         rounded-xl p-4"
            >

              <CheckCircle
                size={20}
                className="shrink-0"
              />

              <p className="text-sm">

                AI analysis and recommendations
                saved successfully.

              </p>

            </div>

          )}

        </div>

      )}

    </div>

  )

}
