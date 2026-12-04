import { Header } from '@/components/site-shell'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Home } from 'lucide-react'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header solid />
      <main className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-8 px-5 pt-28 pb-20 text-center lg:flex-row lg:gap-16 lg:px-8 lg:text-left">
        <div className="order-2 max-w-xl lg:order-1">
          <p className="text-sm font-bold tracking-[0.2em] text-primary uppercase">
            ওহো, পথ হারিয়েছেন?
          </p>
          <h1 className="mt-4 text-6xl font-semibold tracking-tight md:text-8xl">
            404
          </h1>
          <p className="mt-5 text-xl leading-8 text-muted-foreground">
            এই পাতাটি খুঁজে পাওয়া গেল না। তবে আপনার পছন্দের স্বাস্থ্যকর
            খাবারগুলো ঠিকই অপেক্ষা করছে।
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Button className="rounded-full">
              <Link href="/" className="flex items-center gap-2">
                <Home data-icon="inline-start" />
                হোমে ফিরুন
              </Link>
            </Button>
            <Button variant="outline" className="rounded-full">
              <Link href="/products" className="flex items-center gap-2">
                <ArrowLeft data-icon="inline-start" />
                সব পণ্য
              </Link>
            </Button>
          </div>
        </div>
        <div className="order-1 w-full max-w-lg lg:order-2">
          <img
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/404%20Error-bro-uGwYaWsARq0jxIgKmx9hmX8gGhNeGb.png"
            alt="404 পেজ পাওয়া যায়নি"
            className="mx-auto max-h-112 w-full object-contain"
          />
        </div>
      </main>
    </div>
  )
}
