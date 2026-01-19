CREATE TABLE "article_shares" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"article_id" uuid NOT NULL,
	"user_id" uuid,
	"platform" text NOT NULL,
	"shared_at" timestamp DEFAULT now() NOT NULL,
	"ip_address" text,
	"user_agent" text
);
--> statement-breakpoint
ALTER TABLE "article_shares" ADD CONSTRAINT "article_shares_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_shares" ADD CONSTRAINT "article_shares_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "article_shares_article_id_idx" ON "article_shares" USING btree ("article_id");--> statement-breakpoint
CREATE INDEX "article_shares_user_id_idx" ON "article_shares" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "article_shares_platform_idx" ON "article_shares" USING btree ("platform");--> statement-breakpoint
CREATE INDEX "article_shares_shared_at_idx" ON "article_shares" USING btree ("shared_at");