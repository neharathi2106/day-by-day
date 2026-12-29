
import { Heart } from 'lucide-react'
import BrandLogo, { BrandMark } from './BrandLogo'

export default function Footer({ compact = false }) {

  const year = new Date().getFullYear()

  // Compact footer for dashboard

  if (compact) {
    return (
      <footer className="mt-6 bg-soft-peach/30
                         border border-warm-border
                         rounded-2xl px-5 py-4">

        <div className="flex items-center
                        flex-wrap gap-2">

          <BrandMark className="w-7 h-7 shrink-0" />

          <span className="brand-wordmark text-xl">
            day by{' '}
            <span className="brand-accent">
              day.
            </span>
          </span>

          <span className="hidden sm:inline text-peach">
            ·
          </span>

          <span className="text-xs text-muted">
            One meaningful moment at a time.
          </span>

        </div>

        <p className="text-[11px] text-muted mt-3
                      leading-relaxed">

          AI insights are experimental text-based
          estimates, not medical or psychological
          diagnoses.

        </p>

        <div className="border-t border-warm-border
                        mt-3 pt-3 flex flex-wrap
                        items-center justify-between
                        gap-2">

          <p className="text-xs text-cocoa">

            Designed &amp; developed by{' '}

            <span className="font-semibold">
              Neha Rathi.
            </span>

          </p>

          <p className="text-[11px] text-muted">
            © {year} Day by Day
          </p>

        </div>

      </footer>
    )
  }

  // Full footer for public pages

  return (
    <footer className="day-footer mt-12">

      <div className="landing-container py-8 md:py-10">

        <BrandLogo />

        <p className="text-muted text-sm mt-4 max-w-xl">

          A little planning, a little reflection,
          and a little more understanding of yourself.

        </p>

        <div className="border-t border-[#DDB19F] my-5" />

        <p className="footer-disclaimer">

          AI-powered mood and stress insights are
          experimental estimates based on written
          reflections, not medical or psychological
          diagnoses.

        </p>

        <p className="footer-credit mt-4">

          Designed &amp; developed with care by{' '}

          <span className="font-bold">
            Neha Rathi.
          </span>

        </p>

        <div className="flex flex-col sm:flex-row
                        sm:justify-between gap-3 mt-5">

          <p className="text-xs text-muted">
            © {year} Day by Day. All rights reserved.
          </p>

          <div className="flex items-center gap-2">

            <Heart
              size={15}
              className="text-peach-dark"
            />

            <span className="text-xs text-muted">
              Made for human growth.
            </span>

          </div>

        </div>

      </div>

    </footer>
  )
}
