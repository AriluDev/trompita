import { Request, Response } from "express";

import { listarUnidadesMedida, buscarUnidadMedida } from "../models";
import { crearUnidadMedida, eliminarUnidadMedida, actualizarUnidadMedidaService } from "../services";

import type { UnidadMedida } from "../models";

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

export const obtenerUnidadMedida = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);

		if (!Number.isInteger(id) || id <= 0) {
    	res.status(400).json({
        	mensaje: "ID de unidad de medida inválido"
    	});
    	return;
		}

		const unidadMedida = await buscarUnidadMedida(id);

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

export const crearUnidadMedidaController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { nombre, simbolo } = req.body;

		const unidadMedida: UnidadMedida = { nombre, simbolo };

		const nuevaUnidadMedida = await crearUnidadMedida(unidadMedida);

		res.status(201).json({
			mensaje: "Unidad de medida creada",
			data: nuevaUnidadMedida
		});
	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al crear la unidad de medida"
		});
	}
};

export const eliminarUnidadMedidaController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);

		if (!Number.isInteger(id) || id <= 0) {
    		res.status(400).json({
        		mensaje: "ID de unidad de medida inválido"
    		});
    		return;
		}

		const respuesta = await eliminarUnidadMedida(id);
		
		res.status(200).json({
			mensaje: "Unidad de medida eliminada",
			data: respuesta
		});
	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: error instanceof Error ? error.message : "Error al tratar de eliminar la unidad de medida"
		});
	}
};

export const actualizarUnidadMedidaController = async (
	req: Request,
	res: Response
): Promise<void> => {
  try {
  	const id = Number(req.params.id);
    const unidadMedida: Partial<UnidadMedida> = req.body;

    if (!Number.isInteger(id) || id <= 0) {
    	res.status(400).json({
      	mensaje: "ID de unidadMedida inválido"
    	});
     
    	return;
    }

    const respuesta = await actualizarUnidadMedidaService(id, unidadMedida);

    res.status(200).json({
    	mensaje: "UnidadMedida actualizada correctamente",
      data: respuesta
    });

  } catch (error) {
  	console.error(error);

    res.status(400).json({
    	mensaje: error instanceof Error ? error.message : "Error al tratar de actualizar la unidad de medida"
    });
  }	
};
