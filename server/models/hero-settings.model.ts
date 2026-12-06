import type { HeroSettings } from "@/lib/hero"
import mongoose from "mongoose"

const heroSlideSchema = new mongoose.Schema(
  {
    src: { type: String, required: true, trim: true },
    alt: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
  },
  { _id: false }
)

const heroSettingsSchema = new mongoose.Schema<HeroSettings & { _id: string }>(
  {
    _id: { type: String, default: "homepage-hero" },
    slides: { type: [heroSlideSchema], required: true },
    featureImage: { type: heroSlideSchema, required: true },
  },
  { timestamps: true }
)

const HeroSettingsModel =
  mongoose.models.HeroSettings ||
  mongoose.model("HeroSettings", heroSettingsSchema)

export default HeroSettingsModel
