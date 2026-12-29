import { sql } from 'drizzle-orm';
import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { geoPoint } from '../geo-point.js';

/** A town or area with a map point. WP07 adds official codes and links to state and district. */
export const locality = pgTable(
  'locality',
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    nameEn: text().notNull(),
    nameHi: text(),
    location: geoPoint().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  // Distances use geography (metres on the globe), so the index must too.
  (t) => [index('locality_location_idx').using('gist', sql`(${t.location}::geography)`)],
);
