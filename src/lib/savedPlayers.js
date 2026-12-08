const STORAGE_KEY = 'karambola_savedPlayers';
const MAX_SAVED = 40;

export const normalizeName = (name) => name.trim().toLowerCase();

export function loadSavedPlayers() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved.filter(n => typeof n === 'string' && n.trim()) : [];
    } catch {
        return [];
    }
}

function store(names) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(names));
    return names;
}

// Puts the given names at the front (most recently used first), without duplicates.
export function rememberPlayers(names) {
    const fresh = names.map(n => n.trim()).filter(Boolean);
    const seen = new Set();
    const merged = [...fresh, ...loadSavedPlayers()].filter(n => {
        const key = normalizeName(n);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
    return store(merged.slice(0, MAX_SAVED));
}

export function forgetPlayer(name) {
    const key = normalizeName(name);
    return store(loadSavedPlayers().filter(n => normalizeName(n) !== key));
}
