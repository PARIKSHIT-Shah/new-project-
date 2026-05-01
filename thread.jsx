import React, { useState } from "react";

function Thread({ onAdd, label = "Add a top-level idea", buttonText = "Add point" }) {
    const [text, setText] = useState("");
    const [type, setType] = useState("question");

    return (
        <form
            className="form-group"
            onSubmit={(event) => {
                event.preventDefault();
                if (!text.trim()) return;
                onAdd(null, text.trim(), type);
                setText("");
            }}
        >
            <label htmlFor="node-content">{label}</label>
            <input
                id="node-content"
                className="input-field"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Add a question, answer, or follow-up."
            />
            <select
                className="input-field"
                value={type}
                onChange={(event) => setType(event.target.value)}
            >
                <option value="question">Question</option>
                <option value="answer">Answer</option>
                <option value="follow-up">Follow-up</option>
            </select>
            <button type="submit" className="button">
                {buttonText}
            </button>
        </form>
    );
}

export default Thread;
