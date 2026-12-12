// Step 12 regression tests; no npm packages required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dashboard = require('../static/js/dashboard.js');
const articles = require('../static/js/articles.js');
const library = require('../static/js/library.js');
const admin = require('../static/js/administration.js');
const names = ['users','categories','articles','library_entries','summaries','notes','shares','comments','ratings'];
const seed = Object.fromEntries(names.map(n => [n, JSON.parse(fs.readFileSync(path.join(__dirname,'../static/data',n+'.json'),'utf8'))]));
const [a,b,c,manager] = seed.users;
const initial = JSON.stringify(seed);
for (const user of [a,b,c,{...a,id:999}]) {
    const model = dashboard.buildDashboard(user.id,seed);
    assert.equal(model.catalog.notAdded,articles.catalog(seed,user,{status:'not_added'}).count);
    assert.equal(model.catalog.unique,12);
    assert.equal(model.percent,model.counts.total?model.counts.finished/model.counts.total*100:0);
}
assert.equal(JSON.stringify(seed),initial);
console.log('PASS catalog matches personal filter, new user and unchanged reading denominator');
const d=structuredClone(seed), missing=d.articles.find(x=>!d.library_entries.some(e=>e.user_id===a.id&&e.article_id===x.id));
const original=dashboard.buildDashboard(a.id,d);
d.library_entries.push({id:900,user_id:a.id,article_id:missing.id,status:'queued',created_at:'2026-12-12T00:00:00Z'});
assert.equal(dashboard.buildDashboard(a.id,d).catalog.notAdded,0);
assert.equal(dashboard.buildDashboard(b.id,d).catalog.notAdded,10);
d.library_entries.pop();
assert.deepEqual(dashboard.buildDashboard(a.id,d).catalog,original.catalog);
d.articles.push({...d.articles[0],id:901});
assert.equal(dashboard.buildDashboard(a.id,d).catalog.notAdded,2);
d.library_entries.push({...d.library_entries[0],id:902});
assert.equal(dashboard.buildDashboard(a.id,d).catalog.notAdded,2); // duplicate entry cannot distort set difference
assert.deepEqual(dashboard.buildDashboard(a.id,{...d,articles:[],library_entries:[]}).catalog,{unique:0,notAdded:0});
console.log('PASS add/remove, new public article, duplicates and empty catalog');
const r=admin.reports(seed,manager).articles;
assert.equal(r.subjectCount,5);assert.equal(r.uncategorized,1);
assert.equal(r.categories.at(-2).name,'Data Science');assert.equal(r.categories.at(-1).name,'Uncategorized');
assert.equal(r.categories.reduce((n,x)=>n+x.count,0),r.unique);
const extra=structuredClone(seed);extra.categories.push({id:88,name:'New category'});
assert.equal(admin.reports(extra,manager).articles.subjectCount,6);
assert.equal(admin.reports(extra,manager).articles.categories.at(-1).name,'Uncategorized');
extra.articles[0].category_id=5;
assert.equal(admin.reports(extra,manager).articles.uncategorized,2);
assert.equal(admin.reports(extra,manager).articles.unique,12);
assert.equal(JSON.stringify(seed),initial);
console.log('PASS category order, subject count, reserved bucket and reassignment without data mutation');
for(const fn of [articles.validateLink,library.validateLink]){
  assert.equal(fn(''),null);assert.equal(fn('  https://example.com/a  '),'https://example.com/a');
  assert.equal(fn('http://example.com/a?q=1'),'http://example.com/a?q=1');
  for(const s of ['https:example.com','https:/example.com','https:///example.com','https://','javascript:alert(1)','https://user:pass@example.com','https://exa mple.com','https://example.com\\a','example.com'])assert.throws(()=>fn(s),/valid/);
}
const raw={title:'Test',authors:'Test Author',year:2024,category_id:''};
assert.equal(articles.validateFields(raw,seed.categories).fields.category_id,5);
for(const id of ['bad',0,999])assert.ok(articles.validateFields({...raw,category_id:id},seed.categories).errors.includes('Select an available category.'));
console.log('PASS stricter link and category validation');
