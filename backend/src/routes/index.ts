import { Router } from "express";

import unidadMedidaRoutes from "./unidadMedida.routes.js";

const router = new Router();

router.use("/unidadMedida", unidadMedidaRoutes);

export default router;
