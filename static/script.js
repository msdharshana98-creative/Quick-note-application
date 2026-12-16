const noteInput = document.getElementById("noteInput");
const saveButton = document.getElementById("saveButton");
const notesList = document.getElementById("notesList");
const message = document.getElementById("message");
const noteCount = document.getElementById("noteCount");

// Load saved notes from Flask API
async function loadNotes() {
    try {
        const response = await fetch("/notes");
        const notes = await response.json();

        notesList.innerHTML = "";

        noteCount.textContent =
            `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;

        if (notes.length === 0) {
            notesList.innerHTML =
                "<p>No notes yet. Add your first note!</p>";
            return;
        }

        notes.forEach(note => {
            const card = document.createElement("div");
            card.className = "note-card";

            const text = document.createElement("p");
            text.className = "note-text";
            text.textContent = note.text;

            const date = document.createElement("small");
            date.className = "note-date";
            date.textContent = new Date(note.created_at).toLocaleString();

            card.appendChild(text);
            card.appendChild(date);

            notesList.appendChild(card);
        });

    } catch (error) {
        notesList.textContent = "Unable to load notes.";
    }
}

// Save a new note
async function saveNote() {
    const text = noteInput.value.trim();

    message.textContent = "";

    if (!text) {
        message.textContent = "Please enter a note!";
        return;
    }

    saveButton.disabled = true;

    try {
        const response = await fetch("/notes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text: text })
        });

        const result = await response.json();

        if (!response.ok) {
            message.textContent = result.error;
            return;
        }

        noteInput.value = "";
        message.textContent = "Note saved successfully!";

        await loadNotes();

    } catch (error) {
        message.textContent = "Something went wrong!";
    } finally {
        saveButton.disabled = false;
    }
}

// Button click event
saveButton.addEventListener("click", saveNote);

// Display notes when page loads
loadNotes();
