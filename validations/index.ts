import { z } from "@hono/zod-openapi"

// ==================== ENUMS ====================
export enum PaymentStatus {
  PAID = "paid",
  PARTIAL = "partial",
  DUE = "due",
  REFUNDED = "refunded",
}
export enum PaymentMethod {
  COD = "cod",
  ONLINE = "online",
}

// ==================== ZOD SCHEMAS ====================

// Bangladesh phone regex (local format like 017xxxxxxxx)
export const BDPhoneRegex = /^01[3-9]\d{8}$/

// Image validation (matches your ImageSchema)
export const imageZ = z.object({
  alt: z.string().min(1, "Image alt text required").trim(),
  url: z.string().url("Invalid image URL").trim(),
})
export const mongoZ = z
  .any()
  .transform((val) => {
    if (
      typeof val === "object" &&
      val !== null &&
      "_bsontype" in val &&
      val._bsontype === "ObjectId" &&
      "toHexString" in val &&
      typeof val.toHexString === "function"
    ) {
      return val.toHexString()
    }

    return val
  })
  .refine((val) => typeof val === "string" && /^[0-9A-Fa-f]{24}$/.test(val), {
    message: "Invalid MongoDB User ID format",
  })

// User Schema
export const userCreateZ = z.object({
  _id: mongoZ.optional(),
  name: z.string().min(2).max(50).trim(),
  email: z.email(),
  phone: z
    .string()
    .regex(BDPhoneRegex, "Invalid BD phone number (e.g. 019XXXXXXXX)")
    .trim(),
  role: z
    .string()
    .transform((val) => val.trim().toLowerCase())
    .optional(),
  avatar: imageZ.optional(),
  password: z.string().min(8).max(20),
  lastLogin: z.coerce.date().optional(),
  refreshTokens: z.array(z.string()).optional(),
  passwordResetToken: z.string().nullable().optional(),
  ResetTokenExpires: z.coerce.date().optional(),

  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
})

export type UserCreateInput = z.infer<typeof userCreateZ>

// If you want a separate update  where fields can be optional:
export const userUpdateZ = userCreateZ.partial().refine(
  (data) => {
    // ensure at least one field present on update
    return Object.keys(data).length > 0
  },
  { message: "At least one field must be provided for update" }
)

export type UserUpdateInput = z.infer<typeof userUpdateZ>

// message schema
export const messageCreateZ = z.object({
  name: z.string().min(2).max(50).trim(),
  email: z.email(),
  phone: z
    .string()
    .regex(BDPhoneRegex, "Invalid BD phone number (e.g. 019XXXXXXXX)")
    .trim(),
  subject: z.string().min(2).max(100).trim(),
  message: z.string().min(5).max(1000).trim(),
})

export const messageUpdateZ = messageCreateZ.partial().refine(
  (data) => {
    // ensure at least one field present on update
    return Object.keys(data).length > 0
  },
  { message: "At least one field must be provided for update" }
)
export type MessageUpdateInput = z.infer<typeof messageUpdateZ>

export type MessageCreateInput = z.infer<typeof messageCreateZ>

