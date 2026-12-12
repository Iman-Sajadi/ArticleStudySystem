/* Phase 2 article catalog and forms. Mock-only; never a security boundary. */
(() => {
    'use strict';
    const PAGE_SIZE = 10, MAX_PDF = 10 * 1024 * 1024;
    const norm = value => String(value ?? '').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
    const normalizeDoi = value => String(value ?? '').trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,'').trim().toLowerCase() || null;
    const titleFromFile = name => name.replace(/\.pdf$/i,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
    const ownEntry = (entries,user,articleId) => entries.find(e => e.user_id === user.id && e.article_id === articleId);
    const canEdit = (user,article,entries) => !!user?.is_active && (user.role === 'admin' || (user.role === 'researcher' && article.created_by === user.id && !entries.some(e => e.article_id === article.id && e.user_id !== user.id)));
    const canDelete = (user,article,entries) => canEdit(user,article,entries) && !entries.some(e => e.article_id === article.id);
    function matches(articles, fields, exclude = null) {
        const candidates = articles.filter(a => a.id !== exclude);
        const doi = normalizeDoi(fields.doi);
        const exact = doi ? candidates.find(a => normalizeDoi(a.doi) === doi) : null;
        const similar = !doi ? candidates.filter(a => norm(a.title) === norm(fields.title) && a.year === fields.year && a.authors.some(x => fields.authors.some(y => norm(x) === norm(y)))) : [];
        return {exact,similar};
    }
    function catalog(data,user,filters={}) {
        const q = norm(filters.q), cat = Number(filters.category), year = Number(filters.year);
        const rows = data.articles.filter(a => {
            const e = ownEntry(data.library_entries,user,a.id);
            return (!q || [a.title,...a.authors,a.doi,a.abstract].some(v=>norm(v).includes(q))) && (!cat || a.category_id===cat) && (!year || a.year===year) && (!filters.status || (filters.status==='not_added' ? !e : e?.status===filters.status));
        }).sort((a,b) => a.title.localeCompare(b.title,'en') || a.id-b.id);
        const pages=Math.max(1,Math.ceil(rows.length/PAGE_SIZE));
        const page=Math.min(pages,Math.max(1,Number(filters.page)||1));
        return {rows:rows.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE),count:rows.length,pages,page};
    }
    function validateFields(raw,categories) {
        const fields={title:String(raw.title??'').trim(),authors:String(raw.authors??'').split(/[\n;]+/).map(x=>x.trim()).filter(Boolean),year:Number(raw.year),doi:normalizeDoi(raw.doi),abstract:String(raw.abstract??'').trim(),category_id:String(raw.category_id??'').trim()===''?categories.find(c=>c.name==='Uncategorized')?.id:Number(raw.category_id)};
        const errors=[];
        if(!fields.title) errors.push('Enter an article title.');
        if(!fields.authors.length) errors.push('Enter at least one author.');
        if(!Number.isInteger(fields.year)||fields.year<1||fields.year>new Date().getFullYear()) errors.push('Enter a valid publication year (not in the future).');
        if(fields.doi&&!/^10\.\d{4,9}\/\S+$/i.test(fields.doi)) errors.push('Enter a valid DOI or leave it empty.');
        if(!categories.some(c=>c.id===fields.category_id)) errors.push('Select an available category.');
        return {fields,errors};
    }
    function validateLink(raw) {
        const value=String(raw??'').trim(); if(!value) return null;
        try { if(!/^https?:\/\/[^/\s?#\\]+/i.test(value)||/[\s\\]/.test(value)) throw Error(); const u=new URL(value); if(!['http:','https:'].includes(u.protocol)||!u.hostname||u.username||u.password) throw Error(); return u.href; }
        catch { throw new Error('Enter a valid http:// or https:// source URL.'); }
    }
    function fileError(file) {
        if(!file || !/\.pdf$/i.test(file.name) || (file.type && file.type!=='application/pdf')) return 'Select a PDF file only.';
        if(file.size<=0 || file.size>MAX_PDF) return 'PDF must be non-empty and no larger than 10 MB (10 MiB).';
        return '';
    }
    async function addEntry(store,data,user,articleId,source=null,file=null) {
        if(user.role!=='researcher'||!user.is_active) throw Error('Researcher access required.');
        if(!data.articles.some(a=>a.id===articleId)) throw Error('Article not found.');
        if(ownEntry(data.library_entries,user,articleId)) throw Error('This article is already in your library.');
        const now=new Date().toISOString();
        const entry={id:await store.nextId('library_entries',data.library_entries),user_id:user.id,article_id:articleId,status:'queued',source_url:source,article_file:file,created_at:now,updated_at:now};
        store.save('library_entries',[...data.library_entries,entry]); return entry;
    }
    async function createArticle(store,data,user,fields,source,file) {
        if(user.role!=='researcher'||!user.is_active) throw Error('Researcher access required.');
        if(matches(data.articles,fields).exact) throw Error('DOI already exists.');
        const now=new Date().toISOString();
        const article={id:await store.nextId('articles',data.articles),...fields,created_by:user.id,created_at:now,updated_at:now};
        const all=[...data.articles,article];
        store.save('articles',all);
        try {return await addEntry(store,{...data,articles:all},user,article.id,source,file);}
        catch(error) {store.save('articles',data.articles); throw error;}
    }
    function editArticle(store,data,user,id,fields) {
        const a=data.articles.find(x=>x.id===id);
        if(!a||!canEdit(user,a,data.library_entries)) throw Error('You cannot edit this article.');
        if(matches(data.articles,fields,id).exact) throw Error('DOI already exists.');
        store.save('articles',data.articles.map(x=>x.id===id?{...x,...fields,updated_at:new Date().toISOString()}:x));
    }
    function deleteArticle(store,data,user,id) {
        const a=data.articles.find(x=>x.id===id);
        if(!a||!canDelete(user,a,data.library_entries)) throw Error('Only an unreferenced article may be deleted by its creator or an admin.');
        store.save('articles',data.articles.filter(x=>x.id!==id));
    }
    const api={normalizeDoi,titleFromFile,ownEntry,canEdit,canDelete,matches,catalog,validateFields,validateLink,fileError,addEntry,createArticle,editArticle,deleteArticle};
    if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
    const $=id=>document.getElementById(id);
    const root=$('article-workspace'); if(!root) return;
    const store=window.MockStore, area=document.documentElement.dataset.layoutArea, admin=area==='admin';
    const pageType=root.dataset.page, articleId=Number(root.dataset.articleId)||0;
    let data,user, page=1, mode='manual', selected=null, previewUrl=null, fileVersion=0, filePending=false, busy=false;
    const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
    const url=(template,id)=>template.replace('/0/','/'+id+'/');
    const href=(label,path,cls='btn btn-outline-primary btn-sm')=>{const el=node('a',cls,label);el.href=path;return el;};
    const button=(label,fn,cls='btn btn-outline-primary btn-sm')=>{const el=node('button',cls,label);el.type='button';el.addEventListener('click',fn);return el;};
    function notice(text,kind='danger'){const el=$('article-message');el.textContent=text||'';el.className='alert alert-'+kind;el.hidden=!text;}
    async function load(){const names=['articles','categories','library_entries'];const values=await Promise.all(names.map(n=>store.load(n)));return Object.fromEntries(names.map((n,i)=>[n,values[i]]));}
    async function refreshUser(){const u=await window.DemoAuth.currentUser();if(!u||u.role!==area||u.id!==user.id)throw Error('Demo session changed. Reload and sign in again.');return u;}
    async function action(fn){if(busy)return;busy=true;root.setAttribute('aria-busy','true');notice('');try{user=await refreshUser();data=await load();await fn();}catch(e){notice(e.message||'Unable to save demo data.');}finally{busy=false;root.removeAttribute('aria-busy');}}
    const categoryName=id=>data.categories.find(c=>c.id===id)?.name||'Unknown category';
    function option(select,value,label){const el=node('option','',label);el.value=value;select.append(el);}
    function addOptions(select,items,blank){select.replaceChildren();if(blank)option(select,'',blank);for(const [id,label] of items)option(select,id,label);}
    function actionsFor(a){const box=node('div','d-flex flex-wrap gap-2');const e=ownEntry(data.library_entries,user,a.id);
        if(!admin){if(pageType!=='detail')box.append(href('Details',url(root.dataset.detailUrl,a.id)));if(e)box.append(href('In library',url(root.dataset.entryUrl,e.id)));else box.append(button('Add to library',()=>action(async()=>{await addEntry(store,data,user,a.id);data=await load();renderCurrent();notice('Added to your library (Queued).','success');}),'btn btn-primary btn-sm'));}
        if(canEdit(user,a,data.library_entries))box.append(href('Edit',url(root.dataset.editUrl,a.id)));
        if(canDelete(user,a,data.library_entries))box.append(button('Delete',()=>{if(!window.confirm('Delete this unreferenced article?'))return;action(async()=>{deleteArticle(store,data,user,a.id);data=await load();if(pageType==='detail')location.assign(root.dataset.listUrl);else{renderCurrent();notice('Article deleted.','success');}});},'btn btn-outline-danger btn-sm'));
        return box;
    }
    function renderList(){const model=catalog(data,user,{q:$('article-search').value,category:$('filter-category').value,year:$('filter-year').value,status:admin?'':$('filter-status').value,page});page=model.page;
        $('result-count').textContent=`${model.count} article${model.count===1?'':'s'} · Page ${page} of ${model.pages}`;
        $('article-rows').replaceChildren();$('article-empty').hidden=!!model.count;
        for(const a of model.rows){const card=node('article','app-card p-3 p-md-4 catalog-card');const head=node('div','d-flex flex-wrap gap-2 justify-content-between align-items-start');const title=node('h2','h5 mb-1',a.title);head.append(title,node('span','article-category',categoryName(a.category_id)));card.append(head,node('p','text-secondary mb-2',a.authors.join(', ')+' · '+a.year),node('p','small text-secondary mb-2',a.doi?'DOI: '+a.doi:'No DOI'),node('p','catalog-abstract mb-3',a.abstract||'No abstract provided.'));
            if(!admin){const e=ownEntry(data.library_entries,user,a.id);card.append(node('p','small fw-semibold mb-2',e?'My status: '+({queued:'Queued',reading:'Reading',finished:'Finished'}[e.status]||e.status):'Not in my library'));}
            card.append(actionsFor(a));$('article-rows').append(card);}
        $('prev-page').disabled=page===1;$('next-page').disabled=page===model.pages;$('page-indicator').textContent=`${page} / ${model.pages}`;
    }
    function renderDetail(){const a=data.articles.find(a=>a.id===articleId);const target=$('article-detail-body');target.replaceChildren();if(!a){target.append(node('p','text-secondary','Article not found.'));return;}
        target.append(node('h2','h3 mb-3',a.title));for(const [label,value] of [['Authors',a.authors.join(', ')],['Publication year',a.year],['DOI',a.doi||'Not provided'],['Category',categoryName(a.category_id)],['Abstract',a.abstract||'Not provided']]){target.append(node('h3','h6 text-secondary mt-3',label),node('p','article-value',String(value)));}target.append(actionsFor(a));
    }
    function clearFile(){fileVersion++;filePending=false;selected=null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;$('article-file').value='';$('selected-file').textContent='No PDF selected.';$('preview-pdf').hidden=true;$('preview-pdf').removeAttribute('href');$('clear-pdf').hidden=true;}
    async function selectFile(file){clearFile();const version=fileVersion;if(!file)return;const error=fileError(file);if(error){notice(error);return;}filePending=true;try{const bytes=new Uint8Array(await file.slice(0,1024).arrayBuffer());if(!new TextDecoder().decode(bytes).includes('%PDF-'))throw Error('This file does not look like a PDF.');if(version!==fileVersion)return;selected={name:file.name,size_bytes:file.size,content_type:'application/pdf',url:null};previewUrl=URL.createObjectURL(file);$('selected-file').textContent=`${file.name} · ${(file.size/1024/1024).toFixed(2)} MB (temporary preview only)`;$('preview-pdf').href=previewUrl;$('preview-pdf').hidden=false;$('clear-pdf').hidden=false;if(mode==='upload'&&!$('article-title').value.trim())$('article-title').value=titleFromFile(file.name);notice('PDF selected. Complete or review the metadata manually.','info');}catch(e){if(version===fileVersion)notice(e.message);}finally{if(version===fileVersion)filePending=false;}}
    function setMode(value){mode=value;$('mode-upload').setAttribute('aria-pressed',String(mode==='upload'));$('mode-manual').setAttribute('aria-pressed',String(mode==='manual'));$('mode-upload').classList.toggle('active',mode==='upload');$('mode-manual').classList.toggle('active',mode==='manual');$('mode-hint').textContent=mode==='upload'?'Choose a PDF first. Its filename suggests a title; complete the other fields yourself.':'Enter bibliographic information manually. You may also select a PDF or supply a source link.';if(mode==='upload'&&selected&&!$('article-title').value.trim())$('article-title').value=titleFromFile(selected.name);}
    function initForm(){const form=$('metadata-form');addOptions($('article-category'),[...data.categories].sort((a,b)=>Number(a.name==='Uncategorized')-Number(b.name==='Uncategorized')).map(c=>[c.id,c.name]));const editing=root.dataset.editMode==='true';
        if(editing){$('upload-controls').hidden=true;$('personal-source').hidden=true;$('mode-controls').hidden=true;$('save-article').textContent='Save metadata';const a=data.articles.find(x=>x.id===articleId);if(!a||!canEdit(user,a,data.library_entries)){form.hidden=true;notice(a?'You cannot edit this article. Other users may reference it.':'Article not found.');return;}for(const [id,value] of [['article-title',a.title],['article-authors',a.authors.join('\n')],['article-year',a.year],['article-doi',a.doi||''],['article-abstract',a.abstract],['article-category',a.category_id]])$(id).value=value;}
        else{$('article-category').value=String(data.categories.find(c=>c.name==='Uncategorized')?.id||'');setMode('upload');$('mode-upload').addEventListener('click',()=>setMode('upload'));$('mode-manual').addEventListener('click',()=>setMode('manual'));$('article-file').addEventListener('change',e=>selectFile(e.target.files[0]));$('clear-pdf').addEventListener('click',clearFile);const drop=$('pdf-drop');for(const type of ['dragenter','dragover'])drop.addEventListener(type,e=>{e.preventDefault();drop.classList.add('drag-active');});for(const type of ['dragleave','drop'])drop.addEventListener(type,e=>{e.preventDefault();drop.classList.remove('drag-active');if(type==='drop'){if(e.dataTransfer.files.length!==1){clearFile();notice('Select exactly one PDF.');}else selectFile(e.dataTransfer.files[0]);}});}
        form.addEventListener('submit',event=>{event.preventDefault();if(busy)return;if(filePending){notice('Wait until the PDF check completes.');return;}if(!editing&&mode==='upload'&&!selected){notice('Choose a valid PDF or switch to Manual entry.');return;}const raw={title:$('article-title').value,authors:$('article-authors').value,year:$('article-year').value,doi:$('article-doi').value,abstract:$('article-abstract').value,category_id:$('article-category').value};const picked=selected, linkValue=$('source-url').value;action(async()=>{const {fields,errors}=validateFields(raw,data.categories);if(errors.length){notice(errors.join(' '));return;}const source=editing?null:validateLink(linkValue);const dup=matches(data.articles,fields,editing?articleId:null);
            if(dup.exact){if(editing){notice('This DOI belongs to another article: '+dup.exact.title);return;}if(ownEntry(data.library_entries,user,dup.exact.id)){notice('This DOI already exists and is already in your library. No data changed.','warning');return;}if(!window.confirm('This DOI already belongs to “'+dup.exact.title+'”. Add that existing article to your library without changing its metadata?')){notice('No data changed.','info');return;}await addEntry(store,data,user,dup.exact.id,source,picked);location.assign(root.dataset.listUrl+'?saved=existing');return;}
            if(dup.similar.length&&!window.confirm('Possible duplicate: '+dup.similar.map(x=>x.title).join('; ')+'. Continue with this '+(editing?'edit':'new article')+'?')){notice('No data changed.','info');return;}
            if(editing){editArticle(store,data,user,articleId,fields);location.assign(root.dataset.listUrl+'?saved=edited');}else{await createArticle(store,data,user,fields,source,picked);location.assign(root.dataset.listUrl+'?saved=new');}});});
    }
    function renderCurrent(){if(pageType==='list')renderList();else if(pageType==='detail')renderDetail();}
    async function init(){try{user=await window.DemoAuth.currentUser();if(!user||user.role!==area)return;data=await load();if(pageType==='list'){addOptions($('filter-category'),[...data.categories].sort((a,b)=>Number(a.name==='Uncategorized')-Number(b.name==='Uncategorized')).map(c=>[c.id,c.name]),'All categories');addOptions($('filter-year'),[...new Set(data.articles.map(a=>a.year))].sort((a,b)=>b-a).map(y=>[y,y]),'All years');for(const id of ['article-search','filter-category','filter-year','filter-status'])$(id)?.addEventListener(id==='article-search'?'input':'change',()=>{page=1;renderList();});$('reset-filters').addEventListener('click',()=>{for(const id of ['article-search','filter-category','filter-year','filter-status'])if($(id))$(id).value='';page=1;renderList();});$('prev-page').addEventListener('click',()=>{page--;renderList();});$('next-page').addEventListener('click',()=>{page++;renderList();});const params=new URLSearchParams(location.search);const requestedStatus=params.get('status');if(!admin&&['queued','reading','finished','not_added'].includes(requestedStatus))$('filter-status').value=requestedStatus;const saved=params.get('saved');if(['new','existing','edited'].includes(saved)){notice(saved==='edited'?'Article metadata updated.':'Article added to your library (Queued).','success');history.replaceState(null,'',location.pathname);}renderList();}else if(pageType==='form')initForm();else renderDetail();$('article-loading').hidden=true;$('article-content').hidden=false;}catch(e){$('article-loading').hidden=true;notice(e.message||'Could not load articles.');}}
    document.addEventListener('DOMContentLoaded',init);
    window.addEventListener('pagehide',()=>{if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}});
    window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
})();
