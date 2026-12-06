import { defaultHeroSettings, type HeroSettings } from "@/lib/hero"
import { heroSettingsZ } from "@/validations"
import { schemaValidationError } from "../errors"
import HeroSettingsModel from "../models/hero-settings.model"

const settingsId = "homepage-hero"

function getErrorDetails(error: unknown) {
  return {
    message:
      error instanceof Error ? error.message : "Unexpected hero settings error",
    stack:
      process.env.NODE_ENV === "production"
        ? null
        : error instanceof Error
          ? error.stack
          : null,
  }
}

export async function getHeroSettings() {
  try {
    const settings = await HeroSettingsModel.findByIdAndUpdate(
      settingsId,
      { $setOnInsert: defaultHeroSettings },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean()

    return {
      success: {
        slides: settings.slides,
        featureImage: settings.featureImage,
      } satisfies HeroSettings,
    }
  } catch (error: unknown) {
    console.error("Get Hero Settings Error:", error)
    return { serverError: getErrorDetails(error) }
  }
}

export async function updateHeroSettings(body: unknown) {
  const parsed = heroSettingsZ.safeParse(body)
  if (!parsed.success) {
    return {
      error: schemaValidationError(parsed.error, "Invalid hero settings"),
    }
  }

  try {
    const settings = await HeroSettingsModel.findByIdAndUpdate(
      settingsId,
      { $set: parsed.data },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).lean()

    return {
      success: {
        slides: settings.slides,
        featureImage: settings.featureImage,
      } satisfies HeroSettings,
    }
  } catch (error: unknown) {
    console.error("Update Hero Settings Error:", error)
    return { serverError: getErrorDetails(error) }
  }
}
