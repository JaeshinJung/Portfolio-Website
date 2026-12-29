/* Public-site language support (English / Korean). The chosen language is
   kept in localStorage; switching saves it and reloads the page, so the hash
   route is preserved and every view renders once in the right language.

   CMS text is translated per field, in this order:
     1. data.ko[field] saved in the CMS (non-empty string / list), else
     2. the bundled translation in korean-content.js, used only while the
        English source still matches exactly (so an edited record never shows
        a stale translation), else
     3. the English source.
   Only text fields are ever replaced: IDs and URLs are never touched. */

const STORAGE_KEY = 'portfolio-lang';
const LANGS = ['en', 'ko'];

// korean-content.js is optional: if it is missing or fails to load, the site
// still works, falling back to CMS ko fields and English.
let koreanContent = {};
try {
    ({ koreanContent = {} } = await import('./korean-content.js?release=i18n-20261229'));
} catch (err) {
    console.warn('Korean content bundle unavailable:', err);
}

function readStoredLang() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return LANGS.includes(stored) ? stored : 'en';
    } catch {
        return 'en';
    }
}

export const lang = readStoredLang();
export const isKo = lang === 'ko';

export function setLang(next) {
    if (!LANGS.includes(next) || next === lang) return;
    try {
        localStorage.setItem(STORAGE_KEY, next);
    } catch {
        return; // storage blocked: a reload would only come back in the old language
    }
    location.reload(); // keeps location.hash
}

// ---- Static UI labels ----

// Keyed by the English text. {name} placeholders are filled by t().
const KO = {
    // Shell and navigation
    'Skip to content': '본문으로 건너뛰기',
    "Jaeshin Jung's workspace": 'Jaeshin Jung의 워크스페이스',
    'Close navigation': '내비게이션 닫기',
    'Open navigation': '내비게이션 열기',
    'Site navigation': '사이트 내비게이션',
    'Primary': '주 메뉴',
    'Start here': '시작하기',
    'Introduction': '소개',
    'About': '소개',
    'Skills': '기술',
    'Contact': '연락처',
    'Projects': '프로젝트',
    'Experience': '경력',
    'Workspace': '워크스페이스',
    'Loading…': '불러오는 중…',
    'Try again': '다시 시도',
    'Not found': '찾을 수 없음',
    'Language': '언어',

    // Start here
    "Hi, I'm Jaeshin.": '안녕하세요, Jaeshin입니다.',
    'CS Major · Game Design Minor at Texas A&M University': 'Texas A&M University 컴퓨터공학 전공 · 게임 디자인 부전공',
    'CS Major / Game Design Minor at Texas A&M University': 'Texas A&M University 컴퓨터공학 전공 / 게임 디자인 부전공',
    'What would you like to explore?': '무엇을 살펴보시겠어요?',
    'Get to know me': '저에 대해 알아보기',
    'Explore my projects': '프로젝트 둘러보기',
    'See my experience': '경력 보기',
    'Get in touch': '연락하기',
    'Featured sessions': '추천 세션',
    'Project': '프로젝트',

    // About
    'Jaeshin Jung profile photo': 'Jaeshin Jung 프로필 사진',
    'Where to next': '다음으로',
    'What have you built?': '어떤 것을 만들었나요?',
    'Where have you worked?': '어디에서 일했나요?',
    'What do you work with?': '어떤 기술을 다루나요?',
    'How can I reach you?': '어떻게 연락할 수 있나요?',
    'No introduction has been written yet.': '아직 작성된 소개가 없습니다.',
    "Couldn't load the introduction.": '소개를 불러오지 못했습니다.',

    // Résumé, certificate, resources
    'Download résumé (PDF)': '이력서 다운로드 (PDF)',
    'Open résumé (PDF)': '이력서 열기 (PDF)',
    'PDF download': 'PDF 다운로드',
    '{host} · opens in a new tab': '{host} · 새 탭에서 열림',
    ' (opens in a new tab)': ' (새 탭에서 열림)',
    'Verify credential': '자격증 확인',
    'Resources': '자료',
    'Résumé': '이력서',
    'Email': '이메일',

    // Skills
    "Couldn't load skills.": '기술 목록을 불러오지 못했습니다.',
    'No skills have been added yet.': '아직 추가된 기술이 없습니다.',
    'Untitled': '제목 없음',
    'Nothing listed in this category yet.': '이 분류에는 아직 항목이 없습니다.',

    // Certifications
    'Certifications': '자격증',
    "Couldn't load certifications.": '자격증을 불러오지 못했습니다.',
    'No certifications have been added yet.': '아직 추가된 자격증이 없습니다.',
    'Issued by {issuer}': '발급 기관: {issuer}',

    // Records
    'Untitled project': '제목 없는 프로젝트',
    'Untitled role': '제목 없는 직무',
    'project': '프로젝트',
    'role': '직무',
    'projects': '프로젝트',
    'experience': '경력',
    "Couldn't load {plural}.": '{plural} 목록을 불러오지 못했습니다.',
    "Couldn't load {plural}": '{plural} 목록을 불러오지 못했습니다',
    "Couldn't load": '불러오지 못함',
    'No {plural} yet.': '아직 {plural} 항목이 없습니다.',
    'No {plural} yet': '아직 {plural} 항목이 없습니다',
    'Nothing has been added to {group} yet.': '{group}에 아직 추가된 항목이 없습니다.',
    'The connection to the portfolio database failed.': '포트폴리오 데이터베이스 연결에 실패했습니다.',
    'Open {name}': '{name} 열기',
    "This {noun} isn't here": '이 {noun}를 찾을 수 없습니다',
    'It may have been removed, or the link is out of date.': '삭제되었거나 오래된 링크일 수 있습니다.',
    'Next {noun}: {name}': '다음 {noun}: {name}',
    'What is it?': '어떤 프로젝트인가요?',
    'What was your role?': '어떤 역할을 맡았나요?',
    'What did you learn?': '무엇을 배웠나요?',
    'Can I try it?': '직접 해볼 수 있나요?',
    'What did you work on?': '어떤 일을 했나요?',
    'No details have been written for this project yet.': '이 프로젝트에 대한 설명이 아직 없습니다.',
    'No details have been written for this role yet.': '이 직무에 대한 설명이 아직 없습니다.',
    '{title} — screenshot': '{title} — 스크린샷',
    '{title} — playable build': '{title} — 플레이 가능 빌드',
    'The playable build needs a keyboard and mouse, so it is offered in desktop browsers.':
        '플레이 가능 빌드는 키보드와 마우스가 필요하여 데스크톱 브라우저에서 제공됩니다.',
    'Play in browser': '브라우저에서 플레이',
    'Close game': '게임 닫기',
    'Source code': '소스 코드',
    'Source code is private': '소스 코드 비공개',
    'Due to security regulations, the code is kept confidential.': '보안 규정에 따라 코드는 비공개로 유지됩니다.',
    'Demo video': '데모 영상',
    'This project': '이 프로젝트',
    'Built with': '사용 기술',
    'This role': '이 직무',
    'Company': '회사',
    'Location': '위치',
    'Dates': '기간',

    // Not found
    "This page doesn't exist": '존재하지 않는 페이지입니다',
    'The link may be out of date. Start from the introduction instead.': '오래된 링크일 수 있습니다. 소개 페이지에서 시작해 주세요.',
    'Go to introduction': '소개로 이동',
};

