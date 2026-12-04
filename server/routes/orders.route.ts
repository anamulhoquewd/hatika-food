import { orderController } from "@/server/controllers"
import { authenticate } from "@/server/middleware/auth.middleware"
import { Hono } from "hono"

const orderRoutes = new Hono()

orderRoutes.get("/track/:trackingId", (c) => orderController.trackOrder(c))

orderRoutes.post("/", (c) => orderController.createOrder(c))

orderRoutes.get("/", authenticate, (c) => orderController.getOrders(c))

orderRoutes.get("/:orderId", authenticate, (c) =>
  orderController.getOrderById(c)
)

orderRoutes.patch("/:orderId/status", authenticate, (c) =>
  orderController.updateOrderStatus(c)
)

orderRoutes.delete("/:orderId", authenticate, (c) =>
  orderController.deleteOrder(c)
)

export default orderRoutes
