import { Request, Response } from "express";

import {
    crearLoteService,
    listarLotesService,
    buscarLoteService,
    actualizarLoteService,
    eliminarLoteService
} from "../services";

import type { Lote } from "../models";


// CREAR LOTE

export const crearLoteController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const lote: Lote = req.body;

        const nuevoLote = await crearLoteService(lote);

        res.status(201).json({
            mensaje: "Lote creado correctamente",
            data: nuevoLote
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al crear el lote"
        });
    }
};


// LISTAR LOTES

export const listarLotesController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const lotes = await listarLotesService();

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


// BUSCAR LOTE

export const buscarLoteController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: "ID de lote inválido"
            });

            return;
        }

        const lote = await buscarLoteService(id);

        res.status(200).json({
            mensaje: "Lote encontrado",
            data: lote
        });

    } catch (error) {

        console.error(error);

        res.status(404).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al buscar el lote"
        });
    }
};


// ACTUALIZAR LOTE

export const actualizarLoteController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: "ID de lote inválido"
            });

            return;
        }

        const lote: Partial<Lote> = req.body;

        const respuesta = await actualizarLoteService(id, lote);

        res.status(200).json({
            mensaje: "Lote actualizado correctamente",
            data: respuesta
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al actualizar el lote"
        });
    }
};


// ELIMINAR LOTE

export const eliminarLoteController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: "ID de lote inválido"
            });

            return;
        }

        const respuesta = await eliminarLoteService(id);

        res.status(200).json({
            mensaje: "Lote eliminado correctamente",
            data: respuesta
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al eliminar el lote"
        });
    }
};
