import React, { useEffect, useState } from "react";
import {
  getThreads,
  getThread,
  createThread,
  addNode,
  deleteNode,
  updateNode,
} from "./api";
import { buildTree } from "./buildtree";
import Node from "./node";
import Header from "./header";
import Thread from "./thread";
import Topic from "./topic";

function App() {
  const [threads, setThreads] = useState([]);
  const [activeThread, setActiveThread] = useState(null);
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadThreads = async () => {
    const data = await getThreads();
    setThreads(data);
    if (!activeThread && data.length > 0) {
      setActiveThread(data[0]);
    }
  };

  const loadThread = async (threadId) => {
    if (!threadId) return;
    setLoading(true);
    const data = await getThread(threadId);
    setTree(buildTree(data.nodes || []));
    setLoading(false);
  };

  const countNodes = (items) => {
    return items.reduce((sum, item) => sum + 1 + countNodes(item.children || []), 0);
  };

  useEffect(() => {
    loadThreads();
  }, []);

  useEffect(() => {
    if (activeThread) {
      loadThread(activeThread.id);
    }
  }, [activeThread]);

  const handleCreateTopic = async (title) => {
    const thread = await createThread({ title });
    await loadThreads();
    setActiveThread(thread);
  };

  const handleAdd = async (parent_id, content, node_type = "question") => {
    if (!content || !activeThread) return;
    await addNode({
      thread_id: activeThread.id,
      parent_id,
      content,
      node_type,
    });
    loadThread(activeThread.id);
  };

  const handleUpdate = async (id, content, node_type) => {
    if (!content) return;
    await updateNode(id, { content, node_type });
    loadThread(activeThread.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this node and its replies?")) return;
    await deleteNode(id);
    loadThread(activeThread.id);
  };

  return (
    <div className="app-shell">
      <Header />

      <div className="page-container">
        <aside className="sidebar">
          <div className="panel">
            <h2>Topics</h2>
            <Topic onCreate={handleCreateTopic} />
            <div className="topic-list">
              {threads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  className={`topic-item ${activeThread?.id === thread.id ? "active" : ""
                    }`}
                  onClick={() => setActiveThread(thread)}
                >
                  {thread.title}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="content">
          <div className="panel">
            {activeThread ? (
              <>
                <div className="thread-header">
                  <div>
                    <h1 className="thread-title">{activeThread.title}</h1>
                    <p className="thread-subtitle">
                      {countNodes(tree)} discussion nodes • Organize questions, answers, and follow-ups
                    </p>
                  </div>
                </div>
                <Thread onAdd={handleAdd} label="Add a question, answer, or follow-up" buttonText="Add point" />
                {loading ? (
                  <p className="loading-state">Loading discussion...</p>
                ) : (
                  <div className="board-grid">
                    {[
                      { key: "question", title: "Questions", description: "Start the discussion with a question" },
                      { key: "answer", title: "Answers", description: "Provide clear, useful answers" },
                      { key: "follow-up", title: "Follow-ups", description: "Add next-step questions or clarifications" },
                    ].map((column) => {
                      const nodesByType = tree.filter((node) => node.node_type === column.key);
                      return (
                        <div key={column.key} className="board-column">
                          <div className="board-column-header">
                            <h3>{column.title}</h3>
                            <p>{column.description}</p>
                          </div>
                          {nodesByType.length === 0 ? (
                            <div className="empty-column">No items yet</div>
                          ) : (
                            nodesByType.map((node) => (
                              <Node
                                key={node.id}
                                node={node}
                                onAdd={handleAdd}
                                onDelete={handleDelete}
                                onUpdate={handleUpdate}
                              />
                            ))
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <p className="empty-state">
                Create the first topic to start a structured discussion.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
