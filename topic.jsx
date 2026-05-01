import React, { useState } from "react";

function Topic({ onCreate }) {
    const [title, setTitle] = useState("");

    return (
        <form
            className="form-group"
            onSubmit={(event) => {
                event.preventDefault();
                if (!title.trim()) return;
                onCreate(title.trim());
                setTitle("");
            }}
        >
            <label htmlFor="topic-title">Create a new discussion topic</label>
            <input
                id="topic-title"
                className="input-field"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Example: What is an AI agent?"
            />
            <button type="submit" className="button">
                Add topic
            </button>
        </form>
    );
}

export default Topic;
