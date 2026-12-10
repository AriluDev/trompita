import { listarUnidadesMedida, buscarUnidadMedida, agregarUnidadMedida, quitarUnidadMedida, actualizarUnidadMedida } from "../models";

import type { UnidadMedida } from "../models";

// VALIDACIONES
const validarNombre = async (nombre: string): Promise<void> => {
	const unidades: UnidadMedida[] = await listarUnidadesMedida();

	const existe = unidades.some(
		unidad => unidad.nombre.toLowerCase() === nombre.toLowerCase()
	);

	if (existe) { throw new Error("El nombre de cada unidad de medida debe ser único"); }
};

const validarSimbolo = async (simbolo: string): Promise<void> => {
	const unidades: UnidadMedida[] = await listarUnidadesMedida();

	const existe = unidades.some(
		unidad => unidad.simbolo.toLowerCase() === simbolo.toLowerCase()
	);

	if (existe) { throw new Error("El simbolo de cada unidad de medida debe ser único"); }
};

// SERVICIOS
export const crearUnidadMedida = async (unidadMedida: UnidadMedida): Promise<UnidadMedida> => {
	const unidadMedidaNormalizada: UnidadMedida = {
		...unidadMedida,
		nombre: unidadMedida.nombre.trim(),
		simbolo: unidadMedida.simbolo.trim()
	}

	const unidadesMedidas: UnidadMedida[] = await listarUnidadesMedida();

	const validarNombre = (nombre: string): boolean => {
		return unidadesMedidas.some(
			(unidad) => unidad.nombre.toLowerCase() === nombre.toLowerCase()
		);
	};

	const validarSimbolo = (simbolo: string): boolean => {
		return unidadesMedidas.some(
			(unidad) => unidad.simbolo.toLowerCase() === simbolo.toLowerCase()
		);
	};

	if (
		!unidadMedidaNormalizada.nombre?.trim() ||
		!unidadMedidaNormalizada.simbolo?.trim()
	) { throw new Error("Todos los campos son obligatorios"); }

	if (validarNombre(unidadMedidaNormalizada.nombre)) {
		throw new Error("Ya existe una unidad de medida con el mismo nombre");
	}

	if (validarSimbolo(unidadMedidaNormalizada.simbolo)) {
		throw new Error("Ya existe una unidad de medida con el mismo símbolo");
	}

	return await agregarUnidadMedida(unidadMedidaNormalizada);
};

export const actualizarUnidadMedidaService = async (id: number, unidadMedida: Partial<UnidadMedida>): Promise<UnidadMedida> => {
	if (
		unidadMedida.nombre === undefined &&
		unidadMedida.simbolo === undefined
	) {
		throw new Error("Debes proporcionar al menos un campo para actualizar");
	}

	const unidadMedidaActual = await buscarUnidadMedida(id);

	if (!unidadMedidaActual) {
		throw new Error("Unidad de medida no encontrada");
	}

	const cambios: Partial<UnidadMedida> = {};

	if (unidadMedida.nombre !== undefined) {
		await validarNombre(unidadMedida.nombre);
		cambios.nombre = unidadMedida.nombre.trim();
	}

	if (unidadMedida.simbolo !== undefined) {
		await validarSimbolo(unidadMedida.simbolo);
		cambios.simbolo = unidadMedida.simbolo.trim();
	}

	const nombre = cambios.nombre ?? unidadMedidaActual.nombre;
	const simbolo = cambios.simbolo ?? unidadMedidaActual.simbolo;

	return await actualizarUnidadMedida(id, cambios);
};

export const eliminarUnidadMedida = async (id: number): Promise<UnidadMedida> => {
	const unidadMedida: UnidadMedida | undefined = await buscarUnidadMedida(id);
	
	if (!unidadMedida) { throw new Error("Unidad de medida no encontrada") }

  if (unidadMedida.id === undefined) {
  	throw new Error("La unidad de medida no tiene un ID válido");
  }	

	return await quitarUnidadMedida(unidadMedida.id);
};