export function t(key, params) {
    let out = isKo && Object.hasOwn(KO, key) ? KO[key] : key;
    if (params) out = out.replace(/\{(\w+)\}/g, (m, name) => (Object.hasOwn(params, name) ? params[name] : m));
    return out;
}

// Elements marked data-i18n have their own English text translated;
// data-i18n-attr="aria-label alt" translates those attributes instead/too.
export function applyStatic(root = document) {
    document.documentElement.lang = lang;
    if (!isKo) return;
    root.querySelectorAll('[data-i18n]').forEach(node => {
        node.textContent = t(node.textContent.replace(/\s+/g, ' ').trim());
    });
    root.querySelectorAll('[data-i18n-attr]').forEach(node => {
        node.dataset.i18nAttr.split(/\s+/).filter(Boolean).forEach(attr => {
            const value = node.getAttribute(attr);
            if (value) node.setAttribute(attr, t(value));
        });
    });
}

// ---- CMS content ----

const isText = v => typeof v === 'string' && v.trim() !== '';
const isTextList = v => Array.isArray(v) && v.some(isText);

// Exact match only (no trimming or case folding): any edit to the English
// source, whitespace included, retires the bundled translation.
function sameSource(a, b) {
    if (typeof a === 'string' && typeof b === 'string') return a === b;
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((x, i) => sameSource(x, b[i]));
    }
    return false;
}

// `kind` is the Firestore collection name, which is also the top-level key
// of the bundle: 'siteContent', 'projects', 'experiences' or 'skills'.
function bundled(kind, id) {
    const group = koreanContent && typeof koreanContent === 'object' && Object.hasOwn(koreanContent, kind)
        ? koreanContent[kind] : null;
    const entry = group && typeof group === 'object' && Object.hasOwn(group, id) ? group[id] : null;
    return entry && typeof entry === 'object' ? entry : null;
}

// The translated value of one field, or the source when there is none.
// `kind` is the Firestore collection name (see bundled()).
export function translateField(kind, id, field, source, cmsKo) {
    if (!isKo) return source;
    const fromCms = cmsKo && typeof cmsKo === 'object' ? cmsKo[field] : undefined;
    if (Array.isArray(source) ? isTextList(fromCms) : isText(fromCms)) return fromCms;
    const entry = bundled(kind, id);
    const ko = entry?.ko?.[field];
    if (entry && sameSource(entry.en?.[field], source) && (Array.isArray(source) ? isTextList(ko) : isText(ko))) {
        return ko;
    }
    return source;
}

// A copy of a Firestore document with the listed fields translated. Fields
// missing from the source are left missing.
export function localize(kind, id, data, fields) {
    if (!isKo || !data) return data;
    const out = { ...data };
    fields.forEach(field => {
        if (data[field] === undefined) return;
        out[field] = translateField(kind, id, field, data[field], data.ko);
    });
    return out;
}

// Two always-visible buttons, EN and 한국어, inside `group` (a role="group"
// element). The current language is pressed (aria-pressed="true") and
// highlighted; pressing the other saves the preference and reloads, which
// keeps the hash route. Each label is in its own language, so it is marked
// with lang and needs no translation.
export function mountLanguageSwitch(group) {
    if (!group) return;
    group.setAttribute('aria-label', t('Language'));
    group.querySelectorAll('button[data-lang]').forEach(button => {
        const target = button.dataset.lang;
        if (!LANGS.includes(target)) return;
        const pressed = target === lang;
        button.setAttribute('aria-pressed', String(pressed));
        button.classList.toggle('is-active', pressed);
        button.addEventListener('click', () => setLang(target));
    });
}
