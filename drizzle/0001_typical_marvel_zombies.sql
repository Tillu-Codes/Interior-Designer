CREATE TABLE `inquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(40),
	`projectType` varchar(40) NOT NULL,
	`budget` varchar(40) NOT NULL,
	`timeline` varchar(40) NOT NULL,
	`message` text NOT NULL,
	`palette` varchar(400),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inquiries_id` PRIMARY KEY(`id`)
);
