import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "payload"."payload_mcp_api_keys" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"user_id" uuid NOT NULL,
  	"label" varchar,
  	"description" varchar,
  	"books_find" boolean DEFAULT false,
  	"books_create" boolean DEFAULT false,
  	"books_update" boolean DEFAULT false,
  	"profiles_find" boolean DEFAULT false,
  	"profiles_create" boolean DEFAULT false,
  	"profiles_update" boolean DEFAULT false,
  	"publishers_find" boolean DEFAULT false,
  	"publishers_create" boolean DEFAULT false,
  	"publishers_update" boolean DEFAULT false,
  	"collections_find" boolean DEFAULT false,
  	"collections_create" boolean DEFAULT false,
  	"collections_update" boolean DEFAULT false,
  	"features_find" boolean DEFAULT false,
  	"features_create" boolean DEFAULT false,
  	"features_update" boolean DEFAULT false,
  	"featured_profiles_find" boolean DEFAULT false,
  	"featured_profiles_create" boolean DEFAULT false,
  	"featured_profiles_update" boolean DEFAULT false,
  	"faqs_find" boolean DEFAULT false,
  	"faqs_create" boolean DEFAULT false,
  	"faqs_update" boolean DEFAULT false,
  	"tags_find" boolean DEFAULT false,
  	"tags_create" boolean DEFAULT false,
  	"tags_update" boolean DEFAULT false,
  	"tag_groups_find" boolean DEFAULT false,
  	"tag_groups_create" boolean DEFAULT false,
  	"tag_groups_update" boolean DEFAULT false,
  	"jobs_find" boolean DEFAULT false,
  	"jobs_create" boolean DEFAULT false,
  	"jobs_update" boolean DEFAULT false,
  	"locations_find" boolean DEFAULT false,
  	"locations_create" boolean DEFAULT false,
  	"locations_update" boolean DEFAULT false,
  	"images_find" boolean DEFAULT false,
  	"claims_find" boolean DEFAULT false,
  	"memberships_find" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"enable_a_p_i_key" boolean,
  	"api_key" varchar,
  	"api_key_index" varchar
  );
  
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD COLUMN "payload_mcp_api_keys_id" uuid;
  ALTER TABLE "payload"."payload_preferences_rels" ADD COLUMN "payload_mcp_api_keys_id" uuid;
  ALTER TABLE "payload"."payload_mcp_api_keys" ADD CONSTRAINT "payload_mcp_api_keys_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "payload"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "payload_mcp_api_keys_user_idx" ON "payload"."payload_mcp_api_keys" USING btree ("user_id");
  CREATE INDEX "payload_mcp_api_keys_updated_at_idx" ON "payload"."payload_mcp_api_keys" USING btree ("updated_at");
  CREATE INDEX "payload_mcp_api_keys_created_at_idx" ON "payload"."payload_mcp_api_keys" USING btree ("created_at");
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "payload"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "payload"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_payload_mcp_api_keys_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("payload_mcp_api_keys_id");
  CREATE INDEX "payload_preferences_rels_payload_mcp_api_keys_id_idx" ON "payload"."payload_preferences_rels" USING btree ("payload_mcp_api_keys_id");`)
}

export async function down({
  db,
  payload,
  req
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."payload_mcp_api_keys" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."payload_mcp_api_keys" CASCADE;
  ALTER TABLE "payload"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_payload_mcp_api_keys_fk";
  
  ALTER TABLE "payload"."payload_preferences_rels" DROP CONSTRAINT "payload_preferences_rels_payload_mcp_api_keys_fk";
  
  DROP INDEX "payload"."payload_locked_documents_rels_payload_mcp_api_keys_id_idx";
  DROP INDEX "payload"."payload_preferences_rels_payload_mcp_api_keys_id_idx";
  ALTER TABLE "payload"."payload_locked_documents_rels" DROP COLUMN "payload_mcp_api_keys_id";
  ALTER TABLE "payload"."payload_preferences_rels" DROP COLUMN "payload_mcp_api_keys_id";`)
}
