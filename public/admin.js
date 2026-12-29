// admin.js — Firebase Auth + Firestore CRUD for Admin Dashboard

import { db, auth } from './firebase-config.js';
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import {
    collection, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy, query, getDoc, setDoc
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import {
    DEFAULT_RESUME_URL, safeResumeUrl, safeHttpsUrl,
    readCertifications, sortCertifications, certToFirestore,
} from './site-links.js?release=certs-20261229';
import { createKoreanEditor } from './admin-localization.js?release=certs-20261229';

// ─── DOM References ──────────────────────────────
const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const loginError = document.getElementById('login-error');
const userEmailEl = document.getElementById('user-email');
const toastEl = document.getElementById('toast');
// Drawer refs declared before the auth listener so closeDrawer() never hits a TDZ.
const sidebarEl = document.getElementById('admin-sidebar');
const backdropEl = document.getElementById('admin-backdrop');
const menuBtn = document.getElementById('admin-menu-btn');
const drawerCloseBtn = document.getElementById('admin-drawer-close');
const drawerQuery = window.matchMedia('(max-width: 899.98px)');
const wsBodyEl = dashboardView.querySelector('.ws-body');

// ─── Auth State ──────────────────────────────────
onAuthStateChanged(auth, user => {
    if (user) {
        loginView.style.display = 'none';
        dashboardView.style.display = 'block';
        userEmailEl.textContent = user.email;
        loadHome();
        loadProjects();
        loadExperiences();
        loadSkills();
        loadCertifications();
    } else {
        closeDrawer(false);
        loginView.style.display = 'flex';
        dashboardView.style.display = 'none';
    }
});

// ─── Login ───────────────────────────────────────
loginBtn.addEventListener('click', async () => {
    loginError.textContent = '';
    const email = loginEmail.value.trim();
    const pw = loginPassword.value;
    if (!email || !pw) { loginError.textContent = 'Fill in all fields.'; return; }
    try {
        await signInWithEmailAndPassword(auth, email, pw);
    } catch (e) {
        loginError.textContent = 'Login failed: ' + e.message;
    }
});

loginPassword.addEventListener('keydown', e => {
    if (e.key === 'Enter') loginBtn.click();
});

// ─── Logout ──────────────────────────────────────
logoutBtn.addEventListener('click', () => {
    closeDrawer(false);
    signOut(auth);
});

// ─── Tabs ────────────────────────────────────────
const crumbPageEl = document.getElementById('admin-crumb-page');
const tabCrumbs = {
    'home-tab': 'Home (About)',
    'projects-tab': 'Projects',
    'experiences-tab': 'Experience',
    'skills-tab': 'Skills',
    'certifications-tab': 'Certifications'
};

function activateTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => {
        const on = b.dataset.tab === tabId;
        b.classList.toggle('active', on);
        if (on) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === tabId));
    crumbPageEl.textContent = tabCrumbs[tabId] || '';
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        activateTab(btn.dataset.tab);
        closeDrawer();
        window.scrollTo({ top: 0 });
    });
});

// ─── Mobile drawer (matches workspace.css breakpoint) ─
function openDrawer() {
    sidebarEl.classList.add('is-open');
    sidebarEl.setAttribute('role', 'dialog');
    sidebarEl.setAttribute('aria-modal', 'true');
    sidebarEl.setAttribute('aria-label', 'Navigation');
    backdropEl.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('ws-drawer-open');
    if (wsBodyEl) wsBodyEl.inert = true;
    drawerCloseBtn.focus();
}

// restoreFocus is false for logout/auth loss (menu button is about to be hidden).
// Event objects passed by listeners are truthy, so they keep the default.
function closeDrawer(restoreFocus = true) {
    if (!sidebarEl.classList.contains('is-open')) return;
    sidebarEl.classList.remove('is-open');
    sidebarEl.removeAttribute('role');
    sidebarEl.removeAttribute('aria-modal');
    sidebarEl.removeAttribute('aria-label');
    backdropEl.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('ws-drawer-open');
    if (wsBodyEl) wsBodyEl.inert = false;
    if (restoreFocus && drawerQuery.matches) menuBtn.focus();
}

