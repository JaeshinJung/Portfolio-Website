// admin-localization.js — Korean (ko) editing for the admin dashboard.
//
// Data model: the existing top-level fields on each Firestore document stay the
// canonical English content. Translatable text is mirrored in an optional `ko`
// map on the SAME document (e.g. projects/{id}.ko.title). Links, order, images,
// tech stack and flags are shared and never appear in `ko`.
//
// When a document has no `ko` map yet, the editor pre-fills from the bundled
// export in korean-content.js (shape: koreanContent[collection][id] =
// { en: { field: source }, ko: { field: translation } }), but only for fields
// whose bundled English source still equals the document's current value — a
// translation of outdated English is skipped rather than silently attached.
//
// "Korean → English" uses the browser's built-in Translator API when present
// (no keys, no backend). Otherwise it opens a manual review dialog where the
// Korean can be copied out and the English typed in. Either way the English
// fields are replaced in one step, and only the existing Save button writes.

import { deleteField } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const RELEASE = 'ko-admin-20261229';

// type: 'text' (single line), 'multiline' (string with line breaks),
//       'list' (array stored, one item per line), 'pipeLines' (string of
//       "Name | Description" lines — each segment is translated separately).
export const KO_FIELDS = {
    home: [
        { key: 'heroTitle', label: 'Hero Title', enId: 'home-hero-title', type: 'text' },
        { key: 'heroSubtitle', label: 'Hero Subtitle', enId: 'home-hero-subtitle', type: 'text' },
        { key: 'aboutMeText', label: 'About Me', enId: 'home-about-me', type: 'multiline', rows: 8 },
    ],
    projects: [
        { key: 'title', label: 'Title', enId: 'proj-title', type: 'text' },
        { key: 'description', label: 'Description', enId: 'proj-desc', type: 'multiline', rows: 3 },
        { key: 'role', label: 'Your Role', enId: 'proj-role', type: 'multiline', rows: 5 },
        { key: 'learned', label: 'What You Learned', enId: 'proj-learned', type: 'list', rows: 5, hint: 'one per line' },
        { key: 'privateMessage', label: 'Private Message', enId: 'proj-private-msg', type: 'text' },
    ],
    experiences: [
        { key: 'role', label: 'Role / Title', enId: 'exp-role', type: 'text' },
        { key: 'company', label: 'Company / Organization', enId: 'exp-company', type: 'text' },
        { key: 'location', label: 'Location', enId: 'exp-location', type: 'text' },
        { key: 'dateRange', label: 'Date Range', enId: 'exp-date', type: 'text' },
        { key: 'achievements', label: 'Achievements', enId: 'exp-achievements', type: 'list', rows: 5, hint: 'one per line' },
    ],
    skills: [
        { key: 'category', label: 'Category Name', enId: 'skill-category', type: 'text' },
        { key: 'items', label: 'Skills & Descriptions', enId: 'skill-items', type: 'pipeLines', rows: 6, hint: 'one per line: Skill Name | Description' },
    ],
    // Records inside siteContent/home.certifications: admin.js saves
    // collect() into each record's own `ko` map (payload() is not used —
    // deleteField() is not allowed inside arrays). Blank → English shown.
    certifications: [
        { key: 'title', label: 'Title', enId: 'cert-title', type: 'text' },
        { key: 'issuer', label: 'Issuer', enId: 'cert-issuer', type: 'text' },
        { key: 'date', label: 'Date', enId: 'cert-date', type: 'text' },
        { key: 'description', label: 'Description', enId: 'cert-desc', type: 'multiline', rows: 3 },
    ],
};

// ─── Bundled translations (optional file) ────────────────────────────────
let bundlePromise = null;
function loadBundle() {
    if (!bundlePromise) {
        bundlePromise = import('./korean-content.js?release=' + RELEASE)
            .then(m => (m && typeof m.koreanContent === 'object' && m.koreanContent) || null)
            .catch(() => null); // file is optional
    }
    return bundlePromise;
}

function bundledEntry(bundle, collectionName, id) {
    if (!bundle || !id) return null;
    const entry = bundle[collectionName]?.[id]
        // Home lives at siteContent/home; also accept a bundle keyed "home".
        ?? (collectionName === 'siteContent' ? (bundle.home?.[id] ?? bundle.home) : null);
    return entry && typeof entry === 'object' && entry.en && entry.ko ? entry : null;
}

// ─── Value helpers ───────────────────────────────────────────────────────
function splitLines(text) {
    return String(text).split('\n').map(s => s.trim()).filter(Boolean);
}

// Firestore/bundle value → textarea/input text.
function toFormText(value) {
    if (Array.isArray(value)) return value.map(v => String(v ?? '')).join('\n');
    return typeof value === 'string' ? value : '';
}

