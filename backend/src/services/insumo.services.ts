import { listarInsumos, listarUnidadesMedida, buscarInsumo, agregarInsumo, quitarInsumo, actualizarInsumo } from "../models";

import type { Insumo, UnidadMedida } from "../models";

// VALIDACIONES REUTILIZABLES
const validarUnidadMedida = async (id: number): Promise<void> => {
	const unidades = await listarUnidadesMedida();

  const existe = unidades.some(unidad => unidad.id === id);

  if (!existe) {
  	throw new Error("No existe esa unidad de medida");
   }
};

const validarNombre = async ( nombre: string, idExcluir?: number): Promise<void> => {
	const insumos = await listarInsumos();

	const existe = insumos.some(
  	insumo =>
    	insumo.nombre.toLowerCase() === nombre.toLowerCase() &&
      insumo.id !== idExcluir
	);

  if (existe) {
  	throw new Error("Ya existe un insumo con el mismo nombre");
	}
};

// SERVICIOS
export const crearInsumoService = async (insumo: Insumo): Promise<Insumo> => {
	const nombre = insumo.nombre?.trim();

  if (insumo.idUnidadMedida == null || !nombre) {
  	throw new Error("Todos los campos son obligatorios");
  }

  await validarUnidadMedida(insumo.idUnidadMedida);
  await validarNombre(nombre);

  return await agregarInsumo({
  	...insumo,
    nombre
  });
};

export const eliminarInsumoService = async (nombre: string): Promise<Insumo> => {
	const insumo = await buscarInsumo(nombre);

  if (!insumo) {
  	throw new Error("Insumo no encontrado");
  }

	if (insumo.id === undefined) {
  	throw new Error("El insumo no tiene un ID válido");
  }

  return await quitarInsumo(insumo.id);
};

export const actualizarInsumoService = async (id: number, insumo: Partial<Insumo>): Promise<Insumo> => {
	if (
  	insumo.idUnidadMedida === undefined &&
    insumo.nombre === undefined
  ) {
  	throw new Error("Debes proporcionar al menos un campo para actualizar");
  }

  const cambios: Partial<Insumo> = {};

  if (insumo.nombre !== undefined) {
  	const nombre = insumo.nombre.trim();

    if (!nombre) {
    	throw new Error("El nombre no puede estar vacío");
    }

    await validarNombre(nombre, id);
    cambios.nombre = nombre;
  }

	if (insumo.idUnidadMedida !== undefined) {
  	await validarUnidadMedida(insumo.idUnidadMedida);
    cambios.idUnidadMedida = insumo.idUnidadMedida;
  }

	return await actualizarInsumo(id, cambios);
};
