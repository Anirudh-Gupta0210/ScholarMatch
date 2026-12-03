(() => {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q);
  const KEY = 'scholarmatch.qol.v1', DRAFT = 'scholarmatch.formDraft.v1', RECENT = 'scholarmatch.searchHistory.v1';
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const draftKey = () => `${DRAFT}.${read('scholarmatch.profiles.v1', null)?.activeId || 'default'}`;
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { notify('Could not save this preference. Browser storage may be full.', 'error'); return false; } };
  let prefs = { theme: 'light', font: 100, contrast: false, reducedMotion: false, ...(read(KEY, {})) }, searchIndex = [], searchHits = [], hitIndex = 0, tourStep = 0, searchReturnFocus = null;
  prefs.theme = ['light', 'dark'].includes(prefs.theme) ? prefs.theme : 'light'; prefs.font = Math.min(125, Math.max(90, Number(prefs.font) || 100)); prefs.contrast = !!prefs.contrast; prefs.reducedMotion = !!prefs.reducedMotion;
  const escape = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function notify(message, type = 'success', action) {
    const box = $('#toast'); if (!box) return;
    box.replaceChildren(document.createTextNode(message)); box.dataset.type = type;
    if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label; b.addEventListener('click', action.run, { once: true }); box.append(' ', b); }
    box.classList.add('show'); clearTimeout(notify.timer); notify.timer = setTimeout(() => box.classList.remove('show'), action ? 7000 : 3000);
  }
  window.ScholarMatchToast = notify;
  function addSettings() {
    const settings = $('#settings'); if (!settings || $('#qolSettings')) return;
    settings.insertAdjacentHTML('beforeend', `<div id="qolSettings" class="qol-settings"><h4>More preferences</h4><div class="qol-controls">
      <label>Appearance<select id="qolTheme"><option value="light">Light</option><option value="dark">Dark</option></select></label>
      <label>Text size <output id="qolFontValue">100%</output><input id="qolFont" type="range" min="90" max="125" step="5" value="100" aria-label="Text size"></label>
      <label class="setting-toggle"><input id="qolReduceMotion" type="checkbox"> Reduce motion</label>
      <button class="button secondary" id="qolTourStart" type="button">Start website tour</button>
      <button class="button secondary" id="qolReadAloud" type="button">Read this page aloud</button>
    </div><div class="qol-data-actions"><button class="button secondary" id="qolExport" type="button">Export my data</button><label class="button secondary qol-import-label" for="qolImport">Import backup JSON</label><input id="qolImport" type="file" accept="application/json,.json" hidden>
      <button class="button secondary" id="qolClearBookmarks" type="button">Clear bookmarks</button><button class="button secondary" id="qolClearPlans" type="button">Clear checklists and application progress</button></div><p id="qolStorageInfo" class="feature-muted" aria-live="polite"></p></div>`);
    $('#qolTheme').value = prefs.theme; $('#qolFont').value = prefs.font; $('#qolFontValue').value = `${prefs.font}%`; $('#qolReduceMotion').checked = !!prefs.reducedMotion;
  }
  function applyPrefs() {
    document.documentElement.dataset.theme = prefs.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.style.setProperty('--qol-font-scale', `${Math.min(125, Math.max(90, Number(prefs.font) || 100)) / 100}`);
    document.body.classList.toggle('qol-contrast', !!(prefs.contrast || $('#settingContrast')?.checked));
    document.body.classList.toggle('qol-reduced-motion', !!prefs.reducedMotion);
    $('#qolTheme') && ($('#qolTheme').value = prefs.theme); $('#qolFont') && ($('#qolFont').value = prefs.font);
    $('#qolFontValue') && ($('#qolFontValue').value = `${prefs.font}%`); $('#qolReduceMotion') && ($('#qolReduceMotion').checked = !!prefs.reducedMotion);
  }
  function buildOverlay() {
    document.body.insertAdjacentHTML('beforeend', `<section class="qol-search-overlay" id="qolSearch" hidden aria-label="Global search"><div class="qol-search-dialog" role="dialog" aria-modal="true" aria-labelledby="qolSearchTitle"><div class="qol-search-head"><div><b id="qolSearchTitle">Search ScholarMatch</b><small>Scholarships, pages, FAQs and guides</small></div><button type="button" data-qol-close aria-label="Close search">Esc</button></div><input id="qolSearchInput" type="search" placeholder="Search anything…" autocomplete="off" aria-label="Search scholarships, pages, FAQs and guides"><div id="qolSearchResults" role="listbox" aria-label="Search results"></div><p>↑ ↓ to navigate · Enter to open · Ctrl+K to search</p></div></section>
    <section class="qol-tour-overlay" id="qolTour" hidden><div class="qol-tour-card" role="dialog" aria-modal="true" aria-labelledby="qolTourTitle"><button type="button" class="qol-tour-close" data-tour-close aria-label="Skip tour">×</button><span class="eyebrow" id="qolTourCount"></span><h2 id="qolTourTitle"></h2><p id="qolTourText"></p><div><button type="button" class="button secondary" data-tour-close>Skip tour</button><button type="button" class="button primary" id="qolTourNext">Next</button></div></div></section>
    <div id="qolOffline" class="qol-offline" hidden role="status">You’re offline. Cached pages and the scholarship library may still be available.</div><button type="button" id="qolOpenSearch" aria-label="Search ScholarMatch (Ctrl+K)" title="Search ScholarMatch · Ctrl+K">⌕ <span>Search</span></button>`);
  }
  function buildIndex() {
    const api = window.ScholarMatch, items = [];
    (api?.schemes || []).forEach(s => items.push({ title: s.name, detail: `${s.provider} · ${s.category} · ${s.description}`, type: 'Scholarship', id: s.id }));
    document.querySelectorAll('.nav-links a[data-page-link], .nav-more-menu a[data-tool-link], .feature-nav a[href^="#"]').forEach(a => { const href=a.getAttribute('href'); const target=href?.startsWith('#')?$(href):null; items.push({ title: a.textContent.trim(), detail: target?.querySelector('h1,h2,h3')?.textContent || '', type: 'Page', href }); });
    document.querySelectorAll('#faqs details, .guide-item').forEach(el => { const title = el.querySelector('summary,h3,h4')?.textContent.trim(); if (title) items.push({ title, detail: el.textContent.slice(0, 260), type: el.matches('.guide-item') ? 'Guide' : 'FAQ', href: `#${el.closest('section')?.id || 'faqs'}` }); });
    searchIndex = items;
  }
  function drawSearch() {
    const q = $('#qolSearchInput').value.trim().toLowerCase(), recent = read(RECENT, []), pool = searchIndex;
    const matches = q ? pool.filter(x => `${x.title} ${x.detail} ${x.type}`.toLowerCase().includes(q)).slice(0, 12) : recent.map(r => pool.find(x => x.title === r)).filter(Boolean).slice(0, 6);
    searchHits = matches; hitIndex = Math.min(hitIndex, Math.max(matches.length - 1, 0));
    $('#qolSearchResults').innerHTML = matches.length ? matches.map((x, i) => `<button type="button" class="qol-search-hit ${i === hitIndex ? 'active' : ''}" role="option" aria-selected="${i === hitIndex}" data-hit="${i}"><span><b>${escape(x.title)}</b><small>${escape(x.detail.slice(0, 110))}</small></span><i>${escape(x.type)}</i></button>`).join('') : `<p class="qol-empty">${q ? 'No matches. Try another word.' : 'Your recent searches will appear here.'}</p>`;
  }
  function openSearch() { searchReturnFocus = document.activeElement; buildIndex(); $('#qolSearch').hidden = false; $('#qolSearchInput').value = ''; drawSearch(); $('#qolSearchInput').focus(); }
  function closeSearch() { $('#qolSearch').hidden = true; if (searchReturnFocus?.isConnected) searchReturnFocus.focus(); }
  function openHit(i) { const x = searchHits[i]; if (!x) return; const hist = [x.title, ...read(RECENT, []).filter(t => t !== x.title)].slice(0, 6); write(RECENT, hist); closeSearch(); if (x.id) window.ScholarMatch?.showDetails(x.id); else if (x.href) { if(x.href.includes('?page=')){location.href=x.href;return;} const route=window.ScholarMatchRouter?.routeFor(x.href.slice(1)); if(route){location.href=route;return;} location.hash = x.href; $(x.href)?.scrollIntoView({ behavior: 'smooth' }); } }
  const tour = [
    ['Scholarships', 'Browse the scholarship library, search and filter records, then open a scheme to review its criteria and official source.'],
    ['Eligibility checker', 'Answer the profile questions for a first-pass match. Your draft can resume after a refresh.'],
    ['Dashboard', 'Save schemes, compare options, track applications and mark document readiness without uploading files.'],
    ['More tools', 'Explore notifications, the dictionary, help pages and privacy settings. Your planning data stays in this browser.']
  ];
  function showTour(i = 0) { tourStep = i; const [title, text] = tour[tourStep]; $('#qolTourCount').textContent = `GUIDE ${tourStep + 1} OF ${tour.length}`; $('#qolTourTitle').textContent = title; $('#qolTourText').textContent = text; $('#qolTourNext').textContent = tourStep === tour.length - 1 ? 'Finish' : 'Next'; $('#qolTour').hidden = false; $('#qolTour [data-tour-close]')?.focus(); }
  function closeTour() { $('#qolTour').hidden = true; write('scholarmatch.tourDone.v1', true); }
  function confirmDialog(title, message) { return new Promise(resolve => { const d = document.createElement('dialog'); d.className = 'qol-confirm'; d.innerHTML = `<form method="dialog"><h2>${escape(title)}</h2><p>${escape(message)}</p><div><button value="cancel" class="button secondary">Cancel</button><button value="ok" class="button primary">Continue</button></div></form>`; document.body.append(d); d.addEventListener('close', () => { const yes = d.returnValue === 'ok'; d.remove(); resolve(yes); }, { once: true }); if (typeof d.showModal === 'function') d.showModal(); else { const yes = confirm(message); d.remove(); resolve(yes); } }); }
  function saveFormDraft() { const form = $('#profileForm'); if (!form) return; const data = Object.fromEntries(new FormData(form).entries()); data.incomeCertificate = !!form.elements.incomeCertificate?.checked; write(draftKey(), { data, step: Number(document.querySelector('.form-step.active')?.dataset.step || 0), updated: Date.now() }); }
  function restoreFormDraft() { const d = read(draftKey(), null), f = $('#profileForm'); if (!d?.data || !f) return; for (const [key, value] of Object.entries(d.data)) { const field = f.elements.namedItem(key); if (!field) continue; if (field.type === 'checkbox') field.checked = value === true || value === 'on'; else field.value = value; } if (typeof window.setScholarMatchStep === 'function') window.setScholarMatchStep(Math.min(3, Math.max(0, Number(d.step) || 0))); if (d.updated) notify('Your unfinished eligibility form was restored.', 'success'); }
  function continueLink() { const hash = read('scholarmatch.lastPage.v1', ''); if (!hash || hash === '#home') return; const d = $('#studentDashboardSummary'); if (d && !$('#qolContinue')) d.insertAdjacentHTML('afterbegin', `<p class="qol-continue" id="qolContinue">Continue where you left off: <a href="${escape(hash)}">${escape(document.querySelector(`.nav-links a[href="${CSS.escape(hash)}"]`)?.textContent || 'your last page')}</a></p>`); }
  function exportData() { const entries = {}; for (const k of Object.keys(localStorage)) if (k.startsWith('scholarmatch.')) entries[k] = localStorage.getItem(k); const blob = new Blob([JSON.stringify({ app: 'ScholarMatch', version: 1, exportedAt: new Date().toISOString(), entries }, null, 2)], { type: 'application/json' }); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `scholarmatch-backup-${new Date().toISOString().slice(0, 10)}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); notify('ScholarMatch backup exported. Keep it somewhere private.'); }
  async function importData(file) { if (!file || file.size > 2_000_000) throw new Error('Choose a JSON backup smaller than 2 MB.'); const b = JSON.parse(await file.text()); if (b.app !== 'ScholarMatch' || b.version !== 1 || !b.entries || typeof b.entries !== 'object' || Array.isArray(b.entries)) throw new Error('This file is not a supported ScholarMatch backup.'); const entries = Object.entries(b.entries); if (!entries.length || entries.some(([k, v]) => !/^scholarmatch\.[a-zA-Z0-9._-]+$/.test(k) || typeof v !== 'string' || v.length > 500_000)) throw new Error('The backup contains invalid data. No changes were made.'); for (const [k, v] of entries) { let parsed; try { parsed = JSON.parse(v); } catch { if (k === 'scholarmatch.language' && ['en','kn','hi','te'].includes(v)) parsed = v; else throw new Error('The backup contains invalid JSON data. No changes were made.'); } if (k.endsWith('profiles.v1') && (!parsed || !Array.isArray(parsed.items) || parsed.items.length > 20 || parsed.items.some(p => !p || typeof p.id !== 'string' || typeof p.label !== 'string' || p.label.length > 48 || !p.data || typeof p.data !== 'object' || Array.isArray(p.data) || Object.values(p.data).some(x => typeof x !== 'string')))) throw new Error('The profile data in this backup is invalid. No changes were made.'); } const old = Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('scholarmatch.')).map(k => [k, localStorage.getItem(k)])); try { for (const k of Object.keys(localStorage)) if (k.startsWith('scholarmatch.')) localStorage.removeItem(k); for (const [k, v] of entries) localStorage.setItem(k, v); } catch (e) { for (const k of Object.keys(localStorage)) if (k.startsWith('scholarmatch.')) localStorage.removeItem(k); Object.entries(old).forEach(([k, v]) => localStorage.setItem(k, v)); throw new Error('Not enough browser storage to import this backup. Existing data was restored.'); } location.reload(); }
  async function updateStorage() { try { const bytes = [...Object.keys(localStorage)].filter(k => k.startsWith('scholarmatch.')).reduce((n, k) => n + k.length + localStorage.getItem(k).length, 0); let quota = ''; if (navigator.storage?.estimate) { const estimate = await navigator.storage.estimate(); if (estimate.quota) quota = ` ? Site estimate ${Math.ceil((estimate.usage || bytes) / 1024)} KB of ${Math.ceil(estimate.quota / 1024 / 1024)} MB`; } $('#qolStorageInfo').textContent = `Estimated ScholarMatch data: ${Math.ceil(bytes / 1024)} KB${quota}`; } catch { $('#qolStorageInfo').textContent = 'Storage usage is not available in this browser.'; } }
  function bind() {
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (!typing && (e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') { e.preventDefault(); exportData(); return; }
      if (!typing && (e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') { e.preventDefault(); location.href='?page=dashboard'; return; }
      if (e.key === 'Escape') { closeSearch(); if (!$('#qolTour').hidden) closeTour(); }
      if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); showTour(); }
      if (!$('#qolSearch').hidden && ['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); hitIndex = (hitIndex + (e.key === 'ArrowDown' ? 1 : searchHits.length - 1)) % Math.max(searchHits.length, 1); drawSearch(); $('.qol-search-hit.active')?.scrollIntoView({ block: 'nearest' }); }
      else if (!$('#qolSearch').hidden && e.key === 'Enter' && document.activeElement.id === 'qolSearchInput') openHit(hitIndex);
      else if ((!$('#qolSearch').hidden || !$('#qolTour').hidden) && e.key === 'Tab') { const dialog = !$('#qolSearch').hidden ? $('#qolSearch') : $('#qolTour'), focusable = [...dialog.querySelectorAll('button:not([disabled]),input')]; if (focusable.length && e.shiftKey && document.activeElement === focusable[0]) { e.preventDefault(); focusable.at(-1).focus(); } else if (focusable.length && !e.shiftKey && document.activeElement === focusable.at(-1)) { e.preventDefault(); focusable[0].focus(); } }
    });
    $('#qolSearchInput').addEventListener('input', () => { hitIndex = 0; drawSearch(); }); $('#qolSearch').addEventListener('click', e => { if (e.target === $('#qolSearch')) closeSearch(); const b = e.target.closest('[data-hit]'); if (b) openHit(Number(b.dataset.hit)); const c = e.target.closest('[data-qol-close]'); if (c) closeSearch(); });
    $('#qolTheme').addEventListener('change', e => { prefs.theme = e.target.value; write(KEY, prefs); applyPrefs(); notify('Appearance preference saved.'); });
    $('#qolFont').addEventListener('input', e => { prefs.font = Number(e.target.value); write(KEY, prefs); applyPrefs(); }); $('#settingContrast').addEventListener('change', () => { prefs.contrast = $('#settingContrast').checked; write(KEY, prefs); applyPrefs(); }); $('#qolReduceMotion').addEventListener('change',e=>{prefs.reducedMotion=e.target.checked;write(KEY,prefs);applyPrefs()});
    $('#qolTourStart').addEventListener('click', () => showTour()); $('#qolTour').addEventListener('click', e => { if (e.target === $('#qolTour') || e.target.closest('[data-tour-close]')) closeTour(); }); $('#qolTourNext').addEventListener('click', () => tourStep < tour.length - 1 ? showTour(tourStep + 1) : closeTour());
    $('#qolReadAloud').addEventListener('click', () => { if (!('speechSynthesis' in window)) return notify('Read aloud is not supported in this browser.', 'warning'); if (speechSynthesis.speaking) { speechSynthesis.cancel(); return notify('Read aloud stopped.'); } const text = ($('main')?.innerText || $('main')?.textContent || '').slice(0, 12000); if (!text) return; const u = new SpeechSynthesisUtterance(text); u.lang = document.documentElement.lang; speechSynthesis.speak(u); notify('Reading this page aloud.'); });
    $('#qolExport').addEventListener('click', exportData); $('#qolImport').addEventListener('change', async e => { try { if (await confirmDialog('Import ScholarMatch backup?', 'This replaces ScholarMatch data in this browser. Export a backup first to preserve your current state.')) await importData(e.target.files?.[0]); } catch (err) { notify(err.message || 'Backup could not be imported.', 'error'); e.target.value = ''; } });
    $('#qolClearBookmarks').addEventListener('click', async () => { if (!(await confirmDialog('Clear bookmarks?', 'Saved schemes for this profile will be removed.'))) return; window.ScholarMatch?.activateProfile(window.ScholarMatch.profile, {}); notify('Bookmarks cleared.'); });
    $('#qolClearPlans').addEventListener('click', async () => { if (!(await confirmDialog('Clear planning data?', 'Application progress, checklists and document readiness for this profile will be removed.'))) return; ['scholarmatch.checklists.v1', 'scholarmatch.applications.v1', 'scholarmatch.documentReadiness.v1'].forEach(k => localStorage.removeItem(k)); document.dispatchEvent(new Event('scholarmatch:profile-updated')); notify('Planning data cleared.'); });
    $('#qolOpenSearch').addEventListener('click', openSearch);
    document.addEventListener('change', e => { if (e.target.id === 'sortSelect') write('scholarmatch.sortPreference.v1', e.target.value); });
    document.addEventListener('input', e => { if (e.target.closest('#profileForm')) saveFormDraft(); }); document.addEventListener('change', e => { if (e.target.closest('#profileForm')) saveFormDraft(); });
    $('#profileForm').addEventListener('submit', () => localStorage.removeItem(draftKey()));
    $('#nextBtn').addEventListener('click', () => setTimeout(saveFormDraft, 0)); $('#backBtn').addEventListener('click', () => setTimeout(saveFormDraft, 0));
    document.addEventListener('scholarmatch:ready', restoreFormDraft); document.addEventListener('scholarmatch:profile-updated', () => { continueLink(); updateStorage(); });
    document.addEventListener('scholarmatch:bookmark-removed', e => { const { id, entry } = e.detail || {}; if (!id) return; notify('Bookmark removed.', 'warning', { label: 'Undo', run: () => window.ScholarMatch?.restoreBookmark(id, entry) }); });
    document.addEventListener('scholarmatch:profile-switched', restoreFormDraft);
    document.addEventListener('scholarmatch:all-data-reset', () => { prefs = { theme: 'light', font: 100, contrast: false, reducedMotion: false }; $('#settingLargeText').checked = false; $('#settingContrast').checked = false; applyPrefs(); $('#qolContinue')?.remove(); });
    document.addEventListener('click', e => { if (e.target.closest('[data-copy-details]')) { const content = $('#modalContent')?.innerText || $('#modalContent')?.textContent || ''; if (!navigator.clipboard?.writeText) return notify('Clipboard access is not available here.', 'warning'); navigator.clipboard.writeText(content).then(() => notify('Scholarship details copied.')).catch(() => notify('Could not access clipboard. Select and copy the details.', 'warning')); } });
    window.addEventListener('hashchange', () => { if (location.hash && location.hash !== '#home') write('scholarmatch.lastPage.v1', location.hash); });
    window.addEventListener('online', () => { $('#qolOffline').hidden = true; notify('You’re back online.'); }); window.addEventListener('offline', () => { $('#qolOffline').hidden = false; notify('Offline mode: showing what this browser has available.', 'warning'); });
    window.addEventListener('beforeinstallprompt', e => e.preventDefault());
  }
  let initialized = false;
  function initializeTools() {
    if (initialized || !$('#settings')) return; initialized = true;
    addSettings(); applyPrefs(); bind(); updateStorage();
    const sort = $('#sortSelect'), pref = read('scholarmatch.sortPreference.v1', null); if (pref && sort) { sort.value = pref; sort.dispatchEvent(new Event('change', { bubbles: true })); }
    continueLink(); if (!read('scholarmatch.tourDone.v1', false)) setTimeout(() => showTour(), 700);
    buildIndex(); restoreFormDraft(); window.ScholarMatchConfirm = confirmDialog;
    window.ScholarMatchClearDraft = () => localStorage.removeItem(draftKey());
    if (location.hash && location.hash !== '#home') write('scholarmatch.lastPage.v1', location.hash);
  }
  function ready() {
    buildOverlay(); if (navigator.onLine === false) $('#qolOffline').hidden = false;
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(error => console.warn('ScholarMatch offline support could not be registered.', error));
    initializeTools(); if (!initialized) document.addEventListener('scholarmatch:ready', initializeTools, { once: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true }); else ready();
})();
