import { Request, Response } from "express";

import { listarPedidosConRecetas } from "../models";

export const obtenerPedidosConRecetasController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const pedidos = await listarPedidosConRecetas();

		res.status(200).json({
			mensaje: "Pedidos encontrados",
			data: pedidos
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener los pedidos"	
		});
	}
};
