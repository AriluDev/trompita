import { Request, Response } from "express";

import { listarLotes, buscarLote } from "../models";

import { crearLoteService, actualizarLoteService, eliminarLoteService } from "../services";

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

export const buscarLoteController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const codigo: string = req.params.codigo;

		const lote = await buscarLote(codigo);

		if (!lote) {
			res.status(404).json({
				mensaje: "Lote no encontrado"
			});
		
			return;
		}
		
		res.status(200).json({
			mensaje: "Lote encontrado",
			data: lote
		});

	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: "Error al buscar el lote"
		});
	}
};

export const eliminarLoteController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { id } = req.params;

		const respuesta = await eliminarLoteService(id);

		res.status(200).json({
			mensaje: "Lote eliminado",
			data: respuesta
		});
	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: error instanceof Error ? error.message : "Error al tratar de eliminar el lote"
		});
	}
};

export const actualizarLoteController = async (
	req: Request,
	res: Response
): Promise<void> => {
  try {
  	const id = Number(req.params.id);
    const lote: Partial<Lote> = req.body;

    if (!Number.isInteger(id) || id <= 0) {
    	res.status(400).json({
      	mensaje: "ID de lote inválido"
    	});
     
    	return;
    }

    const respuesta = await actualizarLoteService(id, lote);

    res.status(200).json({
    	mensaje: "Lote actualizado correctamente",
      data: respuesta
    });

  } catch (error) {
  	console.error(error);

    res.status(400).json({
    	mensaje: error instanceof Error ? error.message : "Error al tratar de actualizar el lote"
    });
  }	
};
