import { agregarLote, listarLotes, buscarLote, actualizarLote, quitarLote, listarInsumos } from "../models";

import type { Lote, Insumo } from "../models";

// VALIDACIONES REUTILIZABLES
const validarInsumo = async (idInsumo: number): Promise<void> => {
	const insumos: Insumo[] = await listarInsumos();

	const existe = insumos.some(
		insumo => insumo.id === idInsumo
	);

	if (!existe) {
		throw new Error("No se puede crear un lote de un insumo que no existe");
	}
};

const validarFechas = (fechaEntrada: string, fechaVencimiento: string): void => {
	if (new Date(fechaVencimiento) < new Date(fechaEntrada)) {
		throw new Error("La fecha de vencimiento no puede ser anterior a la fecha de entrada");
	}
};

const validarCantidades = (cantidadInicial: number, stockActual: number, stockMinimo: number): void => {
	if (
		cantidadInicial <= 0 ||
		stockActual < 0 ||
		stockMinimo < 0
	) {
		throw new Error("Las cantidades del lote no son válidas");
	}

	if (stockActual > cantidadInicial) {
		throw new Error("El stock actual no puede superar la cantidad inicial");
	}
};

// SERVICIOS
export const crearLoteService = async (lote: Lote): Promise<Lote> => {
	const fechaEntrada = lote.fechaEntrada?.trim();
	const fechaVencimiento = lote.fechaVencimiento?.trim();

	if (
		lote.idInsumo == null ||
		!fechaEntrada ||
		!fechaVencimiento ||
		lote.cantidadInicial == null ||
		lote.stockActual == null ||
		lote.stockMinimo == null
	) {
		throw new Error("Todos los campos son obligatorios");
	}

	await validarInsumo(lote.idInsumo);

	validarFechas(fechaEntrada, fechaVencimiento);

	validarCantidades(
		lote.cantidadInicial,
		lote.stockActual,
		lote.stockMinimo
	);

	const loteNormalizado: Lote = {
		...lote,
		fechaEntrada,
		fechaVencimiento
	};

	return await agregarLote(loteNormalizado);
};

export const actualizarLoteService = async (id: number, lote: Partial<Lote>): Promise<Lote> => {
	if (
		lote.idInsumo === undefined &&
		lote.fechaEntrada === undefined &&
		lote.fechaVencimiento === undefined &&
		lote.cantidadInicial === undefined &&
		lote.stockActual === undefined &&
		lote.stockMinimo === undefined
	) {
		throw new Error("Debes proporcionar al menos un campo para actualizar");
	}

	const loteActual = await buscarLote(id);

	if (!loteActual) {
		throw new Error("Lote no encontrado");
	}

	const cambios: Partial<Lote> = {};

	if (lote.idInsumo !== undefined) {
		await validarInsumo(lote.idInsumo);
		cambios.idInsumo = lote.idInsumo;
	}

	if (lote.fechaEntrada !== undefined) {
		const fechaEntrada = lote.fechaEntrada.trim();

		if (!fechaEntrada) {
			throw new Error("La fecha de entrada no puede estar vacía");
		}

		cambios.fechaEntrada = fechaEntrada;
	}

	if (lote.fechaVencimiento !== undefined) {
		const fechaVencimiento = lote.fechaVencimiento.trim();

		if (!fechaVencimiento) {
			throw new Error("La fecha de vencimiento no puede estar vacía");
		}

		cambios.fechaVencimiento = fechaVencimiento;
	}

	if (lote.cantidadInicial !== undefined) {
		cambios.cantidadInicial = lote.cantidadInicial;
	}

	if (lote.stockActual !== undefined) {
		cambios.stockActual = lote.stockActual;
	}

	if (lote.stockMinimo !== undefined) {
		cambios.stockMinimo = lote.stockMinimo;
	}

	// Validar fechas y cantidades considerando los valores actuales
	const fechaEntrada = cambios.fechaEntrada ?? loteActual.fechaEntrada;

	const fechaVencimiento = cambios.fechaVencimiento ?? loteActual.fechaVencimiento;

	const cantidadInicial = cambios.cantidadInicial ?? loteActual.cantidadInicial;

	const stockActual = cambios.stockActual ?? loteActual.stockActual;

	const stockMinimo = cambios.stockMinimo ?? loteActual.stockMinimo;

	validarFechas(fechaEntrada, fechaVencimiento);

	validarCantidades(cantidadInicial, stockActual, stockMinimo);

	return await actualizarLote(id, cambios);
};

export const eliminarLoteService = async (id: number): Promise<Lote> => {
	const lote = await buscarLote(id);

	if (!lote) {
		throw new Error("Lote no encontrado");
	}

	return await quitarLote(id);
};
