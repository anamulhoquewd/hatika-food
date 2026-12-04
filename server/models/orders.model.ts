import mongoose from "mongoose"

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, trim: true, unique: true, sparse: true },
    trackingId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      sparse: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, trim: true },
    },
    address: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    note: { type: String, trim: true },
    items: { type: [orderItemSchema], required: true },
    paymentMethod: {
      type: String,
      enum: ["cod"],
      required: true,
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["due", "paid", "refunded"],
      required: true,
      default: "due",
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      required: true,
      default: "pending",
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
)

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema)
export default Order
