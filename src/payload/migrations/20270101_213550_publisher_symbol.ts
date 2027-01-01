import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."publishers" ADD COLUMN "symbol_id" uuid;
  ALTER TABLE "payload"."publishers" ADD CONSTRAINT "publishers_symbol_id_images_id_fk" FOREIGN KEY ("symbol_id") REFERENCES "payload"."images"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "publishers_symbol_idx" ON "payload"."publishers" USING btree ("symbol_id");`)
}

export async function down({
  db,
  payload,
  req
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."publishers" DROP CONSTRAINT "publishers_symbol_id_images_id_fk";
  
  DROP INDEX "payload"."publishers_symbol_idx";
  ALTER TABLE "payload"."publishers" DROP COLUMN "symbol_id";`)
}
