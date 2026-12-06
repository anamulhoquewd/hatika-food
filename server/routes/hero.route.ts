import { heroController } from "@/server/controllers"
import { authenticate } from "@/server/middleware/auth.middleware"
import { Hono } from "hono"

const heroRoutes = new Hono()

heroRoutes.get("/", (c) => heroController.getSettings(c))
heroRoutes.put("/", authenticate, (c) => heroController.updateSettings(c))

export default heroRoutes
