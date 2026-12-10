import { Request, Response } from "express";

import { listarRecetasConInsumos, buscarRecetaConInsumos } from "../models";

import { crearRecetaConInsumosService, actualizarRecetaConInsumosService, eliminarRecetaConInsumosService } from "../services";

import type { RecetaInsumo } from "../models";

import type { RecetaInsumoDTO } from "../dtos/recetaInsumo.dtos.js";

export const crearRecetaConInsumosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const { nombre, rendimiento, insumos } = req.body;

		const recetaConInsumos: RecetaInsumoDTO = { nombre, rendimiento, insumos };

		const nuevaRecetaConInsumos = await crearRecetaConInsumosService(recetaConInsumos); 

		res.status(201).json({
			mensaje: "Receta con insumos creada correctamente",
			data: nuevaRecetaConInsumos
		});

	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al crear la receta con sus insumos"
		});
	}
};

export const actualizarRecetaConInsumosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);

		const receta: Partial<RecetaInsumoDTO> = req.body;

		if (!Number.isInteger(id) || id <= 0) {
			res.status(400).json({
				mensaje: "ID de receta inválido"
			});

			return;
		}

		const respuesta = await actualizarRecetaConInsumosService(id, receta);

		res.status(200).json({
			mensaje: "Receta actualizada correctamente",
			data: respuesta
		});

	} catch (error) {
		console.error(error);

		res.status(400).json({
			mensaje: error instanceof Error ? error.message : "Error al actualizar la receta"
		});
	}
};

export const eliminarRecetaConInsumosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);

		if (!Number.isInteger(id) || id <= 0) {
			res.status(400).json({
				mensaje: "ID de receta inválido"
			});

			return;
		}

		const respuesta = await eliminarRecetaConInsumosService(id);

		res.status(200).json({
			mensaje: "Receta eliminada correctamente",
			data: respuesta
		});

	} catch (error) {
		console.error(error);

		res.status(404).json({
			mensaje: error instanceof Error ? error.message : "Error al eliminar la receta"
		});
	}
};

export const obtenerRecetasConInsumosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const recetas = await listarRecetasConInsumos();

		res.status(200).json({
			mensaje: "Recetas encontradas",
			data: recetas
		});

	} catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al obtener las recetas"
		});
	}
};

export const buscarRecetaConInsumosController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id = Number(req.params.id);

		if (!Number.isInteger(id) || id <= 0) {
			res.status(400).json({
				mensaje: "ID de receta inválido"
			});

			return;
		}

		const receta = await buscarRecetaConInsumos(id);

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

		res.status(500).json({
			mensaje: "Error al buscar la receta"
		});
	}
};
