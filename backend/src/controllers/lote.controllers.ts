import { Request, Response } from "express";

import { listarLotes } from "../models";

import { crearLoteServices } from "../services";

import type { Lote } from "../models";

export const crearLoteController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { idInsumo, fechaEntrada, fechaVencimiento, cantidadInicial, stockActual, stockMinimo } = req.body;

		const lote: Lote = { idInsumo, fechaEntrada, fechaVencimiento, cantidadInicial, stockActual, stockMinimo };

		const nuevoLote = await crearLoteService(lote);

		res.status(201).json({
			mensaje: "Lote creado",
			data: nuevoLote
		});

	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al crear el lote"
		});
	}
};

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
