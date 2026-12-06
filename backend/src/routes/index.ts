import { Router } from "express";

import unidadMedidaRoutes from "./unidadMedida.routes.js";
import loteRoutes from "./lote.routes.js";
import movimientosRoutes from "./movimientos.routes.js";
import pedidoRoutes from "./pedido.routes.js";

const router = new Router();

router.use("/unidadMedida", unidadMedidaRoutes);
router.use("/lote", loteRoutes);
router.use("/movimientos", movimientosRoutes);
router.use("/pedido", pedidoRoutes);

export default router;
