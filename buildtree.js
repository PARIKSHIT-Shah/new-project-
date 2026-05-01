export function buildTree(nodes) {
    const map = {};
    const roots = [];

    nodes.forEach(node => {
        map[node.id] = { ...node, children: [] };
    });

    nodes.forEach(node => {
        if (node.parent_id) {
            map[node.parent_id].children.push(map[node.id]);
        } else {
            roots.push(map[node.id]);
        }
    });

    return roots;
}