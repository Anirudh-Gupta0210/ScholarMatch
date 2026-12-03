(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const tools = {
    compare: ['compare'], saved: ['results'], 'application-tracker': ['application-tracker'],
    'document-checklist': ['checklists', 'document-readiness'], 'deadline-tracker': ['deadlines'],
    assistant: ['assistant'], insights: ['insights'], 'community-impact': ['community', 'regional', 'verification', 'student-survey', 'impact-study', 'usability', 'feedback', 'fieldwork'],
    settings: ['settings', 'privacy', 'disclaimer', 'help']
  };
  const featureIds = ['compare','checklists','deadlines','application-tracker','assistant','insights','regional','recommendations','guides','feedback','verification','student-survey','impact-study','usability','community','fieldwork','algorithm','academic-docs','term-guide','faqs'];
  const dashIds = ['quick-checker','notifications','recently-viewed','recently-added','document-readiness','dictionary','settings','privacy','disclaimer','about-tool','help'];
  const pageInfo = {
    home: ['ScholarMatch — Find support for your next step', ['home','stats','how']],
    dashboard: ['Student Dashboard | ScholarMatch', ['student-dashboard']],
    explore: ['Explore Scholarships | ScholarMatch', ['explore','results']],
    checker: ['Eligibility Checker | ScholarMatch', ['checker','student-dashboard','featureSuite']],
    about: ['About ScholarMatch', ['about','project','featureSuite','student-dashboard']],
    tool: ['Scholarship Tools | ScholarMatch', []]
  };
  const legacyRoutes = {
    home:'?page=home', how:'?page=home', 'student-dashboard':'?page=dashboard', explore:'?page=explore', checker:'?page=checker', about:'?page=about', project:'?page=about', featureSuite:'?page=tool&tool=compare',
    compare:'?page=tool&tool=compare', results:'?page=tool&tool=saved', checklists:'?page=tool&tool=document-checklist',
    deadlines:'?page=tool&tool=deadline-tracker', 'application-tracker':'?page=tool&tool=application-tracker', assistant:'?page=tool&tool=assistant', insights:'?page=tool&tool=insights',
    community:'?page=tool&tool=community-impact', regional:'?page=tool&tool=community-impact', verification:'?page=tool&tool=community-impact', 'student-survey':'?page=tool&tool=community-impact', 'impact-study':'?page=tool&tool=community-impact', usability:'?page=tool&tool=community-impact', feedback:'?page=tool&tool=community-impact', fieldwork:'?page=tool&tool=community-impact',
    settings:'?page=tool&tool=settings', privacy:'?page=tool&tool=settings', disclaimer:'?page=tool&tool=settings', help:'?page=tool&tool=settings', dictionary:'?page=about', 'about-tool':'?page=about', 'term-guide':'?page=about', faqs:'?page=about', algorithm:'?page=about', 'academic-docs':'?page=about', recommendations:'?page=checker'
  };
  let page = 'home', tool = 'compare';
  const sections = ['home','how','explore','about','project','checker','results','student-dashboard','featureSuite'];
  function readRoute() {
    const params = new URLSearchParams(location.search);
    page = params.get('page') || 'home';
    tool = page === 'tool' && tools[params.get('tool')] ? params.get('tool') : 'compare';
  }
  function show(el, yes) { if (!el) return; el.hidden = !yes; el.toggleAttribute('data-route-hidden', !yes); }
  function applyRoute() {
    readRoute();
    const [title, sectionList] = pageInfo[page] || pageInfo.home;
    const routeIds = page === 'tool' ? tools[tool] : page === 'about' ? ['about-tool','dictionary','term-guide','faqs','algorithm','academic-docs'] : page === 'checker' ? ['quick-checker','recommendations'] : page === 'explore' ? ['dictionary'] : page === 'dashboard' ? ['notifications','recently-viewed','recently-added'] : [];
    const visibleSections = page === 'tool' ? (tool === 'saved' ? ['results'] : tool === 'settings' ? ['student-dashboard'] : ['featureSuite']) : sectionList;
    document.title = page === 'tool' ? `${tool.replaceAll('-', ' ').replace(/\b\w/g, x => x.toUpperCase())} | ScholarMatch` : title;
    document.documentElement.dataset.page = pageInfo[page] ? page : 'home'; document.documentElement.dataset.tool = page === 'tool' ? tool : '';
    for (const id of sections) show($('#'+id), visibleSections.includes(id));
    show($('.stats'), visibleSections.includes('stats'));
    // Hide feature cards and dashboard tools unless this page needs them.
    featureIds.forEach(id => show($('#'+id), routeIds.includes(id)));
    dashIds.forEach(id => show($('#'+id), routeIds.includes(id)));
    show($('.student-dashboard .section-heading'), page === 'dashboard' || page === 'checker');
    show($('#studentDashboardSummary'), page === 'dashboard' || page === 'checker');
    show($('.student-profile-bar'), page === 'dashboard' || page === 'checker' || tool === 'settings');
    show($('.feature-suite .section-heading'), page === 'about');
    show($('.feature-nav'), false);
    if (page === 'tool' && tool === 'saved') { const r=$('#results'); if(r) r.hidden=false; show($('.results-top'),false); show($('.result-metrics'),false); show($('.saved-banner'),false); show($('.filter-bar'),false); show($('.scheme-list'),false); show($('.saved-panel'),true); show($('.results-disclaimer'),false); }
    if (page === 'explore') { const r=$('#results'); if(r)r.hidden=true; }
    if (page === 'checker' && window.ScholarMatch?.profile) show($('#results'),true);
    $$('.nav-links [data-page-link]').forEach(a=>{ const active=page===a.dataset.pageLink; if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current'); });
    const details=$('.nav-more'); if(details){ const active=page==='tool'; details.classList.toggle('route-active',active); details.open=false; }
    $$('.nav-more-menu [data-tool-link]').forEach(a=>{ if(page==='tool'&&a.dataset.toolLink===tool)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current'); });
    if (page === 'explore') renderCatalog();
    if (page !== 'home') { try{localStorage.setItem('scholarmatch.lastPage.v1', JSON.stringify(location.pathname+location.search));}catch(error){console.warn('Could not save the last visited ScholarMatch page.', error);} }
  }
  function renderCatalog() {
    let host=$('#exploreCatalog'); const api=window.ScholarMatch; if(!api?.schemes?.length)return;
    if(!host){const featured=$('#featuredGrid');if(!featured)return;host=document.createElement('div');host.id='exploreCatalog';host.innerHTML='<div class="catalog-heading"><div class="eyebrow">SCHOLARSHIP LIBRARY</div><h2>Explore all scholarships</h2><p>Browse the records in the current ScholarMatch library. Confirm details with each official source.</p></div>';featured.closest('.wrap').append(host);}
    if(!host.dataset.ready){host.dataset.ready='1';const categories=[...new Set(api.schemes.map(s=>s.category).filter(Boolean))].sort(),levels=[...new Set(api.schemes.flatMap(s=>s.levels||[]))].sort();host.insertAdjacentHTML('beforeend',`<div class="catalog-toolbar"><label>Search scholarships<input id="catalogSearch" type="search" placeholder="Search name, provider or category"></label><label>Category<select id="catalogCategory"><option value="all">All categories</option>${categories.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label><label>Education level<select id="catalogLevel"><option value="all">All levels</option>${levels.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label><label>Sort<select id="catalogSort"><option value="name">Name A–Z</option><option value="category">Category</option></select></label></div><div class="catalog-grid" id="catalogGrid"></div>`); host.addEventListener('input',draw); host.addEventListener('change',draw); host.addEventListener('click',e=>{const b=e.target.closest('[data-catalog-action]');if(!b)return;if(b.dataset.catalogAction==='details')api.showDetails(b.dataset.id);else{api.toggleSave(b.dataset.id);draw();}}); }
    function draw(){const q=($('#catalogSearch')?.value||'').trim().toLowerCase(),category=$('#catalogCategory')?.value||'all',level=$('#catalogLevel')?.value||'all',sort=$('#catalogSort')?.value||'name';let records=[...api.schemes].filter(s=>[s.name,s.provider,s.category,s.description].join(' ').toLowerCase().includes(q)&&(category==='all'||s.category===category)&&(level==='all'||(s.levels||[]).includes(level)));records.sort((a,b)=>String(a[sort]||'').localeCompare(String(b[sort]||'')));$('#catalogGrid').innerHTML=records.length?records.map(s=>`<article class="catalog-card"><span class="eyebrow">${esc(s.category||'Scholarship')}</span><h3>${esc(s.name)}</h3><p class="catalog-provider">${esc(s.provider||'Provider not recorded')}</p><p>${esc(s.description||'Description not recorded in this database.')}</p><p><b>Recorded benefit:</b> ${esc(s.benefit||'Not recorded')}</p><div class="catalog-actions"><button class="button secondary" data-catalog-action="details" data-id="${esc(s.id)}">Details</button><button class="button primary" data-catalog-action="save" data-id="${esc(s.id)}">${api.saved?.[s.id]?'Saved':'Save'}</button></div></article>`).join(''):'<div class="empty-state"><b>No scholarships found</b>Try changing the search or filters.</div>';}
    function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));} draw();
  }
  document.addEventListener('scholarmatch:ready',applyRoute);
  new MutationObserver(()=>{if(page==='explore'&&!$('#exploreCatalog'))renderCatalog();if(page==='tool'||page==='about'||page==='checker'||page==='dashboard')applyRoute();}).observe($('#featureMount')||document.body,{childList:true});
  document.addEventListener('scholarmatch:profile-updated',()=>{if(page==='checker'&&window.ScholarMatch?.profile)show($('#results'),true);});
  document.addEventListener('click', e => {const a=e.target.closest('a'); if(!a)return;const path=new URL(a.href,location.href).pathname.toLowerCase();const aliases={'privacy.html':'?page=tool&tool=settings','disclaimer.html':'?page=tool&tool=settings','help.html':'?page=tool&tool=settings','about.html':'?page=about'};const alias=Object.keys(aliases).find(name=>path.endsWith('/'+name));if(alias){e.preventDefault();location.href=aliases[alias];return;}if(!a.getAttribute('href')?.startsWith('#'))return;const id=a.getAttribute('href').slice(1),url=legacyRoutes[id]; if(url){e.preventDefault();location.href=url;}});
  window.addEventListener('popstate',applyRoute); window.addEventListener('pageshow',applyRoute);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',applyRoute,{once:true});else applyRoute();
  window.ScholarMatchRouter={apply:applyRoute,routeFor:id=>legacyRoutes[id]||'?page=home'};
})();
