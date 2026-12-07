import {
  type MigrateDownArgs,
  type MigrateUpArgs,
  sql
} from '@payloadcms/db-postgres'

// Use catalogue slugs so assignments work across database copies.
const regionalSlugs = {
  UK: [
    'a-modern-way-to-eat',
    'asmas-indian-kitchen',
    'at-home-mfszoo',
    'baking-school-39waau',
    'belly-full-9ikgfs',
    'big-has-home',
    'bosh-et0izt',
    'brutto',
    'chinese-takeout-cookbook-ko627j',
    'cooking',
    'crave-41nkvy',
    'dining-in-pssx1o',
    'dishoom-iw7k67',
    'east-o4pvfr',
    'easy-wins-51jbwn',
    'fish-for-dinner-secoet',
    'flavour-etjxg1',
    'fusao-c4v82j',
    'greekish-m6pxg7',
    'heston-blumenthal-at-home-rl5yg2',
    'hong-kong-diner-mj2gtm',
    'japaneasy-jn1r17',
    'jerusalem-ialdl8',
    'jikoni-349y07',
    'khazana-ljl397',
    'made-in-india-99qf7e',
    'mamushka',
    'mezcla-f56hw9',
    'moro-east-fgoeqv',
    'motherland',
    'mowgli-street-food-el8dls',
    'nanban',
    'nothing-fancy-9va9k4',
    'oklava-qjg13g',
    'on-the-side',
    'one-pot-pan-planet',
    'one-tin-bakes-0sx4mp',
    'persiana-easy-ekpis4',
    'persiana-everyday-at7zu1',
    'persiana-g96i30',
    'plenty-8yztbx',
    'polpo-hgw5yc',
    'ripe-figs-8fa0o8',
    'salt-fat-acid-heat-9dq0iw',
    'simple-axc24p',
    'sugar-i-love-you',
    'sweet-enough',
    'the-art-of-eating-well-1lfexo',
    'the-green-roasting-tin-hnahij',
    'the-new-way-to-cake-mat5da',
    'the-pastry-chefs-guide',
    'the-quick-roasting-tin-9e1lvd',
    'the-roasting-tin-1pgbtv',
    'tucking-in-9jhszy',
    'vegan-japaneasy',
    'wok-on-n9zk46',
    'zaika-19tf3u'
  ],
  US: [
    'cook-this-book-z0c023',
    'cooking-at-home',
    'cravings-rcz565',
    'dessert-person',
    'dining-in-pssx1o',
    'field-notes-for-food-adventure',
    'from-crook-to-cook-6nt7mc',
    'good-things-qds809',
    'indian-ish-7wvyja',
    'jerusalem-ialdl8',
    'jubilee-6tr401',
    'matty-matheson-a-cookbook-g7fvef',
    'mi-cocina',
    'momofuku-milk-bar-w1bzra',
    'more-is-more',
    'my-everyday-lagos',
    'my-mexico-city-kitchen-recipes-and-convictions-np3wkn',
    'night-market-b6tmmf',
    'nothing-fancy-9va9k4',
    'plenty-8yztbx',
    'sababa',
    'salad-freak-jxtuj2',
    'salt-fat-acid-heat-9dq0iw',
    'simple-axc24p',
    'six-seasons-v1vgxg',
    'start-here',
    'sweet-tooth-0mlr03',
    'the-cook-you-want-to-be-dno0ls',
    'the-wok-xle2rq',
    'to-asia-with-love',
    'vegetable-kingdom-t62pxz',
    'via-carot',
    'where-cooking-begins-knpq1i'
  ],
  AU: [
    'a-modern-way-to-eat',
    'always-add-lemon',
    'beatrix-bakes-85onuo',
    'chae-eievga',
    'chinese-ish',
    'comfort-l3i1o7',
    'ela-ela-vl6rmt',
    'ellies-table-w6abq8',
    'ester',
    'finding-fire-t0qih2',
    'gohan',
    'heston-blumenthal-at-home-rl5yg2',
    'ho-jiak',
    'in-praise-of-veg-qr3p5w',
    'love-crumbs-4wrlti',
    'lune',
    'mabu-mabu-iterma',
    'meatsmith-q7m2fw',
    'on-sundays-jq2m3t',
    'osozai-pw38qf',
    'ostro-suv7vq',
    'persiana-g96i30',
    'quality-meats-83hdzl',
    'rumi',
    'salt-fat-acid-heat-9dq0iw',
    'sang-zds0mt',
    'smoke-rice-water-dgm9if',
    'street-food-vietnam',
    'tarts-anon-r7bftx',
    'the-complete-asian-cookbook-2',
    'the-dinner-party',
    'the-food-i-love',
    'the-roasting-tin-1pgbtv',
    'the-whole-fish',
    'tipo-00-the-pasta-book-6jfn6g',
    'tony-tans-asian-cooking-class-oalgmp'
  ]
}

const seedNamespace = 'baf:quiz-region-seed:20261207:'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    LOCK TABLE "payload"."books_quiz_regions" IN SHARE ROW EXCLUSIVE MODE
  `)
  await db.execute(sql`
    WITH missing AS (
      SELECT DISTINCT
        book.id AS book_id,
        list.region::"payload"."enum_books_quiz_regions" AS region
      FROM jsonb_each(${JSON.stringify(regionalSlugs)}::jsonb) AS list(region, slugs)
      CROSS JOIN LATERAL jsonb_array_elements_text(list.slugs) AS entry(slug)
      INNER JOIN "payload"."books" AS book ON book.slug = entry.slug
      WHERE NOT EXISTS (
        SELECT 1 FROM "payload"."books_quiz_regions" AS existing
        WHERE existing.parent_id = book.id AND existing.value::text = list.region
      )
    )
    INSERT INTO "payload"."books_quiz_regions" ("id", "parent_id", "value", "order")
    SELECT
      md5(${seedNamespace}::text || book_id::text || ':' || region::text)::uuid,
      book_id,
      region,
      COALESCE((
        SELECT MAX(existing."order") FROM "payload"."books_quiz_regions" AS existing
        WHERE existing.parent_id = missing.book_id
      ), 0) + ROW_NUMBER() OVER (PARTITION BY book_id ORDER BY region)
    FROM missing
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "payload"."books_quiz_regions"
    WHERE id = md5(${seedNamespace}::text || parent_id::text || ':' || value::text)::uuid
  `)
}
