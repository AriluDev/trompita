import { listarUnidadesMedida, buscarUnidadMedida, agregarUnidadMedida, quitarUnidadMedida } from "../models";

import type { UnidadMedida } from "../models";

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

export const eliminarUnidadMedida = async (nombre: string): Promise<UnidadMedida> => {
	const unidadMedida: UnidadMedida | undefined = await buscarUnidadMedida(nombre);
	
	if (!unidadMedida.id) { throw new Error("La unidad de medida no tiene un ID válido") }

	return await quitarUnidadMedida(unidadMedida.id);
};
