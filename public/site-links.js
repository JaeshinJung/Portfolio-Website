/* Résumé and certificate links stored on siteContent/home. Shared by
   workspace.js (reading) and admin.js (saving) so both apply the same rules.

   Field semantics:
   - missing (not a string)  → the bundled default below
   - '' (explicitly blank)   → no link is shown
   - anything else           → used only if it passes validation; an unsafe
                               or malformed value is dropped (no link), never
                               rendered. */

export const DEFAULT_RESUME_URL = 'assets/Jaeshin_Jung_Resume.pdf';
export const DEFAULT_CERT_URL = 'https://coursera.org/verify/professional-cert/1KKKVWKOLTFW';

// A PDF shipped in public/assets/ (optionally with a leading slash). Every
// segment must start with a letter, digit, _ or -, so "..", hidden files,
// "//host", backslashes, queries and fragments are all rejected.
const LOCAL_PDF = /^\/?(assets\/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*[A-Za-z0-9_-][A-Za-z0-9._-]*\.pdf)$/i;

// An absolute https: URL with a host and no embedded credentials, normalised,
// or '' — javascript:, data:, http: and relative values never pass.
export function safeHttpsUrl(value) {
    if (typeof value !== 'string') return '';
    const raw = value.trim();
    if (!raw || /[\s\\]/.test(raw)) return '';
    try {
        const url = new URL(raw);
        if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return '';
        return url.href;
    } catch {
        return '';
    }
}

// { href, local, filename? } for a usable résumé link, or null.
export function safeResumeUrl(value) {
    if (typeof value !== 'string') return null;
    const raw = value.trim();
    const match = LOCAL_PDF.exec(raw);
    if (match) {
        const path = match[1];
        return { href: path, local: true, filename: path.slice(path.lastIndexOf('/') + 1) };
    }
    const href = safeHttpsUrl(raw);
    return href ? { href, local: false } : null;
}

// Reads one field from the CMS document, applying the semantics above.
// Returns the validated result, or null when the link should be hidden.
export function readLinkField(data, field, fallback, validate) {
    const value = data && typeof data[field] === 'string' ? data[field] : fallback;
    if (!value.trim()) return null;
    const result = validate(value);
    if (!result) console.warn(`siteContent/home.${field} is not an allowed URL; the link is hidden.`);
    return result || null;
}

// ---- Certifications: siteContent/home.certifications ----
//
// An optional array on the same document. Each record:
//   { id, title, issuer, description, date, verifyUrl, order,
//     ko: { title?, issuer?, description?, date? } }
// Only the admin Certifications tab writes it (merging just this field).
//
// While the field is missing (not an array), the one certificate the site
// listed before the field existed is derived: canonical title and issuer,
// the English / Korean description verified against korean-content.js
// (skills/CFTkbJoYSFUcXLieX9KD), and the verify link from the older
// certificateUrl field with its usual semantics (missing → default, '' →
// no link). Once an array is saved — even an empty one — it is the only
// source and the legacy certificate is never restored.

export const LEGACY_CERT_ID = 'google-ai-professional-certificate';
// English item name of the legacy certificate in the skills collection;
// matched case-insensitively so Skills can always leave it out.
export const LEGACY_CERT_SKILL_NAME = 'google ai professional certificate';

const LEGACY_CERT = {
    id: LEGACY_CERT_ID,
    title: 'Google AI Professional Certificate',
    issuer: 'Google',
    description: 'Completed eight courses in December 2026, including data analysis, app development and deployment.',
    date: '',
    order: 0,
    ko: {
        description: '2026년 12월, 데이터 분석, 앱 개발 및 배포를 포함한 8개 과정을 수료했습니다.',
    },
};

export const CERT_TEXT_FIELDS = ['title', 'issuer', 'description', 'date'];

const str = v => (typeof v === 'string' ? v.trim() : '');

function certKo(value) {
    const out = {};
    if (value && typeof value === 'object' && !Array.isArray(value)) {
        CERT_TEXT_FIELDS.forEach(f => {
            const v = str(value[f]);
            if (v) out[f] = v;
        });
    }
    return out;
}

// One stored record → a clean record, or null when it has no title.
// verifyUrl is validated here: an unsafe value becomes '' (no link).
function normalizeCert(raw, index) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const title = str(raw.title);
    if (!title) return null;
    const order = Number(raw.order);
    return {
        id: str(raw.id) || `cert-${index}`,
        title,
        issuer: str(raw.issuer),
        description: str(raw.description),
        date: str(raw.date),
        verifyUrl: safeHttpsUrl(raw.verifyUrl),
        order: Number.isFinite(order) ? order : 0,
        ko: certKo(raw.ko),
    };
}

export function sortCertifications(list) {
    return list.sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        if (a.title !== b.title) return a.title < b.title ? -1 : 1;
        return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
}

// { legacy, items } from a siteContent/home data object ({} when missing).
export function readCertifications(data) {
    const source = data && typeof data === 'object' ? data : {};
    if (Array.isArray(source.certifications)) {
        const seen = new Set();
        const items = source.certifications.map(normalizeCert).filter(c => {
            if (!c || seen.has(c.id)) return false; // ids must stay unique
            seen.add(c.id);
            return true;
        });
        return { legacy: false, items: sortCertifications(items) };
    }
    const link = readLinkField(source, 'certificateUrl', DEFAULT_CERT_URL, safeHttpsUrl);
    return {
        legacy: true,
        items: [{ ...LEGACY_CERT, ko: { ...LEGACY_CERT.ko }, verifyUrl: link || '' }],
    };
}

// A record as written to Firestore: plain strings / number only, empty ko
// fields omitted (deleteField() is not allowed inside arrays).
export function certToFirestore(c) {
    return {
        id: c.id,
        title: str(c.title),
        issuer: str(c.issuer),
        description: str(c.description),
        date: str(c.date),
        verifyUrl: safeHttpsUrl(c.verifyUrl),
        order: Number.isFinite(c.order) ? c.order : 0,
        ko: certKo(c.ko),
    };
}
