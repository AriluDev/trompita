CREATE TYPE MAGNITUDES AS ENUM (
	'Masa',
	'Volumen'
);

CREATE TYPE ESTADOS AS ENUM (
	'Pendiente',
	'Empezado',
	'Interrumpido',
	'Terminado'
);

CREATE TYPE TIPO_MOVIMIENTO AS ENUM (
	'Suma',
	'Resta'
);

CREATE TABLE UNIDAD_MEDIDA (
	Id int PRIMARY KEY,
	Nombre varchar(10) NOT NULL UNIQUE,
	Simbolo varchar(2) NOT NULL UNIQUE,
	Magnitud MAGNITUDES 
);

CREATE TABLE PEDIDO (
	Id int PRIMARY KEY,
	Estado ESTADOS NOT NULL,
	FechaEntrega date NOT NULL
);

CREATE TABLE RECETA (
	Id int PRIMARY KEY,
	Nombre varchar(25) NOT NULL UNIQUE,
	Procedimiento text NOT NULL
);

CREATE TABLE INSUMO (
	Id int PRIMARY KEY,
	IdUnidadMedida int references UNIDAD_MEDIDA(Id) NOT NULL,
	Nombre varchar(25) NOT NULL UNIQUE
);

CREATE TABLE LOTE (
	Id int PRIMARY KEY,
	IdInsumo int references INSUMO(Id) NOT NULL,
	Codigo char(9) NOT NULL UNIQUE,
	FechaEntrada date NOT NULL,
	FechaVencimiento date,
	CantidadInicial decimal NOT NULL,
	StockActual decimal NOT NULL,
	StockMinimo decimal NOT NULL
);

CREATE TABLE MOVIMIENTOS (
	Id int PRIMARY KEY,
	IdLote int references LOTE(Id) NOT NULL,
	Tipo TIPO_MOVIMIENTO NOT NULL,
	Cantidad decimal NOT NULL
);

CREATE TABLE INSUMO_RECETA (
	Id int PRIMARY KEY,
	IdInsumo int references INSUMO(Id) NOT NULL,
	IdReceta int references RECETA(Id) NOT NULL,
	Cantidad decimal NOT NULL
);

CREATE TABLE RECETA_PEDIDO (
	Id int PRIMARY KEY,
	IdReceta int references RECETA(Id) NOT NULL,
	IdPedido int references PEDIDO(Id) NOT NULL
);
