import { Request, Response } from "express";

import { listarRecetasConInsumos } from "../models";

export const obtenerRecetasConInsumosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const recetas = await listarRecetasConInsumos();

		res.status(200).json({
			mensaje: "Recetas encontradas",
			data: recetas
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener las recetas"
		});
	}
};
