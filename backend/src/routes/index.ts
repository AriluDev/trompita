import { Router } from "express";

import insumoRoutes from "./insumo.routes.js";
import unidadMedidaRoutes from "./unidadMedida.routes.js";
import loteRoutes from "./lote.routes.js";
import movimientosRoutes from "./movimientos.routes.js";
import pedidoRoutes from "./pedido.routes.js";
import pedidoRecetaRoutes from "./pedidoReceta.routes.js";
import recetaRoutes from "./receta.routes.js";
import recetaInsumoRoutes from "./recetaInsumo.routes.js";

const router = new Router();

router.use("/insumo", insumoRoutes);
router.use("/unidadMedida", unidadMedidaRoutes);
router.use("/lote", loteRoutes);
router.use("/movimientos", movimientosRoutes);
router.use("/pedido", pedidoRoutes);
router.use("/pedidoReceta", pedidoRecetaRoutes);
router.use("/receta", recetaRoutes);
router.use("/recetaInsumo", recetaInsumoRoutes);

export default router;
