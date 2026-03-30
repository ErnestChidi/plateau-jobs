import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'

const SLIDE_MS = 2500
const TRANSITION_MS = 2000

const slides = [
  { src: '/hero/pjob1.png', alt: 'Professionals collaborating together' },
  { src: '/hero/pjob2.png', alt: 'Diverse team of professionals' },
  { src: '/hero/pjob3.png', alt: 'Young professionals outdoors' },
] as const

export function LandingHeroSection() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, SLIDE_MS)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section className="relative isolate min-h-[min(92vh,920px)] w-full overflow-hidden">
      {/* Full-bleed background carousel */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 h-full w-full">
          <div
            className="flex h-full ease-in-out"
            style={{
              width: `${slides.length * 100}%`,
              transform: `translateX(-${(index * 100) / slides.length}%)`,
              transition: `transform ${TRANSITION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
            }}
          >
            {slides.map((s) => (
              <div
                key={s.src}
                className="relative h-full shrink-0"
                style={{ width: `${100 / slides.length}%` }}
              >
                <img
                  src={s.src}
                  alt={s.alt}
                  className="h-full w-full scale-105 object-cover object-[center_25%] sm:object-[center_20%]"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dark scrim for readable overlay text */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/30"
        aria-hidden
      />

      {/* Dots above scrim so they stay clickable */}
      <div className="absolute bottom-8 left-0 right-0 z-[5] flex justify-center gap-2 sm:bottom-10">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === index ? 'w-8 bg-white shadow-sm' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>

      {/* Headline + CTAs */}
      <div className="relative z-10 mx-auto flex min-h-[min(92vh,920px)] max-w-6xl flex-col justify-center px-4 pb-14 pt-20 sm:px-6 sm:py-28">
        <div className="max-w-2xl text-center sm:text-left">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 text-sm font-semibold uppercase tracking-widest text-sky-300"
          >
            AI-powered talent matching
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="text-4xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl md:text-6xl md:leading-[1.08]"
          >
            Find your next role on{' '}
            <span className="gradient-text drop-shadow-none">Plateau Jobs</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mx-auto mt-6 max-w-xl text-lg text-slate-200/95 sm:mx-0"
          >
            Premium job matching for candidates and employers. Intelligent scores across skills, experience,
            salary, and preferences—so every introduction counts.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:justify-start"
          >
            <Link to="/register">
              <Button size="lg">Create free account</Button>
            </Link>
            <Link to="/jobs">
              <Button
                size="lg"
                variant="secondary"
                className="border-white/35 bg-white/12 text-white shadow-lg shadow-black/10 backdrop-blur-md hover:border-white/55 hover:bg-white/20"
              >
                Explore open roles
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