// Form text → value saved to Firestore ('' / [] mean "empty").
function fromFormText(field, text) {
    return field.type === 'list' ? splitLines(text) : String(text).trim();
}

function isEmptyValue(v) {
    return Array.isArray(v) ? v.length === 0 : !v;
}

// Comparable form used to decide whether a bundled source still matches.
function normalize(field, value) {
    const text = toFormText(value);
    if (field.type === 'list') return JSON.stringify(splitLines(text));
    if (field.type === 'pipeLines') return JSON.stringify(splitLines(text).map(l => l.split('|').map(s => s.trim()).join('|')));
    return text.replace(/\r\n/g, '\n').trim();
}

// ─── Translator API (Chrome built-in AI; absent elsewhere) ───────────────
async function getBrowserTranslator(onProgress) {
    const T = globalThis.Translator;
    if (!T || typeof T.create !== 'function') {
        return { error: 'This browser has no built-in Translator API.' };
    }
    const opts = { sourceLanguage: 'ko', targetLanguage: 'en' };
    try {
        const availability = typeof T.availability === 'function' ? await T.availability(opts) : 'available';
        if (availability === 'unavailable') {
            return { error: 'The browser translator does not support Korean → English here.' };
        }
        const translator = await T.create({
            ...opts,
            monitor(m) {
                m.addEventListener('downloadprogress', e => onProgress?.(e.loaded));
            },
        });
        return { translator };
    } catch (e) {
        return { error: 'Browser translator failed to start: ' + (e?.message || e) };
    }
}

async function translateLine(translator, line) {
    if (!line.trim()) return line;
    const out = await translator.translate(line.trim());
    return String(out ?? '').trim();
}

async function translateField(translator, field, text) {
    const lines = String(text).replace(/\r\n/g, '\n').split('\n');
    const result = [];
    for (const line of lines) {
        if (field.type === 'pipeLines' && line.includes('|')) {
            const parts = [];
            for (const part of line.split('|')) parts.push(await translateLine(translator, part));
            result.push(parts.join(' | '));
        } else if (field.type === 'list' || field.type === 'pipeLines') {
            if (line.trim()) result.push(await translateLine(translator, line));
        } else {
            // text / multiline: keep blank lines (paragraph breaks).
            result.push(await translateLine(translator, line));
        }
    }
    return field.type === 'text' ? result.join(' ').trim() : result.join('\n').trim();
}

// ─── Shared manual-review dialog ─────────────────────────────────────────
let dialogEl = null;
let dialogOwner = null;

function ensureDialog() {
    if (dialogEl) return dialogEl;
    dialogEl = document.createElement('dialog');
    dialogEl.className = 'ko-dialog';
    dialogEl.setAttribute('aria-labelledby', 'ko-dialog-title');
    dialogEl.innerHTML = `
        <form method="dialog" class="ko-dialog-inner">
            <h2 id="ko-dialog-title" class="admin-form-title">Korean → English (manual review)</h2>
            <p class="label-hint ko-dialog-reason"></p>
            <p class="label-hint">Copy the Korean into a translator of your choice, then paste or type the English below. Nothing changes in the form until you press <strong>Apply to form</strong>, and nothing is saved until you press the form's Save button.</p>
            <div class="ko-dialog-fields"></div>
            <div class="form-actions">
                <button type="button" class="pixel-btn" data-ko-apply>Apply to form</button>
                <button type="button" class="pixel-btn secondary" data-ko-copy>Copy Korean</button>
                <button type="button" class="pixel-btn secondary" data-ko-close>Cancel</button>
            </div>
        </form>
    `;
    document.body.appendChild(dialogEl);
    dialogEl.querySelector('[data-ko-close]').addEventListener('click', () => closeDialog());
    dialogEl.addEventListener('close', () => { dialogOwner = null; });
    return dialogEl;
}

function closeDialog(owner) {
    if (!dialogEl || !dialogEl.open) return;
    if (owner && dialogOwner !== owner) return;
    dialogEl.close();
}

// ─── Per-form editor ─────────────────────────────────────────────────────
/**
 * @param {object} opts
 * @param {'home'|'projects'|'experiences'|'skills'|'certifications'} opts.formKey
 * @param {string} opts.collectionName Firestore collection (for bundle lookup)
 * @param {HTMLElement} opts.mount     Container rendered into
 * @param {(msg:string, isError?:boolean)=>void} opts.showToast
 */
