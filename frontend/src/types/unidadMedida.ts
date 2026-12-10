export interface UnidadMedida {
  id: number;
  nombre: string;
  simbolo: string;
}

export type NuevaUnidadMedida = Pick<UnidadMedida, "nombre" | "simbolo">;
