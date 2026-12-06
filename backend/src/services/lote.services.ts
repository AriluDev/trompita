import { agregarLote, listarInsumos } from "../models";

import type { Lote, Insumo } from "../models";

export const crearLoteService = async (lote: Lote): Promise<Lote> => {
	const loteNormalizado: Lote = {
		...lote,
		idInsumo: lote.idInsumo.trim(),
		fechaEntrada: lote.fechaEntrada.trim(),
		fechaVencimiento: lote.fechaVencimiento.trim(),
		cantidadInicial: lote.cantidadInicial.trim(),
		stockActual: lote.stockActual.trim(),
		stockMinimo: lote.stockMinimo.trim()
	};

	const insumos: Insumo[] = await listarInsumos();

	const validarIdInsumo = (idInsumo: number): boolean => {
		return insumos.some(
			(insumo) => insumo.id === idInsumo
		);
	};

	if (
		!loteNormalizado.idInsumo ||
		!loteNormalizado.fechaEntrada ||
		!loteNormalizado.fechaVencimiento ||
		!loteNormalizado.cantidadInicial ||
		!loteNormalizado.stockActual ||
		!loteNormalizado.stockMinimo
	) { throw new Error("Todos los campos son obligatorios"); }

	if (!validarIdInsumo(Number(loteNormalizado.idInsumo))) {
		throw new Error("No se puede crear un lote de un insumo que no existe");
	}

	return await agregarLote(loteNormalizado);
};
