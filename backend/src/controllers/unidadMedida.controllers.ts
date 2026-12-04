import { Request, Response } from "express";

import { listarUnidadesMedida, listarUnidadMedidaId } from "../models";

export const obtenerUnidadesMedida = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const unidadMedida = await listarUnidadesMedida();

		res.status(200).json({
			mensaje: "Unidades de medida obtenidas correctamente",
			data: unidadMedida 
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener las unidades de medida"
		});
	}
};

export const obtenerUnidadMedidaId = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { id } = req.params;

		const unidadMedida = await listarUnidadMedidaId(Number(id));

		if (!unidadMedida) {
			res.status(404).json({
				mensaje: "Unidad de medida no encontrada"
			});

			return;
		}

		res.status(200).json({
			mensaje: "Unidad de medida encontrada",
			data: unidadMedida
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al encontrar la unidad de medida"
		});
	}
};
