INSERT INTO UNIDAD_MEDIDA (Nombre, Simbolo)
VALUES
	('Gramo', 'gr'),
	('Mililitro', 'ml');

INSERT INTO PEDIDO (Estado, FechaEntrega)
VALUES
	('Pendiente', '2027-12-11');

INSERT INTO RECETA (Nombre, Rendimiento)
VALUES
	('Mendigos de Frutos Secos', 30);

INSERT INTO INSUMO (IdUnidadMedida, Nombre)
VALUES
	(1, 'Chocolate Bitter'),
	(1, 'Chocolate de Leche'),
	(1, 'Almendras'),
	(1, 'Naranja de Mesa'),
	(1, 'Pasas de Corintio'),
	(1, 'Pistacho');

INSERT INTO LOTE (IdInsumo, FechaEntrada, FechaVencimiento, CantidadInicial, StockActual, StockMinimo)
VALUES
	(1, '2027-12-01', '2028-12-01', 500, 500, 150),
	(2, '2027-12-01', '2028-12-01', 500, 500, 50),
	(3, '2027-12-01', '2028-09-01', 1000, 1000, 250),
	(4, '2027-12-01', '2027-12-14', 2000, 2000, 500),
	(5, '2027-12-01', '2028-06-01', 2000, 2000, 500),
	(6, '2027-12-01', '2028-06-01', 3000, 3000, 500);

INSERT INTO MOVIMIENTOS (IdLote, Tipo, Cantidad)
VALUES
	(1, 'Suma', 500),
	(2, 'Suma', 500),
	(3, 'Suma', 1000),
	(4, 'Suma', 2000),
	(5, 'Suma', 2000),
	(6, 'Suma', 3000);

INSERT INTO INSUMO_RECETA (IdInsumo, IdReceta, Cantidad)
VALUES
	(1, 1, 150),
	(2, 1, 150),
	(3, 1, 50),
	(4, 1, 300),
	(5, 1, 30),
	(6, 1, 25);

INSERT INTO RECETA_PEDIDO (IdReceta, IdPedido, Cantidad)
VALUES
	(1, 1, 2);
