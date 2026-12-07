import * as migration_20260328_120804 from './20260328_120804'
import * as migration_20261022_131307_add_import_export from './20261022_131307_add_import_export'
import * as migration_20261207_114407_quiz_results from './20261207_114407_quiz_results'
import * as migration_20261207_124204_quiz_draw_entries from './20261207_124204_quiz_draw_entries'
import * as migration_20261207_173539_book_quiz_regions from './20261207_173539_book_quiz_regions'
import * as migration_20261207_174059_seed_book_quiz_regions from './20261207_174059_seed_book_quiz_regions'

export const migrations = [
  {
    up: migration_20260328_120804.up,
    down: migration_20260328_120804.down,
    name: '20260328_120804'
  },
  {
    up: migration_20261022_131307_add_import_export.up,
    down: migration_20261022_131307_add_import_export.down,
    name: '20261022_131307_add_import_export'
  },
  {
    up: migration_20261207_114407_quiz_results.up,
    down: migration_20261207_114407_quiz_results.down,
    name: '20261207_114407_quiz_results'
  },
  {
    up: migration_20261207_124204_quiz_draw_entries.up,
    down: migration_20261207_124204_quiz_draw_entries.down,
    name: '20261207_124204_quiz_draw_entries'
  },
  {
    up: migration_20261207_173539_book_quiz_regions.up,
    down: migration_20261207_173539_book_quiz_regions.down,
    name: '20261207_173539_book_quiz_regions'
  },
  {
    up: migration_20261207_174059_seed_book_quiz_regions.up,
    down: migration_20261207_174059_seed_book_quiz_regions.down,
    name: '20261207_174059_seed_book_quiz_regions'
  }
]
