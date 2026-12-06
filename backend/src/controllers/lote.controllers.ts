import { Request, Response } from "express";

import { listarLotes } from "../models";

import type { Lote } from "../models";

export const listarLotesController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const lotes = await listarLotes();

		res.status(200).json({
			mensaje: "Lotes obtenidos correctamente",
			data: lotes
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener los lotes"
		});
	}
};
