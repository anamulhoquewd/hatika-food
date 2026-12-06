"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

type FacebookPixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: (...args: unknown[]) => void
  loaded: boolean
  version: string
}

declare global {
  interface Window {
    fbq?: FacebookPixel
  }
}

const pixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID

export function MetaPixel() {
  const pathname = usePathname()
  const previousPathname = useRef<string | null>(null)

  useEffect(() => {
    if (!pixelId) return

    if (!window.fbq) {
      const queue: unknown[][] = []
      const fbq = Object.assign(
        (...args: unknown[]) => {
          if (window.fbq?.callMethod) {
            window.fbq.callMethod(...args)
          } else {
            queue.push(args)
          }
        },
        {
          queue,
          push: (...args: unknown[]) => queue.push(args),
          loaded: true,
          version: "2.0",
        },
      )
      window.fbq = fbq

      const script = document.createElement("script")
      script.async = true
      script.src = "https://connect.facebook.net/en_US/fbevents.js"
      document.head.appendChild(script)

      fbq("init", pixelId)
    }

    if (previousPathname.current !== pathname) {
      window.fbq("track", "PageView")
      previousPathname.current = pathname
    }
  }, [pathname])

  return null
}
