import { Request, Response } from "express";

import { listarPedidos, buscarPedidoId } from "../models";

import { crearPedidoService, actualizarPedidoService, eliminarPedidoService } from "../services";

import type { Pedido } from "../models";

export const crearPedidoController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { estado, fechaEntrega} = req.body;

		const pedido: Pedido = { estado, fechaEntrega};

		const nuevoPedido = await crearPedidoService(pedido);

		res.status(201).json({
			mensaje: "Pedido creado",
			data: nuevoPedido 
		});

	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al crear el pedido"
		});
	}
};

export const actualizarPedidoController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);
		const pedido: Partial<Pedido> = req.body;

		if (!Number.isInteger(id) || id <= 0) {
			res.status(400).json({
				mensaje: "ID de pedido inválido"
			});

			return;
		}

		const respuesta = await actualizarPedidoService(id, pedido);

		res.status(200).json({
			mensaje: "Pedidoactualizado correctamente",
			data: respuesta 
		});

	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al tratar de actualizar el pedido"
		});
	}
};

export const eliminarPedidoController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { id } = req.params;

		const respuesta = await eliminarPedidoService(id);

		res.status(200).json({
			mensaje: "Pedido eliminado",
			data: respuesta 
		});

	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: error instanceof Error ? error.message : "Error al tratar de eliminar el pedido"
		});
	}
};

export const listarPedidosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const pedidos = await listarPedidos();

		res.status(200).json({
			mensaje: "Pedidos obtenidos correctamente",
			data: pedidos
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener los pedidos"
		});
	}
};

export const buscarPedidoIdController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id: number = req.params.id;

		const pedido = await buscarPedidoId(id);

		if (!pedido) {
			res.status(404).json({
				mensaje: "Pedido no encontrado"
			});

			return;
		}

		res.status(200).json({
			mensaje: "Pedido encontrado",
			data: pedido
		});
	}	catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al encontrar el pedido"
		});
	}
};