export function createKoreanEditor({ formKey, collectionName, mount, showToast }) {
    const fields = KO_FIELDS[formKey];
    if (!fields || !mount) throw new Error('Korean editor: bad config for ' + formKey);

    let generation = 0; // bumped on load/reset; stale async work is dropped
    let busy = false;
    const inputs = {};

    mount.classList.add('ko-panel');
    mount.innerHTML = `
        <details class="ko-details" open>
            <summary class="ko-summary">
                <span class="ko-summary-title">Korean <span lang="ko">한국어</span></span>
                <span class="label-hint">optional — saved as <code>ko</code> on this document; links, order and images stay shared</span>
            </summary>
            <div class="ko-fields"></div>
            <p class="label-hint ko-status" role="status" aria-live="polite"></p>
            <div class="ko-actions">
                <button type="button" class="pixel-btn secondary btn-sm" data-ko-translate>Korean → English</button>
                <span class="label-hint">Replaces the English fields above with a translation of the Korean ones. Review, then Save.</span>
            </div>
        </details>
    `;
    const fieldsEl = mount.querySelector('.ko-fields');
    const statusEl = mount.querySelector('.ko-status');
    const translateBtn = mount.querySelector('[data-ko-translate]');

    for (const f of fields) {
        const id = `ko-${formKey}-${f.key}`;
        const group = document.createElement('div');
        group.className = 'form-group';
        const label = document.createElement('label');
        label.htmlFor = id;
        label.textContent = f.label + ' (KO) ';
        if (f.hint) {
            const hint = document.createElement('span');
            hint.className = 'label-hint';
            hint.textContent = '(' + f.hint + ')';
            label.appendChild(hint);
        }
        const input = f.type === 'text' ? document.createElement('input') : document.createElement('textarea');
        if (f.type === 'text') input.type = 'text';
        else input.rows = f.rows || 4;
        input.id = id;
        input.className = 'pixel-input';
        input.lang = 'ko';
        input.autocomplete = 'off';
        group.append(label, input);
        fieldsEl.appendChild(group);
        inputs[f.key] = input;
    }

    function setStatus(msg) { statusEl.textContent = msg || ''; }

    function clearInputs() {
        for (const f of fields) inputs[f.key].value = '';
    }

    function reset() {
        generation++;
        closeDialog(api);
        clearInputs();
        setStatus('');
    }

    /** Populate from a document (its `ko` map, else matching bundled entries). */
    async function load(id, data) {
        reset();
        const gen = generation;
        data = data || {};
        if (data.ko && typeof data.ko === 'object') {
            for (const f of fields) inputs[f.key].value = toFormText(data.ko[f.key]);
            setStatus('Loaded Korean saved on this document.');
            return;
        }
        const bundle = await loadBundle();
        if (gen !== generation) return; // user switched/cancelled meanwhile
        const entry = bundledEntry(bundle, collectionName, id);
        if (!entry) {
            setStatus('No Korean saved for this entry yet.');
            return;
        }
        let used = 0, stale = 0;
        for (const f of fields) {
            const ko = entry.ko[f.key];
            if (isEmptyValue(fromFormText(f, toFormText(ko)))) continue;
            if (!(f.key in entry.en) || normalize(f, entry.en[f.key]) !== normalize(f, data[f.key])) {
                stale++;
                continue;
            }
            inputs[f.key].value = toFormText(ko);
            used++;
        }
        const parts = [];
        if (used) parts.push(`Pre-filled ${used} field(s) from bundled translations — review, then Save to store them.`);
        if (stale) parts.push(`Skipped ${stale} bundled translation(s) whose English source no longer matches.`);
        setStatus(parts.join(' ') || 'No Korean saved for this entry yet.');
    }

    /** Non-empty Korean values keyed by field. */
    function collect() {
        const out = {};
        for (const f of fields) {
            const v = fromFormText(f, inputs[f.key].value);
            if (!isEmptyValue(v)) out[f.key] = v;
        }
        return out;
    }

    /**
     * Value to put in the save payload under `ko`.
     *  'add'    → map, or undefined (omit) when empty
     *  'update' → map (replaces the whole field), or deleteField() when empty
     *  'merge'  → for setDoc(..., {merge:true}); nested keys merge, so blank
     *             fields are deleted explicitly.
     */
    function payload(mode) {
        const map = collect();
        const empty = Object.keys(map).length === 0;
        if (mode === 'add') return empty ? undefined : map;
        if (empty) return deleteField();
        if (mode === 'merge') {
            const merged = {};
            for (const f of fields) merged[f.key] = f.key in map ? map[f.key] : deleteField();
            return merged;
        }
        return map;
    }

    // Write all English values at once; nothing is written on failure.
    function applyEnglish(values) {
        for (const f of fields) {
            if (!(f.key in values)) continue;
            const el = document.getElementById(f.enId);
            if (!el) continue;
            el.value = values[f.key];
            el.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    function sourceFields() {
        return fields.filter(f => inputs[f.key].value.trim());
    }

    function openManualDialog(reason) {
        const sources = sourceFields();
        const dlg = ensureDialog();
        dialogOwner = api;
        dlg.querySelector('.ko-dialog-reason').textContent = reason || '';
        const list = dlg.querySelector('.ko-dialog-fields');
        list.innerHTML = '';
        const targets = {};
        for (const f of sources) {
            const wrap = document.createElement('div');
            wrap.className = 'ko-dialog-field';
            const koId = `ko-dlg-src-${formKey}-${f.key}`;
            const enId = `ko-dlg-en-${formKey}-${f.key}`;
            wrap.innerHTML = `
                <div class="form-group"><label for="${koId}"></label>
                    <textarea id="${koId}" class="pixel-input" lang="ko" readonly rows="3"></textarea></div>
                <div class="form-group"><label for="${enId}"></label>
                    <textarea id="${enId}" class="pixel-input" lang="en" rows="3"></textarea></div>
            `;
            const [koLabel, enLabel] = wrap.querySelectorAll('label');
            koLabel.textContent = f.label + ' — Korean';
            enLabel.textContent = f.label + ' — English';
            const koArea = wrap.querySelector('#' + koId);
            const enArea = wrap.querySelector('#' + enId);
            koArea.value = inputs[f.key].value;
            enArea.value = document.getElementById(f.enId)?.value || '';
            const lines = Math.max(koArea.value.split('\n').length, enArea.value.split('\n').length);
            koArea.rows = enArea.rows = Math.min(10, Math.max(f.type === 'text' ? 1 : 3, lines));
            targets[f.key] = enArea;
            list.appendChild(wrap);
        }

        const gen = generation;
        const applyBtn = dlg.querySelector('[data-ko-apply]');
        const copyBtn = dlg.querySelector('[data-ko-copy]');
        // Replace listeners from any previous owner.
        const freshApply = applyBtn.cloneNode(true);
        const freshCopy = copyBtn.cloneNode(true);
        applyBtn.replaceWith(freshApply);
        copyBtn.replaceWith(freshCopy);

        freshApply.addEventListener('click', () => {
            if (gen !== generation) { closeDialog(); return; }
            const values = {};
            for (const f of sources) values[f.key] = targets[f.key].value.replace(/\r\n/g, '\n').trim();
            applyEnglish(values);
            closeDialog();
            showToast('English fields updated — review, then Save');
        });
        freshCopy.addEventListener('click', async () => {
            const text = sources.map(f => `[${f.label}]\n${inputs[f.key].value.trim()}`).join('\n\n');
            try {
                await navigator.clipboard.writeText(text);
                showToast('Korean copied to clipboard');
            } catch {
                // Clipboard blocked: select the first source so Ctrl+C works.
                const first = list.querySelector('textarea[readonly]');
                first?.focus();
                first?.select();
                showToast('Clipboard unavailable — select and copy the Korean manually', true);
            }
        });

        if (!dlg.open) dlg.showModal();
        list.querySelector('textarea:not([readonly])')?.focus();
    }

    async function translateToEnglish() {
        if (busy) return;
        const sources = sourceFields();
        if (!sources.length) {
            showToast('Enter Korean text first', true);
            return;
        }
        const nonEmptyTargets = sources.filter(f => document.getElementById(f.enId)?.value.trim());
        if (nonEmptyTargets.length && !confirm(
            `Replace ${nonEmptyTargets.length} English field(s) with a translation of the Korean?\n` +
            'Nothing is saved until you press Save.')) return;

        const gen = generation;
        busy = true;
        translateBtn.disabled = true;
        const prevLabel = translateBtn.textContent;
        translateBtn.textContent = 'Translating…';
        let translator = null;
        try {
            const got = await getBrowserTranslator(p => {
                if (typeof p === 'number') translateBtn.textContent = `Downloading model… ${Math.round(p * 100)}%`;
            });
            if (gen !== generation) return;
            if (got.error) {
                openManualDialog(got.error);
                return;
            }
            translator = got.translator;
            translateBtn.textContent = 'Translating…';
            const values = {};
            for (const f of sources) {
                values[f.key] = await translateField(translator, f, inputs[f.key].value);
                if (gen !== generation) return; // switched entry mid-way: drop all
            }
            applyEnglish(values);
            showToast('English fields translated — review, then Save');
        } catch (e) {
            if (gen === generation) openManualDialog('Browser translation failed: ' + (e?.message || e));
        } finally {
            try { translator?.destroy?.(); } catch { /* ignore */ }
            busy = false;
            translateBtn.disabled = false;
            translateBtn.textContent = prevLabel;
        }
    }

    translateBtn.addEventListener('click', translateToEnglish);

    const api = { load, reset, collect, payload };
    return api;
}
