"use client"

import api from "@/axios/intercepter"
import { CartDrawer, Footer, Header } from "@/components/site-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import axios from "axios"
import { MapPin, MessageCircle, Phone, Send } from "lucide-react"
import Link from "next/link"
import { type FormEvent, useState } from "react"
import { toast } from "sonner"

export default function ContactPage() {
  const [sent, setSent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    try {
      const response = await api.post("/messages", {
        name: formData.get("name"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        subject: "Website contact form",
        message: formData.get("message"),
      })

      if (!response.data?.success) {
        throw new Error(response.data?.message ?? "মেসেজ পাঠানো যায়নি।")
      }

      setSent(true)
      toast.success("আপনার মেসেজ পাঠানো হয়েছে")
    } catch (error) {
      const message = axios.isAxiosError<{
        error?: { message?: string }
        message?: string
      }>(error)
        ? (error.response?.data?.error?.message ??
          error.response?.data?.message ??
          error.message)
        : error instanceof Error
          ? error.message
          : "মেসেজ পাঠানো যায়নি। আবার চেষ্টা করুন।"

      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header solid />
      <main className="mx-auto max-w-7xl px-5 pt-36 pb-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-[0.2em] text-primary uppercase">
            যোগাযোগ
          </p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight md:text-6xl">
            কথা বলি?
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">
            পণ্য, অর্ডার বা কাস্টম উপহার নিয়ে যেকোনো প্রশ্নে আমরা আছি আপনার
            পাশে।
          </p>
        </div>
        <div className="mt-14 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <div className="flex flex-col gap-4">
            <Card>
              <CardContent className="flex gap-4 p-6">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Phone />
                </div>
                <div>
                  <p className="font-semibold">ফোন</p>
                  <a
                    href="tel:+8801580965762"
                    className="mt-1 block text-muted-foreground hover:text-primary"
                  >
                    +880 1932-918558
                  </a>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex gap-4 p-6">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <MessageCircle />
                </div>
                <div>
                  <p className="font-semibold">হোয়াটসঅ্যাপ</p>
                  <Link
                    href="https://wa.me/8801580965762"
                    className="mt-1 block text-muted-foreground hover:text-primary"
                  >
                    দ্রুত উত্তর পেতে মেসেজ করুন
                  </Link>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex gap-4 p-6">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <MapPin />
                </div>
                <div>
                  <p className="font-semibold">ঠিকানা</p>
                  <p className="mt-1 text-muted-foreground">ঢাকা, বাংলাদেশ</p>
                </div>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>আপনার মেসেজ পাঠান</CardTitle>
            </CardHeader>
            <CardContent>
              {sent ? (
                <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
                  <div className="flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Send />
                  </div>
                  <h2 className="text-xl font-semibold">
                    মেসেজ পেয়েছি, ধন্যবাদ।
                  </h2>
                  <p className="text-muted-foreground">
                    আমরা খুব শিগগিরই আপনার সাথে যোগাযোগ করব।
                  </p>
                </div>
              ) : (
                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="name">নাম</Label>
                      <Input
                        id="name"
                        name="name"
                        required
                        placeholder="আপনার নাম"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="phone">মোবাইল নাম্বার</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        placeholder="01580965762"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="email">ইমেইল</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="message">মেসেজ</Label>
                    <Textarea
                      id="message"
                      name="message"
                      required
                      placeholder="কীভাবে সাহায্য করতে পারি?"
                      className="min-h-32"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full sm:w-fit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "পাঠানো হচ্ছে..." : "মেসেজ পাঠান"}{" "}
                    <Send data-icon="inline-end" />
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
