import * as migration_20260328_120804 from './20260328_120804'
import * as migration_20261022_131307_add_import_export from './20261022_131307_add_import_export'
import * as migration_20261207_114407_quiz_results from './20261207_114407_quiz_results'
import * as migration_20261207_124204_quiz_draw_entries from './20261207_124204_quiz_draw_entries'
import * as migration_20261214_145822_mcp_api_keys from './20261214_145822_mcp_api_keys'
import * as migration_20270101_213550_publisher_symbol from './20270101_213550_publisher_symbol'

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
    up: migration_20261214_145822_mcp_api_keys.up,
    down: migration_20261214_145822_mcp_api_keys.down,
    name: '20261214_145822_mcp_api_keys'
  },
  {
    up: migration_20270101_213550_publisher_symbol.up,
    down: migration_20270101_213550_publisher_symbol.down,
    name: '20270101_213550_publisher_symbol'
  }
]
