import React, { useEffect, useState } from "react";

const TYPE_LABELS = {
    question: "Question",
    answer: "Answer",
    "follow-up": "Follow-up",
};

function Node({ node, onAdd, onDelete, onUpdate }) {
    const [replyOpen, setReplyOpen] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [replyType, setReplyType] = useState("follow-up");
    const [editing, setEditing] = useState(false);
    const [editText, setEditText] = useState(node.content);
    const [editType, setEditType] = useState(node.node_type);

    useEffect(() => {
        setEditText(node.content);
        setEditType(node.node_type);
    }, [node.content, node.node_type]);

    return (
        <div className="node-card">
            <div className={`node-badge node-badge-${node.node_type}`}>{TYPE_LABELS[node.node_type]}</div>
            {editing ? (
                <div className="form-group">
                    <textarea
                        className="textarea-field"
                        value={editText}
                        onChange={(event) => setEditText(event.target.value)}
                    />
                    <select
                        className="input-field"
                        value={editType}
                        onChange={(event) => setEditType(event.target.value)}
                    >
                        <option value="question">Question</option>
                        <option value="answer">Answer</option>
                        <option value="follow-up">Follow-up</option>
                    </select>
                    <div className="node-actions">
                        <button
                            type="button"
                            className="button"
                            onClick={() => {
                                onUpdate(node.id, editText.trim(), editType);
                                setEditing(false);
                            }}
                        >
                            Save
                        </button>
                        <button
                            type="button"
                            className="button secondary"
                            onClick={() => {
                                setEditing(false);
                                setEditText(node.content);
                                setEditType(node.node_type);
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <p className="node-content">{node.content}</p>
                    <div className="node-actions">
                        <button type="button" onClick={() => setReplyOpen(!replyOpen)}>
                            Reply
                        </button>
                        <button type="button" onClick={() => setEditing(true)}>
                            Edit
                        </button>
                        <button type="button" className="delete" onClick={() => onDelete(node.id)}>
                            Delete
                        </button>
                    </div>
                </>
            )}

            {replyOpen && (
                <div className="form-group" style={{ marginTop: "0.75rem" }}>
                    <textarea
                        className="textarea-field"
                        value={replyText}
                        onChange={(event) => setReplyText(event.target.value)}
                        placeholder="Write a reply..."
                    />
                    <select
                        className="input-field"
                        value={replyType}
                        onChange={(event) => setReplyType(event.target.value)}
                    >
                        <option value="question">Question</option>
                        <option value="answer">Answer</option>
                        <option value="follow-up">Follow-up</option>
                    </select>
                    <button
                        type="button"
                        className="button"
                        onClick={() => {
                            if (!replyText.trim()) return;
                            onAdd(node.id, replyText.trim(), replyType);
                            setReplyText("");
                            setReplyOpen(false);
                        }}
                    >
                        Post reply
                    </button>
                </div>
            )}

            {node.children.length > 0 && (
                <div className="node-children">
                    {node.children.map((child) => (
                        <Node
                            key={child.id}
                            node={child}
                            onAdd={onAdd}
                            onDelete={onDelete}
                            onUpdate={onUpdate}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default Node;