// change password
export const changePasswordZ = z
  .object({
    currentPassword: z.string().min(8).max(20),
    newPassword: z.string().min(8).max(20),
    confirmPassword: z.string().min(8).max(20),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export type ChangePassword = z.infer<typeof changePasswordZ>

export const loginZ = z
  .object({
    email: z.preprocess(
      (val) => (val === "" ? undefined : val),
      z.string().email("Invalid email address").trim().toLowerCase().optional()
    ),
    phone: z
      .string()
      .regex(BDPhoneRegex, "Invalid BD phone number (e.g. 019XXXXXXXX)")
      .trim()
      .optional(),
    password: z.string().min(8).max(20),
  })
  .refine((data) => data.email || data.phone, {
    message: "Either email or phone is required",
    path: ["email"], // Can also use "phone" or leave empty
  })

//  Validate the ID (MongoDB ObjectId format)
export const mongoIdZ = z.object({
  _id: mongoZ,
})

export const passwordResetZ = z.object({
  password: z.string().min(8).max(20),
})

export const resetTokenZ = z.object({
  resetToken: z.string().length(64, "Invalid reset token format"),
})

export const querySchemaZ = z.object({
  sortBy: z.enum(["createdAt", "updatedAt", "name", "email"]).optional(),
  sortType: z.enum(["asc", "desc"]).optional().default("asc"),
})

export const imageFileSchema = z.object({
  file: z
    .file()
    .mime(["image/jpeg", "image/png", "image/webp"], {
      message: "Only jpeg, png, or webp images are allowed",
    })
    .max(5 * 1024 * 1024, { message: "Each image must be under 5MB" }),
  position: z.number().int().min(0, "Position must be a non-negative integer"),
  alt: z.string().min(1, "Image alt text required").trim(),
})

export const imagesSchema = z
  .array(imageFileSchema)
  .nonempty({ message: "At least one file is required" })

export const optionalImagesSchema = z
  .array(imageFileSchema)
  .optional()
  .default([])

export const productCategoryZ = z.enum([
  "nuts",
  "honey",
  "ghee",
  "seeds",
  "spices",
  "organic",
  "gur",
])
export type ProductCategory = z.infer<typeof productCategoryZ>

export const productDetailsZ = z.object({
  title: z.string().min(1, "title is required"),
  slug: z
    .string()
    .regex(
      /^[\p{L}\p{N}\u0980-\u09FF]+(?:-[\p{L}\p{N}\u0980-\u09FF]+)*$/u,
      "slug must be kebab-case"
    ),
  description: z.string().max(1000).optional(),
  keyFeatures: z.array(z.string().min(1)).optional(),
  ingredients: z.array(z.string().optional()),
  isActive: z.boolean().default(true),
  stock: z.coerce.number().int().min(0).default(0),
  price: z.coerce.number().min(0, "price must be non-negative"),
  prevPrice: z.coerce.number().min(0).optional(),
  weight: z.string().trim().optional(),
  category: productCategoryZ,
})

export const productSchemaZ = productDetailsZ.extend({
  images: imagesSchema,
})
export type ProductDetails = z.infer<typeof productDetailsZ>

// If you want a separate update schema where fields can be optional:
export const productUpdateZ = productDetailsZ.partial().refine(
  (data) => {
    // ensure at least one field present on update
    return Object.keys(data).length > 0
  },
  { message: "At least one field must be provided for update" }
)

export type ProductCreateInput = z.input<typeof productSchemaZ>
export type ProductCreateOutput = z.output<typeof productSchemaZ>

export const updateProductImagesZ = z.object({
  images: optionalImagesSchema,
  deleteImageUrls: z.array(z.string()).optional().default([]),
  reorderedImageUrls: z.array(z.string()).optional().default([]),
})

export type IUpdateProductImage = z.input<typeof updateProductImagesZ>

// ==================== TYPESCRIPT TYPES/INTERFACES ====================

export type TMongoId = z.infer<typeof mongoZ>
export type TLogin = z.infer<typeof loginZ>
export type TChangePassword = z.infer<typeof changePasswordZ>
export type IUser = z.infer<typeof userCreateZ> & {
  matchPassword: (password: string) => Promise<boolean>
  generateResetPasswordToken: (expMinutes?: number) => string
  passwordResetToken: string | null
  passwordResetExpires: Date | null
  refreshTokens: string[]
  password: string
}
export type IUpdateUser = z.infer<typeof userUpdateZ>
export type IImage = z.infer<typeof imageZ>

export const orderCreateZ = z
  .object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().regex(BDPhoneRegex),
    email: z.email().optional(),
    address: z.string().trim().min(8).max(500),
    district: z.string().trim().min(1).max(100),
    note: z.string().trim().max(500).optional(),
    paymentMethod: z.literal(PaymentMethod.COD),
    items: z
      .array(
        z.object({
          productId: z
            .string()
            .regex(/^[a-f\d]{24}$/i)
            .transform((productId) => productId.toLowerCase()),
          expectedPrice: z.number().min(0),
          quantity: z.number().int().min(1),
        })
      )
      .min(1),
  })
  .superRefine((order, context) => {
    const productIds = order.items.map((item) => item.productId)
    if (new Set(productIds).size !== productIds.length) {
      context.addIssue({
        code: "custom",
        message: "Duplicate products are not allowed",
        path: ["items"],
      })
    }
  })

export type OrderCreateInput = z.infer<typeof orderCreateZ>

// ==================== ZOD SCHEMAS FOR FRONTEND ====================
export const signInZ = z.object({
  email: z
    .string()
    .refine(
      (value) =>
        BDPhoneRegex.test(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      {
        message: "Must be a valid email or 11-digit phone number",
      }
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(20, "Password cannot exceed 20 characters"),
})

export type ISignIn = z.infer<typeof signInZ>

export const resetPasswordZ = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(20, "Password cannot exceed 20 characters"),
    confirmPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(20, "Password cannot exceed 20 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export type IResetPassword = z.infer<typeof resetPasswordZ>

export const forgotPasswordZ = z.object({
  email: z.email({ message: "Please enter a valid email address." }),
})

export type IForgotPassowrd = z.infer<typeof forgotPasswordZ>

const heroUrlZ = z
  .url()
  .trim()
  .refine((value) => ["http:", "https:"].includes(new URL(value).protocol), {
    message: "URL must use HTTP or HTTPS",
  })

const heroHrefZ = z
  .string()
  .trim()
  .min(1, "A destination link is required")
  .max(2048)
  .refine(
    (value) =>
      (value.startsWith("/") &&
        !value.startsWith("//") &&
        !value.includes("\\")) ||
      (() => {
        try {
          return ["http:", "https:"].includes(new URL(value).protocol)
        } catch {
          return false
        }
      })(),
    { message: "Destination must be a relative path or HTTP(S) URL" }
  )

const heroSlideZ = z.object({
  src: heroUrlZ,
  alt: z.string().trim().min(1, "Alt text is required").max(200),
  href: heroHrefZ,
})

export const heroSettingsZ = z.object({
  slides: z.array(heroSlideZ).min(1, "At least one slide is required").max(10),
  featureImage: heroSlideZ,
})

export type HeroSettingsInput = z.infer<typeof heroSettingsZ>
