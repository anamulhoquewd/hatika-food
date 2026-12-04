"use client"

import api from "@/axios/intercepter"
import { CartDrawer, Footer, Header } from "@/components/site-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  formatOrderDate,
  orderStatuses,
  statusLabels,
  type OrderStatus,
} from "@/lib/orders"
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  PackageCheck,
  Search,
  Truck,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

type TrackingResult = {
  trackingId: string
  status: OrderStatus
  createdAt: string
}

type TrackingResponse = {
  success: boolean
  message?: string
  data?: TrackingResult
}

const trackingSteps: Array<{
  status: Exclude<OrderStatus, "cancelled">
  icon: typeof Clock3
}> = [
  { status: "pending", icon: Clock3 },
  { status: "confirmed", icon: CheckCircle2 },
  { status: "shipped", icon: Truck },
  { status: "delivered", icon: PackageCheck },
]

function TrackingProgress({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-5 text-rose-800 dark:text-rose-300">
        <p className="font-semibold">Order has been cancelled</p>
        <p className="mt-1 text-sm opacity-80">
          For more information, please contact our customer support.
        </p>
      </div>
    )
  }

  const activeIndex = trackingSteps.findIndex((step) => step.status === status)

  return (
    <ol className="grid grid-cols-4">
      {trackingSteps.map(({ status: stepStatus, icon: Icon }, index) => {
        const isCurrent = index === activeIndex
        const isComplete = index < activeIndex
        return (
          <li
            key={stepStatus}
            className="relative flex min-w-0 flex-col items-center text-center"
          >
            {index < trackingSteps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-5 left-1/2 h-0.5 w-full ${
                  index < activeIndex ? "bg-primary" : "bg-border"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex size-10 items-center justify-center rounded-full ring-4 ring-card ${
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-md"
                  : isComplete
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {isComplete ? (
                <Check className="size-4" />
              ) : (
                <Icon className="size-4" />
              )}
            </span>
            <span
              className={`mt-2 text-xs ${
                isCurrent
                  ? "font-bold text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {statusLabels[stepStatus]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function getTrackingError(error: unknown) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response
    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response &&
      typeof response.data === "object" &&
      response.data !== null
    ) {
      const data = response.data
      if ("message" in data && typeof data.message === "string") {
        return data.message
      }
    }
  }
  return "No order found with this tracking ID."
}

export function OrderTracker({
  initialTrackingId,
}: {
  initialTrackingId?: string
}) {
  const [trackingId, setTrackingId] = useState(initialTrackingId ?? "")
  const [result, setResult] = useState<TrackingResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const lookup = useCallback(async (value: string) => {
    const normalized = value.trim().toUpperCase()
    if (!normalized) {
      setResult(null)
      setError("Please enter your tracking ID.")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const response = await api.get<TrackingResponse>(
        `/orders/track/${encodeURIComponent(normalized)}`
      )
      if (
        !response.data.success ||
        !response.data.data ||
        !orderStatuses.includes(response.data.data.status)
      ) {
        throw new Error(
          response.data.message ?? "No order found with this tracking ID."
        )
      }
      setResult(response.data.data)
    } catch (lookupError) {
      setError(getTrackingError(lookupError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!initialTrackingId) return
    const timer = window.setTimeout(() => void lookup(initialTrackingId), 0)
    return () => window.clearTimeout(timer)
  }, [initialTrackingId, lookup])

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void lookup(trackingId)
  }

  return (
    <>
      <Header solid />
      <main className="min-h-[65vh] px-4 pt-28 pb-16 sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowRight className="size-4 rotate-180" />
            Return to Home
          </Link>
          <div className="mb-7 text-center">
            <p className="text-sm font-semibold tracking-wide text-primary">
              TILTIL ORDER CARE
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Track Your Order
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              After confirming your order, use the provided tracking ID to check
              the current status.
            </p>
          </div>

          <Card className="overflow-hidden rounded border-0 shadow-xl ring-1 shadow-foreground/5 ring-foreground/10">
            <CardHeader className="border-b border-border/70 bg-muted/20">
              <CardTitle className="text-lg">Tracking ID</CardTitle>
              <p className="text-sm text-muted-foreground">
                Copy the tracking ID from your order confirmation and paste it
                here.
              </p>
            </CardHeader>
            <CardContent className="space-y-6 p-5 sm:p-7">
              <form
                onSubmit={submit}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <Input
                  value={trackingId}
                  onChange={(event) => {
                    setTrackingId(event.currentTarget.value)
                    setError(null)
                  }}
                  placeholder="e.g., TIL-261031-ABC123"
                  aria-label="Tracking ID"
                  aria-invalid={Boolean(error)}
                  autoComplete="off"
                  className="h-12 rounded px-4 font-medium tracking-wide uppercase"
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-12 rounded px-6 shadow-sm"
                >
                  {loading ? (
                    "Searching..."
                  ) : (
                    <>
                      <Search />
                      Track Order
                    </>
                  )}
                </Button>
              </form>

              {error && (
                <p
                  role="alert"
                  className="rounded border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              {result && (
                <section
                  aria-live="polite"
                  className="rounded-2xl border border-border/70 bg-background p-4 sm:p-6"
                >
                  <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Tracking ID
                      </p>
                      <p className="mt-1 font-bold tracking-wide">
                        {result.trackingId}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Order Date: {formatOrderDate(result.createdAt)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary">
                      <span className="size-2 rounded-full bg-current" />
                      {statusLabels[result.status]}
                    </span>
                  </div>
                  <TrackingProgress status={result.status} />
                </section>
              )}
            </CardContent>
          </Card>
          <p className="mt-5 text-center text-xs text-muted-foreground">
            Tracking ID not found?{" "}
            <Link
              href="tel:+8801932918558"
              className="font-semibold text-primary hover:underline"
            >
              +880 1932-918558
            </Link>{" "}
            Contact Us
          </p>
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
