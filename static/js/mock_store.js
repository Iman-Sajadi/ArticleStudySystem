/* Local frontend fixtures only. Never store real personal information. */
(() => {
    'use strict';
    const prefix = 'articleStudy:v1:';
    const collections = new Set(['users','categories','articles','library_entries','summaries','notes','shares','comments','ratings']);
    const pending = new Map();
    function key(name) {
        if (!collections.has(name)) throw new Error('Unknown collection');
        return prefix + name;
    }
    function parse(raw) {
        const records = JSON.parse(raw);
        if (!Array.isArray(records)) throw new Error('Invalid mock data');
        return records;
    }
    async function load(name) {
        const storageKey = key(name);
        const existing = localStorage.getItem(storageKey);
        if (existing !== null) return parse(existing);
        if (!pending.has(name)) {
            pending.set(name, (async () => {
                const base = document.documentElement.dataset.dataUrl;
                const response = await fetch(base + name + '.json', {cache:'no-store'});
                if (!response.ok) throw new Error('Could not load ' + name);
                const records = parse(await response.text());
                // Do not overwrite another tab's initialization.
                const latest = localStorage.getItem(storageKey);
                if (latest !== null) return parse(latest);
                save(name, records);
                return records;
            })().finally(() => pending.delete(name)));
        }
        return pending.get(name);
    }
    function save(name, records) {
        if (!Array.isArray(records)) throw new Error('Expected array');
        localStorage.setItem(key(name), JSON.stringify(records));
    }
    async function nextId(name, records) {
        const counter = key(name) + ':lastId';
        const last = Number(localStorage.getItem(counter) || 0);
        const id = Math.max(last, 0, ...records.map(r => r.id)) + 1;
        if (!Number.isSafeInteger(id)) throw new Error('Invalid identifier');
        localStorage.setItem(counter, String(id));
        return id;
    }
    window.MockStore = Object.freeze({load, save, nextId, key});
})();
