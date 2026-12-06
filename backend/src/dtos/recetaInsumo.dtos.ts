import type { Receta } from "../models/receta.models.js";

// DTOs de entrada
export interface InsumoParaRecetaDTO {
	idInsumo: number;
	cantidad: number;
}

export interface RecetaInsumoDTO extends Receta { insumos: InsumoParaRecetaDTO[] }

// DTOs de salida
export interface RecetaConInsumosDTO extends Receta {
	insumos: {
		idInsumo: number;
		idUnidadMedida: number;
		nombre: string;
		cantidad: number;
	}[];
}
