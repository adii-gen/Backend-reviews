ALTER TYPE "public"."user_role" ADD VALUE 'AUTHOR';--> statement-breakpoint
DROP TABLE "projects" CASCADE;--> statement-breakpoint
DROP TYPE "public"."project_status";