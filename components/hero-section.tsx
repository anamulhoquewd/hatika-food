"use client"

import api from "@/axios/intercepter"
import { defaultHeroSettings, type HeroSettings } from "@/lib/hero"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

interface HeroSettingsResponse {
  success: boolean
  data: HeroSettings
  message?: string
}

export function HeroSection() {
  const [settings, setSettings] = useState(defaultHeroSettings)
  const heroSlides = settings.slides
  const heroFeatureImage = settings.featureImage
  const [activeSlide, setActiveSlide] = useState(0)
  const activeSlideIndex = activeSlide % heroSlides.length
  const [slideDirection, setSlideDirection] = useState(1)
  const pointerStartX = useRef<number | null>(null)
  const swiped = useRef(false)
  const autoplayTimer = useRef<number | null>(null)
  const scheduleAutoplay = useRef<(delay: number) => void>(() => {})
  const autoplayResumeTimer = useRef<number | null>(null)

  useEffect(() => {
    api
      .get<HeroSettingsResponse>("/hero")
      .then(({ data }) => {
        if (!data.success) {
          throw new Error(data.message ?? "Hero settings request failed")
        }
        setSettings(data.data)
      })
      .catch((error: unknown) => {
        console.error("Failed to load homepage hero settings:", error)
      })
  }, [])

  useEffect(() => {
    const scheduleNextSlide = (delay: number) => {
      autoplayTimer.current = window.setTimeout(() => {
        autoplayTimer.current = null
        setSlideDirection(1)
        setActiveSlide((current) => (current + 1) % heroSlides.length)
        scheduleNextSlide(5000)
      }, delay)
    }

    scheduleAutoplay.current = scheduleNextSlide
    scheduleNextSlide(5000)

    return () => {
      if (autoplayTimer.current !== null) {
        window.clearTimeout(autoplayTimer.current)
      }
      if (autoplayResumeTimer.current !== null) {
        window.clearTimeout(autoplayResumeTimer.current)
      }
    }
  }, [heroSlides.length])

  const pauseAutoplay = () => {
    if (autoplayTimer.current !== null) {
      window.clearTimeout(autoplayTimer.current)
      autoplayTimer.current = null
    }
    if (autoplayResumeTimer.current !== null) {
      window.clearTimeout(autoplayResumeTimer.current)
    }
    autoplayResumeTimer.current = window.setTimeout(() => {
      autoplayResumeTimer.current = null
      setSlideDirection(1)
      setActiveSlide((current) => (current + 1) % heroSlides.length)
      scheduleAutoplay.current(5000)
    }, 10000)
  }

  const showPreviousSlide = () => {
    pauseAutoplay()
    setSlideDirection(-1)
    setActiveSlide(
      (current) => (current - 1 + heroSlides.length) % heroSlides.length
    )
  }

  const showNextSlide = () => {
    pauseAutoplay()
    setSlideDirection(1)
    setActiveSlide((current) => (current + 1) % heroSlides.length)
  }

  return (
    <section className="pt-22 pb-8 md:pt-26">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 lg:grid-cols-[2.05fr_1fr] lg:px-8">
        <div
          className="group relative aspect-5/2 cursor-pointer touch-pan-y overflow-hidden rounded-lg select-none"
          role="region"
          aria-roledescription="carousel"
          aria-label="Promotional banners"
          onPointerEnter={pauseAutoplay}
          onPointerMove={pauseAutoplay}
          onFocusCapture={pauseAutoplay}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return
            pauseAutoplay()
            if (
              event.target instanceof Element &&
              event.target.closest("button")
            ) {
              return
            }
            pointerStartX.current = event.clientX
            swiped.current = false
            if (
              !(event.target instanceof Element) ||
              !event.target.closest("a")
            ) {
              event.currentTarget.setPointerCapture(event.pointerId)
            }
          }}
          onPointerUp={(event) => {
            if (pointerStartX.current === null) return
            const distance = event.clientX - pointerStartX.current
            pointerStartX.current = null
            if (Math.abs(distance) < 40) return
            swiped.current = true
            if (distance > 0) showPreviousSlide()
            else showNextSlide()
          }}
          onPointerCancel={() => {
            pointerStartX.current = null
            swiped.current = false
          }}
        >
          <AnimatePresence initial={false} custom={slideDirection}>
            <motion.div
              key={activeSlideIndex}
              custom={slideDirection}
              variants={{
                enter: (direction: number) => ({
                  x: direction > 0 ? "100%" : "-100%",
                }),
                center: { x: "0%" },
                exit: (direction: number) => ({
                  x: direction > 0 ? "-100%" : "100%",
                }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.65, ease: [0.22, 0.61, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Link
                href={heroSlides[activeSlideIndex].href}
                className="absolute inset-0"
                draggable={false}
                onClickCapture={(event) => {
                  if (swiped.current) {
                    event.preventDefault()
                    swiped.current = false
                  }
                }}
              >
                <Image
                  src={heroSlides[activeSlideIndex].src}
                  alt={heroSlides[activeSlideIndex].alt}
                  className="object-cover"
                  fill
                  sizes="(min-width: 1280px) 820px, (min-width: 1024px) 65vw, 100vw"
                  draggable={false}
                  preload={activeSlide === 0}
                  unoptimized
                />
              </Link>
            </motion.div>
          </AnimatePresence>
          <button
            type="button"
            aria-label="Previous banner"
            onClick={showPreviousSlide}
            className="pointer-events-none absolute top-1/2 left-0 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center bg-white/90 text-orange-600 opacity-0 transition-opacity group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 hover:bg-white"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Next banner"
            onClick={showNextSlide}
            className="pointer-events-none absolute top-1/2 right-0 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center bg-white/90 text-orange-600 opacity-0 transition-opacity group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 hover:bg-white"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            {heroSlides.map((slide, index) => (
              <button
                key={`${slide.src}-${index}`}
                type="button"
                aria-label={`Go to banner ${index + 1}`}
                aria-current={activeSlideIndex === index ? "true" : undefined}
                onClick={() => {
                  if (index === activeSlideIndex) return
                  pauseAutoplay()
                  setSlideDirection(index > activeSlideIndex ? 1 : -1)
                  setActiveSlide(index)
                }}
                className={`relative z-10 size-2.5 rounded-full transition ${
                  activeSlideIndex === index
                    ? "bg-orange-500"
                    : "bg-white/80 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </div>
        <div className="relative hidden aspect-1583/1295 overflow-hidden rounded-lg lg:block">
          <Link
            href={heroFeatureImage.href}
            className="absolute inset-0"
            draggable={false}
          >
            <Image
              src={heroFeatureImage.src}
              alt={heroFeatureImage.alt}
              className="h-full w-full object-cover"
              width={1583}
              height={1295}
              sizes="(min-width: 1280px) 400px, 33vw"
              unoptimized
            />
          </Link>
        </div>
      </div>
    </section>
  )
}
