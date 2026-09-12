use tauri_plugin_sql::{Migration, MigrationKind};

// Write UTF-8 text to a user-chosen absolute path (from a save dialog).
#[tauri::command]
fn write_text_file(path: String, contents: String) -> Result<(), String> {
    std::fs::write(&path, contents).map_err(|e| e.to_string())
}

// Read UTF-8 text from a user-chosen absolute path (from an open dialog).
#[tauri::command]
fn read_text_file(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| e.to_string())
}

// List file/dir names (not full paths) in a directory. A missing directory is
// not an error — a fresh backup folder simply has nothing to prune yet.
#[tauri::command]
fn list_dir(path: String) -> Result<Vec<String>, String> {
    let entries = match std::fs::read_dir(&path) {
        Ok(e) => e,
        Err(ref e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(vec![]),
        Err(e) => return Err(e.to_string()),
    };
    let mut names = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        // Skip names that aren't valid UTF-8 rather than failing the whole list.
        if let Some(name) = entry.file_name().to_str() {
            names.push(name.to_string());
        }
    }
    Ok(names)
}

// Delete a single file at an absolute path.
#[tauri::command]
fn remove_file(path: String) -> Result<(), String> {
    std::fs::remove_file(&path).map_err(|e| e.to_string())
}

// Create a directory and any missing parents (idempotent).
#[tauri::command]
fn create_dir(path: String) -> Result<(), String> {
    std::fs::create_dir_all(&path).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Schema migrations for the local notes database.
    // NOTE: append new versions; never edit or reorder existing migrations.
    let migrations = vec![
        Migration {
            version: 1,
            description: "create notes table",
            sql: "CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL DEFAULT '',
                content TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "add notebooks and favorites",
            sql: "CREATE TABLE IF NOT EXISTS notebooks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            ALTER TABLE notes ADD COLUMN notebook_id INTEGER;
            ALTER TABLE notes ADD COLUMN favorite INTEGER NOT NULL DEFAULT 0;",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "add tags and note_tags join",
            sql: "CREATE TABLE IF NOT EXISTS tags (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE COLLATE NOCASE
            );
            CREATE TABLE IF NOT EXISTS note_tags (
                note_id INTEGER NOT NULL,
                tag_id INTEGER NOT NULL,
                PRIMARY KEY (note_id, tag_id)
            );",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "add templates",
            sql: "CREATE TABLE IF NOT EXISTS templates (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                content TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL
            );",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 5,
            description: "add note status (active/archived/trashed)",
            sql: "ALTER TABLE notes ADD COLUMN status TEXT NOT NULL DEFAULT 'active';",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 6,
            description: "add note reminder due date",
            sql: "ALTER TABLE notes ADD COLUMN reminder_at TEXT;",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 7,
            description: "add notebook parent for nesting",
            sql: "ALTER TABLE notebooks ADD COLUMN parent_id INTEGER;",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 8,
            description: "add guid columns to notes and notebooks",
            sql: "ALTER TABLE notes ADD COLUMN guid TEXT;
ALTER TABLE notebooks ADD COLUMN guid TEXT;",
            kind: MigrationKind::Up,
        },
    ];

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:uninotes.db", migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            write_text_file,
            read_text_file,
            list_dir,
            remove_file,
            create_dir
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
