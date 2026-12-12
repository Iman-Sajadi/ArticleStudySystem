/* Dashboard: read-only projection of the existing v1 mock data contract. */
(() => {
    'use strict';
    const names = ['users', 'articles', 'library_entries', 'summaries', 'notes', 'shares', 'comments'];
    const labels = {queued: 'Queued', reading: 'Reading', finished: 'Finished'};
    const time = value => Number.isFinite(Date.parse(value)) ? Date.parse(value) : 0;
    const latest = record => record.updated_at || record.created_at;
    const newest = (a, b) => time(b.date) - time(a.date) || b.id - a.id;

    function buildDashboard(userId, data) {
        const articles = new Map(data.articles.map(article => [article.id, article]));
        const entries = new Map(data.library_entries.map(entry => [entry.id, entry]));
        const mine = data.library_entries.filter(entry => entry.user_id === userId);
        const ownIds = new Set(mine.map(entry => entry.id));
        const ownArticleIds = new Set(mine.map(entry => entry.article_id));
        const catalog = {unique: articles.size, notAdded: [...articles.keys()].filter(id => !ownArticleIds.has(id)).length};
        const own = records => records.filter(record => ownIds.has(record.library_entry_id));
        const activeUsers = new Set(data.users.filter(u => u.role === 'researcher' && u.is_active === true).map(u => u.id));
        const activeShares = data.shares.filter(share => share.is_active === true && activeUsers.has(entries.get(share.library_entry_id)?.user_id) && activeUsers.has(share.recipient_id));
        const sent = own(activeShares);
        const received = activeShares.filter(share => share.recipient_id === userId && !ownIds.has(share.library_entry_id));
        const visibleIds = new Set([...ownIds, ...received.map(share => share.library_entry_id)]);
        const summaries = own(data.summaries);
        const notes = own(data.notes);
        const counts = {total: mine.length, queued: 0, reading: 0, finished: 0};
        for (const entry of mine) {
            if (!Object.hasOwn(labels, entry.status)) throw new Error('Invalid reading status');
            counts[entry.status]++;
        }
        const percent = counts.total ? counts.finished / counts.total * 100 : 0;
        const title = entryId => articles.get(entries.get(entryId)?.article_id)?.title || 'Article unavailable';
        const recent = mine.map(entry => ({id: entry.id, article: articles.get(entry.article_id), status: entry.status, date: entry.created_at})).sort(newest).slice(0, 5);
        const activity = [];
        function addActivity(records, kind, entryIdOf, description) {
            for (const record of records) {
                activity.push({id: record.id, kind, label: typeof description === 'function' ? description(record) : description, title: title(entryIdOf(record)), date: latest(record)});
            }
        }
        addActivity(mine, 'library', entry => entry.id, 'Library entry updated');
        addActivity(summaries, 'summary', record => record.library_entry_id, 'Summary saved');
        addActivity(notes, 'note', record => record.library_entry_id, 'Private note saved');
        addActivity(own(data.shares), 'share', record => record.library_entry_id, record => record.is_active ? 'Outgoing share updated' : 'Outgoing share revoked');
        addActivity(data.comments.filter(record => record.user_id === userId && visibleIds.has(record.library_entry_id)), 'comment', record => record.library_entry_id, 'Comment saved');
        activity.sort((a,b) => newest(a,b) || a.kind.localeCompare(b.kind));
        return {counts, catalog, percent, overview:{summaries: summaries.length, notes: notes.length, sent: sent.length, received: received.length}, recent, activity: activity.slice(0, 5)};
    }

    // Export pure calculation for repeatable Node tests without any browser storage.
    if (typeof module !== 'undefined' && module.exports) { module.exports = {buildDashboard}; return; }
    const root = document.getElementById('research-dashboard');
    if (!root) return;
    const byId = id => document.getElementById(id);
    const text = (id, value) => { byId(id).textContent = String(value); };
    const formatDate = value => time(value) ? new Intl.DateTimeFormat('en', {dateStyle:'medium', timeZone:'UTC'}).format(new Date(value)) + ' UTC' : 'Date unavailable';
    const formatPercent = value => new Intl.NumberFormat('en', {maximumFractionDigits:2}).format(value) + '%';
    const node = (tag, className, value) => {
        const element = document.createElement(tag);
        element.className = className;
        if (value !== undefined) element.textContent = value;
        return element;
    };
    function entryUrl(id) {
        if (!Number.isSafeInteger(id) || id <= 0) return null;
        return root.dataset.entryUrl.replace(/\/0\/$/, '/' + id + '/');
    }
    function render(user, model) {
        text('dashboard-username', user.username);
        text('stat-catalog-unique', model.catalog.unique);
        text('stat-catalog-not-added', model.catalog.notAdded);
        for (const [key, count] of Object.entries(model.counts)) text('stat-' + key, count);
        for (const [key, count] of Object.entries(model.overview)) text('stat-' + key, count);
        text('progress-percent', formatPercent(model.percent));
        text('progress-description', `${model.counts.finished} of ${model.counts.total} articles finished`);
        byId('completion-bar').style.width = model.percent + '%';
        byId('completion-progress').setAttribute('aria-valuenow', String(model.percent));
        byId('completion-progress').setAttribute('aria-valuetext', formatPercent(model.percent));
        for (const status of Object.keys(labels)) {
            const count = model.counts[status];
            text('legend-' + status, count);
            byId('distribution-' + status).style.width = (model.counts.total ? count / model.counts.total * 100 : 0) + '%';
        }
        byId('distribution').setAttribute('aria-label', Object.keys(labels).map(key => `${labels[key]}: ${model.counts[key]}`).join(', '));
        const recent = byId('recent-articles'); recent.replaceChildren();
        byId('recent-empty').hidden = model.recent.length > 0;
        for (const entry of model.recent) {
            const li = node('li', '');
            const info = node('div', '');
            const url = entryUrl(entry.id);
            const heading = node(entry.article && url ? 'a' : 'span', 'fw-semibold', entry.article?.title || 'Article unavailable');
            if (heading.tagName === 'A') heading.href = url;
            const authors = entry.article?.authors?.join(', ') || 'Unknown author';
            info.append(heading, node('p', 'small text-secondary mb-0', `${authors}${entry.article?.year ? ' · ' + entry.article.year : ''}`), node('p', 'small text-secondary mb-0', 'Added ' + formatDate(entry.date)));
            li.append(info, node('span', 'dashboard-status ' + entry.status, labels[entry.status])); recent.append(li);
        }
        const activities = byId('recent-activity'); activities.replaceChildren();
        byId('activity-empty').hidden = model.activity.length > 0;
        for (const item of model.activity) {
            const li = node('li', ''); const info = node('div', '');
            info.append(node('p', 'fw-semibold mb-1', item.label), node('p', 'small mb-1', item.title), node('p', 'small text-secondary mb-0', formatDate(item.date)));
            li.append(info); activities.append(li);
        }
    }
    let generation = 0;
    async function refresh() {
        const token = ++generation;
        byId('dashboard-content').hidden = true;
        byId('dashboard-error').hidden = true;
        byId('dashboard-loading').hidden = false;
        try {
            const user = await window.DemoAuth.currentUser();
            if (token !== generation) return;
            if (!user || user.role !== 'researcher') return; // auth.js owns redirect decisions.
            const records = await Promise.all(names.map(name => window.MockStore.load(name)));
            const model = buildDashboard(user.id, Object.fromEntries(names.map((name,i) => [name, records[i]])));
            const current = await window.DemoAuth.currentUser();
            if (token !== generation || !current || current.id !== user.id || current.role !== 'researcher') return;
            render(current, model);
            byId('dashboard-loading').hidden = true;
            byId('dashboard-content').hidden = false;
        } catch(error) {
            if (token !== generation) return;
            console.error('Dashboard load failed', error);
            byId('dashboard-loading').hidden = true;
            byId('dashboard-error').hidden = false;
        }
    }
    document.addEventListener('DOMContentLoaded', () => {
        byId('dashboard-retry').addEventListener('click', refresh);
        refresh();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
    window.addEventListener('storage', event => {
        if (event.key === null || ['users', ...names].some(name => event.key === window.MockStore.key(name))) refresh();
    });
})();
