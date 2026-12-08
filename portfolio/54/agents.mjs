// Session memory. Scripted and generated claims are not scenario evidence.
export function createAgentMemory() {
    const history = [];
    const seen = new Set();
    return {
        history,
        add(speaker, text, origin = 'scripted', key = null) {
            if (key && seen.has(key)) return;
            if (key) seen.add(key);
            history.push({speaker, text, origin});
        },
        reset() { history.length = 0; seen.clear(); }
    };
}
