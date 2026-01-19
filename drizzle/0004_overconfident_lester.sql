CREATE TABLE "api_consumers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"contact_email" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "api_credentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"consumer_id" uuid NOT NULL,
	"api_key_hash" text NOT NULL,
	"api_secret_hash" text NOT NULL,
	"scope" text DEFAULT 'READ_ONLY' NOT NULL,
	"expires_at" timestamp,
	"is_revoked" boolean DEFAULT false NOT NULL,
	"last_used_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "case_studies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"service_domain_id" uuid NOT NULL,
	"category_id" uuid,
	"data" jsonb NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_domain_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_domains" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "advertisements" CASCADE;--> statement-breakpoint
DROP TABLE "article_likes" CASCADE;--> statement-breakpoint
DROP TABLE "article_shares" CASCADE;--> statement-breakpoint
DROP TABLE "article_tags" CASCADE;--> statement-breakpoint
DROP TABLE "article_views" CASCADE;--> statement-breakpoint
DROP TABLE "articles" CASCADE;--> statement-breakpoint
DROP TABLE "authors" CASCADE;--> statement-breakpoint
DROP TABLE "bookmarks" CASCADE;--> statement-breakpoint
DROP TABLE "categories" CASCADE;--> statement-breakpoint
DROP TABLE "comments" CASCADE;--> statement-breakpoint
DROP TABLE "tags" CASCADE;--> statement-breakpoint
DROP TABLE "user_category_preferences" CASCADE;--> statement-breakpoint
DROP TABLE "user_feed" CASCADE;--> statement-breakpoint
ALTER TABLE "api_credentials" ADD CONSTRAINT "api_credentials_consumer_id_api_consumers_id_fk" FOREIGN KEY ("consumer_id") REFERENCES "public"."api_consumers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_service_domain_id_service_domains_id_fk" FOREIGN KEY ("service_domain_id") REFERENCES "public"."service_domains"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_categories" ADD CONSTRAINT "service_categories_service_domain_id_service_domains_id_fk" FOREIGN KEY ("service_domain_id") REFERENCES "public"."service_domains"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "api_credentials_consumer_idx" ON "api_credentials" USING btree ("consumer_id");--> statement-breakpoint
CREATE INDEX "case_studies_user_idx" ON "case_studies" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "case_studies_domain_idx" ON "case_studies" USING btree ("service_domain_id");--> statement-breakpoint
CREATE INDEX "service_categories_domain_idx" ON "service_categories" USING btree ("service_domain_id");--> statement-breakpoint
CREATE INDEX "service_domains_idx" ON "service_domains" USING btree ("id");--> statement-breakpoint
DROP TYPE "public"."ad_priority";--> statement-breakpoint
DROP TYPE "public"."ad_size";--> statement-breakpoint
DROP TYPE "public"."article_priority";--> statement-breakpoint
DROP TYPE "public"."article_status";--> statement-breakpoint
DROP TYPE "public"."language";