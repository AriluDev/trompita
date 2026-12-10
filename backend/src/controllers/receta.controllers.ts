import { Request, Response } from "express";

import { listarRecetas, buscarReceta } from "../models";

import { crearRecetaService, actualizarRecetaService, eliminarRecetaService } from "../services";

import type { Receta } from "../models";

export const crearRecetaController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { nombre, rendimiento } = req.body;

		const receta: Receta = { nombre, rendimiento };

		const nuevaReceta = await crearRecetaService(receta);

		res.status(201).json({
			mensaje: "Receta creada",
			data: nuevaReceta
		});

	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al crear la receta"
		});
	}
};

export const actualizarRecetaController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);
		const receta: Partial<Receta> = req.body;

		if (!Number.isInteger(id) || id <= 0) {
			res.status(400).json({
				mensaje: "ID de receta inválido"
			});

			return;
		}

		const respuesta = await actualizarRecetaService(id, receta);

		res.status(200).json({
			mensaje: "Receta actualizada correctamente",
			data: respuesta 
		});

	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al tratar de actualizar la receta"
		});
	}
};

export const eliminarRecetaController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);

		const respuesta = await eliminarRecetaService(id);

		res.status(200).json({
			mensaje: "Receta eliminada",
			data: respuesta 
		});

	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: error instanceof Error ? error.message : "Error al tratar de eliminar la receta"
		});
	}
};

export const obtenerRecetasController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const recetas = await listarRecetas();

		res.status(200).json({
			mensaje: "Recetas obtenidas correctamente",
			data: recetas
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener recetas"
		});
	}
};

export const buscarRecetaController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id: number = Number(req.params.id);

		const receta = await buscarReceta(id);

		if (!receta) {
			res.status(404).json({
				mensaje: "Receta no encontrada"
			});

			return;
		}

		res.status(200).json({
			mensaje: "Receta encontrada",
			data: receta
		});

	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: "Error al buscar la receta"
		});
	}
};
