
let lastFocusedElement = null;
function renderSourceDrawer(){
  const body=document.getElementById("sourceDrawerBody");
  if(!body) return;
  body.innerHTML = `
    <div class="version-box"><span>EVIDENCE LOCK</span><strong>${C.meta.evidenceDate}</strong><span>Clinical status: ${C.meta.status}</span></div>
    ${C.references.map(r=>`<article class="source-card">
      <a href="${r.url}" target="_blank" rel="noopener">${r.key} · ${r.title}</a>
      <p>${r.detail}</p>
      <code>Claim map: ${r.supports}</code>
    </article>`).join("")}
    <div class="claim-map">
      <strong>C1–C3</strong><div>Shock recognition, hypoperfusion and serial trajectory</div>
      <strong>C4–C5</strong><div>Multidisciplinary assessment and reassessment framework</div>
      <strong>C6</strong><div>ACS culprit-vessel revascularization strategy</div>
      <strong>C7</strong><div>Routine early ECLS/VA-ECMO claim critique</div>
      <strong>C8</strong><div>Selected microaxial-flow-pump evidence and limits</div>
      <strong>C9</strong><div>Serial reassessment and worsening trajectory</div>
    </div>
    <p class="small-muted">Opening a source does not convert this concept into an official ACVC educational product. Faculty validation remains required.</p>`;
}
function openDrawer(kind){
  lastFocusedElement=document.activeElement;
  closeDrawer(false);
  const drawer=document.getElementById(kind==="review"?"reviewDrawer":"sourceDrawer");
  const backdrop=document.getElementById("drawerBackdrop");
  if(kind==="sources") renderSourceDrawer();
  drawer.classList.add("open"); backdrop.classList.add("open");
  drawer.setAttribute("aria-hidden","false"); backdrop.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  setTimeout(()=>drawer.querySelector("button")?.focus(),0);
}
function closeDrawer(restore=true){
  document.querySelectorAll(".drawer").forEach(d=>{d.classList.remove("open");d.setAttribute("aria-hidden","true")});
  const backdrop=document.getElementById("drawerBackdrop");
  if(backdrop){backdrop.classList.remove("open");backdrop.setAttribute("aria-hidden","true")}
  document.body.style.overflow="";
  if(restore && lastFocusedElement && typeof lastFocusedElement.focus==="function") lastFocusedElement.focus();
}
document.addEventListener("keydown",(e)=>{
  if(e.key==="Escape") closeDrawer();
});


const C = ACVC_CONTENT;
const CORE = ACVC_CORE;

const stageDefs = [
  ["overview","Overview"],
  ["precheck","Pre-check"],
  ["presentation","Presentation"],
  ["decision1","Decision I"],
  ["actionset","First action"],
  ["reassessment","Reassessment"],
  ["decision2","Decision II"],
  ["acs","ACS context"],
  ["ai","AI critique"],
  ["debrief","Expert debrief"],
  ["posttest","Post-test"],
  ["complete","Complete"]
];

const defaultState = () => ({
  stage:"overview",
  unlocked:0,
  precheck:{},
  preSubmitted:false,
  decisions:{},
  confidence:{},
  aiTags:{},
  aiSubmitted:false,
  posttest:{},
  postSubmitted:false,
  completed:false
});

let state = loadState();

function loadState(){
  try{
    const raw = localStorage.getItem("acvc_lab_v02_state");
    return raw ? {...defaultState(), ...JSON.parse(raw)} : defaultState();
  }catch(e){ return defaultState(); }
}
function saveState(){ localStorage.setItem("acvc_lab_v02_state", JSON.stringify(state)); }
function stageIndex(id){ return stageDefs.findIndex(s=>s[0]===id); }
function unlock(id){
  const idx=stageIndex(id);
  state.unlocked=Math.max(state.unlocked,idx);
  state.stage=id; saveState(); render();
  document.querySelector(".app")?.scrollIntoView({behavior:"smooth",block:"start"});
}
function nextStage(){
  const idx=stageIndex(state.stage);
  if(idx<stageDefs.length-1) unlock(stageDefs[idx+1][0]);
}
function setStage(id){
  const idx=stageIndex(id);
  if(idx<=state.unlocked){ state.stage=id; saveState(); render(); }
}
function resetModule(){
  if(confirm("Reset all local demo progress for this browser?")){
    state=defaultState(); saveState(); render();
  }
}
function choose(group,id,value){
  if(group==="precheck" && !state.preSubmitted) state.precheck[id]=Number(value);
  if(group==="posttest" && !state.postSubmitted) state.posttest[id]=Number(value);
  if(group==="decision"){
    state.decisions[id]=Number(value);
  }
  saveState(); render();
}
function setConfidence(id,value){ state.confidence[id]=value; saveState(); render(); }
function setAITag(id,value){ if(!state.aiSubmitted){ state.aiTags[id]=value; saveState(); render(); } }

