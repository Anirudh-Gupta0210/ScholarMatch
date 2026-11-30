(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const STORAGE = { profile: 'scholarmatch.profile.v1', saved: 'scholarmatch.saved.v1' };
  const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Puducherry'];
  const form = $('#profileForm');
  const stateSelect = $('[name="state"]');
  states.forEach(state => stateSelect.add(new Option(state, state)));
  let schemes = [], profile = null, saved = readJSON(STORAGE.saved, {}), step = 0, statusResults = [], currentFilter = 'all';
  const steps = $$('.form-step');

  function readJSON(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  function persist() { try { localStorage.setItem(STORAGE.saved, JSON.stringify(saved)); } catch { toast('Browser storage is unavailable. Your saved items may not persist.'); } }
  function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2500); }
  function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function statusLabel(status) { return ({eligible:'Eligible',potential:'Potentially eligible',not:'Not eligible'})[status]; }
  function readProfile() {
    const fd = new FormData(form);
    return {name:fd.get('name')?.trim() || '',state:fd.get('state'),category:fd.get('category'),gender:fd.get('gender'),disability:fd.get('disability'),level:fd.get('level'),year:fd.get('year'),course:fd.get('course')?.trim() || '',collegeType:fd.get('collegeType'),percentage:fd.get('percentage') === '' ? null : Number(fd.get('percentage')),income:Number(fd.get('income')),incomeCertificate:fd.has('incomeCertificate'),regularCourse:fd.has('regularCourse')};
  }
  function evaluate(scheme, p) {
    const c = scheme.criteria, passed = [], uncertain = [...(scheme.unknownCriteria || [])], failed = [];
    const check = (ok, yes, no) => (ok ? passed : failed).push(ok ? yes : no);
    if (c.incomeMax != null) check(p.income <= c.incomeMax, `Family income is within the listed ₹${c.incomeMax.toLocaleString('en-IN')} annual threshold.`, `Family income is above the listed ₹${c.incomeMax.toLocaleString('en-IN')} annual threshold.`);
    if (c.categories) check(c.categories.includes(p.category), `${p.category} is among the categories listed for this scheme.`, `This record lists ${c.categories.join(', ')} applicants; your category is ${p.category}.`);
    if (c.states?.length) check(c.states.includes(p.state), `${p.state} is included in the scheme's state scope.`, `This scheme record applies to ${c.states.join(', ')}.`);
    if (c.levels) check(c.levels.includes(p.level), `${p.level} is within the education levels listed in this record.`, `${p.level} is not among the levels listed in this record.`);
    if (c.gender) { if (p.gender === 'Prefer not to say' || p.gender === 'Other') uncertain.push('Gender-related eligibility needs checking in the official scheme rules.'); else check(c.gender.includes(p.gender), `Your selected gender fits the listed criterion.`, 'The scheme lists a gender-specific criterion that does not match your answer.'); }
    if (c.disability) { if (p.disability === 'no') failed.push('This scheme is intended for students with disabilities.'); else if (p.disability === 'yes') passed.push('You indicated that you have a disability; the required certification and threshold need official verification.'); else uncertain.push('Disability eligibility is not confirmed in your profile.'); }
    if (c.regularCourse) { if (p.regularCourse) passed.push('You indicated that you are enrolled in a regular course.'); else uncertain.push('Regular-course attendance has not been confirmed.'); }
    if (c.postMatric && ['Class 9–10','Class 11–12'].includes(p.level)) failed.push('This is a post-matric scholarship and your selected level is school education.');
    if (c.exclusions?.includes('diploma') && p.level === 'Diploma') failed.push('The scheme FAQ states diploma students are not eligible.');
    if (c.firstYear && Number(p.year) !== 1) { if (Number(p.year) > 1) failed.push('The scheme lists first-year entry as a requirement.'); else uncertain.push('Confirm that this is your first year of the course.'); }
    if (c.needsClass12Percentile) uncertain.push(p.percentage == null ? 'Class XII board percentile is not collected here; the scheme uses a board and stream percentile criterion.' : 'Your percentage alone cannot establish the Class XII board and stream percentile used by the scheme.');
    if (c.aicteApproved) uncertain.push('AICTE approval of your institution is not verified by this checker.');
    if (c.centralizedAdmission) uncertain.push('Centralized admission route is not confirmed in this profile.');
    if (c.twoGirlsPerFamily) uncertain.push('The scheme limits eligibility by the number of girl children in the family; this profile does not collect that detail.');
    if (c.disabilityThreshold) uncertain.push(`The official disability certificate threshold (${c.disabilityThreshold}% or more) needs confirmation.`);
    if (c.institutionListCheck) uncertain.push('Your institution must be checked against the current official list.');
    if (c.notReceivingOtherScholarship) uncertain.push('Confirm whether you receive another scholarship or fee reimbursement.');
    const status = failed.length ? 'not' : uncertain.length ? 'potential' : 'eligible';
    return {scheme,status,passed,uncertain,failed};
  }
  function renderFeatured() {
    $('#featuredGrid').innerHTML = schemes.slice(0,3).map(s => `<article class="scheme-card"><div class="scheme-top"><span class="scheme-logo ${s.id.includes('sc')?'pink':s.id.includes('karnataka')?'green':''}">${escapeHtml(s.name.split(' ').map(x=>x[0]).join('').slice(0,2))}</span><span class="tag">${escapeHtml(s.category)}</span></div><h3>${escapeHtml(s.name)}</h3><div class="scheme-provider">${escapeHtml(s.provider)}</div><p>${escapeHtml(s.description)}</p><a class="text-link" href="#checker">Check if it may fit <span>→</span></a></article>`).join('');
  }
  function setStep(next) {
    step = next; steps.forEach((el,i)=>el.classList.toggle('active',i===step));
    $('#stepLabel').textContent = `Step ${step+1} of 3`; $('#progressPercent').textContent = `${Math.round((step+1)/3*100)}%`; $('#progressBar').style.width = `${(step+1)/3*100}%`;
    $('#backBtn').hidden = step===0; $('#nextBtn').hidden = step===2; $('#submitBtn').hidden = step!==2; $('#formError').textContent = '';
  }
  function validateStep() {
    const fields = $$(`.form-step[data-step="${step}"] select[required], .form-step[data-step="${step}"] input[required]`);
    for (const field of fields) { if (!field.value || (field.type==='number' && (!Number.isFinite(Number(field.value)) || Number(field.value)<0))) { field.focus(); $('#formError').textContent = 'Please complete the required fields to continue.'; return false; } }
    const percentage = $('[name="percentage"]'); if (step===1 && percentage.value && (+percentage.value<0 || +percentage.value>100)) { percentage.focus(); $('#formError').textContent = 'Enter a percentage between 0 and 100.'; return false; }
    return true;
  }
  function renderResults() {
    statusResults = schemes.map(s=>evaluate(s,profile));
    const counts = {eligible:statusResults.filter(x=>x.status==='eligible').length,potential:statusResults.filter(x=>x.status==='potential').length,not:statusResults.filter(x=>x.status==='not').length};
    $('#resultMetrics').innerHTML = `<div class="metric-card"><span class="metric-icon">✓</span><div><b>${counts.eligible}</b><small>Eligible on listed criteria</small></div></div><div class="metric-card"><span class="metric-icon potential">?</span><div><b>${counts.potential}</b><small>Need further verification</small></div></div><div class="metric-card"><span class="metric-icon review">↗</span><div><b>${counts.not}</b><small>Not eligible on listed criteria</small></div></div>`;
    $('#resultsGreeting').textContent = profile.name ? `Here are schemes to explore based on ${profile.name}'s profile. Eligibility is an initial screening only.` : 'Here are schemes to explore based on your profile. Eligibility is an initial screening only.';
    const cats=[...new Set(schemes.map(s=>s.category))]; $('#categoryFilter').innerHTML='<option value="all">All categories</option>'+cats.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    const levels=[...new Set(schemes.flatMap(s=>s.levels||[]))]; $('#levelFilter').innerHTML='<option value="all">All education levels</option>'+levels.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    renderSchemeList(); renderSaved(); $('#results').hidden=false;
  }
  function renderSchemeList() {
    const query=$('#searchInput').value.trim().toLowerCase(), cat=$('#categoryFilter').value, level=$('#levelFilter').value, st=$('#statusFilter').value, sort=$('#sortSelect').value;
    let list=statusResults.filter(r=>(st==='all'||r.status===st)&&(cat==='all'||r.scheme.category===cat)&&(level==='all'||r.scheme.levels.includes(level))&&(!currentFilter||currentFilter==='all'||(currentFilter==='saved'?!!saved[r.scheme.id]:true))&&(!query||`${r.scheme.name} ${r.scheme.provider} ${r.scheme.category}`.toLowerCase().includes(query)));
    if(sort==='name')list.sort((a,b)=>a.scheme.name.localeCompare(b.scheme.name)); if(sort==='status')list.sort((a,b)=>['eligible','potential','not'].indexOf(a.status)-['eligible','potential','not'].indexOf(b.status));
    $('#schemeList').innerHTML=list.length?list.map(r=>{const s=r.scheme;const reasons=r.failed.length?r.failed:r.passed;return `<article class="result-card"><div><h3>${escapeHtml(s.name)}</h3><div class="result-meta">${escapeHtml(s.provider)} · ${escapeHtml(s.category)}</div><p class="result-desc">${escapeHtml(s.description)}</p><ul class="result-reasons">${reasons.slice(0,2).map(x=>`<li>${escapeHtml(x)}</li>`).join('')}${r.uncertain.length?`<li>${escapeHtml(r.uncertain[0])}</li>`:''}</ul><div class="result-badges"><span class="status-pill status-${r.status}">${statusLabel(r.status)}</span><span class="verify-pill">${escapeHtml(s.verification)}</span>${s.deadline?`<span class="tag">Deadline ${escapeHtml(s.deadline)}</span>`:'<span class="tag">Deadline: check official portal</span>'}</div></div><div class="result-actions-col"><button class="save-btn ${saved[s.id]?'saved':''}" aria-label="${saved[s.id]?'Remove saved scholarship':'Save scholarship'}" data-save="${s.id}">${saved[s.id]?'♥':'♡'}</button><button class="details-btn" data-detail="${s.id}">View details →</button></div></article>`;}).join(''):`<div class="empty-state"><b>No scholarships found</b>Try a different search or clear some filters to see more options.</div>`;
    $$('[data-save]').forEach(btn=>btn.addEventListener('click',()=>toggleSave(btn.dataset.save))); $$('[data-detail]').forEach(btn=>btn.addEventListener('click',()=>showDetails(btn.dataset.detail)));
  }
  function renderSaved() {
    const ids=Object.keys(saved), lookup=Object.fromEntries(schemes.map(s=>[s.id,s]));
    $('#savedCount').textContent=ids.length; $('#savedHeadingCount').textContent=ids.length; $('#savedBanner').hidden=ids.length===0;
    $('#savedList').innerHTML=ids.length?ids.filter(id=>lookup[id]).map(id=>`<div class="saved-item"><h4>${escapeHtml(lookup[id].name)}</h4><div class="saved-controls"><select data-tracker="${id}" aria-label="Application status for ${escapeHtml(lookup[id].name)}"><option ${saved[id].tracking==='Not Started'?'selected':''}>Not Started</option><option ${saved[id].tracking==='Application In Progress'?'selected':''}>Application In Progress</option><option ${saved[id].tracking==='Applied'?'selected':''}>Applied</option></select><button class="remove-save" data-remove="${id}" aria-label="Remove saved scholarship">×</button></div></div>`).join(''):'<div class="saved-empty">Your saved scholarships will appear here. Tap the ♡ on a result to keep it close.</div>';
    $$('[data-tracker]').forEach(el=>el.addEventListener('change',()=>{saved[el.dataset.tracker].tracking=el.value;persist();toast('Application status updated.');}));
    $$('[data-remove]').forEach(el=>el.addEventListener('click',()=>toggleSave(el.dataset.remove)));
  }
  function toggleSave(id) { if(saved[id]) delete saved[id]; else saved[id]={tracking:'Not Started'}; persist(); renderSchemeList(); renderSaved(); toast(saved[id]?'Scholarship saved.':'Removed from saved scholarships.'); }
  function showDetails(id) {
    const r=statusResults.find(x=>x.scheme.id===id); if(!r)return; const s=r.scheme;
    $('#modalContent').innerHTML=`<div class="modal-title-row"><h2 id="modalTitle">${escapeHtml(s.name)}</h2><p>${escapeHtml(s.provider)} · ${escapeHtml(s.category)}</p></div><div class="modal-status"><span class="status-pill status-${r.status}">${statusLabel(r.status)}</span> <span class="verify-pill">${escapeHtml(s.verification)}</span></div><div class="modal-block"><h3>About this scheme</h3><p>${escapeHtml(s.description)}</p></div><div class="modal-block"><h3>Financial assistance</h3><p>${escapeHtml(s.benefit)}</p></div><div class="modal-block"><h3>How your profile compares</h3><ul>${[...r.passed,...r.failed,...r.uncertain].map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></div><div class="modal-block"><h3>Requirements to confirm</h3><ul>${(s.unknownCriteria||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join('')||'<li>No additional conditions are listed in this demonstration record. Confirm current guidelines.</li>'}</ul></div><div class="modal-block"><h3>Documents to prepare</h3><ul>${s.documents.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></div><div class="modal-block"><h3>Application steps</h3><ol>${s.process.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ol></div><div class="modal-block"><h3>Deadline</h3><p>${escapeHtml(s.deadline||s.deadlineNote||'Not verified. Check the official portal.')}</p></div><div class="modal-block"><h3>Source</h3><p>${escapeHtml(s.sourceLabel)} · Reviewed ${escapeHtml(s.lastVerified||'date not recorded')}</p></div><a class="button primary modal-apply" href="${escapeHtml(s.portalUrl)}" target="_blank" rel="noreferrer">Visit official portal ↗</a>`;
    $('#detailModal').hidden=false; document.body.style.overflow='hidden'; $('#modalClose').focus();
  }
  function closeModal(){ $('#detailModal').hidden=true; document.body.style.overflow=''; }

  $('#nextBtn').addEventListener('click',()=>{if(validateStep())setStep(step+1)}); $('#backBtn').addEventListener('click',()=>setStep(Math.max(0,step-1)));
  form.addEventListener('submit',e=>{e.preventDefault();if(!validateStep())return;profile=readProfile();try{localStorage.setItem(STORAGE.profile,JSON.stringify(profile));}catch{toast('Could not save your profile in this browser.');}renderResults();$('#results').scrollIntoView({behavior:'smooth'});});
  ['searchInput','statusFilter','categoryFilter','levelFilter','sortSelect'].forEach(id=>$('#'+id).addEventListener(id==='searchInput'?'input':'change',renderSchemeList));
  $('#clearFilters').addEventListener('click',()=>{$('#searchInput').value='';$('#statusFilter').value='all';$('#categoryFilter').value='all';$('#levelFilter').value='all';$('#sortSelect').value='relevance';currentFilter='all';$('#showSavedBtn').textContent='View saved →';renderSchemeList();});
  $('#showSavedBtn').addEventListener('click',()=>{currentFilter=currentFilter==='saved'?'all':'saved';$('#showSavedBtn').textContent=currentFilter==='saved'?'Show all results →':'View saved →';renderSchemeList();$('#results').scrollIntoView({behavior:'smooth'});});
  $('#printBtn').addEventListener('click',()=>window.print());
  $('#resetBtn').addEventListener('click',()=>{localStorage.removeItem(STORAGE.profile);localStorage.removeItem(STORAGE.saved);saved={};profile=null;form.reset();setStep(0);$('#results').hidden=true;currentFilter='all';$('#showSavedBtn').textContent='View saved →';$('#checker').scrollIntoView({behavior:'smooth'});toast('Your profile and saved items were cleared.');});
  $('#modalClose').addEventListener('click',closeModal); $('#detailModal').addEventListener('click',e=>{if(e.target===$('#detailModal'))closeModal();}); document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  const menu=$('.menu-toggle');menu.addEventListener('click',()=>{const nav=$('.nav-links'),open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));}); $$('.nav-links a').forEach(a=>a.addEventListener('click',()=>{$('.nav-links').classList.remove('open');menu.setAttribute('aria-expanded','false');}));
  fetch('data/scholarships.json').then(r=>{if(!r.ok)throw new Error('Could not load scheme library.');return r.json();}).then(data=>{schemes=data.schemes||[];renderFeatured();const previous=readJSON(STORAGE.profile,null);if(previous){profile=previous;for(const [key,value] of Object.entries(previous)){const field=form.elements.namedItem(key);if(field&&field.type==='checkbox')field.checked=Boolean(value);else if(field&&value!=null)field.value=value;}renderResults();}}).catch(err=>{$('#featuredGrid').innerHTML='<div class="empty-state"><b>Scheme library could not be loaded</b>Please serve the project through a local web server and refresh.</div>';$('#formError').textContent=err.message;});
})();
