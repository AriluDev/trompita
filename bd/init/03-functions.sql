CREATE OR REPLACE FUNCTION DESCONTAR_INVENTARIO_PEDIDO(
    p_id_pedido int
)
RETURNS void AS $$
DECLARE
    v_insumo RECORD;
    v_lote RECORD;
    v_pendiente numeric;
    v_descontar numeric;
    v_disponible numeric;
BEGIN

    -- Comprobar que el pedido tenga recetas
    IF NOT EXISTS (
        SELECT 1
        FROM RECETA_PEDIDO
        WHERE IdPedido = p_id_pedido
    ) THEN
        RAISE EXCEPTION 'El pedido no tiene recetas asociadas';
    END IF;

    -- Obtener el consumo total de cada insumo
    FOR v_insumo IN
        SELECT
            ir.IdInsumo,
            SUM(ir.Cantidad * rp.Cantidad) AS CantidadTotal
        FROM RECETA_PEDIDO rp
        INNER JOIN INSUMO_RECETA ir
            ON ir.IdReceta = rp.IdReceta
        WHERE rp.IdPedido = p_id_pedido
        GROUP BY ir.IdInsumo
        ORDER BY ir.IdInsumo
    LOOP

        -- Bloquear el insumo para evitar descuentos
        -- simultáneos de sus lotes
        PERFORM 1
        FROM INSUMO
        WHERE Id = v_insumo.IdInsumo
        FOR UPDATE;

        v_pendiente := v_insumo.CantidadTotal;

        -- Comprobar stock disponible
        SELECT COALESCE(SUM(StockActual), 0)
        INTO v_disponible
        FROM LOTE
        WHERE IdInsumo = v_insumo.IdInsumo;

        IF v_disponible < v_pendiente THEN
            RAISE EXCEPTION
                'Stock insuficiente para el insumo ID %. Necesario: %, disponible: %',
                v_insumo.IdInsumo,
                v_pendiente,
                v_disponible;
        END IF;

        -- Recorrer lotes FIFO
        FOR v_lote IN
            SELECT Id, StockActual
            FROM LOTE
            WHERE IdInsumo = v_insumo.IdInsumo
              AND StockActual > 0
            ORDER BY FechaEntrada ASC, Id ASC
            FOR UPDATE
        LOOP

            EXIT WHEN v_pendiente <= 0;

            v_descontar := LEAST(
                v_pendiente,
                v_lote.StockActual
            );

            -- Actualizar stock
            UPDATE LOTE
            SET StockActual = StockActual - v_descontar
            WHERE Id = v_lote.Id;

            -- Registrar movimiento de salida
            INSERT INTO MOVIMIENTOS (
                IdLote,
                Tipo,
                Cantidad
            )
            VALUES (
                v_lote.Id,
                'Resta',
                v_descontar
            );

            v_pendiente := v_pendiente - v_descontar;

        END LOOP;

    END LOOP;

END;
$$ LANGUAGE plpgsql;