menuBtn.addEventListener('click', openDrawer);
drawerCloseBtn.addEventListener('click', closeDrawer);
backdropEl.addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
drawerQuery.addEventListener('change', e => { if (!e.matches) closeDrawer(); });

// ─── Toast ───────────────────────────────────────
function showToast(msg, isError = false) {
    toastEl.textContent = msg;
    toastEl.className = 'toast show' + (isError ? ' error' : '');
    setTimeout(() => { toastEl.className = 'toast'; }, 2500);
}

// ─── Escape HTML ─────────────────────────────────
function esc(text) {
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
}

// ─── Korean (ko) editors — see admin-localization.js ─
// Top-level fields stay canonical English; Korean is an optional `ko` map
// on the same document, written by the existing Save buttons below.
const koEditor = (formKey, collectionName) => createKoreanEditor({
    formKey, collectionName, showToast,
    mount: document.getElementById(`ko-${formKey}-panel`),
});
const homeKo = koEditor('home', 'siteContent');
const projKo = koEditor('projects', 'projects');
const expKo = koEditor('experiences', 'experiences');
const skillKo = koEditor('skills', 'skills');
const certKo = koEditor('certifications', 'certifications');

// Adds the `ko` payload unless it should be omitted (new doc, no Korean).
function withKo(data, editor, mode) {
    const ko = editor.payload(mode);
    if (ko !== undefined) data.ko = ko;
    return data;
}

// ============================================================
// PROJECTS CRUD
// ============================================================
const projTitle = document.getElementById('proj-title');
const projImage = document.getElementById('proj-image');
const projRepo = document.getElementById('proj-repo');
const projDemo = document.getElementById('proj-demo');
const projPlay = document.getElementById('proj-play');
const projDesc = document.getElementById('proj-desc');
const projStack = document.getElementById('proj-stack');
const projRole = document.getElementById('proj-role');
const projLearned = document.getElementById('proj-learned');
const projOrder = document.getElementById('proj-order');
const projEditId = document.getElementById('project-edit-id');
const projFormTitle = document.getElementById('project-form-title');
const projSaveBtn = document.getElementById('proj-save-btn');
const projCancelBtn = document.getElementById('proj-cancel-btn');
const projListEl = document.getElementById('proj-list');
const projIsPublic = document.getElementById('proj-is-public');
const projRepoContainer = document.getElementById('proj-repo-container');
const projPrivateContainer = document.getElementById('proj-private-container');
const projPrivateMsg = document.getElementById('proj-private-msg');

// Toggle repo URL / private message visibility based on checkbox
projIsPublic.addEventListener('change', () => {
    if (projIsPublic.checked) {
        projRepoContainer.style.display = '';
        projPrivateContainer.style.display = 'none';
    } else {
        projRepoContainer.style.display = 'none';
        projPrivateContainer.style.display = '';
    }
});

