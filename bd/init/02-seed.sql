INSERT INTO UNIDAD_MEDIDA (Nombre, Simbolo, Magnitud)
VALUES
	('Gramo', 'gr', 'Masa'),
	('Mililitro', 'ml', 'Volumen');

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
	(1, '2027-01-01', '2027-12-01', 500, 500, 150);

INSERT INTO INSUMO_RECETA (IdInsumo, IdReceta, Cantidad)
VALUES
	(1, 1, 150),
	(2, 1, 150),
	(3, 1, 50),
	(4, 1, 300),
	(5, 1, 30),
	(6, 1, 25);
