import { Hono } from "hono"
import { authenticate } from "../middleware/auth.middleware"
import { productController } from "./../controllers/index"

const productRoutes = new Hono()

productRoutes.post("/register", authenticate, (c) =>
  productController.register(c)
)

productRoutes.get("/", (c) => productController.getProducts(c))

productRoutes.get("/:productId", authenticate, (c) =>
  productController.getProduct(c)
)

productRoutes.get("/slug/:id", (c) => productController.getProductBySlug(c))

productRoutes.patch("/:productId", authenticate, (c) =>
  productController.updateProduct(c)
)

productRoutes.patch("/:productId/images", authenticate, (c) =>
  productController.updateImages(c)
)

productRoutes.delete("/:productId", authenticate, (c) =>
  productController.deleteProduct(c)
)

export default productRoutes
