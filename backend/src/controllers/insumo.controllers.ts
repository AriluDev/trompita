import { Request, Response } from "express";

import { listarInsumos, buscarInsumo } from "../models";

export const obtenerInsumosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const insumos = await listarInsumos();

		res.status(200).json({
			mensaje: "Insumos obtenidos correctamente",
			data: insumos
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener insumos"
		});
	}
};

export const obtenerInsumoController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const nombre: string = req.params.nombre;

		const insumo = await buscarInsumo(nombre);

		if (!insumo) {
			res.status(404).json({
				mensaje: "Insumo no encontrado"
			});

			return;
		}
		
		res.status(200).json({
			mensaje: "Insumo encontrado",
			data: insumo
		});

	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: "Error al obtener el insumo"
		});
	}
};
