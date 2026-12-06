import { listarPedidos, buscarPedidoId, agregarPedido, quitarPedido, Estados } from "../models";

import type { Pedido } from "../models";

export const crearPedidoService = async (pedido: Pedido): Promise<Pedido> => {
	const pedidoNormalizado: Pedido = {
		...pedido,
		estado: pedido.estado.trim(),
		fechaEntrega: pedido.fechaEntrega.trim()
	};

	const estados: string[] = Object.values(Estados);

	const validarEstado = (estado: string): boolean => {
		return estados.includes(estado);
	};

	const validarFechaEntrega = (fecha: string): boolean => {
		const fechaActual = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });

		return fecha >= fechaActual;
	};

	if (
		!pedidoNormalizado.estado?.trim() ||
		!pedidoNormalizado.fechaEntrega?.trim()
	) { throw new Error("Todos los campos son obligatorios"); }

	if (!validarEstado(pedidoNormalizado.estado)) { throw new Error(`"${pedidoNormalizado.estado}" no es un estado válido`); }
	
	if (!validarFechaEntrega(pedidoNormalizado.fechaEntrega)) {
		throw new Error("La fecha de entrega no puede ser menor a la fecha actual");
	}

	return await agregarPedido(pedidoNormalizado);
};
