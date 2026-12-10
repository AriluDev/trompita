import { pool } from "../config/database.js";

import {
    agregarLote,
    listarLotes,
    buscarLote,
    actualizarLote,
    quitarLote,
    listarInsumos,
    agregarMovimiento,
    TipoMovimiento
} from "../models";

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

const validarFechas = (
    fechaEntrada: string,
    fechaVencimiento: string
): void => {

    if (new Date(fechaVencimiento) < new Date(fechaEntrada)) {
        throw new Error("La fecha de vencimiento no puede ser anterior a la fecha de entrada");
    }
};

const validarCantidades = (
    cantidadInicial: number,
    stockActual: number,
    stockMinimo: number
): void => {

    if (
        !Number.isFinite(cantidadInicial) ||
        !Number.isFinite(stockActual) ||
        !Number.isFinite(stockMinimo) ||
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

// CREAR LOTE

export const crearLoteService = async (
    lote: Lote
): Promise<Lote> => {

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

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const nuevoLote = await agregarLote(
            loteNormalizado,
            client
        );
        // Registrar el stock inicial como una suma
        if (Number(nuevoLote.stockActual) > 0) {

            await agregarMovimiento({
                idLote: Number(nuevoLote.id),
                tipo: TipoMovimiento.Suma,
                cantidad: Number(nuevoLote.stockActual)
            }, client);
        }
        await client.query("COMMIT");

        return nuevoLote;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};


// LISTAR LOTES

export const listarLotesService = async (): Promise<Lote[]> => {
    return await listarLotes();
};


// BUSCAR LOTE

export const buscarLoteService = async (
    id: number
): Promise<Lote> => {

    const lote = await buscarLote(id);

    if (!lote) {
        throw new Error("Lote no encontrado");
    }

    return lote;
};


// ACTUALIZAR LOTE

export const actualizarLoteService = async (
    id: number,
    lote: Partial<Lote>
): Promise<Lote> => {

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

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const resultadoActual = await client.query(
    			`SELECT
        			Id AS id,
        			IdInsumo AS "idInsumo",
        			Codigo AS codigo,
        			FechaEntrada AS "fechaEntrada",
        			FechaVencimiento AS "fechaVencimiento",
        			CantidadInicial AS "cantidadInicial",
        			StockActual AS "stockActual",
        			StockMinimo AS "stockMinimo"
     	 	 	 FROM LOTE
     	 	 	 WHERE Id = $1
     	 	 	 FOR UPDATE`,
    			[id]
				);

        const loteActual: Lote | undefined = resultadoActual.rows[0];

        if (!loteActual) {
            throw new Error("Lote no encontrado");
        }

        const cambios: Partial<Lote> = {};

        if (lote.idInsumo !== undefined) {
            await validarInsumo(lote.idInsumo);
            cambios.idInsumo = lote.idInsumo;
        }

        if (lote.fechaEntrada !== undefined) {
            const fecha = lote.fechaEntrada.trim();

            if (!fecha) {
                throw new Error("La fecha de entrada no puede estar vacía");
            }

            cambios.fechaEntrada = fecha;
        }

        if (lote.fechaVencimiento !== undefined) {
            const fecha = lote.fechaVencimiento.trim();

            if (!fecha) {
                throw new Error("La fecha de vencimiento no puede estar vacía");
            }

            cambios.fechaVencimiento = fecha;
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

        const fechaEntrada = cambios.fechaEntrada ?? loteActual.fechaEntrada;

        const fechaVencimiento = cambios.fechaVencimiento ?? loteActual.fechaVencimiento;

        const cantidadInicial = cambios.cantidadInicial ?? loteActual.cantidadInicial;

        const stockActual = cambios.stockActual ?? loteActual.stockActual;

        const stockMinimo = cambios.stockMinimo ?? loteActual.stockMinimo;

        validarFechas(fechaEntrada, fechaVencimiento);

        validarCantidades(
            cantidadInicial,
            stockActual,
            stockMinimo
        );

        const diferenciaStock = Number(stockActual) - Number(loteActual.stockActual);

        const loteActualizado = await actualizarLote(
            id,
            cambios,
            client
        );

        // Registrar el cambio de stock
        if (diferenciaStock !== 0) {

            await agregarMovimiento({
                idLote: id,
                tipo: diferenciaStock > 0
                    ? TipoMovimiento.Suma
                    : TipoMovimiento.Resta,
                cantidad: Number(Math.abs(diferenciaStock))
            }, client);
        }

        await client.query("COMMIT");

        return loteActualizado;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};


// ELIMINAR LOTE

export const eliminarLoteService = async (
    id: number
): Promise<Lote> => {

    const lote = await buscarLote(id);

    if (!lote) {
        throw new Error("Lote no encontrado");
    }

    return await quitarLote(id);
};
