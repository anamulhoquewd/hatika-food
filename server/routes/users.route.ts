import { Hono } from "hono"
import { authenticate } from "../middleware/auth.middleware"
import { userController } from "./../controllers/index"

const userRoutes = new Hono()

userRoutes.post("/register", authenticate, (c) => userController.register(c))

// userRoutes.post("/upload-avatar", authenticatedUser, (c) =>
//   userController.changeAvatar(c)
// );

userRoutes.get("/", authenticate, (c) => userController.getUsers(c))

// userRoutes.patch("/by-admin/:_id", authenticate, (c) =>
//   userController.updateUser(c)
// );

userRoutes.get("/me", authenticate, (c) => userController.getMe(c))

// userRoutes.patch("/me/addresses/:addressId", authenticatedUser, (c) =>
//   userController.updateAddress(c),
// );

// userRoutes.delete("/me/addresses/:addressId", authenticatedUser, (c) =>
//   userController.deleteAddress(c),
// );

userRoutes.delete("/:_id", authenticate, (c) => userController.deleteUser(c))

userRoutes.patch("/:_id", authenticate, (c) => userController.updateProfile(c))

// userRoutes.get("/:_id", authenticate, (c) => userController.getUser(c));

userRoutes.patch("/change-password", authenticate, (c) =>
  userController.changePassword(c)
)

userRoutes.patch("/reset-password/:resetToken", (c) =>
  userController.resetPassword(c)
)

userRoutes.post("/forgot-password", (c) => userController.forgotPassword(c))

userRoutes.post("/log-in", (c) => userController.login(c))

userRoutes.post("/log-out", authenticate, (c) => userController.logout(c))

export default userRoutes