// itch.io's "Embed in your page" panel hands out a whole <iframe> snippet, not
// a URL, and index.html feeds this value straight into iframe.src — so a pasted
// snippet used to be stored verbatim and fail silently. Accept both forms.
//
// Parsed with DOMParser rather than a regex: attribute order, single vs double
// quotes, newlines inside the tag and extra attributes all break a regex, while
// DOMParser is the same parser the browser itself would use. The document it
// returns has no browsing context, so the <iframe> inside it loads nothing.
//
// Returns { url } on success or { error } on rejection. Empty stays valid and
// saves '' — that is how a project opts out of the PLAY button.
function normalizePlayUrl(raw) {
    const value = raw.trim();
    if (!value) return { url: '' };

    let candidate = value;
    let ratio = null;
    if (value.includes('<iframe')) {
        const frame = new DOMParser().parseFromString(value, 'text/html').querySelector('iframe');
        const src = frame && frame.getAttribute('src');
        if (!src || !src.trim()) {
            return { error: 'That embed code has no src — copy the whole <iframe> snippet from itch.io.' };
        }
        candidate = src.trim();
        const w = parseFloat(frame.getAttribute('width'));
        const h = parseFloat(frame.getAttribute('height'));
        if (w > 0 && h > 0) ratio = w / h;
    }

    let parsed;
    try {
        parsed = new URL(candidate);
    } catch {
        return { error: 'Play URL is not a valid URL — paste the itch.io embed code or an https:// URL.' };
    }
    // The value ends up in iframe.src, so https: only: javascript:, data: and
    // plain http: are all rejected here rather than shipped to Firestore.
    if (parsed.protocol !== 'https:') {
        return { error: 'Play URL must start with https:// (got "' + parsed.protocol + '") — it is loaded in an iframe.' };
    }
    // Self-hosting a build is legitimate, so a non-itch.io host is a console
    // warning, never a rejection. The toast is single-slot and the save toast
    // fires immediately after, so a toast warning here would be overwritten.
    if (!/(^|\.)itch\.io$/.test(parsed.hostname)) {
        console.warn('Play URL host is not itch.io: ' + parsed.hostname + ' — allowed, but double-check it embeds.');
    }
    // Reported, not enforced: style.css locks .game-frame to 960/600 (1.6).
    if (ratio && Math.abs(ratio - 960 / 600) > 0.01) {
        console.info('Embed snippet ratio is ' + ratio.toFixed(3) + '; the site renders it at 1.600.');
    }
    return { url: candidate };
}

