// Optional development check: node tests/dashboard.test.cjs (Node 18+).
// Not a runtime dependency of ArticleStudySystem.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {buildDashboard} = require('../static/js/dashboard.js');
const names = ['users', 'articles', 'library_entries', 'summaries', 'notes', 'shares', 'comments'];
const data = Object.fromEntries(names.map(name => [name, JSON.parse(fs.readFileSync(path.join(__dirname, '../static/data', name + '.json'), 'utf8'))]));
const expectations = [
    [1, {total:11, queued:4, reading:4, finished:3}, {summaries:1, notes:2, sent:2, received:0}, 3/11*100],
    [2, {total:2, queued:1, reading:1, finished:0}, {summaries:1, notes:1, sent:0, received:1}, 0],
    [3, {total:1, queued:0, reading:0, finished:1}, {summaries:0, notes:0, sent:0, received:1}, 100],
    [6, {total:0, queued:0, reading:0, finished:0}, {summaries:0, notes:0, sent:0, received:0}, 0],
];
const snapshot = JSON.stringify(data);
for (const [id, counts, overview, percent] of expectations) {
    const model = buildDashboard(id, data);
    assert.deepEqual(model.counts, counts);
    assert.deepEqual(model.catalog,{unique:12,notAdded:12-counts.total});
    assert.deepEqual(model.overview, overview);
    assert.equal(model.percent, percent);
    assert.equal(model.recent.length, Math.min(5, counts.total));
    assert.ok(model.recent.every(record => data.library_entries.find(e => e.id === record.id).user_id === id));
    assert.ok(model.activity.length <= 5);
    assert.ok(!JSON.stringify(model.activity).includes('Private note A:'));
    if (id === 6) assert.deepEqual(model.activity, []);
    if (id === 3) assert.ok(model.activity.every(record => record.kind !== 'comment'));
    console.log('PASS user', id, model.counts, model.overview, model.percent.toFixed(2) + '%');
}
assert.deepEqual(buildDashboard(1,data).recent.map(e=>e.id),[11,10,9,8,7]);
assert.equal(JSON.stringify(data), snapshot);
const changed = structuredClone(data);
changed.library_entries.find(e=>e.id===2).status='finished';
assert.equal(buildDashboard(1,changed).counts.finished,4);
assert.equal(buildDashboard(2,changed).counts.finished,0);
changed.shares.find(s=>s.id===1).is_active=false;
assert.equal(buildDashboard(2,changed).overview.received,0);
assert.equal(buildDashboard(1,changed).overview.sent,1);
changed.library_entries.push({id:15,user_id:6,article_id:1,status:'queued',created_at:'2026-12-12T10:00:00Z'});
assert.equal(buildDashboard(6,changed).counts.total,1);
assert.equal(buildDashboard(6,changed).recent[0].id,15);
assert.equal(buildDashboard(6,changed).percent,0);
console.log('PASS sorting, isolation, read-only calculation, updates, revocation and newly added entry');

const disabled = structuredClone(data);
disabled.users.find(u=>u.id===2).is_active=false;
assert.equal(buildDashboard(1,disabled).overview.sent,1);
assert.equal(buildDashboard(2,disabled).overview.received,0);
disabled.users.find(u=>u.id===2).is_active=true;
assert.equal(buildDashboard(1,disabled).overview.sent,2);
disabled.users.find(u=>u.id===1).is_active=false;
assert.equal(buildDashboard(2,disabled).overview.received,0);
console.log('PASS effective share counts after account deactivation and reactivation');
