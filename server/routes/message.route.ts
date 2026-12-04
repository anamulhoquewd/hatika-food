import { messageController } from "@/server/controllers"
import { authenticate } from "@/server/middleware/auth.middleware"
import { Hono } from "hono"

const messageRoutes = new Hono()

messageRoutes.post("/", (c) => messageController.createMessage(c))

messageRoutes.get("/", authenticate, (c) => messageController.getMessages(c))

messageRoutes.patch("/:messageId", authenticate, (c) =>
  messageController.updateMessage(c)
)

messageRoutes.delete("/:messageId", authenticate, (c) =>
  messageController.deleteMessage(c)
)

export default messageRoutes
