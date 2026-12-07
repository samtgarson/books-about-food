import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_books_quiz_regions" AS ENUM('UK', 'US', 'AU');
  CREATE TABLE "payload"."books_quiz_regions" (
    "order" integer NOT NULL,
    "parent_id" uuid NOT NULL,
    "value" "payload"."enum_books_quiz_regions",
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );

  ALTER TABLE "payload"."books_quiz_regions" ADD CONSTRAINT "books_quiz_regions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."books"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "books_quiz_regions_order_idx" ON "payload"."books_quiz_regions" USING btree ("order");
  CREATE INDEX "books_quiz_regions_parent_idx" ON "payload"."books_quiz_regions" USING btree ("parent_id");
  CREATE INDEX "books_quiz_regions_value_idx" ON "payload"."books_quiz_regions" USING btree ("value");`)
}

export async function down({
  db,
  payload,
  req
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."books_quiz_regions" CASCADE;
  DROP TYPE "payload"."enum_books_quiz_regions";`)
}
