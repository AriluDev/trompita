import { Request, Response } from "express";

import { listarRecetas } from "../models";

export const obtenerRecetasController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const recetas = await listarRecetas();

		res.status(200).json({
			mensaje: "Recetas obtenidas correctamente",
			data: recetas
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener recetas"
		});
	}
};
