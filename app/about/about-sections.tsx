"use client"

import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Eye,
  Heart,
  Leaf,
  PackageCheck,
  Quote,
  ShieldCheck,
  Sprout,
  Target,
  Truck,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState, type ReactNode } from "react"

type ValueIcon = "leaf" | "shield" | "heart"
type StepIcon = "source" | "quality" | "packaging" | "delivery"

export type AboutContent = {
  hero: {
    badge: string
    title: string
    description: string
    imageAlt: string
  }
  story: { eyebrow: string; title: string; text: string }
  missionVision: {
    mission: { title: string; text: string }
    vision: { title: string; text: string }
  }
  values: {
    eyebrow: string
    title: string
    items: Array<{ title: string; description: string; icon: ValueIcon }>
  }
  howWeWork: {
    eyebrow: string
    title: string
    steps: Array<{
      number: string
      title: string
      description: string
      icon: StepIcon
    }>
  }
  WhyHatika: {
    eyebrow: string
    title: string
    description: string
    items: string[]
  }
  stats: { title: string; items: Array<{ value: string; label: string }> }
  testimonial: { quote: string; attribution: string }
  cta: {
    title: string
    subtitle: string
    primaryLabel: string
    primaryHref: string
    secondaryLabel: string
    secondaryHref: string
  }
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  )
}

