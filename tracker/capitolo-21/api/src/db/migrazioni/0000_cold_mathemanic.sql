-- NON RIGENERARE questa migrazione: è la base per i database creati prima delle
-- migrazioni, che hanno già `allenamenti`. Per questo `if not exists`, scritto a mano.
CREATE TABLE IF NOT EXISTS `allenamenti` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`data` text NOT NULL,
	`tipo` text NOT NULL,
	`saltato` integer NOT NULL,
	`durata` integer,
	`distanza` real,
	`nota` text
);
