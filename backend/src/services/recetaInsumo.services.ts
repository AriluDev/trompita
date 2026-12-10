import { agregarRecetaConInsumos, listarRecetasConInsumos, buscarRecetaConInsumos, listarInsumos, actualizarRecetaConInsumos, eliminarRecetaConInsumos } from "../models";

import type { RecetaInsumoDTO, RecetaConInsumosDTO } from "../dtos/recetaInsumo.dtos.js";

import type { Receta, Insumo } from "../models";

// VALIDACIONES REUTILIZABLES
const validarInsumos = async (insumos: RecetaInsumoDTO["insumos"]): Promise<void> => {
	if (!Array.isArray(insumos) || insumos.length === 0) {
		throw new Error("La receta debe tener al menos un insumo");
	}

	const insumosDisponibles: Insumo[] = await listarInsumos();

	for (const insumo of insumos) {
		if (
			insumo.idInsumo == null ||
			!Number.isInteger(insumo.idInsumo)
		) {
			throw new Error("El ID de un insumo no es válido");
		}

		if (
			insumo.cantidad == null ||
			!Number.isFinite(insumo.cantidad) ||
			insumo.cantidad <= 0
		) {
			throw new Error("La cantidad de los insumos debe ser mayor que cero");
		}

		const existe = insumosDisponibles.some(
			item => item.id === insumo.idInsumo
		);

		if (!existe) {
			throw new Error(
				`El insumo con ID ${insumo.idInsumo} no existe`
			);
		}
	}

	// Evitar insumos duplicados
	const ids = insumos.map(insumo => insumo.idInsumo);

	if (new Set(ids).size !== ids.length) {
		throw new Error("No se puede repetir un insumo en la receta");
	}
};

const validarDatosReceta = (receta: RecetaInsumoDTO): void => {
	if (!receta.nombre || !receta.nombre.trim()) {
		throw new Error("El nombre de la receta es obligatorio");
	}

	if (
		receta.rendimiento == null ||
		!Number.isFinite(receta.rendimiento) ||
		receta.rendimiento <= 0
	) {
		throw new Error("El rendimiento debe ser mayor que cero");
	}
};

// SERVICIOS
export const crearRecetaConInsumosService = async (receta: RecetaInsumoDTO): Promise<RecetaConInsumosDTO> => {
	validarDatosReceta(receta);

	await validarInsumos(receta.insumos);

	return await agregarRecetaConInsumos(receta);
};

// LISTAR RECETAS CON INSUMOS
export const listarRecetasConInsumosService = async ():
	Promise<RecetaConInsumosDTO[]> => {

	return await listarRecetasConInsumos();
};

// BUSCAR RECETA CON INSUMOS
export const buscarRecetaConInsumosService = async (
	id: number
): Promise<RecetaConInsumosDTO> => {

	const receta = await buscarRecetaConInsumos(id);

	if (!receta) {
		throw new Error("Receta no encontrada");
	}

	return receta;
};


// ACTUALIZAR RECETA CON INSUMOS
export const actualizarRecetaConInsumosService = async (
	id: number,
	receta: Partial<RecetaInsumoDTO>
): Promise<RecetaConInsumosDTO> => {

	// Verificar que la receta exista
	const recetaActual = await buscarRecetaConInsumos(id);

	if (!recetaActual) {
		throw new Error("Receta no encontrada");
	}

	// Verificar que se envíe al menos un campo
	if (
		receta.nombre === undefined &&
		receta.rendimiento === undefined &&
		receta.insumos === undefined
	) {
		throw new Error("Debes proporcionar al menos un campo para actualizar");
	}

	// Validar nombre
	if (receta.nombre !== undefined && !receta.nombre.trim()) {
		throw new Error("El nombre de la receta no puede estar vacío");
	}

	// Validar rendimiento
	if (
		receta.rendimiento !== undefined &&
		(!Number.isFinite(receta.rendimiento) || receta.rendimiento <= 0)
	) {
		throw new Error("El rendimiento debe ser mayor que cero");
	}

	// Validar insumos si fueron enviados
	if (receta.insumos !== undefined) {
		await validarInsumos(receta.insumos);
	}

	return await actualizarRecetaConInsumos(id, receta);
};


// ELIMINAR RECETA CON INSUMOS
export const eliminarRecetaConInsumosService = async (
	id: number
): Promise<Receta> => {

	// Verificar que la receta exista
	const receta = await buscarRecetaConInsumos(id);

	if (!receta) {
		throw new Error("Receta no encontrada");
	}

	return await eliminarRecetaConInsumos(id);
};

