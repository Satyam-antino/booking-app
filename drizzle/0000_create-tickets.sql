CREATE TABLE `tickets` (
	`id` text PRIMARY KEY NOT NULL,
	`booking_id` text NOT NULL,
	`event_id` text NOT NULL,
	`attendee_id` text NOT NULL,
	`event_title` text NOT NULL,
	`venue` text NOT NULL,
	`event_date` text NOT NULL,
	`seats` integer NOT NULL,
	`status` text NOT NULL,
	`booked_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tickets_booking_id_unique` ON `tickets` (`booking_id`);