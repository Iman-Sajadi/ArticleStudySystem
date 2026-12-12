/* Demo-only authentication. Real access control belongs on the server. */
(() => {
    'use strict';
    const root = document.documentElement;
    const routes = root.dataset;
    const sessionKey = 'articleStudy:v1:sessionUserId';
    const flashKey = 'articleStudy:v1:authFlash';
    const demoPassword = 'Demo1234';
    const normalize = value => value.trim().toLowerCase();
    const store = window.MockStore;
    const destination = user => user.role === 'admin' ? routes.adminUrl : routes.dashboardUrl;
    const go = path => location.replace(path);
    function flash(message) { sessionStorage.setItem(flashKey, message); }
    async function currentUser() {
        const id = Number(sessionStorage.getItem(sessionKey));
        if (!id) return null;
        const user = (await store.load('users')).find(u => u.id === id && u.is_active === true && ['admin','researcher'].includes(u.role));
        if (!user) sessionStorage.removeItem(sessionKey);
        return user || null;
    }
    async function register({username,email,password,confirm_password}) {
        username = username.trim(); email = email.trim();
        const errors = {};
        if (!/^[\w.@+\-]{3,150}$/.test(username)) errors.username = 'Use 3–150 valid username characters.';
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid fictional email address.';
        if (password !== demoPassword) errors.password = 'Use the shared demo password: Demo1234.';
        if (!confirm_password || password !== confirm_password) errors.confirm_password = 'Passwords must match.';
        if (Object.keys(errors).length) return {errors};
        const create = async () => {
            const users = await store.load('users');
            if (users.some(u => normalize(u.username) === normalize(username))) errors.username = 'Username is already registered.';
            if (users.some(u => normalize(u.email) === normalize(email))) errors.email = 'Email is already registered.';
            if (Object.keys(errors).length) return {errors};
            const user = {id:await store.nextId('users',users),username,email,role:'researcher',is_active:true,created_at:new Date().toISOString()};
            store.save('users', [...users,user]);
            return {user};
        };
        // Serialize registration across tabs when Web Locks is available.
        return navigator.locks ? navigator.locks.request('articleStudy:v1:register',create) : create();
    }
    async function login({username,password}) {
        const errors = {};
        if (!username.trim()) errors.username = 'Enter your username.';
        if (!password) errors.password = 'Enter the demo password.';
        if (Object.keys(errors).length) return {errors};
        const user = (await store.load('users')).find(u => normalize(u.username) === normalize(username));
        if (!user || password !== demoPassword || !['admin','researcher'].includes(user.role)) return {message:'Invalid username or demo password.'};
        if (user.is_active !== true) return {message:'This account is inactive.'};
        sessionStorage.setItem(sessionKey,String(user.id));
        return {user};
    }
    function logout() { sessionStorage.removeItem(sessionKey); sessionStorage.removeItem(flashKey); go(routes.homeUrl); }
    function message(text,kind='danger') {
        const el = document.getElementById('auth-message');
        if (!el) return;
        el.className = 'alert alert-' + kind; el.textContent = text; el.hidden = !text;
    }
    function showErrors(form, errors={}) {
        for (const el of form.querySelectorAll('[data-error]')) {
            const name = el.dataset.error; const input = form.elements.namedItem(name);
            el.textContent = errors[name] || '';
            input.classList.toggle('is-invalid',Boolean(errors[name]));
            if (errors[name]) input.setAttribute('aria-invalid','true'); else input.removeAttribute('aria-invalid');
        }
        const first = form.querySelector('.is-invalid'); if (first) first.focus();
    }
    function bindForm(form) {
        const fieldset = form.querySelector('fieldset');
        const toggle = document.getElementById('show-password');
        toggle.addEventListener('change',() => {
            for (const name of ['password','confirm_password']) {
                const input = form.elements.namedItem(name); if (input) input.type = toggle.checked ? 'text' : 'password';
            }
        });
        form.addEventListener('submit',async event => {
            event.preventDefault();
            if (fieldset.disabled) return;
            const values = Object.fromEntries(new FormData(form));
            fieldset.disabled = true; message(''); showErrors(form);
            try {
                const isRegister = form.id === 'register-form';
                const result = await (isRegister ? register(values) : login(values));
                if (result.errors) { fieldset.disabled = false; showErrors(form,result.errors); return; }
                if (result.message) { message(result.message); return; }
                form.reset();
                if (isRegister) { flash('Account created. Sign in using Demo1234.'); go(routes.loginUrl); }
                else go(destination(result.user));
            } catch (error) { console.error(error); message('Demo storage or data could not be accessed. Try again.'); }
            finally { fieldset.disabled = false; }
        });
        fieldset.disabled = false;
    }
    async function guard() {
        const area = routes.layoutArea;
        const user = await currentUser();
        if (area !== 'public') {
            if (!user) { flash('Sign in to open your workspace.'); go(routes.loginUrl); return false; }
            if (user.role !== area) { go(destination(user)); return false; }
        } else if (user && ['login','register'].includes(routes.activeNav)) { go(destination(user)); return false; }
        for (const el of document.querySelectorAll('[data-current-user]')) el.textContent = user ? user.username : '';
        for (const el of document.querySelectorAll('[data-guest-only]')) el.hidden = !!user;
        for (const el of document.querySelectorAll('[data-member-only]')) el.hidden = !user;
        for (const el of document.querySelectorAll('[data-workspace-link]')) { el.hidden = !user; if(user) el.href = destination(user); }
        root.dataset.authReady = 'true'; return true;
    }
    function fail(error) {
        console.error(error); root.dataset.authReady = 'false';
        const gate = document.getElementById('auth-gate'); gate.textContent = 'Demo data or browser storage unavailable. Reload the page to retry.'; gate.className = 'alert alert-danger m-3'; gate.style.display = 'block';
        for (const fieldset of document.querySelectorAll('form fieldset')) fieldset.disabled = true;
    }
    async function init() {
        try {
            if (!await guard()) return;
            for (const el of document.querySelectorAll('[data-logout]')) el.addEventListener('click',logout);
            const form = document.querySelector('#login-form, #register-form');
            if (form) {
                await store.load('users');
                const text = sessionStorage.getItem(flashKey);
                sessionStorage.removeItem(flashKey);
                if (text) message(text,'info');
                bindForm(form);
            }
        } catch(error) { fail(error); }
    }
    window.DemoAuth = Object.freeze({currentUser,register,login,logout});
    document.addEventListener('DOMContentLoaded',init);
    window.addEventListener('pageshow', event => { if(event.persisted) {root.dataset.authReady='false'; guard().catch(fail);} });
    window.addEventListener('storage', event => {if(event.key === null || event.key === store.key('users')) {root.dataset.authReady='false'; guard().catch(fail);}});
})();
