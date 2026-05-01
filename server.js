import express from "express";
import sqlite3 from "sqlite3";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 4000;
const dbPath = path.join(__dirname, "discussion.db");

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Unable to open database:", err);
        process.exit(1);
    }
});

db.serialize(() => {
    db.run("PRAGMA foreign_keys = ON;");
    db.run(
        `CREATE TABLE IF NOT EXISTS threads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`
    );
    db.run(
        `CREATE TABLE IF NOT EXISTS nodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thread_id INTEGER NOT NULL,
      parent_id INTEGER,
      content TEXT NOT NULL,
      node_type TEXT NOT NULL DEFAULT 'question',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(thread_id) REFERENCES threads(id) ON DELETE CASCADE,
      FOREIGN KEY(parent_id) REFERENCES nodes(id) ON DELETE CASCADE
    )`
    );
});

function ensureNodeTypeColumn() {
    return new Promise((resolve, reject) => {
        db.all("PRAGMA table_info(nodes);", [], (err, rows) => {
            if (err) return reject(err);
            if (rows.some((col) => col.name === "node_type")) {
                return resolve();
            }

            db.run(
                "ALTER TABLE nodes ADD COLUMN node_type TEXT NOT NULL DEFAULT 'question';",
                [],
                (alterErr) => {
                    if (alterErr) return reject(alterErr);
                    resolve();
                }
            );
        });
    });
}

ensureNodeTypeColumn().catch((err) => {
    console.error("Database migration failed:", err);
    process.exit(1);
});

function runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) return reject(err);
            resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}

function allQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

function getQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) return reject(err);
            resolve(row);
        });
    });
}

async function seedDatabase() {
    const threads = await allQuery("SELECT id FROM threads LIMIT 1");
    if (threads.length === 0) {
        const threadResult = await runQuery("INSERT INTO threads (title) VALUES (?)", [
            "What is AI?",
        ]);
        const threadId = threadResult.lastID;

        const rootNode = await runQuery(
            "INSERT INTO nodes (thread_id, parent_id, content, node_type) VALUES (?, ?, ?, ?)",
            [threadId, null, "What is AI?", "question"],
        );
        const rootId = rootNode.lastID;

        const supervised = await runQuery(
            "INSERT INTO nodes (thread_id, parent_id, content, node_type) VALUES (?, ?, ?, ?)",
            [threadId, rootId, "What is supervised learning?", "question"],
        );
        const unsupervised = await runQuery(
            "INSERT INTO nodes (thread_id, parent_id, content, node_type) VALUES (?, ?, ?, ?)",
            [threadId, rootId, "What is unsupervised learning?", "question"],
        );

        await runQuery(
            "INSERT INTO nodes (thread_id, parent_id, content, node_type) VALUES (?, ?, ?, ?)",
            [threadId, supervised.lastID, "Learning with labeled data", "answer"],
        );
        await runQuery(
            "INSERT INTO nodes (thread_id, parent_id, content, node_type) VALUES (?, ?, ?, ?)",
            [threadId, unsupervised.lastID, "Patterns discovered without labels", "answer"],
        );
    }
}

seedDatabase().catch((err) => {
    console.error("Seeding failed:", err);
});

app.get("/api/threads", async (req, res) => {
    try {
        const threads = await allQuery(
            "SELECT id, title, created_at FROM threads ORDER BY created_at DESC"
        );
        res.json(threads);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get("/api/thread/:id", async (req, res) => {
    try {
        const threadId = Number(req.params.id);
        const thread = await getQuery(
            "SELECT id, title, created_at FROM threads WHERE id = ?",
            [threadId]
        );
        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }
        const nodes = await allQuery(
            "SELECT id, thread_id, parent_id, content, node_type, created_at, updated_at FROM nodes WHERE thread_id = ? ORDER BY id",
            [threadId]
        );
        res.json({ thread, nodes });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post("/api/thread", async (req, res) => {
    try {
        const { title } = req.body;
        if (!title || !title.trim()) {
            return res.status(400).json({ error: "Title is required" });
        }
        const result = await runQuery(
            "INSERT INTO threads (title) VALUES (?)",
            [title.trim()]
        );
        const thread = await getQuery(
            "SELECT id, title, created_at FROM threads WHERE id = ?",
            [result.lastID]
        );
        res.status(201).json(thread);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post("/api/node", async (req, res) => {
    try {
        const { thread_id, parent_id = null, content, node_type = "question" } = req.body;
        const validTypes = ["question", "answer", "follow-up"];
        if (!thread_id || !content || !content.trim()) {
            return res
                .status(400)
                .json({ error: "thread_id and content are required" });
        }
        if (!validTypes.includes(node_type)) {
            return res.status(400).json({ error: "Invalid node type" });
        }
        if (parent_id) {
            const parent = await getQuery("SELECT id FROM nodes WHERE id = ?", [
                parent_id,
            ]);
            if (!parent) {
                return res.status(400).json({ error: "Parent node not found" });
            }
        }
        const result = await runQuery(
            "INSERT INTO nodes (thread_id, parent_id, content, node_type) VALUES (?, ?, ?, ?)",
            [thread_id, parent_id, content.trim(), node_type]
        );
        const node = await getQuery(
            "SELECT id, thread_id, parent_id, content, node_type, created_at, updated_at FROM nodes WHERE id = ?",
            [result.lastID]
        );
        res.status(201).json(node);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put("/api/node/:id", async (req, res) => {
    try {
        const nodeId = Number(req.params.id);
        const { content, node_type } = req.body;
        const validTypes = ["question", "answer", "follow-up"];
        if (!content || !content.trim()) {
            return res.status(400).json({ error: "Content is required" });
        }
        if (node_type && !validTypes.includes(node_type)) {
            return res.status(400).json({ error: "Invalid node type" });
        }
        const updateParams = [content.trim()];
        let sql = "UPDATE nodes SET content = ?, updated_at = CURRENT_TIMESTAMP";
        if (node_type) {
            sql += ", node_type = ?";
            updateParams.push(node_type);
        }
        sql += " WHERE id = ?";
        updateParams.push(nodeId);

        await runQuery(sql, updateParams);
        const node = await getQuery(
            "SELECT id, thread_id, parent_id, content, node_type, created_at, updated_at FROM nodes WHERE id = ?",
            [nodeId]
        );
        res.json(node);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete("/api/node/:id", async (req, res) => {
    try {
        const nodeId = Number(req.params.id);
        await runQuery("DELETE FROM nodes WHERE id = ?", [nodeId]);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});
