import { pool } from "../config/database.js";

import {
    listarPedidos,
    buscarPedidoId,
    agregarPedido,
    quitarPedido,
    buscarPedidoParaActualizar,
    actualizarPedido,
    descontarInventarioPedido,
    Estados
} from "../models";

import type { Pedido } from "../models";


// CREAR PEDIDO

export const crearPedidoService = async (
    pedido: Pedido
): Promise<Pedido> => {

    const fechaEntrega = pedido.fechaEntrega?.trim() ?? "";

    if (!fechaEntrega) {
        throw new Error("Todos los campos son obligatorios");
    }

    const fechaActual = new Date().toLocaleDateString(
        "en-CA",
        { timeZone: "America/Lima" }
    );

    if (fechaEntrega < fechaActual) {
        throw new Error("La fecha de entrega no puede ser menor a la fecha actual");
    }

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const pedidoNormalizado: Pedido = {
            ...pedido,
            estado: Estados.Pendiente,
            fechaEntrega
        };

        const nuevoPedido = await agregarPedido(
            pedidoNormalizado,
            client
        );

        await client.query("COMMIT");

        return nuevoPedido;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};


// LISTAR PEDIDOS

export const listarPedidosService = async (): Promise<Pedido[]> => {
    return await listarPedidos();
};


// ACTUALIZAR PEDIDO

export const actualizarPedidoService = async (
    id: number,
    pedido: Partial<Pedido>
): Promise<Pedido> => {

    if (
        pedido.estado === undefined &&
        pedido.fechaEntrega === undefined
    ) {
        throw new Error("Debes proporcionar al menos un campo para actualizar");
    }

    const estados: string[] = Object.values(Estados);

    if (
        pedido.estado !== undefined &&
        !estados.includes(pedido.estado)
    ) {
        throw new Error(`"${pedido.estado}" no es un estado válido`);
    }

    if (pedido.fechaEntrega !== undefined) {

        pedido.fechaEntrega = pedido.fechaEntrega.trim();

        const fechaActual = new Date().toLocaleDateString(
            "en-CA",
            { timeZone: "America/Lima" }
        );

        if (!pedido.fechaEntrega) {
            throw new Error("La fecha de entrega es obligatoria");
        }

        if (pedido.fechaEntrega < fechaActual) {
            throw new Error("La fecha de entrega no puede ser menor a la fecha actual");
        }
    }

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Bloquear pedido
        const pedidoActual = await buscarPedidoParaActualizar(
            id,
            client
        );

        if (!pedidoActual) {
            throw new Error("Pedido no encontrado");
        }

        // Un pedido terminado no puede cambiar nuevamente de estado
        if (
            pedidoActual.estado === Estados.Terminado &&
            pedido.estado !== undefined &&
            pedido.estado !== Estados.Terminado
        ) {
            throw new Error("No se puede cambiar el estado de un pedido terminado");
        }

        const estadoFinal = pedido.estado ?? pedidoActual.estado;

        // Descontar inventario solamente al pasar a Terminado
        if (
            pedidoActual.estado !== Estados.Terminado &&
            estadoFinal === Estados.Terminado
        ) {

            await descontarInventarioPedido(
                id,
                client
            );
        }

        // Actualizar pedido
        const pedidoActualizado = await actualizarPedido(
            id,
            pedido,
            client
        );

        await client.query("COMMIT");

        return pedidoActualizado;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};


// ELIMINAR PEDIDO

export const eliminarPedidoService = async (
    id: number
): Promise<Pedido> => {

    const pedido = await buscarPedidoId(id);

    if (!pedido) {
        throw new Error("Pedido no encontrado");
    }

    return await quitarPedido(id);
};