async function loadProjects() {
    const q = query(collection(db, 'projects'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    projListEl.innerHTML = '';
    if (snap.empty) {
        projListEl.innerHTML = '<p class="empty-state">No projects yet.</p>';
        return;
    }
    snap.forEach(docSnap => {
        const d = docSnap.data();
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
            <div class="admin-item-info">
                <h4>${esc(d.title || 'Untitled')}</h4>
                <p>${esc(d.description || '')}</p>
            </div>
            <div class="admin-item-actions">
                <button type="button" class="pixel-btn secondary btn-sm" data-edit="${docSnap.id}">Edit</button>
                <button type="button" class="pixel-btn danger btn-sm" data-del="${docSnap.id}">Delete</button>
            </div>
        `;
        item.querySelector('[data-edit]').setAttribute('aria-label', 'Edit ' + (d.title || 'Untitled'));
        item.querySelector('[data-del]').setAttribute('aria-label', 'Delete ' + (d.title || 'Untitled'));
        // Edit
        item.querySelector('[data-edit]').addEventListener('click', () => {
            projEditId.value = docSnap.id;
            projTitle.value = d.title || '';
            projImage.value = d.imageUrl || '';
            projRepo.value = d.repoUrl || '';
            projDemo.value = d.demoUrl || '';
            projPlay.value = d.playUrl || '';
            projDesc.value = d.description || '';
            projStack.value = (d.stack || []).join('\n');
            projRole.value = d.role || '';
            projLearned.value = (d.learned || []).join('\n');
            projOrder.value = d.order ?? 0;

            // Populate public/private repo fields
            const isPublic = d.isRepoPublic !== false; // default true for old data
            projIsPublic.checked = isPublic;
            projPrivateMsg.value = d.privateMessage || 'Due to security regulations, the code is kept confidential.';
            projRepoContainer.style.display = isPublic ? '' : 'none';
            projPrivateContainer.style.display = isPublic ? 'none' : '';
            projKo.load(docSnap.id, d);

            projFormTitle.textContent = '✎ Edit Project';
            projCancelBtn.style.display = 'inline-block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        // Delete
        item.querySelector('[data-del]').addEventListener('click', async () => {
            if (!confirm('Delete this project?')) return;
            await deleteDoc(doc(db, 'projects', docSnap.id));
            showToast('Project deleted');
            loadProjects();
        });
        projListEl.appendChild(item);
    });
}

projSaveBtn.addEventListener('click', async () => {
    const play = normalizePlayUrl(projPlay.value);
    const data = {
        title: projTitle.value.trim(),
        imageUrl: projImage.value.trim(),
        repoUrl: projRepo.value.trim(),
        demoUrl: projDemo.value.trim(),
        playUrl: play.url,
        description: projDesc.value.trim(),
        stack: projStack.value.split('\n').map(s => s.trim()).filter(Boolean),
        role: projRole.value.trim(),
        learned: projLearned.value.split('\n').map(s => s.trim()).filter(Boolean),
        order: parseInt(projOrder.value) || 0,
        isRepoPublic: projIsPublic.checked,
        privateMessage: projPrivateMsg.value.trim()
    };
    if (!data.title) { showToast('Title required', true); return; }
    if (play.error) { showToast(play.error, true); return; }

    try {
        if (projEditId.value) {
            await updateDoc(doc(db, 'projects', projEditId.value), withKo(data, projKo, 'update'));
            showToast('Project updated');
        } else {
            await addDoc(collection(db, 'projects'), withKo(data, projKo, 'add'));
            showToast('Project added');
        }
        resetProjectForm();
        loadProjects();
    } catch (e) {
        showToast('Error: ' + e.message, true);
    }
});

projCancelBtn.addEventListener('click', resetProjectForm);

function resetProjectForm() {
    projEditId.value = '';
    projTitle.value = '';
    projImage.value = '';
    projRepo.value = '';
    projDemo.value = '';
    projPlay.value = '';
    projDesc.value = '';
    projStack.value = '';
    projRole.value = '';
    projLearned.value = '';
    projOrder.value = '0';
    projIsPublic.checked = true;
    projPrivateMsg.value = 'Due to security regulations, the code is kept confidential.';
    projRepoContainer.style.display = '';
    projPrivateContainer.style.display = 'none';
    projFormTitle.textContent = '+ Add Project';
    projCancelBtn.style.display = 'none';
    projKo.reset();
}

// ============================================================
// EXPERIENCE CRUD
// ============================================================
const expRole = document.getElementById('exp-role');
const expCompany = document.getElementById('exp-company');
const expLocation = document.getElementById('exp-location');
const expDate = document.getElementById('exp-date');
const expAchievements = document.getElementById('exp-achievements');
const expOrder = document.getElementById('exp-order');
const expEditId = document.getElementById('exp-edit-id');
const expFormTitle = document.getElementById('exp-form-title');
const expSaveBtn = document.getElementById('exp-save-btn');
const expCancelBtn = document.getElementById('exp-cancel-btn');
const expListEl = document.getElementById('exp-list');

async function loadExperiences() {
    const q = query(collection(db, 'experiences'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    expListEl.innerHTML = '';
    if (snap.empty) {
        expListEl.innerHTML = '<p class="empty-state">No experience entries yet.</p>';
        return;
    }
    snap.forEach(docSnap => {
        const d = docSnap.data();
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
            <div class="admin-item-info">
                <h4>${esc(d.role || 'Untitled')}</h4>
                <p>${esc(d.company || '')} | ${esc(d.dateRange || '')}</p>
            </div>
            <div class="admin-item-actions">
                <button type="button" class="pixel-btn secondary btn-sm" data-edit="${docSnap.id}">Edit</button>
                <button type="button" class="pixel-btn danger btn-sm" data-del="${docSnap.id}">Delete</button>
            </div>
        `;
        item.querySelector('[data-edit]').setAttribute('aria-label', 'Edit ' + (d.role || 'Untitled'));
        item.querySelector('[data-del]').setAttribute('aria-label', 'Delete ' + (d.role || 'Untitled'));
        item.querySelector('[data-edit]').addEventListener('click', () => {
            expEditId.value = docSnap.id;
            expRole.value = d.role || '';
            expCompany.value = d.company || '';
            expLocation.value = d.location || '';
            expDate.value = d.dateRange || '';
            expAchievements.value = (d.achievements || []).join('\n');
            expOrder.value = d.order ?? 0;
            expKo.load(docSnap.id, d);
            expFormTitle.textContent = '✎ Edit Experience';
            expCancelBtn.style.display = 'inline-block';
            // Switch tab
            activateTab('experiences-tab');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        item.querySelector('[data-del]').addEventListener('click', async () => {
            if (!confirm('Delete this experience?')) return;
            await deleteDoc(doc(db, 'experiences', docSnap.id));
            showToast('Experience deleted');
            loadExperiences();
        });
        expListEl.appendChild(item);
    });
}

expSaveBtn.addEventListener('click', async () => {
    const data = {
        role: expRole.value.trim(),
        company: expCompany.value.trim(),
        location: expLocation.value.trim(),
        dateRange: expDate.value.trim(),
        achievements: expAchievements.value.split('\n').map(s => s.trim()).filter(Boolean),
        order: parseInt(expOrder.value) || 0
    };
    if (!data.role) { showToast('Role required', true); return; }

    try {
        if (expEditId.value) {
            await updateDoc(doc(db, 'experiences', expEditId.value), withKo(data, expKo, 'update'));
            showToast('Experience updated');
        } else {
            await addDoc(collection(db, 'experiences'), withKo(data, expKo, 'add'));
            showToast('Experience added');
        }
        resetExpForm();
        loadExperiences();
    } catch (e) {
        showToast('Error: ' + e.message, true);
    }
});

expCancelBtn.addEventListener('click', resetExpForm);

function resetExpForm() {
    expEditId.value = '';
    expRole.value = '';
    expCompany.value = '';
    expLocation.value = '';
    expDate.value = '';
    expAchievements.value = '';
    expOrder.value = '0';
    expFormTitle.textContent = '+ Add Experience';
    expCancelBtn.style.display = 'none';
    expKo.reset();
}

// ============================================================
// HOME CONTENT
// ============================================================
const homeHeroTitle = document.getElementById('home-hero-title');
const homeHeroSubtitle = document.getElementById('home-hero-subtitle');
const homeProfileImg = document.getElementById('home-profile-img');
const homeAboutMe = document.getElementById('home-about-me');
const homeSaveBtn = document.getElementById('home-save-btn');
const homeResumeUrl = document.getElementById('home-resume-url');
// The certificate verify link is edited only in the Certifications tab; this
// form never reads or writes certificateUrl / certifications.

// A missing field shows the site default, so saving without edits keeps it;
// an explicitly blank field stays blank (the link is hidden on the site).
function linkFieldValue(data, field, fallback) {
    return typeof data[field] === 'string' ? data[field] : fallback;
}

async function loadHome() {
    try {
        const homeDoc = await getDoc(doc(db, 'siteContent', 'home'));
        const data = homeDoc.exists() ? homeDoc.data() : {};
        homeHeroTitle.value = data.heroTitle || '';
        homeHeroSubtitle.value = data.heroSubtitle || '';
        homeProfileImg.value = data.profileImageUrl || '';
        homeAboutMe.value = data.aboutMeText || '';
        homeResumeUrl.value = linkFieldValue(data, 'resumeUrl', DEFAULT_RESUME_URL);
        homeKo.load('home', data);
    } catch(e) {
        homeKo.reset();
        showToast('Failed to load home data', true);
    }
}

homeSaveBtn.addEventListener('click', async () => {
    const resumeRaw = homeResumeUrl.value.trim();
    const resume = resumeRaw ? safeResumeUrl(resumeRaw) : null;
    if (resumeRaw && !resume) {
        showToast('Résumé URL must be an https:// link or a PDF in assets/ (e.g. assets/Jaeshin_Jung_Resume.pdf).', true);
        homeResumeUrl.focus();
        return;
    }

    const data = {
        heroTitle: homeHeroTitle.value.trim(),
        heroSubtitle: homeHeroSubtitle.value.trim(),
        profileImageUrl: homeProfileImg.value.trim(),
        aboutMeText: homeAboutMe.value.trim(),
        // Normalised value; '' hides the link on the site.
        resumeUrl: resume ? resume.href : ''
    };

    try {
        await setDoc(doc(db, 'siteContent', 'home'), withKo(data, homeKo, 'merge'), { merge: true });
        showToast('Home Content saved');
    } catch(e) {
        showToast('Error saving: ' + e.message, true);
    }
});

// ============================================================
// SKILLS CRUD
// ============================================================
const skillCategory = document.getElementById('skill-category');
const skillItems = document.getElementById('skill-items');
const skillOrder = document.getElementById('skill-order');
const skillEditId = document.getElementById('skill-edit-id');
const skillFormTitle = document.getElementById('skill-form-title');
const skillSaveBtn = document.getElementById('skill-save-btn');
const skillCancelBtn = document.getElementById('skill-cancel-btn');
const skillListEl = document.getElementById('skill-list');

async function loadSkills() {
    const q = query(collection(db, 'skills'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    skillListEl.innerHTML = '';
    if (snap.empty) {
        skillListEl.innerHTML = '<p class="empty-state">No skills categories yet.</p>';
        return;
    }
    snap.forEach(docSnap => {
        const d = docSnap.data();
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
            <div class="admin-item-info">
                <h4>${esc(d.category || 'Untitled')}</h4>
                <p>${esc(d.items || '')}</p>
            </div>
            <div class="admin-item-actions">
                <button type="button" class="pixel-btn secondary btn-sm" data-edit="${docSnap.id}">Edit</button>
                <button type="button" class="pixel-btn danger btn-sm" data-del="${docSnap.id}">Delete</button>
            </div>
        `;
        item.querySelector('[data-edit]').setAttribute('aria-label', 'Edit ' + (d.category || 'Untitled'));
        item.querySelector('[data-del]').setAttribute('aria-label', 'Delete ' + (d.category || 'Untitled'));
        item.querySelector('[data-edit]').addEventListener('click', () => {
            skillEditId.value = docSnap.id;
            skillCategory.value = d.category || '';
            skillItems.value = d.items || '';
            skillOrder.value = d.order ?? 0;
            skillKo.load(docSnap.id, d);
            skillFormTitle.textContent = '✎ Edit Skill Category';
            skillCancelBtn.style.display = 'inline-block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        item.querySelector('[data-del]').addEventListener('click', async () => {
            if (!confirm('Delete this skill category?')) return;
            await deleteDoc(doc(db, 'skills', docSnap.id));
            showToast('Skill Category deleted');
            loadSkills();
        });
        skillListEl.appendChild(item);
    });
}

skillSaveBtn.addEventListener('click', async () => {
    const data = {
        category: skillCategory.value.trim(),
        items: skillItems.value.trim(),
        order: parseInt(skillOrder.value) || 0
    };
    if (!data.category) { showToast('Category name required', true); return; }

    try {
        if (skillEditId.value) {
            await updateDoc(doc(db, 'skills', skillEditId.value), withKo(data, skillKo, 'update'));
            showToast('Skill Category updated');
        } else {
            await addDoc(collection(db, 'skills'), withKo(data, skillKo, 'add'));
            showToast('Skill Category added');
        }
        resetSkillForm();
        loadSkills();
    } catch (e) {
        showToast('Error: ' + e.message, true);
    }
});

skillCancelBtn.addEventListener('click', resetSkillForm);

function resetSkillForm() {
    skillEditId.value = '';
    skillCategory.value = '';
    skillItems.value = '';
    skillOrder.value = '0';
    skillFormTitle.textContent = '+ Add Skill Category';
    skillCancelBtn.style.display = 'none';
    skillKo.reset();
}

// ============================================================
// CERTIFICATIONS CRUD — siteContent/home.certifications
// ============================================================
// The whole list lives in one array field on siteContent/home (same rules
// and public read as the rest of the document). Every add / edit / delete
// re-reads the document, applies the change to the current list and writes
// back ONLY `certifications` with { merge: true }, so no other home field
// is touched. While the field has never been saved, the list is the legacy
// default derived in site-links.js; the first save stores it as a real
// array, and from then on (even when empty) the default never returns.
const certTitle = document.getElementById('cert-title');
const certIssuer = document.getElementById('cert-issuer');
const certDate = document.getElementById('cert-date');
const certDesc = document.getElementById('cert-desc');
const certVerify = document.getElementById('cert-verify');
const certOrder = document.getElementById('cert-order');
const certEditId = document.getElementById('cert-edit-id');
const certFormTitle = document.getElementById('cert-form-title');
const certSaveBtn = document.getElementById('cert-save-btn');
const certCancelBtn = document.getElementById('cert-cancel-btn');
const certListEl = document.getElementById('cert-list');
const certListNote = document.getElementById('cert-list-note');

const homeRef = () => doc(db, 'siteContent', 'home');

// loaded is false until a read succeeds; nothing is written before that.
const certState = { loaded: false, legacy: false, items: [], busy: false };

function newCertId() {
    const rand = globalThis.crypto?.randomUUID?.()
        || Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    return 'cert-' + rand;
}

function certSummary(c) {
    const parts = [];
    if (c.issuer) parts.push(c.issuer);
    if (c.date) parts.push(c.date);
    parts.push('order ' + c.order);
    parts.push(c.verifyUrl ? 'verify link' : 'no verify link');
    if (Object.keys(c.ko).length) parts.push('KO');
    return parts.join(' · ');
}

function renderCertList() {
    certListEl.replaceChildren();
    certListNote.hidden = !(certState.loaded && certState.legacy);
    certListNote.textContent = certState.legacy
        ? 'Showing the default certificate derived from the older settings. It is not stored as a list yet: the first add, edit or delete saves the list, and the default is never restored after that.'
        : '';

    if (!certState.loaded) {
        const p = document.createElement('p');
        p.className = 'empty-state';
        p.textContent = "Couldn't load certifications. Nothing can be saved until they load. ";
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'pixel-btn secondary btn-sm';
        retry.textContent = 'Try again';
        retry.addEventListener('click', loadCertifications);
        p.appendChild(retry);
        certListEl.appendChild(p);
        return;
    }
    if (!certState.items.length) {
        const p = document.createElement('p');
        p.className = 'empty-state';
        p.textContent = 'No certifications yet. The site shows "No certifications have been added yet."';
        certListEl.appendChild(p);
        return;
    }

    certState.items.forEach(c => {
        const item = document.createElement('div');
        item.className = 'admin-item';
        const info = document.createElement('div');
        info.className = 'admin-item-info';
        const h4 = document.createElement('h4');
        h4.textContent = c.title;
        const p = document.createElement('p');
        p.textContent = certSummary(c);
        info.append(h4, p);

        const actions = document.createElement('div');
        actions.className = 'admin-item-actions';
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'pixel-btn secondary btn-sm';
        edit.textContent = 'Edit';
        edit.setAttribute('aria-label', 'Edit ' + c.title);
        edit.addEventListener('click', () => editCert(c));
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'pixel-btn danger btn-sm';
        del.textContent = 'Delete';
        del.setAttribute('aria-label', 'Delete ' + c.title);
        del.addEventListener('click', () => deleteCert(c));
        actions.append(edit, del);

        item.append(info, actions);
        certListEl.appendChild(item);
    });
}

async function loadCertifications() {
    try {
        const snap = await getDoc(homeRef());
        const { legacy, items } = readCertifications(snap.exists() ? snap.data() : {});
        Object.assign(certState, { loaded: true, legacy, items });
    } catch (e) {
        console.error('Error loading certifications:', e);
        Object.assign(certState, { loaded: false, legacy: false, items: [] });
        showToast('Failed to load certifications', true);
    }
    renderCertList();
}

// Re-reads the document, lets `change` edit the current list (returning an
// error string to abort), then writes only `certifications`.
async function writeCertifications(change, successMsg) {
    if (!certState.loaded) {
        showToast("Certifications haven't loaded — press Try again first.", true);
        return false;
    }
    if (certState.busy) return false;
    certState.busy = true;
    certSaveBtn.disabled = true;
    try {
        const snap = await getDoc(homeRef());
        const items = readCertifications(snap.exists() ? snap.data() : {}).items;
        const error = change(items);
        if (error) {
            showToast(error, true);
            return false;
        }
        const next = sortCertifications(items).map(certToFirestore);
        await setDoc(homeRef(), { certifications: next }, { merge: true });
        showToast(successMsg);
        return true;
    } catch (e) {
        showToast('Error: ' + e.message, true);
        return false;
    } finally {
        certState.busy = false;
        certSaveBtn.disabled = false;
        await loadCertifications();
    }
}

function editCert(c) {
    certEditId.value = c.id;
    certTitle.value = c.title;
    certIssuer.value = c.issuer;
    certDate.value = c.date;
    certDesc.value = c.description;
    certVerify.value = c.verifyUrl;
    certOrder.value = c.order;
    certKo.load(c.id, c);
    certFormTitle.textContent = '✎ Edit Certification';
    certCancelBtn.style.display = 'inline-block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    certTitle.focus({ preventScroll: true });
}

async function deleteCert(c) {
    const note = certState.legacy
        ? '\n\nThis saves the certification list; the default certificate will not come back.'
        : '';
    if (!confirm(`Delete the certification "${c.title}"?${note}`)) return;
    const ok = await writeCertifications(items => {
        const i = items.findIndex(x => x.id === c.id);
        if (i === -1) return 'That certification was already removed.';
        items.splice(i, 1);
        return null;
    }, 'Certification deleted');
    if (ok && certEditId.value === c.id) resetCertForm();
}

certSaveBtn.addEventListener('click', async () => {
    const editId = certEditId.value;
    const verifyRaw = certVerify.value.trim();
    const verifyUrl = verifyRaw ? safeHttpsUrl(verifyRaw) : '';
    const record = {
        id: editId || newCertId(),
        title: certTitle.value.trim(),
        issuer: certIssuer.value.trim(),
        date: certDate.value.trim(),
        description: certDesc.value.trim(),
        verifyUrl,
        order: parseInt(certOrder.value, 10) || 0,
        ko: certKo.collect(),
    };
    if (!record.title) {
        showToast('Title required', true);
        certTitle.focus();
        return;
    }
    if (verifyRaw && !verifyUrl) {
        showToast('Verify URL must be an https:// link (or blank for no link).', true);
        certVerify.focus();
        return;
    }

    const ok = await writeCertifications(items => {
        if (!editId) {
            items.push(record);
            return null;
        }
        const i = items.findIndex(x => x.id === editId);
        if (i === -1) return 'This certification no longer exists — it may have been deleted. Cancel and add it again.';
        items[i] = record;
        return null;
    }, editId ? 'Certification updated' : 'Certification added');
    if (ok) resetCertForm();
});

certCancelBtn.addEventListener('click', resetCertForm);

function resetCertForm() {
    certEditId.value = '';
    certTitle.value = '';
    certIssuer.value = '';
    certDate.value = '';
    certDesc.value = '';
    certVerify.value = '';
    certOrder.value = '0';
    certFormTitle.textContent = '+ Add Certification';
    certCancelBtn.style.display = 'none';
    certKo.reset();
}
