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