function radioOptions(item, selected, locked=false, reveal=false, group="decision", id=""){
  const letters=["A","B","C","D"];
  return item.options.map((opt,i)=>{
    let cls="option";
    if(Number(selected)===i) cls+=" selected";
    if(locked) cls+=" locked";
    if(reveal && i===item.correct) cls+=" correct";
    if(reveal && Number(selected)===i && i!==item.correct) cls+=" incorrect";
    const handler=locked?"":`onclick="choose('${group}','${id}',${i})"`;
    const pressed=Number(selected)===i ? 'aria-pressed="true"' : 'aria-pressed="false"';
    return `<button class="${cls}" ${handler} ${pressed} ${locked?'disabled':''}><span class="letter">${letters[i]}</span><span>${opt}</span></button>`;
  }).join("");
}
function confidence(id){
  const opts=["Low","Moderate","High"];
  return `<div><span class="micro">CONFIDENCE</span><div class="confidence">`+
    opts.map(o=>`<button class="${state.confidence[id]===o?'selected':''}" onclick="setConfidence('${id}','${o}')">${o}</button>`).join("")+
  `</div></div>`;
}
function stageActions(back=true,nextLabel="Continue",enabled=true){
  return `<div class="stage-actions">${back?'<button class="secondary" onclick="setStage(stageDefs[Math.max(0,stageIndex(state.stage)-1)][0])">← Back</button>':'<span></span>'}
  <button class="primary" onclick="nextStage()" ${enabled?'':'disabled'}>${nextLabel} →</button></div>`;
}
function renderRail(){
  const progress = CORE.percent(Math.max(state.unlocked,stageIndex(state.stage))+1, stageDefs.length);
  return `<aside class="rail">
    <span class="micro">MODULE 01</span><h3>Cardiogenic Shock</h3>
    <ol class="stage-list">${stageDefs.map(([id,label],i)=>{
      const current=state.stage===id, done=i<stageIndex(state.stage)||i<state.unlocked, locked=i>state.unlocked;
      return `<li><button class="${current?'current ':''}${done?'done':''}" onclick="setStage('${id}')" ${locked?'disabled':''}>
      <span class="num">${String(i+1).padStart(2,'0')}</span><span>${label}</span><span class="state">${done?'✓':current?'●':'○'}</span></button></li>`;
    }).join("")}</ol>
    <div class="rail-meter" aria-label="Module progress ${progress}%"><span style="width:${progress}%"></span></div>
    <small>${progress}% complete · saved locally</small>
  </aside>`;
}
function contextPanel(extra=""){
  return `<aside class="context">
    <span class="micro">EVIDENCE STATUS</span><p>${C.meta.status}</p><hr>
    <span class="micro">CASE TYPE</span><p>Synthetic educational case. Not an ACVC treatment protocol.</p>
    ${extra}
  </aside>`;
}
function workspace(title,body,context="",time=""){
  return `<main class="workspace">
    <div class="workspace-top"><div><span class="micro">${time||"INTERACTIVE MODULE"}</span><h2>${title}</h2></div><span class="status-pill">${C.meta.status.toUpperCase()}</span></div>
    <div class="content-grid"><section class="content-main">${body}</section>${contextPanel(context)}</div>
  </main>`;
}
function dataCard(label,value,small="",tone=""){
  return `<div class="data-card ${tone}"><span class="label">${label}</span><strong>${value}</strong>${small?`<small>${small}</small>`:""}</div>`;
}
function presentationData(){
  return `<div class="data-grid">
    ${dataCard("Heart rate","108/min","","warn")}
    ${dataCard("Blood pressure","98/68","MAP 78 mmHg","info")}
    ${dataCard("Respiratory rate","24/min")}
    ${dataCard("Perfusion","Cool extremities","Capillary refill ~4 s","alert")}
    ${dataCard("Urine output","15 mL","previous hour","alert")}
    ${dataCard("Lactate","3.1 mmol/L","","alert")}
    ${dataCard("pH","7.33")}
    ${dataCard("Creatinine","1.2 mg/dL","recent baseline 0.9","warn")}
    ${dataCard("Focused echo","LVEF ~30%","No VSD, tamponade or acute severe MR identified","info")}
  </div>`;
}
function reassessmentData(){
  return `<div class="data-grid">
    ${dataCard("Heart rate","118/min","↑ from 108","warn")}
    ${dataCard("Blood pressure","84/58","MAP 67 mmHg","alert")}
    ${dataCard("Respiratory rate","28/min","↑ from 24","warn")}
    ${dataCard("Perfusion","Cool + clammy","persistent","alert")}
    ${dataCard("Mental status","More somnolent","arousable","alert")}
    ${dataCard("Urine output","5 mL","last hour ↓","alert")}
    ${dataCard("Lactate","4.7 mmol/L","↑ from 3.1","alert")}
    ${dataCard("pH","7.29","↓ from 7.33","warn")}
    ${dataCard("Creatinine","1.5 mg/dL","↑ from 1.2","warn")}
    ${dataCard("Focused imaging","Severe LV dysfunction","No new mechanical complication identified","info")}
  </div>`;
}
function renderOverview(){
  const body=`<div class="timeline"><b>MODULE</b> Overview</div>
    <h3>${C.meta.title}</h3>
    <p class="lead">A synthetic post-PCI case designed to teach recognition of hypoperfusion, serial trajectory assessment and critical appraisal of device claims generated by AI.</p>
    <div class="score-strip"><div><span>ESTIMATED TIME</span><strong>${C.meta.duration}</strong></div><div><span>LEARNING PATH</span><strong>12 stages</strong></div><div><span>EVIDENCE LOCK</span><strong>27·11·26</strong></div></div>
    <h4>Learning objectives</h4><ol class="objectives">${C.objectives.map(x=>`<li>${x}</li>`).join("")}</ol>
    <div class="disclaimer"><b>Important:</b> This prototype is educational. It does not provide patient-specific advice, does not represent an ACVC protocol, and does not imply official certification content.</div>
    ${stageActions(false,"Start pre-check",true)}`;
  return workspace("Module overview",body,"<hr><span class='micro'>PRIVACY</span><p>No identifiable patient data are collected. Progress is stored only in this browser.</p>");
}
function renderPrecheck(){
  const all=Object.keys(state.precheck).length===C.precheck.length;
  const body=`<div class="timeline"><b>BASELINE</b> Pre-check</div><h3>Commit before teaching begins.</h3>
  <p class="lead">Four baseline items. Detailed answers remain hidden until later so the case itself can do the teaching.</p>
  ${C.precheck.map((q,i)=>`<div class="quiz-item"><h4>${i+1}. ${q.q}</h4>${radioOptions(q,state.precheck[q.id],state.preSubmitted,false,"precheck",q.id)}</div>`).join("")}
  ${state.preSubmitted?`<div class="feedback"><b>Baseline recorded.</b>${CORE.scoreQuiz(C.precheck,state.precheck)}/4 correct. This is learning feedback, not a validated competence score.</div>`:""}
  <div class="stage-actions"><button class="secondary" onclick="setStage('overview')">← Back</button>
  ${state.preSubmitted?`<button class="primary" onclick="nextStage()">Continue to case →</button>`:`<button class="primary" onclick="submitPre()" ${all?'':'disabled'}>Submit baseline</button>`}</div>`;
  return workspace("Pre-check",body);
}
function submitPre(){ if(Object.keys(state.precheck).length===4){state.preSubmitted=true;state.unlocked=Math.max(state.unlocked,2);saveState();render();} }
function renderPresentation(){
  const body=`<div class="timeline"><b>T+00</b> 45 min after culprit-vessel PCI</div><h3>Something is not right.</h3>
  <p class="lead">A 66-year-old man with anterior STEMI has undergone successful culprit-vessel PCI to the proximal LAD. No immediate mechanical complication was seen. In the ICCU he is awake, but slower to respond than expected and has no recurrent chest pain.</p>
  ${presentationData()}
  <div class="feedback warn"><b>Do not jump ahead.</b> Interpret only the information available at this time point. Future deterioration is deliberately hidden.</div>
  ${stageActions(true,"Go to Decision I",true)}`;
  return workspace("Presentation",body,"<hr><span class='micro'>DESIGN RULE</span><p>The learner sees data before seeing the keyed interpretation.</p>","SYNTHETIC CASE · T+00");
}
function renderDecision1(){
  const item=C.decision1, selected=state.decisions.d1, locked=state.decisions.d1Locked;
  const ready=selected!==undefined && state.confidence.d1;
  const reveal=!!locked;
  const body=`<div class="timeline"><b>CHECKPOINT 01</b> Recognition</div><h3>Interpret the physiology before the label.</h3>
  <div class="question-box"><h4>${item.prompt}</h4>${radioOptions(item,selected,locked,reveal,"decision","d1")}</div>
  ${locked?"":confidence("d1")}
  ${reveal?`<div class="feedback ${selected===item.correct?'':'warn'}"><b>${selected===item.correct?'Reasoning aligned':'Reframe the interpretation'}</b>${item.feedback}</div>`:""}
  <div class="stage-actions"><button class="secondary" onclick="setStage('presentation')">← Back</button>
  ${locked?`<button class="primary" onclick="nextStage()">Continue →</button>`:`<button class="primary" onclick="lockDecision('d1')" ${ready?'':'disabled'}>Lock answer</button>`}</div>`;
  return workspace("Decision checkpoint I",body,"<hr><span class='micro'>CLAIMS</span><p>C1 · C2 · C3</p>");
}
function renderActionSet(){
  const item=C.actionSet, selected=state.decisions.action, locked=state.decisions.actionLocked;
  const body=`<div class="timeline"><b>NEXT STEP</b> Initial action set</div><h3>Choose a framework, not a device reflex.</h3>
  <div class="question-box"><h4>${item.prompt}</h4>${radioOptions(item,selected,locked,locked,"decision","action")}</div>
  ${locked?`<div class="feedback ${selected===item.correct?'':'warn'}"><b>${selected===item.correct?'Framework aligned':'Reassess the framework'}</b>${item.feedback}</div>`:""}
  <div class="stage-actions"><button class="secondary" onclick="setStage('decision1')">← Back</button>
  ${locked?`<button class="primary" onclick="nextStage()">Reveal T+60 data →</button>`:`<button class="primary" onclick="lockDecision('action')" ${selected!==undefined?'':'disabled'}>Lock answer</button>`}</div>`;
  return workspace("First action set",body,"<hr><span class='micro'>CLAIMS</span><p>C2 · C3 · C4 · C5</p>");
}
function renderReassessment(){
  const body=`<div class="timeline"><b>T+60</b> After initial resuscitative measures and vasoactive support</div><h3>The trajectory is worsening.</h3>
  <p class="lead">New information arrives. The task is not to defend the first label—it is to decide whether perfusion is improving, unchanged or deteriorating.</p>
  ${reassessmentData()}
  <div class="feedback warn"><b>Trajectory checkpoint.</b> Compare the new data with T+00 rather than interpreting each value in isolation.</div>
  ${stageActions(true,"Go to Decision II",true)}`;
  return workspace("Reassessment",body,"<hr><span class='micro'>TRAJECTORY</span><p>Serial reassessment is deliberately visible as a second time point.</p>","SYNTHETIC CASE · T+60");
}
function renderDecision2(){
  const item=C.decision2, selected=state.decisions.d2, locked=state.decisions.d2Locked, ready=selected!==undefined&&state.confidence.d2;
  const body=`<div class="timeline"><b>CHECKPOINT 02</b> Trajectory</div><h3>What changed—and why does it matter?</h3>
  <div class="question-box"><h4>${item.prompt}</h4>${radioOptions(item,selected,locked,locked,"decision","d2")}</div>
  ${locked?"":confidence("d2")}
  ${locked?`<div class="feedback ${selected===item.correct?'':'warn'}"><b>${selected===item.correct?'Trajectory recognized':'Reframe the change'}</b>${item.feedback}</div>`:""}
  <div class="stage-actions"><button class="secondary" onclick="setStage('reassessment')">← Back</button>
  ${locked?`<button class="primary" onclick="nextStage()">Continue →</button>`:`<button class="primary" onclick="lockDecision('d2')" ${ready?'':'disabled'}>Lock answer</button>`}</div>`;
  return workspace("Decision checkpoint II",body,"<hr><span class='micro'>CLAIMS</span><p>C3 · C5 · C9</p>");
}
function renderACS(){
  const item=C.acs, selected=state.decisions.acs, locked=state.decisions.acsLocked;
  const body=`<div class="timeline"><b>KNOWLEDGE CHECK</b> ACS context</div><h3>Keep the coronary strategy evidence-linked.</h3>
  <p class="lead">This is intentionally a short knowledge checkpoint—not a procedural simulator.</p>
  <div class="question-box"><h4>${item.prompt}</h4>${radioOptions(item,selected,locked,locked,"decision","acs")}</div>
  ${locked?`<div class="feedback ${selected===item.correct?'':'warn'}"><b>${selected===item.correct?'Guideline-concordant':'Review the index strategy'}</b>${item.feedback}</div>`:""}
  <div class="stage-actions"><button class="secondary" onclick="setStage('decision2')">← Back</button>
  ${locked?`<button class="primary" onclick="nextStage()">Enter AI Critique Lab →</button>`:`<button class="primary" onclick="lockDecision('acs')" ${selected!==undefined?'':'disabled'}>Lock answer</button>`}</div>`;
  return workspace("ACS context",body,"<hr><span class='micro'>CLAIM</span><p>C6</p>");
}
function lockDecision(id){
  if(state.decisions[id]===undefined) return;
  if((id==="d1"||id==="d2") && !state.confidence[id]) return;
  state.decisions[id+"Locked"]=true;
  state.unlocked=Math.max(state.unlocked,stageIndex(state.stage)+1);
  saveState();render();
}
function renderAI(){
  const tags=["Reasonable","Overconfident","Unsupported by available data","Missing information","Requires source verification"];
  const all=Object.keys(state.aiTags).length===C.aiClaims.length;
  const body=`<div class="timeline"><b>AI LAB</b> Critical appraisal</div><h3>Audit the answer, not the tone.</h3>
  <p class="lead">The following answer is deliberately AI-generated and deliberately flawed. Classify each claim before seeing the faculty-keyed critique.</p>
  <div class="ai-output"><span class="micro">AI-GENERATED DRAFT · NOT CLINICAL GUIDANCE</span><p>“The patient cannot have cardiogenic shock initially because the MAP is above 65 mmHg. If blood pressure later falls, VA-ECMO should be placed routinely because it provides the most complete support. If a microaxial pump is available, it is universally preferred in STEMI shock because it has been proven to reduce mortality. No further phenotyping is needed.”</p></div>
  ${C.aiClaims.map((c,i)=>`<article class="claim-card"><span class="micro">CLAIM ${String(i+1).padStart(2,'0')}</span><blockquote>“${c.text}”</blockquote>
    <div class="tagrow">${tags.map(t=>`<button class="tag ${state.aiTags[c.id]===t?'selected':''}" onclick="setAITag('${c.id}',${JSON.stringify(t)})" ${state.aiSubmitted?'disabled':''}>${t}</button>`).join("")}</div>
    ${state.aiSubmitted?`<div class="claim-result ${CORE.classifyAI(c,state.aiTags[c.id])?'ok':'review'}"><b>${CORE.classifyAI(c,state.aiTags[c.id])?'Classification accepted':'Review this classification'}</b><br>${c.teaching}<br><small>Faculty key accepts: ${c.accepted.join(" / ")}</small></div>`:""}
  </article>`).join("")}
  <div class="stage-actions"><button class="secondary" onclick="setStage('acs')">← Back</button>
  ${state.aiSubmitted?`<button class="primary" onclick="nextStage()">Open expert debrief →</button>`:`<button class="primary" onclick="submitAI()" ${all?'':'disabled'}>Submit critique</button>`}</div>`;
  return workspace("AI Critical Appraisal Lab",body,"<hr><span class='micro'>SAFETY RULE</span><p>AI output is intentionally non-authoritative. The learner must verify claims against the evidence layer.</p>");
}
function submitAI(){ if(Object.keys(state.aiTags).length===4){state.aiSubmitted=true;state.unlocked=Math.max(state.unlocked,stageIndex("debrief"));saveState();render();} }
function renderDebrief(){
  const d1 = state.decisions.d1===C.decision1.correct ? "Aligned" : "Needs review";
  const d2 = state.decisions.d2===C.decision2.correct ? "Aligned" : "Needs review";
  const body=`<div class="timeline"><b>DEBRIEF</b> Faculty-keyed reasoning draft</div><h3>What should remain after the case.</h3>
  <div class="debrief-grid">
    <div class="debrief-card"><span class="micro">YOUR DECISIONS</span><h4>Recognition</h4><p>${d1} · confidence ${state.confidence.d1||"—"}</p><h4>Trajectory</h4><p>${d2} · confidence ${state.confidence.d2||"—"}</p></div>
    <div class="debrief-card"><span class="micro">CORE REASONING</span><p>Hypoperfusion can precede profound hypotension. A shock label is not static; serial reassessment and trajectory matter. Device evidence is population-specific and must not be turned into a universal algorithm.</p></div>
  </div>
  <h4>Five take-home points</h4><ul class="takeaways">
    <li>Look beyond blood pressure and actively assess for hypoperfusion.</li>
    <li>Use multiple domains: examination, biochemical markers, imaging and hemodynamics.</li>
    <li>Restage and reassess serially; trajectory is clinically meaningful.</li>
    <li>In ACS-related shock, prompt culprit-vessel revascularization remains central; routine index nonculprit PCI is not the default.</li>
    <li>Words such as “routine,” “always,” and “universally” should trigger extra scrutiny when AI summarizes device evidence.</li>
  </ul>
  <h4>Evidence nuance</h4><div class="debrief-grid">
    <div class="debrief-card"><b>DanGer Shock</b><p>Selected STEMI-CS population: lower 180-day all-cause mortality with microaxial-flow-pump support, but more serious adverse events. Generalizability matters.</p></div>
    <div class="debrief-card"><b>ECLS-SHOCK</b><p>Early ECLS did not reduce 30-day mortality in AMI-related cardiogenic shock and increased important safety events. “Routine VA-ECMO” is therefore an overconfident teaching claim.</p></div>
  </div>
  <div class="refs"><h4>Verified source layer</h4>${C.references.map(r=>`<div class="ref"><a href="${r.url}" target="_blank" rel="noopener">${r.key} · ${r.title}</a><small>${r.detail}</small><span class="claim-chip">supports ${r.supports}</span></div>`).join("")}</div>
  <div class="disclaimer">Clinical content remains <b>faculty-validation pending</b>. Evidence checking is not equivalent to ACVC endorsement.</div>
  ${stageActions(true,"Go to post-test",true)}`;
  return workspace("Expert debrief",body,"<hr><span class='micro'>SOURCE MODEL</span><p>Each teaching claim is mapped to a verified source and visible evidence status.</p>");
}
function renderPost(){
  const all=Object.keys(state.posttest).length===C.posttest.length;
  const score=CORE.scoreQuiz(C.posttest,state.posttest);
  const body=`<div class="timeline"><b>POST-TEST</b> Learning feedback</div><h3>Re-run the reasoning after the case.</h3>
  ${C.posttest.map((q,i)=>`<div class="quiz-item"><h4>${i+1}. ${q.q}</h4>${radioOptions(q,state.posttest[q.id],state.postSubmitted,state.postSubmitted,"posttest",q.id)}
  ${state.postSubmitted?`<div class="feedback ${Number(state.posttest[q.id])===q.correct?'':'warn'}">${q.explanation}</div>`:""}</div>`).join("")}
  ${state.postSubmitted?`<div class="score-strip"><div><span>BASELINE</span><strong>${CORE.scoreQuiz(C.precheck,state.precheck)}/4</strong></div><div><span>POST-TEST</span><strong>${score}/6</strong></div><div><span>INTERPRETATION</span><strong style="font-size:16px">Learning feedback</strong></div></div>
  <div class="disclaimer">These scores are descriptive individual learning feedback. They are not a validated measure of clinical competence or educational efficacy.</div>`:""}
  <div class="stage-actions"><button class="secondary" onclick="setStage('debrief')">← Back</button>
  ${state.postSubmitted?`<button class="primary" onclick="finishModule()">Complete module →</button>`:`<button class="primary" onclick="submitPost()" ${all?'':'disabled'}>Submit post-test</button>`}</div>`;
  return workspace("Post-test",body);
}
function submitPost(){ if(Object.keys(state.posttest).length===6){state.postSubmitted=true;state.unlocked=Math.max(state.unlocked,stageIndex("complete"));saveState();render();} }
function finishModule(){ state.completed=true;state.stage="complete";state.unlocked=stageIndex("complete");saveState();render(); }
function renderComplete(){
  const pre=CORE.scoreQuiz(C.precheck,state.precheck), post=CORE.scoreQuiz(C.posttest,state.posttest);
  const aiOk=C.aiClaims.filter(c=>CORE.classifyAI(c,state.aiTags[c.id])).length;
  const body=`<div class="complete-hero"><div class="complete-icon">✓</div><h3>Demonstrator complete</h3><p class="lead" style="margin-left:auto;margin-right:auto">You completed the full synthetic case, two trajectory decisions, an ACS checkpoint, AI critical appraisal and the post-test.</p></div>
  <div class="summary-grid"><div><span>PRE-CHECK</span><strong>${pre}/4</strong></div><div><span>POST-TEST</span><strong>${post}/6</strong></div><div><span>AI TAGS ACCEPTED</span><strong>${aiOk}/4</strong></div><div><span>EVIDENCE LOCK</span><strong>${C.meta.evidenceDate}</strong></div></div>
  <h4>Objectives revisited</h4><ol class="objectives">${C.objectives.map(x=>`<li>${x}</li>`).join("")}</ol>
  <div class="feedback"><b>Status</b>Educational flow complete · Evidence checked · Faculty validation pending.</div><div class="print-summary"><h4>Executive handoff status</h4><p>The technology, learning flow, evidence map and review queue are ready for a closed faculty review. Public use should remain blocked until the scientific review queue is signed off.</p></div>
  <div class="disclaimer">This completion screen is not a certificate and does not represent ACVC accreditation or examination completion.</div>
  <div class="stage-actions"><button class="secondary" onclick="setStage('debrief')">← Review debrief</button><button class="primary" onclick="resetModule()">Reset local demo</button></div>`;
  return workspace("Completion",body,"<hr><span class='micro'>NEXT PRODUCT STEP</span><p>Faculty validation, browser QA and executive-demo hardening before external presentation.</p>");
}
function renderStage(){
  switch(state.stage){
    case"overview":return renderOverview(); case"precheck":return renderPrecheck();
    case"presentation":return renderPresentation(); case"decision1":return renderDecision1();
    case"actionset":return renderActionSet(); case"reassessment":return renderReassessment();
    case"decision2":return renderDecision2(); case"acs":return renderACS(); case"ai":return renderAI();
    case"debrief":return renderDebrief(); case"posttest":return renderPost(); case"complete":return renderComplete();
  }
}
function openApp(){
  document.querySelector(".app").classList.add("open");
  render();
  document.querySelector(".app").scrollIntoView({behavior:"smooth",block:"start"});
}
function render(){
  const app=document.querySelector(".app");
  if(!app) return;
  app.innerHTML=renderRail()+renderStage();
}
window.openApp=openApp;window.setStage=setStage;window.nextStage=nextStage;window.choose=choose;window.setConfidence=setConfidence;window.lockDecision=lockDecision;window.submitPre=submitPre;window.setAITag=setAITag;window.submitAI=submitAI;window.submitPost=submitPost;window.finishModule=finishModule;window.resetModule=resetModule;window.stageDefs=stageDefs;window.stageIndex=stageIndex;window.state=state;
document.addEventListener("DOMContentLoaded",()=>{ render(); });

window.openDrawer=openDrawer;window.closeDrawer=closeDrawer;
