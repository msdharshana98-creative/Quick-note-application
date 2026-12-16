from flask import Flask, jsonify, render_template, request
import sqlite3
from pathlib import Path
from datetime import datetime, timezone

app = Flask(__name__)
DATABASE = Path(__file__).with_name("notes.db")

def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection

def initialize_database():
    with get_db_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


def home():
    return render_template("index.html")


def get_notes():
    with get_db_connection() as connection:
        rows = connection.execute(
            "SELECT id, text, created_at FROM notes ORDER BY id DESC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])


def create_note():
    data = request.get_json(silent=True) or {}
    note_text = data.get("text", "")

    if not isinstance(note_text, str) or not note_text.strip():
        return jsonify({"error": "Note cannot be empty."}), 400

    created_at = datetime.now(timezone.utc).isoformat()

    with get_db_connection() as connection:
        cursor = connection.execute(
            "INSERT INTO notes (text, created_at) VALUES (?, ?)",
            (note_text.strip(), created_at)
        )
        note_id = cursor.lastrowid

    return jsonify({
        "id": note_id,
        "text": note_text.strip(),
        "created_at": created_at
    }), 201

if __name__ == "__main__":
    initialize_database()
    app.run(debug=True)
