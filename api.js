const BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000/api";

export const getThreads = async () => {
  const res = await fetch(`${BASE}/threads`);
  return res.json();
};

export const getThread = async (id) => {
  const res = await fetch(`${BASE}/thread/${id}`);
  return res.json();
};

export const createThread = async (data) => {
  const res = await fetch(`${BASE}/thread`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const addNode = async (data) => {
  const res = await fetch(`${BASE}/node`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const updateNode = async (id, data) => {
  const res = await fetch(`${BASE}/node/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const deleteNode = async (id) => {
  await fetch(`${BASE}/node/${id}`, {
    method: "DELETE",
  });
};
