import { Router } from "express";

import unidadMedidaRoutes from "./unidadMedida.routes.js";
import pedidoRoutes from "./pedido.routes.js";

const router = new Router();

router.use("/unidadMedida", unidadMedidaRoutes);
router.use("/pedido", pedidoRoutes);

export default router;
