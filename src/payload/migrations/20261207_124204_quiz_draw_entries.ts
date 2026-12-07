import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_quiz_results_draw_country" AS ENUM('UK', 'US', 'AU');
  ALTER TABLE "payload"."quiz_results" ADD COLUMN "draw_email" varchar;
  ALTER TABLE "payload"."quiz_results" ADD COLUMN "draw_country" "payload"."enum_quiz_results_draw_country";
  ALTER TABLE "payload"."quiz_results" ADD COLUMN "draw_entered_at" timestamp(3) with time zone;
  CREATE UNIQUE INDEX "quiz_results_draw_email_idx" ON "payload"."quiz_results" USING btree ("draw_email");`)
}

export async function down({
  db,
  payload,
  req
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "payload"."quiz_results_draw_email_idx";
  ALTER TABLE "payload"."quiz_results" DROP COLUMN "draw_email";
  ALTER TABLE "payload"."quiz_results" DROP COLUMN "draw_country";
  ALTER TABLE "payload"."quiz_results" DROP COLUMN "draw_entered_at";
  DROP TYPE "payload"."enum_quiz_results_draw_country";`)
}
