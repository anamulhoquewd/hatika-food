"use client"

import api from "@/axios/intercepter"
import axios from "axios"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  defaultHeroSettings,
  type HeroSettings,
  type HeroSlide,
} from "@/lib/hero"
import { ImagePlus, Plus, Save, Trash2 } from "lucide-react"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import { toast } from "sonner"

interface HeroSettingsResponse {
  success: boolean
  data: HeroSettings
  message?: string
  error?: { message?: string }
}

async function fetchHeroSettings() {
  const response = await api.get<HeroSettingsResponse>("/hero")
  if (!response.data.success) {
    throw new Error(response.data.message ?? "ব্যানার সেটিংস লোড করা যায়নি।")
  }
  return response.data.data
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<HeroSettingsResponse>(error)) {
    const data = error.response?.data
    if (data?.error?.message) return data.error.message
    if (data?.message) return data.message
    if (error.message) return error.message
  }
  return error instanceof Error ? error.message : "একটি ত্রুটি হয়েছে।"
}

export default function AdminHeroPage() {
  const [settings, setSettings] = useState<HeroSettings>(defaultHeroSettings)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const loadSettings = useCallback(async () => {
    try {
      setSettings(await fetchHeroSettings())
      setLoadError(null)
    } catch (error: unknown) {
      setLoadError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    fetchHeroSettings()
      .then((data) => {
        if (cancelled) return
        setSettings(data)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(getErrorMessage(error))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  function updateSlide(index: number, field: keyof HeroSlide, value: string) {
    setSettings((current) => ({
      ...current,
      slides: current.slides.map((slide, slideIndex) =>
        slideIndex === index ? { ...slide, [field]: value } : slide
      ),
    }))
  }

  function updateFeatureImage(field: keyof HeroSlide, value: string) {
    setSettings((current) => ({
      ...current,
      featureImage: { ...current.featureImage, [field]: value },
    }))
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      const response = await api.put<HeroSettingsResponse>("/hero", settings)
      if (!response.data.success) {
        throw new Error(response.data.message ?? "ব্যানার সেটিংস সংরক্ষণ করা যায়নি।")
      }
      setSettings(response.data.data)
      toast.success("হিরো ব্যানার আপডেট করা হয়েছে।")
    } catch (error: unknown) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7 pb-10">
      <header>
        <p className="mb-2 text-sm font-medium tracking-wide text-primary">
          স্টোর ম্যানেজমেন্ট
        </p>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          হিরো ব্যানার
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          হোমপেজের ব্যানার ছবি, বিকল্প লেখা এবং ক্লিক করলে কোথায় যাবে তা পরিচালনা করুন।
        </p>
      </header>

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          ব্যানার সেটিংস লোড হচ্ছে…
        </p>
      ) : loadError ? (
        <div className="rounded-xl border border-destructive/30 p-6 text-center">
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setLoading(true)
              setLoadError(null)
              void loadSettings()
            }}
          >
            আবার চেষ্টা করুন
          </Button>
        </div>
      ) : (
        <form className="space-y-6" onSubmit={saveSettings}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/70">
              <div>
                <CardTitle>স্লাইডার ব্যানার</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  সর্বোচ্চ ১০টি স্লাইড যোগ করতে পারবেন।
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={settings.slides.length >= 10}
                onClick={() =>
                  setSettings((current) => ({
                    ...current,
                    slides: [
                      ...current.slides,
                      { src: "", alt: "", href: "" },
                    ],
                  }))
                }
              >
                <Plus />
                স্লাইড যোগ
              </Button>
            </CardHeader>
            <CardContent className="space-y-5 pt-5">
              {settings.slides.map((slide, index) => (
                <fieldset
                  key={index}
                  className="space-y-4 rounded-xl border border-border/70 p-4"
                >
                  <legend className="px-1 font-semibold">
                    স্লাইড {index + 1}
                  </legend>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={settings.slides.length <= 1}
                      aria-label={`স্লাইড ${index + 1} মুছুন`}
                      onClick={() =>
                        setSettings((current) => ({
                          ...current,
                          slides: current.slides.filter(
                            (_, slideIndex) => slideIndex !== index
                          ),
                        }))
                      }
                    >
                      <Trash2 />
                      মুছুন
                    </Button>
                  </div>
                  <label className="block space-y-1.5 text-sm font-medium">
                    ব্যানার ছবির URL
                    <Input
                      type="url"
                      required
                      value={slide.src}
                      onChange={(event) =>
                        updateSlide(index, "src", event.target.value)
                      }
                      placeholder="https://example.com/banner.jpg"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium">
                    কোথায় যাবে (URL বা /products/slug)
                    <Input
                      required
                      value={slide.href}
                      onChange={(event) =>
                        updateSlide(index, "href", event.target.value)
                      }
                      placeholder="/products/hatika-honey-box"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium">
                    ছবির বিকল্প লেখা
                    <Input
                      required
                      value={slide.alt}
                      onChange={(event) =>
                        updateSlide(index, "alt", event.target.value)
                      }
                    />
                  </label>
                </fieldset>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border/70">
              <CardTitle className="flex items-center gap-2">
                <ImagePlus className="size-5 text-primary" />
                পাশের ফিচার ব্যানার
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <label className="block space-y-1.5 text-sm font-medium">
                ছবির URL
                <Input
                  type="url"
                  required
                  value={settings.featureImage.src}
                  onChange={(event) =>
                    updateFeatureImage("src", event.target.value)
                  }
                  placeholder="https://example.com/feature.jpg"
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                কোথায় যাবে (URL বা /products/slug)
                <Input
                  required
                  value={settings.featureImage.href}
                  onChange={(event) =>
                    updateFeatureImage("href", event.target.value)
                  }
                  placeholder="/products/hatika-honey-box"
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                ছবির বিকল্প লেখা
                <Input
                  required
                  value={settings.featureImage.alt}
                  onChange={(event) =>
                    updateFeatureImage("alt", event.target.value)
                  }
                />
              </label>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={saving}>
              <Save />
              {saving ? "সংরক্ষণ হচ্ছে…" : "পরিবর্তন সংরক্ষণ"}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
