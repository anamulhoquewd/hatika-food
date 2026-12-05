import { IProduct, IImage } from "@/interfaces"
import mongoose from "mongoose"

export const ImageSchema: mongoose.Schema<IImage> = new mongoose.Schema(
  {
    alt: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    key: { type: String, required: false, trim: true },
    position: { type: Number, required: false, min: 0, default: 0 },
  },
  { _id: false },
);

const productSchema: mongoose.Schema<IProduct> = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: false, trim: true },
    keyFeatures: [{ type: String, trim: true }],
    ingredients: [{ type: String, trim: true }],

    // common/primary images
    images: [{ type: ImageSchema, required: true }],

    isActive: { type: Boolean, default: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    price: { type: Number, required: true, min: 0 },
    prevPrice: { type: Number, required: false, min: 0 },
    weight: { type: String, trim: true },
    category: {
      type: String,
      enum: ["nuts", "honey", "ghee", "seeds", "spices", "organic", "gur"],
      default: "organic",
    },
  },
  { timestamps: true }
)

// Make sure virtuals show up in API responses:
productSchema.set("toJSON", { virtuals: true })

// --- Indexes for actual query patterns (this is what fixes slow listing) ---
productSchema.index({ isActive: 1, createdAt: -1 })
productSchema.index({ isActive: 1, price: 1 })
productSchema.index({ title: "text", description: "text" })
// ------------------------------------------------------------------------

const Product = mongoose.models.Product || mongoose.model("Product", productSchema)
export default Product
