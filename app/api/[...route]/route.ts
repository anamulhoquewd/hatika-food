import connectDB from "@/server/config/db"
import { notFoundError } from "@/server/errors"
import productRoutes from "@/server/routes/products.route"
import orderRoutes from "@/server/routes/orders.route"
import userRoutes from "@/server/routes/users.route"
import dotenv from "dotenv"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { logger } from "hono/logger"
import { prettyJSON } from "hono/pretty-json"
import messageRoutes from "@/server/routes/message.route"
import heroRoutes from "@/server/routes/hero.route"
dotenv.config()

const allowedOrigins =
  process.env.ALLOWED_ORIGINS?.split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean) || []

const app = new Hono().basePath("/api/v1")

const databaseConnection = connectDB()
void databaseConnection.catch((error) =>
  console.error("MongoDB connection error:", error)
)
app.use(
  logger(),
  prettyJSON(),
  cors({
    origin: (origin) => {
      if (allowedOrigins.includes(origin.replace(/\/$/, ""))) return origin
      return null
    },
    // origin: "http://localhost:3000",
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
)
// Health check
app.get("/health", (c) => c.text("API is healthy!"))
app.get("/", (c) => {
  const userAgent = c.req.header("User-Agent")
  return c.text(`Your user agent is ${userAgent}`)
})
// User routes
app.route("/users", userRoutes)
// Product routes
app.route("/products", productRoutes)
// Order routes
app.route("/orders", orderRoutes)
// Messages
app.route("/messages", messageRoutes)
// Homepage hero configuration
app.route("/hero", heroRoutes)
// Global Error Handler
app.onError((error, c) => {
  console.error("error: ", error)
  return c.json(
    {
      success: false,
      message: error.message,
      stack: process.env.NODE_ENV === "production" ? null : error.stack,
    },
    500
  )
})
// Not Found Handler
app.notFound((c) => {
  const error = notFoundError(c)
  return error
})

const handler = async (req: Request) => {
  await databaseConnection
  return app.fetch(req)
}

// Named exports for HTTP methods
export const GET = handler
export const POST = handler
export const PUT = handler
export const DELETE = handler
export const PATCH = handler
