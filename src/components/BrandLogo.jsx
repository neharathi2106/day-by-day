
import { Link } from 'react-router-dom'

export function BrandMark({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect
        width="64"
        height="64"
        rx="19"
        fill="#F3D8CA"
      />

      <circle
        cx="44"
        cy="17"
        r="8"
        fill="#FFF8F1"
      />

      <g
        stroke="#925B48"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 51 Q23 32 35 13" />

        <path d="M29 37 Q11 36 12 20 Q29 23 29 37" />

        <path d="M31 27 Q49 27 51 12 Q35 13 31 27" />

        <path d="M31 44 Q47 43 49 31 Q35 32 31 44" />

        <path d="M19 52 Q32 57 45 52" />
      </g>
    </svg>
  )
}


export default function BrandLogo({
  variant = 'horizontal',
  dark = false,
  showTagline = true,
  to = '/'
}) {

  const stacked = variant === 'stacked'

  const content = (
    <div
      className={`flex ${
        stacked
          ? 'flex-col items-center text-center gap-4'
          : 'items-center gap-3'
      }`}
    >

      <BrandMark
        className={
          stacked
            ? 'w-20 h-20'
            : 'w-11 h-11 shrink-0'
        }
      />

      <div className="min-w-0">

        <div
          className={`brand-wordmark ${
            stacked
              ? 'text-5xl sm:text-6xl'
              : 'text-2xl'
          } ${
            dark ? '!text-ivory' : ''
          }`}
        >
          day by{' '}

          <span
            className={`brand-accent ${
              dark ? '!text-soft-peach' : ''
            }`}
          >
            day.
          </span>

        </div>

        {showTagline && (
          <p
            className={`brand-tagline mt-2 ${
              dark ? '!text-soft-peach' : ''
            }`}
          >
            One meaningful moment at a time.
          </p>
        )}

      </div>

    </div>
  )

  if (!to) return content

  return (
    <Link
      to={to}
      aria-label="Day by Day home"
      className="inline-block no-underline"
    >
      {content}
    </Link>
  )
}
