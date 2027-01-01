CREATE TABLE `obiettivi` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`mese` text NOT NULL,
	`tipo` text NOT NULL,
	`misura` text NOT NULL,
	`quantita` real NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `obiettivi_mese_tipo_misura` ON `obiettivi` (`mese`,`tipo`,`misura`);