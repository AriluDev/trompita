import { Request, Response } from "express";

import {
    crearMovimientoService,
    listarMovimientosService,
    listarMovimientosLoteService
} from "../services";

import type { Movimiento } from "../models";


// CREAR MOVIMIENTO

export const crearMovimientoController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const movimiento: Movimiento = req.body;

        const nuevoMovimiento = await crearMovimientoService(movimiento);

        res.status(201).json({
            mensaje: "Movimiento registrado correctamente",
            data: nuevoMovimiento
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al registrar el movimiento"
        });
    }
};


// LISTAR MOVIMIENTOS

export const listarMovimientosController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const movimientos = await listarMovimientosService();

        res.status(200).json({
            mensaje: "Movimientos obtenidos correctamente",
            data: movimientos
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los movimientos"
        });
    }
};


// LISTAR MOVIMIENTOS DE UN LOTE

export const listarMovimientosLoteController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const idLote = Number(req.params.idLote);

        if (!Number.isInteger(idLote) || idLote <= 0) {
            res.status(400).json({
                mensaje: "ID de lote inválido"
            });

            return;
        }

        const movimientos = await listarMovimientosLoteService(idLote);

        res.status(200).json({
            mensaje: "Movimientos del lote obtenidos correctamente",
            data: movimientos
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al obtener los movimientos del lote"
        });
    }
};
