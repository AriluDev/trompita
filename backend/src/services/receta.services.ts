import { pool } from "../config/database.js";

import { agregarReceta, actualizarReceta, quitarReceta, listarRecetas, buscarReceta } from "../models";

import type { Receta } from "../models";

// VALIDACIONES REUTILIZABLES
const validarNombre = async (
	nombre: string,
	idExcluir?: number
): Promise<void> => {
	const recetas: Receta[] = await listarRecetas();

	const existe = recetas.some(
		receta =>
			receta.nombre.trim().toLowerCase() === nombre.trim().toLowerCase() &&
			receta.id !== idExcluir
	);

	if (existe) {
		throw new Error("Ya existe una receta con el mismo nombre");
	}
};

const validarRendimiento = async (rendimiento: number): Promise<void> => {
	if (
		!Number.isFinite(rendimiento) ||
		rendimiento <= 0
	) {
		throw new Error("El rendimiento debe ser un número positivo");
	}
};

// SERVICIOS
export const crearRecetaService = async (receta: Receta): Promise<Receta> => {
	const nombre = receta.nombre?.trim() ?? "";
	const rendimiento = Number(receta.rendimiento);

	if (
		!nombre ||
		receta.rendimiento == null
	) {
		throw new Error("Todos los campos son obligatorios");
	}

	if (
		!Number.isFinite(rendimiento) ||
		rendimiento <= 0
	) {
		throw new Error("El rendimiento debe ser un número positivo");
	}

	await validarNombre(nombre);

	const recetaNormalizada: Receta = {
		...receta,
		nombre,
		rendimiento
	};

	const client = await pool.connect();

	try {
  	return await agregarReceta(recetaNormalizada, client);
  } finally {
  	client.release();
  }	
};

export const actualizarRecetaService = async (
	id: number,
	receta: Partial<Receta>
): Promise<Receta> => {
	if (
		receta.nombre === undefined &&
		receta.rendimiento === undefined
	) {
		throw new Error("Debes proporcionar al menos un campo para actualizar");
	}

	const recetaActual = await buscarReceta(id);

	if (!recetaActual) {
		throw new Error("Receta no encontrada");
	}

	const cambios: Partial<Receta> = {};

	if (receta.nombre !== undefined) {
		const nombre = receta.nombre.trim();

		if (!nombre) {
			throw new Error("El nombre de la receta es obligatorio");
		}

		await validarNombre(nombre, id);
		cambios.nombre = nombre;
	}

	if (receta.rendimiento !== undefined) {
		await validarRendimiento(receta.rendimiento);
		cambios.rendimiento = receta.rendimiento;
	}

	return actualizarReceta(id, cambios);
};

export const eliminarRecetaService = async (id: number): Promise<Receta> => {
	const receta = await buscarReceta(id);

	if (!receta) {
		throw new Error("Receta no encontrada");
	}

	return await quitarReceta(id);
};

