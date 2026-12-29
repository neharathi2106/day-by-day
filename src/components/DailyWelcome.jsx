
import { useEffect, useState } from 'react'

import {
  Sun,
  Sunset,
  Moon,
  Sparkles,
  Flower2,
  ArrowRight
} from 'lucide-react'

import {
  getDailyExperience
} from '../utils/dailyExperience'


function Landscape({ experience }) {

  const isNight =
    experience.period === 'night'

  return (

    <svg
      viewBox="0 0 340 240"
      className="w-full max-w-[340px]"
      aria-hidden="true"
    >

      <g className="mivelle-float">

        <circle
          cx="235"
          cy="60"
          r="40"
          fill={experience.sun}
        />

        {isNight && (
          <circle
            cx="252"
            cy="45"
            r="37"
            fill="#65483E"
          />
        )}

      </g>


      {isNight && (

        <g fill="#FFF8F1">

          <circle cx="50" cy="30" r="2" />
          <circle cx="100" cy="65" r="2.5" />
          <circle cx="170" cy="20" r="2" />
          <circle cx="310" cy="35" r="3" />
          <circle cx="290" cy="105" r="2" />

        </g>

      )}


      <path
        d="M0 185 Q75 80 170 175 T340 140 V240 H0Z"
        fill={experience.landscape}
        opacity="0.7"
      />

      <path
        d="M0 215 Q90 150 180 210 T340 175 V240 H0Z"
        fill="#B77E69"
        opacity="0.5"
      />


      <g
        className="mivelle-sway"
        fill="none"
        stroke={experience.foreground}
        strokeWidth="2"
        strokeLinecap="round"
      >

        <path d="M75 230 Q60 130 110 45" />

        <path d="M76 190 Q20 175 30 135 Q72 140 76 190" />

        <path d="M80 155 Q135 145 140 100 Q95 105 80 155" />

        <path d="M94 110 Q45 85 65 55 Q100 70 94 110" />

        <path d="M105 65 Q145 45 135 15 Q105 25 105 65" />

      </g>


      <g
        fill="none"
        stroke={experience.foreground}
        strokeWidth="2"
        strokeLinecap="round"
      >

        <path d="M280 230 Q255 165 290 105" />

        <path d="M274 200 Q230 190 235 160 Q270 165 274 200" />

        <path d="M278 165 Q320 155 320 125 Q285 135 278 165" />

      </g>

    </svg>

  )

}


export default function DailyWelcome({
  name = 'Friend',
  onNavigate
}) {

  const [now, setNow] = useState(
    () => new Date()
  )


  useEffect(() => {

    const timer = setInterval(() => {

      setNow(new Date())

    }, 30000)

    return () => clearInterval(timer)

  }, [])


  const experience = getDailyExperience(now)

  const Icon =
    experience.period === 'night'
      ? Moon
      : experience.period === 'evening'
        ? Sunset
        : Sun

  const isNight =
    experience.period === 'night'


  return (

    <section
      className="mt-8 rounded-[30px] p-7 md:p-9 overflow-hidden border border-[#EBD7CA] gentle-fade"
      style={{
        background: experience.background,
        color: experience.foreground
      }}
    >

      <div className="grid lg:grid-cols-[1.5fr_1fr] items-center gap-6">

        <div>

          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
            style={{
              background: isNight
                ? '#FFFFFF18'
                : '#FFFCF880'
            }}
          >

            <Flower2 size={16} />

            Your daily moment of calm

          </div>


          <div className="flex items-center gap-3 mt-6">

            <Icon size={28} />

            <p className="text-sm font-medium">

              {experience.greeting}, {name}.

            </p>

          </div>


          <h2 className="text-3xl md:text-4xl font-semibold leading-tight mt-4">

            {experience.message}

          </h2>


          <p
            className="mt-4 max-w-lg"
            style={{
              color: experience.secondary
            }}
          >

            {experience.description}

          </p>


          <div className="flex flex-wrap gap-3 mt-7">

            <button
              onClick={() =>
                onNavigate(experience.page)
              }
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold hover:shadow-md transition"
              style={{
                background: isNight
                  ? '#F3D8CA'
                  : '#65483E',
                color: isNight
                  ? '#65483E'
                  : '#FFFCF8'
              }}
            >

              {experience.action}

              <ArrowRight size={18} />

            </button>


            <button
              onClick={() =>
                onNavigate('AI Insights')
              }
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-medium border hover:opacity-80 transition"
              style={{
                borderColor: experience.foreground,
                color: experience.foreground
              }}
            >

              <Sparkles size={18} />

              AI Insights

            </button>

          </div>

        </div>


        <div className="hidden lg:flex items-center justify-center">

          <Landscape
            experience={experience}
          />

        </div>

      </div>

    </section>

  )

}
