import { Request, Response } from "express";

import { listarInsumos, buscarInsumo } from "../models";
import { crearInsumoService, actualizarInsumoService, eliminarInsumoService } from "../services";

import type { Insumo } from "../models";

export const crearInsumoController = async (
	req: Request,
	res: Response,
): Promise<void> => {
	try {
		const insumo: Insumo = req.body; 

		const nuevoInsumo = await crearInsumoService(insumo);

		res.status(201).json({
			mensaje: "Insumo creado correctamente",
			data: nuevoInsumo
		});
	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al crear el insumo"	
		});
	}
};

export const actualizarInsumoController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
  	const id = Number(req.params.id);
    const insumo: Partial<Insumo> = req.body;

    if (!Number.isInteger(id) || id <= 0) {
    	res.status(400).json({
      	mensaje: "ID de insumo inválido"
    	});
     	
     	return;
    }

    const respuesta = await actualizarInsumoService(id, insumo);

    res.status(200).json({
    	mensaje: "Insumo actualizado correctamente",
      data: respuesta
    });

  } catch (error) {
  	console.error(error);

    	res.status(400).json({
      	mensaje: error instanceof Error ? error.message : "Error al tratar de actualizar el insumo"
      });
  }
};

export const eliminarInsumoController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const nombre = req.params.nombre;

		if (typeof nombre !== "string") {
      res.status(400).json({
        mensaje: "Nombre de insumo inválido"
      });
      return;
    }

		const respuesta = await eliminarInsumoService(nombre);

		res.status(200).json({
			mensaje: "Insumo eliminado",
			data: respuesta
		});
	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: error instanceof Error ? error.message : "Error al tratar de eliminar el insumo"
		});
	}
};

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
		const nombre = req.params.nombre;

		if (typeof nombre !== "string") {
      res.status(400).json({
        mensaje: "Nombre de insumo inválido"
      });
      return;
    }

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
