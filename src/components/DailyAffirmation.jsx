
import { useEffect, useState } from 'react'

import {
  Heart,
  Flower2
} from 'lucide-react'

import {
  getDailyAffirmation
} from '../utils/dailyExperience'


export default function DailyAffirmation() {

  const [affirmation, setAffirmation] = useState(
    () => getDailyAffirmation()
  )


  useEffect(() => {

    const timer = setInterval(() => {

      setAffirmation(
        getDailyAffirmation()
      )

    }, 60000)

    return () => clearInterval(timer)

  }, [])


  return (

    <section className="relative mt-6 overflow-hidden bg-ivory border border-[#EBD7CA] rounded-3xl p-6 md:p-8 gentle-fade">

      <div
        aria-hidden="true"
        className="absolute -right-8 -bottom-12 text-peach opacity-10 pointer-events-none"
      >

        <Flower2 size={170} />

      </div>


      <div className="relative flex items-start gap-4">

        <div className="bg-soft-peach rounded-2xl p-3 shrink-0">

          <Heart
            size={25}
            className="text-peach-dark"
          />

        </div>


        <div>

          <p className="text-[11px] font-semibold tracking-[0.18em] text-peach-dark">

            TODAY'S AFFIRMATION

          </p>


          <h3 className="text-xl md:text-2xl font-medium italic text-cocoa mt-3 leading-relaxed">

            “{affirmation}”

          </h3>


          <p className="text-sm text-[#80675E] mt-3">

            A little reminder to carry with you today.

          </p>

        </div>

      </div>

    </section>

  )

}
