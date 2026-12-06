import { Request, Response } from "express";

import { listarMovimientos, listarMovimientosLote } from "../models";

import type { Movimiento } from "../models";

export const listarMovimientosController = async (req: Request, res: Response): Promise<void> => {
	try {
		const movimientos = await listarMovimientos();

		res.status(200).json({
			mensaje: "Movimientos obtenidos correctamente",
			data: movimientos
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener los movimientos"
		});
	}
};