export function AboutHero({ content }: { content: AboutContent["hero"] }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(201,138,43,0.14),transparent_32%),radial-gradient(circle_at_90%_10%,rgba(122,132,80,0.16),transparent_28%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:gap-12 lg:px-8 lg:py-24">
        <Reveal>
          <p className="mb-5 inline-flex rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-foreground">
            {content.badge}
          </p>
          <h1 className="max-w-2xl text-4xl leading-tight font-semibold tracking-tight sm:text-5xl md:text-7xl">
            {content.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            {content.description}
          </p>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-linear-to-br from-secondary via-muted to-primary/20 shadow-xl ring-1 ring-border/70">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.55),transparent_35%),linear-gradient(145deg,transparent_45%,rgba(122,132,80,0.18))]"
            />
            <div
              aria-hidden="true"
              className="absolute right-8 bottom-7 flex size-20 items-center justify-center rounded-full bg-background/70 text-accent shadow-lg backdrop-blur-sm sm:right-12 sm:bottom-10 sm:size-24"
            >
              <Sprout className="size-10 sm:size-12" strokeWidth={1.4} />
            </div>
            {!imageFailed && (
              <Image
                // TODO: Replace this placeholder with a real farm or product photo.
                src="/honey-nuts.png"
                alt={content.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 46vw"
                preload
                className="object-cover"
                onError={() => setImageFailed(true)}
              />
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export function OurStory({ content }: { content: AboutContent["story"] }) {
  return (
    <section
      id="our-story"
      className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8"
    >
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-bold tracking-[0.18em] text-primary uppercase">
          {content.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          {content.title}
        </h2>
        <p className="mt-6 text-base leading-8 text-muted-foreground sm:text-lg">
          {content.text}
        </p>
      </Reveal>
    </section>
  )
}

export function MissionVision({
  content,
}: {
  content: AboutContent["missionVision"]
}) {
  const items = [
    { ...content.mission, icon: Target, tone: "text-primary" },
    { ...content.vision, icon: Eye, tone: "text-accent" },
  ]

  return (
    <section
      id="mission-vision"
      className="border-y border-border/60 bg-card/50"
    >
      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:grid-cols-2 sm:py-16 lg:gap-7 lg:px-8">
        {items.map(({ title, text, icon: Icon, tone }, index) => (
          <Reveal key={title} delay={index * 0.08}>
            <article className="h-full rounded-3xl border border-border/80 bg-card p-7 shadow-sm sm:p-9">
              <div
                className={`mb-5 flex size-12 items-center justify-center rounded-2xl bg-secondary ${tone}`}
              >
                <Icon aria-hidden="true" className="size-6" />
              </div>
              <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
              <p className="mt-3 leading-8 text-muted-foreground">{text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function CoreValues({ content }: { content: AboutContent["values"] }) {
  const icons = { leaf: Leaf, shield: ShieldCheck, heart: Heart }

  return (
    <section
      id="core-values"
      className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8"
    >
      <Reveal className="mb-9 text-center">
        <p className="text-sm font-bold tracking-[0.18em] text-primary uppercase">
          {content.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {content.title}
        </h2>
      </Reveal>
      <div className="grid gap-5 md:grid-cols-3">
        {content.items.map(({ title, description, icon }, index) => {
          const Icon = icons[icon]

          return (
            <Reveal key={title} delay={index * 0.08}>
              <article className="h-full rounded-3xl border border-border/80 bg-card p-7 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Icon aria-hidden="true" className="size-6" />
                </div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-3 leading-7 text-muted-foreground">
                  {description}
                </p>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export function HowWeWork({ content }: { content: AboutContent["howWeWork"] }) {
  const icons = {
    source: Sprout,
    quality: BadgeCheck,
    packaging: PackageCheck,
    delivery: Truck,
  }

  return (
    <section id="how-we-work" className="border-y border-border/60 bg-card/50">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8">
        <Reveal className="mb-12 text-center">
          <p className="text-sm font-bold tracking-[0.18em] text-primary uppercase">
            {content.eyebrow}
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {content.title}
          </h2>
        </Reveal>
        <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div
            aria-hidden="true"
            className="absolute top-8 right-[12%] left-[12%] hidden border-t border-dashed border-accent/50 lg:block"
          />
          {content.steps.map(({ number, title, description, icon }, index) => {
            const Icon = icons[icon]

            return (
              <Reveal key={number} delay={index * 0.07}>
                <article className="relative h-full rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-7">
                  <div className="relative z-10 mb-6 flex size-16 items-center justify-center rounded-2xl border border-border bg-card text-accent shadow-sm">
                    <Icon aria-hidden="true" className="size-7" />
                    <span className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {number}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {description}
                  </p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function WhyHatika({ content }: { content: AboutContent["WhyHatika"] }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="why-hatika"
      className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16 lg:px-8"
    >
      <Reveal>
        <p className="text-sm font-bold tracking-[0.18em] text-primary uppercase">
          {content.eyebrow}
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {content.title}
        </h2>
        <p className="mt-4 leading-8 text-muted-foreground">
          {content.description}
        </p>
      </Reveal>
      <ul className="grid gap-3 sm:grid-cols-2">
        {content.items.map((item, index) => (
          <motion.li
            key={item}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.55,
              ease: "easeOut",
              delay: index * 0.04,
            }}
            className="flex h-full items-start gap-3 rounded-2xl border border-border/80 bg-card px-4 py-4 shadow-sm"
          >
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
              <Check aria-hidden="true" className="size-4" strokeWidth={3} />
            </span>
            <span className="leading-6">{item}</span>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

export function AboutStats({ content }: { content: AboutContent["stats"] }) {
  return (
    <section id="stats" className="bg-accent text-accent-foreground">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:py-16 lg:px-8">
        <Reveal className="mb-9 text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {content.title}
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-7 md:grid-cols-4 md:gap-5">
          {content.items.map(({ value, label }, index) => (
            <Reveal key={label} delay={index * 0.06}>
              <div className="text-center">
                <p className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {value}
                </p>
                <p className="mt-2 text-sm font-medium opacity-85 sm:text-base">
                  {label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Testimonial({
  content,
}: {
  content: AboutContent["testimonial"]
}) {
  return (
    <section
      id="testimonial"
      className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:px-8"
    >
      <Reveal className="mx-auto max-w-3xl rounded-3xl border border-border/80 bg-card p-7 text-center shadow-sm sm:p-10">
        <Quote
          aria-hidden="true"
          className="mx-auto size-9 text-primary"
          strokeWidth={1.5}
        />
        <blockquote className="mt-5 text-xl leading-9 font-medium sm:text-2xl">
          “{content.quote}”
        </blockquote>
        <p className="mt-5 text-sm font-semibold text-muted-foreground">
          — {content.attribution}
        </p>
      </Reveal>
    </section>
  )
}

export function AboutCta({ content }: { content: AboutContent["cta"] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:pb-20 lg:px-8">
      <Reveal className="flex flex-col gap-7 rounded-3xl border border-primary/15 bg-primary/10 p-7 sm:p-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {content.title}
          </h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            {content.subtitle}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={content.primaryHref}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {content.primaryLabel}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href={content.secondaryHref}
            className="inline-flex items-center justify-center rounded-full border border-border bg-background px-6 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {content.secondaryLabel}
          </Link>
        </div>
      </Reveal>
    </section>
  )
}
