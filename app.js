(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const STORAGE = { profile: 'scholarmatch.profile.v1', saved: 'scholarmatch.saved.v1' };
  const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Puducherry'];
  const form = $('#profileForm');
  const stateSelect = $('[name="state"]');
  states.forEach(state => stateSelect.add(new Option(state, state)));
  let schemes = [], profile = null, saved = normalizeSaved(readJSON(STORAGE.saved, {})), step = 0, statusResults = [], currentFilter = 'all', modalReturnFocus = null;
  const steps = $$('.form-step');

  function readJSON(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  function normalizeSaved(value, schemeMap) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const allowedTracking = ['Not Started','Application In Progress','Applied'], clean = {};
    Object.entries(value).forEach(([id, entry]) => {
      if (!id || (schemeMap && !schemeMap.has(id)) || !entry || typeof entry !== 'object' || Array.isArray(entry)) return;
      const maxDocs = schemeMap?.get(id)?.length;
      const checkedDocs = Array.isArray(entry.checkedDocs) ? [...new Set(entry.checkedDocs.filter(Number.isInteger).filter(i => i >= 0 && (maxDocs == null || i < maxDocs)))] : [];
      clean[id] = {tracking:allowedTracking.includes(entry.tracking) ? entry.tracking : 'Not Started',checkedDocs};
    });
    return clean;
  }
  function persist() { try { localStorage.setItem(STORAGE.saved, JSON.stringify(saved)); } catch { toast('Browser storage is unavailable. Your saved items may not persist.'); } }
  function toast(message, type = 'success') { if (window.ScholarMatchToast) return window.ScholarMatchToast(message, type); const el = $('#toast'); el.textContent = message; el.dataset.type = type; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2500); }
  function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function statusLabel(status) { return ({eligible:'Eligible',potential:'Potentially eligible',not:'Not eligible'})[status]; }
  function readProfile() {
    const fd = new FormData(form);
    return {name:fd.get('name')?.trim() || '',state:fd.get('state'),category:fd.get('category'),gender:fd.get('gender'),disability:fd.get('disability'),level:fd.get('level'),year:fd.get('year'),applicantType:fd.get('applicantType'),course:fd.get('course')?.trim() || '',collegeType:fd.get('collegeType'),percentage:fd.get('percentage') === '' ? null : Number(fd.get('percentage')),income:Number(fd.get('income')),incomeCertificate:fd.has('incomeCertificate'),regularCourseStatus:fd.get('regularCourseStatus'),otherScholarship:fd.get('otherScholarship')};
  }
  function evaluate(scheme, p = {}) {
    const c = scheme?.criteria && typeof scheme.criteria === 'object' ? scheme.criteria : {};
    const passed = [], uncertain = Array.isArray(scheme?.unknownCriteria) ? [...scheme.unknownCriteria] : [], failed = [];
    const has = value => value !== null && value !== undefined && String(value).trim() !== '';
    const check = (known, ok, yes, no, missing) => { if (!known) uncertain.push(missing); else (ok ? passed : failed).push(ok ? yes : no); };
    if (!Object.keys(c).length) uncertain.push('No structured eligibility criteria are recorded for this scheme; verify all requirements with the official provider.');
    const handled = new Set(['incomeMax','categories','states','levels','gender','disability','regularCourse','postMatric','exclusions','firstYear','needsClass12Percentile','aicteApproved','centralizedAdmission','twoGirlsPerFamily','disabilityThreshold','institutionListCheck','notReceivingOtherScholarship','incomeCertificateRequired']);
    Object.keys(c).filter(key => !handled.has(key)).forEach(key => uncertain.push('The recorded ' + key + ' condition is not checked by this tool; verify it with the official provider.'));
    if (c.incomeMax != null) {
      const validIncome = has(p.income) && Number.isFinite(Number(p.income)) && Number(p.income) >= 0;
      const limit = Number(c.incomeMax).toLocaleString('en-IN');
      check(validIncome, Number(p.income) <= c.incomeMax, 'Family income is within the listed ' + '\u20b9' + limit + ' annual threshold.', 'Family income is above the listed ' + '\u20b9' + limit + ' annual threshold.', 'Annual family income is missing or invalid, so the income threshold cannot be checked.');
    }
    if (Array.isArray(c.categories) && c.categories.length) check(has(p.category), c.categories.includes(p.category), String(p.category) + ' is among the categories listed for this scheme.', 'This record lists ' + c.categories.join(', ') + ' applicants; your category is ' + p.category + '.', 'Student category is missing, so the scheme category rule cannot be checked.'); else if (Array.isArray(c.categories)) uncertain.push('No category values are recorded; confirm category eligibility with the official provider.');
    if (c.states?.length) check(has(p.state), c.states.includes(p.state), String(p.state) + " is included in the scheme's state scope.", 'This scheme record applies to ' + c.states.join(', ') + '.', 'State of residence is missing, so the scheme state rule cannot be checked.');
    if (Array.isArray(c.levels) && c.levels.length) check(has(p.level), c.levels.includes(p.level), String(p.level) + ' is within the education levels listed in this record.', String(p.level) + ' is not among the levels listed in this record.', 'Education level is missing, so the scheme level rule cannot be checked.'); else if (Array.isArray(c.levels)) uncertain.push('No education levels are recorded; confirm course coverage with the official provider.');
    if (c.gender) { if (!has(p.gender) || ['Prefer not to say','Other','unsure'].includes(p.gender)) uncertain.push('Gender-related eligibility needs checking in the official scheme rules.'); else check(true, c.gender.includes(p.gender), 'Your selected gender fits the listed criterion.', 'The scheme lists a gender-specific criterion that does not match your answer.'); }
    if (c.disability) { if (p.disability === 'no') failed.push('This scheme is intended for students with disabilities.'); else if (p.disability === 'yes') passed.push('You indicated that you have a disability; the required certification and threshold need official verification.'); else uncertain.push('Disability eligibility is not confirmed in your profile.'); }
    if (c.regularCourse) { if (p.regularCourseStatus === 'yes') passed.push('You indicated that you are enrolled in a regular course.'); else if (p.regularCourseStatus === 'no') failed.push('This scheme requires regular study; distance or correspondence study does not meet the listed condition.'); else uncertain.push('Regular-course attendance is not confirmed.'); }
    if (c.postMatric && !has(p.level)) uncertain.push('Education level is missing, so the post-matric requirement cannot be checked.'); else if (c.postMatric && p.level === 'Class 9\u201310') failed.push('This is a post-matric scholarship and your selected level is below post-matric study.');
    if (c.exclusions?.includes('diploma') && !has(p.level)) uncertain.push('Education level is missing, so the diploma exclusion cannot be checked.'); else if (c.exclusions?.includes('diploma') && p.level === 'Diploma') failed.push('The scheme FAQ states diploma students are not eligible.');
    if (c.firstYear) { if (!has(p.year) || !has(p.applicantType)) uncertain.push('Year of study or application type is missing; confirm first-year selection or renewal rules with the current scheme guidelines.'); else if (Number(p.year) === 1 && p.applicantType === 'fresh') passed.push('You indicated a first-year fresh application.'); else if (Number(p.year) > 1 && p.applicantType === 'fresh') failed.push('A fresh application under this scheme requires first-year entry.'); else uncertain.push('Confirm first-year selection or renewal rules with the current scheme guidelines.'); }
    if (c.needsClass12Percentile) uncertain.push(p.percentage == null ? 'PM-USP CSSS requires fresh applicants to be above the 80th percentile of successful candidates in their Class XII board and relevant stream. This checker does not collect board-wise percentile, so verify it with the official source.' : 'PM-USP CSSS uses the Class XII board and stream percentile, not percentage marks. Your entered percentage cannot establish whether you are above the 80th percentile; verify with the official source.');
    if (c.aicteApproved) uncertain.push('AICTE approval of your institution is not verified by this checker.');
    if (c.centralizedAdmission) uncertain.push('Centralized admission route is not confirmed in this profile.');
    if (c.twoGirlsPerFamily) uncertain.push('The scheme limits eligibility by the number of girl children in the family; this profile does not collect that detail.');
    if (c.disabilityThreshold) uncertain.push('The official disability certificate threshold (' + c.disabilityThreshold + '% or more) needs confirmation.');
    if (c.institutionListCheck) uncertain.push('Your institution must be checked against the current official list.');
    if (c.notReceivingOtherScholarship) { if (p.otherScholarship === 'yes') failed.push('This scheme does not allow another scholarship or fee reimbursement at the same time.'); else if (p.otherScholarship === 'no') passed.push('You indicated that you are not receiving another scholarship or fee reimbursement.'); else uncertain.push('Check whether another scholarship or fee reimbursement is allowed.'); }
    if (c.incomeCertificateRequired) { if (p.incomeCertificate === true) passed.push('You indicated that you have or can obtain an income certificate.'); else uncertain.push('An income certificate may be required; confirm whether you can provide one.'); }
    const unresolved = [...new Set(uncertain)];
    const status = failed.length ? 'not' : unresolved.length ? 'potential' : 'eligible';
    return {scheme, status, passed, uncertain:unresolved, failed};
  }
  function formatDate(date) {
    if (!date) return 'Not checked';
    return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'}).format(new Date(`${date}T00:00:00`));
  }
  function sourceReviewMessage(scheme) {
    const checked=scheme.lastVerified, due=scheme.reviewDue;
    if(!checked||!due)return `Source date unavailable; verify directly with the provider.`;
    const today=new Date();today.setHours(0,0,0,0);
    const dueDate=new Date(`${due}T00:00:00`);
    return dueDate<today?`Source review overdue · last checked ${formatDate(checked)}`:`Source checked ${formatDate(checked)} · review due ${formatDate(due)}`;
  }
  function windowLabel(scheme) {
    const end=scheme.applicationWindowEnd||scheme.deadline;
    if(!end)return scheme.deadlineNote||'Deadline: check the official portal';
    const close=new Date(`${end}T00:00:00`),today=new Date();today.setHours(0,0,0,0);
    const days=Math.round((close-today)/86400000),date=formatDate(end),year=scheme.academicYear?` (${scheme.academicYear})`:'';
    if(days<0)return `Application window ended ${date}${year}`;
    if(days===0)return `Student applications close today (${date})`;
    return `Apply by ${date}${year}`;
  }
  function renderFeatured() {
    $('#featuredGrid').innerHTML = schemes.slice(0,3).map(s => `<article class="scheme-card"><div class="scheme-top"><span class="scheme-logo ${s.id.includes('sc')?'pink':s.id.includes('karnataka')?'green':''}">${escapeHtml(s.name.split(' ').map(x=>x[0]).join('').slice(0,2))}</span><span class="tag">${escapeHtml(s.category)}</span></div><h3>${escapeHtml(s.name)}</h3><div class="scheme-provider">${escapeHtml(s.provider)}</div><p>${escapeHtml(s.description)}</p><p class="featured-benefit"><b>Support:</b> ${escapeHtml(s.benefit)}</p><small class="source-date">${escapeHtml(sourceReviewMessage(s))}</small><a class="text-link" href="#checker">Check if it may fit <span>→</span></a></article>`).join('');
  }
  function setStep(next) {
    step = next; steps.forEach((el,i)=>el.classList.toggle('active',i===step));
    const percent=Math.round((step+1)/steps.length*100);
    $('#stepLabel').textContent = step===3 ? 'Review your answers' : `Step ${step+1} of ${steps.length}`;
    $('#progressPercent').textContent = `${percent}%`; $('#progressBar').style.width = `${percent}%`;
    $('#backBtn').hidden = step===0; $('#nextBtn').hidden = step===3; $('#submitBtn').hidden = step!==3;
    $('.progress-track').setAttribute('aria-valuenow',String(percent)); $('#formError').textContent = '';
    if(step===3)renderProfileReview();
  }
  window.setScholarMatchStep = setStep;
  function renderProfileReview() {
    const p=readProfile(), rows=[['Basics',0,[['Name',p.name||'Not provided'],['State',p.state],['Category',p.category],['Gender',p.gender],['Disability status',p.disability]]],['Studies',1,[['Education level',p.level],['Current year',p.year],['Application type',p.applicantType],['Course',p.course],['College type',p.collegeType],['Previous percentage',p.percentage==null?'Not provided':p.percentage+'%']]],['Financial and attendance',2,[['Annual family income','\u20b9'+Number(p.income).toLocaleString('en-IN')],['Income certificate',p.incomeCertificate?'Have or can obtain':'Not selected'],['Course attendance',p.regularCourseStatus],['Other scholarship',p.otherScholarship]]]];
    $('#profileReview').innerHTML=rows.map(([title,index,items])=>`<section class="review-group"><div><h4>${title}</h4><button type="button" class="text-button" data-edit-step="${index}">Edit</button></div><dl>${items.map(([k,v])=>`<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl></section>`).join('');
    $$('[data-edit-step]',$('#profileReview')).forEach(btn=>btn.addEventListener('click',()=>setStep(Number(btn.dataset.editStep))));
  }
  function clearFieldError(field) { field.removeAttribute('aria-invalid'); const id=field.dataset.errorId; if(id){if(field.getAttribute('aria-describedby')===id)field.removeAttribute('aria-describedby');document.getElementById(id)?.remove();} }
  function markFieldError(field,message) { const id=field.dataset.errorId||`field-error-${field.name}`;field.dataset.errorId=id;field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',id);if(!document.getElementById(id))field.insertAdjacentHTML('afterend',`<small class="field-error" id="${id}"></small>`);document.getElementById(id).textContent=message; }
  function validateStep() {
    const fields = $$(`.form-step[data-step="${step}"] select[required], .form-step[data-step="${step}"] input[required]`);let firstInvalid=null;
    fields.forEach(field=>{clearFieldError(field);let message='';if(!field.value)message='Please complete this field.';else if(field.type==='number'&&(!Number.isFinite(Number(field.value))||Number(field.value)<Number(field.min||0)))message='Enter a valid non-negative number.';else if(field.max&&Number(field.value)>Number(field.max))message=`Enter a value no higher than ${field.max}.`;if(message){markFieldError(field,message);firstInvalid ||= field;}});
    const percentage=$('[name="percentage"]');if(step===1&&percentage.value&&(+percentage.value<0||+percentage.value>100)){clearFieldError(percentage);markFieldError(percentage,'Enter a percentage from 0 to 100.');firstInvalid ||= percentage;}
    if(firstInvalid){$('#formError').textContent='Please review the highlighted fields.';firstInvalid.focus();return false;}$('#formError').textContent='';return true;
  }
  form.addEventListener('input',e=>{if(e.target.matches('input,select'))clearFieldError(e.target);});
  form.addEventListener('change',e=>{if(e.target.matches('input,select'))clearFieldError(e.target);});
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
    let list=statusResults.filter(r=>(st==='all'||r.status===st)&&(cat==='all'||r.scheme.category===cat)&&(level==='all'||(r.scheme.levels||[]).includes(level))&&(!currentFilter||currentFilter==='all'||(currentFilter==='saved'?!!saved[r.scheme.id]:true))&&(!query||`${r.scheme.name} ${r.scheme.provider} ${r.scheme.category} ${r.scheme.description||''}`.toLowerCase().includes(query)));
    if(sort==='relevance')list.sort((a,b)=>['eligible','potential','not'].indexOf(a.status)-['eligible','potential','not'].indexOf(b.status)||b.passed.length-a.passed.length||a.scheme.name.localeCompare(b.scheme.name));
    if(sort==='name')list.sort((a,b)=>a.scheme.name.localeCompare(b.scheme.name));
    if(sort==='status')list.sort((a,b)=>['eligible','potential','not'].indexOf(a.status)-['eligible','potential','not'].indexOf(b.status));
    $('#schemeList').innerHTML=list.length?list.map(r=>{const s=r.scheme;return `<article class="result-card"><div><h3>${escapeHtml(s.name)}</h3><div class="result-meta">${escapeHtml(s.provider)} · ${escapeHtml(s.category)}</div><p class="result-desc">${escapeHtml(s.description)}</p><p class="result-benefit"><b>Financial support:</b> ${escapeHtml(s.benefit)}</p><div class="criteria-groups">${r.passed.length?`<div class="criterion-group passed"><b>What fits your answers</b><ul>${r.passed.slice(0,2).map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`:''}${r.failed.length?`<div class="criterion-group failed"><b>Why this does not fit</b><ul>${r.failed.slice(0,2).map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`:''}${r.uncertain.length?`<div class="criterion-group uncertain"><b>Needs official verification</b><ul>${r.uncertain.slice(0,2).map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`:''}</div><div class="result-badges"><span class="status-pill status-${r.status}">${statusLabel(r.status)}</span><span class="verify-pill">${escapeHtml(s.verification)}</span><span class="tag">${escapeHtml(windowLabel(s))}</span><span class="source-date">${escapeHtml(sourceReviewMessage(s))}</span></div></div><div class="result-actions-col"><button class="save-btn ${saved[s.id]?'saved':''}" aria-label="${saved[s.id]?'Remove saved scholarship':'Save scholarship'}" aria-pressed="${Boolean(saved[s.id])}" data-save="${escapeHtml(s.id)}">${saved[s.id]?'♥':'♡'}</button><button class="details-btn" data-detail="${escapeHtml(s.id)}">View details →</button><button class="share-result-btn" data-share-scheme="${escapeHtml(s.id)}">Share</button><button class="compare-result-btn" data-compare="${escapeHtml(s.id)}">Compare</button></div></article>`;}).join(''):`<div class="empty-state"><b>No scholarships found</b>Try a different search or clear some filters to see more options.</div>`;
    $$('[data-save]',$('#schemeList')).forEach(btn=>btn.addEventListener('click',()=>toggleSave(btn.dataset.save)));
    $$('[data-detail]',$('#schemeList')).forEach(btn=>btn.addEventListener('click',()=>showDetails(btn.dataset.detail)));
    $$('[data-compare]',$('#schemeList')).forEach(btn=>btn.addEventListener('click',()=>{document.dispatchEvent(new CustomEvent('scholarmatch:compare-request',{detail:{id:btn.dataset.compare}}));document.querySelector('#compare')?.scrollIntoView({behavior:'smooth'});}));

  }

  function renderSaved() {
    const ids=Object.keys(saved), lookup=Object.fromEntries(schemes.map(s=>[s.id,s]));
    $('#savedCount').textContent=ids.length; $('#savedHeadingCount').textContent=ids.length; $('#savedBanner').hidden=ids.length===0;
    $('#savedList').innerHTML=ids.length?ids.filter(id=>lookup[id]).map(id=>{
      const scheme=lookup[id],entry=saved[id];entry.checkedDocs ||= [];
      const checked=entry.checkedDocs.length;
      return `<article class="saved-item"><h4>${escapeHtml(scheme.name)}</h4><div class="saved-item-actions"><button class="details-btn" data-detail="${escapeHtml(id)}">View details</button><a class="saved-apply" href="${escapeHtml(scheme.portalUrl)}" target="_blank" rel="noreferrer">Official portal ↗</a></div><div class="saved-checklist"><details><summary>Document checklist <span>${checked}/${scheme.documents.length}</span></summary>${scheme.documents.map((doc,index)=>`<label class="doc-check"><input type="checkbox" data-doc="${index}" data-scheme="${escapeHtml(id)}" ${entry.checkedDocs.includes(index)?'checked':''}><span>${escapeHtml(doc)}</span></label>`).join('')}</details></div><div class="saved-controls"><label class="visually-hidden" for="tracker-${escapeHtml(id)}">Application status for ${escapeHtml(scheme.name)}</label><select id="tracker-${escapeHtml(id)}" data-tracker="${escapeHtml(id)}" aria-label="Application status for ${escapeHtml(scheme.name)}"><option ${entry.tracking==='Not Started'?'selected':''}>Not Started</option><option ${entry.tracking==='Application In Progress'?'selected':''}>Application In Progress</option><option ${entry.tracking==='Applied'?'selected':''}>Applied</option></select><button class="remove-save" data-remove="${escapeHtml(id)}" aria-label="Remove saved scholarship">×</button></div></article>`;
    }).join(''):'<div class="saved-empty">Your saved scholarships will appear here. Select the heart on a result to save one.</div>';
    $$('[data-tracker]',$('#savedList')).forEach(el=>el.addEventListener('change',()=>{saved[el.dataset.tracker].tracking=el.value;persist();toast('Application status updated.');}));
    $$('[data-remove]',$('#savedList')).forEach(el=>el.addEventListener('click',()=>toggleSave(el.dataset.remove)));
    $$('[data-detail]',$('#savedList')).forEach(el=>el.addEventListener('click',()=>showDetails(el.dataset.detail)));
    $$('[data-doc]',$('#savedList')).forEach(el=>el.addEventListener('change',()=>{const entry=saved[el.dataset.scheme];entry.checkedDocs ||= [];const index=Number(el.dataset.doc);entry.checkedDocs=el.checked?[...new Set([...entry.checkedDocs,index])]:entry.checkedDocs.filter(i=>i!==index);persist();const scheme=schemes.find(s=>s.id===el.dataset.scheme);el.closest('details').querySelector('summary span').textContent=`${entry.checkedDocs.length}/${scheme.documents.length}`;}));
  }

  function toggleSave(id) { const removed=saved[id]||null;if(removed)delete saved[id];else saved[id]={tracking:'Not Started',checkedDocs:[]};persist();renderSchemeList();renderSaved();document.dispatchEvent(new CustomEvent('scholarmatch:saved-updated'));if(removed)document.dispatchEvent(new CustomEvent('scholarmatch:bookmark-removed',{detail:{id,entry:removed}}));else toast('Scholarship saved.'); }
  function showDetails(id) {
    const scheme=schemes.find(x=>x.id===id);if(!scheme)return;
    const r=statusResults.find(x=>x.scheme.id===id)||{scheme,status:'potential',passed:[],failed:[],uncertain:['Complete the eligibility checker to compare your answers with the listed criteria.']};
    const s=r.scheme;modalReturnFocus=document.activeElement;document.dispatchEvent(new CustomEvent('scholarmatch:viewed',{detail:{id}}));
    const list=(items)=>items.length?`<ul>${items.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul>`:'<p>Nothing to report for this group.</p>';
    $('#modalContent').innerHTML=`<div class="modal-title-row"><h2 id="modalTitle">${escapeHtml(s.name)}</h2><p>${escapeHtml(s.provider)} · ${escapeHtml(s.category)}</p></div><div class="modal-status"><span class="status-pill status-${r.status}">${statusLabel(r.status)}</span> <span class="verify-pill">${escapeHtml(s.verification)}</span></div><div class="modal-block"><h3>About this scheme</h3><p>${escapeHtml(s.description)}</p></div><div class="modal-block"><h3>Financial assistance</h3><p>${escapeHtml(s.benefit)}</p></div><div class="modal-block"><h3>Criteria that fit your answers</h3>${list(r.passed)}</div>${r.failed.length?`<div class="modal-block"><h3>Criteria not met</h3>${list(r.failed)}</div>`:''}<div class="modal-block"><h3>Needs further verification</h3>${list(r.uncertain)}</div><div class="modal-block"><h3>Documents to prepare</h3><ul>${s.documents.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></div><div class="modal-block"><h3>Application steps</h3><ol>${s.process.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ol></div><div class="modal-block"><h3>Application window</h3><p>${escapeHtml(windowLabel(s))}</p>${s.applicationSourceUrl?`<p>Window source: <a href="${escapeHtml(s.applicationSourceUrl)}" target="_blank" rel="noreferrer">${escapeHtml(s.applicationSourceLabel||"official application listing")} (official)</a></p>`:""}</div><div class="modal-block"><h3>Official source</h3><p><a href="${escapeHtml(s.sourceUrl)}" target="_blank" rel="noreferrer">${escapeHtml(s.sourceLabel)} ↗</a></p><p>${escapeHtml(sourceReviewMessage(s))}. Rules may change; confirm them on the official portal.</p></div><button type="button" class="button secondary" data-copy-details>Copy details</button> <button type="button" class="button secondary" data-share-scheme="${escapeHtml(s.id)}">Share scheme</button> <a class="button primary modal-apply" href="${escapeHtml(s.portalUrl)}" target="_blank" rel="noreferrer">Visit official portal ↗</a>`;
    $('#detailModal').hidden=false;document.body.style.overflow='hidden';$('#modalClose').focus();
  }

  function closeModal(){ $('#detailModal').hidden=true; document.body.style.overflow=''; if(modalReturnFocus?.isConnected)modalReturnFocus.focus(); }

  $('#nextBtn').addEventListener('click',()=>{if(validateStep())setStep(Math.min(step+1,3))}); $('#backBtn').addEventListener('click',()=>setStep(Math.max(0,step-1)));
  form.addEventListener('submit',e=>{e.preventDefault();if(!validateStep())return;profile=readProfile();try{localStorage.setItem(STORAGE.profile,JSON.stringify(profile));}catch{toast('Could not save your profile in this browser.');}renderResults();document.dispatchEvent(new CustomEvent('scholarmatch:profile-updated'));$('#results').scrollIntoView({behavior:'smooth'});});
  ['searchInput','statusFilter','categoryFilter','levelFilter','sortSelect'].forEach(id=>$('#'+id).addEventListener(id==='searchInput'?'input':'change',renderSchemeList));
  $('#clearFilters').addEventListener('click',()=>{$('#searchInput').value='';$('#statusFilter').value='all';$('#categoryFilter').value='all';$('#levelFilter').value='all';$('#sortSelect').value=readJSON('scholarmatch.sortPreference.v1','relevance');currentFilter='all';$('#showSavedBtn').textContent='View saved →';renderSchemeList();});
  $('#showSavedBtn').addEventListener('click',()=>{currentFilter=currentFilter==='saved'?'all':'saved';$('#showSavedBtn').textContent=currentFilter==='saved'?'Show all results →':'View saved →';renderSchemeList();$('#results').scrollIntoView({behavior:'smooth'});});
  $('#printBtn').addEventListener('click',()=>window.print());
  $('#reviewAnswersBtn').addEventListener('click',()=>{setStep(0);$('#checker').scrollIntoView({behavior:'smooth'});setTimeout(()=>form.querySelector('[name="name"]')?.focus(),350);});
  $('#resetBtn').addEventListener('click',async()=>{const ok=window.ScholarMatchConfirm?await window.ScholarMatchConfirm('Reset student profile?','This clears the active profile, bookmarks, comparison and planning details for this browser profile.'):confirm('Reset student profile and saved details?');if(!ok)return;if(window.ScholarMatchClearDraft)window.ScholarMatchClearDraft();else localStorage.removeItem('scholarmatch.formDraft.v1');[STORAGE.profile,STORAGE.saved,'scholarmatch.compare.v1','scholarmatch.checklists.v1','scholarmatch.applications.v1','scholarmatch.feedback.v1','scholarmatch.survey.v1','scholarmatch.impact.v1','scholarmatch.usability.v1','scholarmatch.fieldwork.v1','scholarmatch.documentReadiness.v1','scholarmatch.recentlyViewed.v1','scholarmatch.dismissedNotifications.v1'].forEach(key=>localStorage.removeItem(key));saved={};profile=null;form.reset();setStep(0);$('#results').hidden=true;currentFilter='all';$('#showSavedBtn').textContent='View saved →';document.dispatchEvent(new CustomEvent('scholarmatch:reset'));document.dispatchEvent(new CustomEvent('scholarmatch:profile-updated'));document.dispatchEvent(new CustomEvent('scholarmatch:saved-updated'));$('#checker').scrollIntoView({behavior:'smooth'});toast('Your profile and saved items were cleared.');});
  document.addEventListener('click',e=>{const button=e.target.closest('[data-share-scheme]');if(button)window.ScholarMatch?.shareScheme?.(button.dataset.shareScheme);});
  $('#modalClose').addEventListener('click',closeModal); $('#detailModal').addEventListener('click',e=>{if(e.target===$('#detailModal'))closeModal();}); document.addEventListener('keydown',e=>{if($('#detailModal').hidden)return;if(e.key==='Escape'){closeModal();return;}if(e.key==='Tab'){const focusable=[...$('#detailModal').querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')];if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  const menu=$('.menu-toggle');menu.addEventListener('click',()=>{const nav=$('.nav-links'),open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');}); $$('.nav-links a').forEach(a=>a.addEventListener('click',()=>{$('.nav-links').classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');}));
  const navLinks=$$('.nav-links a[href^="#"]');
  if('IntersectionObserver' in window){const sectionObserver=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(!visible)return;navLinks.forEach(link=>{if(link.hash===`#${visible.target.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});},{rootMargin:'-18% 0px -68% 0px',threshold:[0,.15,.35]});$$('main section[id]').forEach(section=>sectionObserver.observe(section));}
  const year=document.querySelector('#copyrightYear');if(year)year.textContent=String(new Date().getFullYear());
  function activateProfile(nextProfile,nextSaved={}) { profile=nextProfile||null;saved=normalizeSaved(nextSaved,new Map(schemes.map(s=>[s.id,s.documents||[]])));form.querySelectorAll('[aria-invalid]').forEach(clearFieldError);form.reset();try{if(profile){for(const [key,value] of Object.entries(profile)){const field=form.elements.namedItem(key);if(field&&field.type==='checkbox')field.checked=Boolean(value);else if(field&&value!=null)field.value=value;}localStorage.setItem(STORAGE.profile,JSON.stringify(profile));}else localStorage.removeItem(STORAGE.profile);localStorage.setItem(STORAGE.saved,JSON.stringify(saved));}catch(error){console.warn('Could not persist the active ScholarMatch profile.',error);toast('Browser storage is unavailable. Your current profile may not persist.','warning');}setStep(0);if(profile)renderResults();else $('#results').hidden=true;renderSaved();document.dispatchEvent(new CustomEvent('scholarmatch:profile-updated'));document.dispatchEvent(new CustomEvent('scholarmatch:saved-updated'));}
  window.ScholarMatch = { get schemes(){return schemes}, get profile(){return profile}, get saved(){return saved}, evaluate, toggleSave, renderSaved, renderResults, showDetails, activateProfile, restoreBookmark(id,entry){if(!schemes.some(s=>s.id===id))return;saved[id]=entry||{tracking:'Not Started',checkedDocs:[]};persist();renderSchemeList();renderSaved();document.dispatchEvent(new CustomEvent('scholarmatch:saved-updated'));toast('Bookmark restored.');} };
  fetch('data/scholarships.json?v=student-dashboard-1').then(r=>{if(!r.ok)throw new Error('Could not load scheme library.');return r.json();}).then(data=>{schemes=Array.isArray(data.schemes)?data.schemes:[];saved=normalizeSaved(saved,new Map(schemes.map(s=>[s.id,s.documents||[]])));persist();renderFeatured();const count=document.querySelector('#schemeCount');if(count)count.textContent=String(schemes.length);const year=document.querySelector('#copyrightYear');if(year)year.textContent=String(new Date().getFullYear());const previous=readJSON(STORAGE.profile,null);if(previous&&typeof previous==='object'&&!Array.isArray(previous)){profile=previous;for(const [key,value] of Object.entries(previous)){const field=form.elements.namedItem(key);if(field&&field.type==='checkbox')field.checked=Boolean(value);else if(field&&value!=null)field.value=value;}renderResults();}document.dispatchEvent(new CustomEvent('scholarmatch:ready'));}).catch(err=>{const message=err?.message||'Could not load the scholarship library.';$('#featuredGrid').innerHTML='<div class="empty-state" role="alert"><b>Scheme library could not be loaded</b>Check your connection and refresh the page.</div>';$('#studentDashboardMount').innerHTML='<div class="empty-state" role="alert"><b>Dashboard unavailable</b>Scholarship data did not load. Check your connection and refresh the page.</div>';$('#featureMount').innerHTML='<div class="empty-state" role="alert"><b>Scholarship tools unavailable</b>Scholarship data did not load. Check your connection and refresh the page.</div>';$('#formError').textContent=message;document.dispatchEvent(new CustomEvent('scholarmatch:error',{detail:message}));});
})();
