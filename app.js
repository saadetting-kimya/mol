/* ==========================================================================
   app.js — Yönlendirme (router), Ana Sayfa, Kavram Sözlüğü, İlerleme paneli
   enerji-ve-h-z/app.js yapısından uyarlanmıştır.
   ========================================================================== */

let ACTIVE_SIMS = [];
function destroyActiveSims(){
  ACTIVE_SIMS.forEach(s=>{ try{ s.destroy && s.destroy(); }catch(e){} });
  ACTIVE_SIMS = [];
}

const state = { route:{type:"home"}, tab:"hook" };

const STAGES = [
  {key:"hook", num:1, icon:"🔍", label:"Merak Et"},
  {key:"explore", num:2, icon:"🧪", label:"Keşfet"},
  {key:"explain", num:3, icon:"📘", label:"Açıklayalım"},
  {key:"evaluate", num:4, icon:"🎯", label:"Değerlendir"},
];

const appEl = document.getElementById("app");
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");

navToggle.addEventListener("click", ()=>{
  const open = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", open?"true":"false");
});
document.querySelectorAll("[data-nav]").forEach(elm=>{
  elm.addEventListener("click", ()=>{
    const target = elm.dataset.nav;
    if(target==="home") navigate({type:"home"});
    else if(target==="glossary") navigate({type:"glossary"});
    else if(target==="progress") navigate({type:"progress"});
    else navigate({type:"module", id:target, tab:"hook"});
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded","false");
  });
});

function navigate(route){
  state.route = route;
  destroyActiveSims();
  render();
  appEl.focus({preventScroll:true});
  window.scrollTo({top:0, behavior:"smooth"});
  updateNavActive();
  syncHash();
}

function syncHash(){
  const r = state.route;
  let h = "";
  if(r.type==="module") h = "#"+r.id+"/"+(r.tab||"hook");
  else if(r.type==="glossary") h = "#glossary";
  else if(r.type==="progress") h = "#progress";
  history.replaceState(null, "", h || location.pathname);
}

function parseHash(){
  const h = location.hash.replace("#","");
  if(!h) return {type:"home"};
  if(h==="glossary") return {type:"glossary"};
  if(h==="progress") return {type:"progress"};
  const [id, tab] = h.split("/");
  if(MODULES.some(m=>m.id===id)) return {type:"module", id, tab: tab||"hook"};
  return {type:"home"};
}

function updateNavActive(){
  document.querySelectorAll(".nav-pill").forEach(p=>{
    const t = p.dataset.nav;
    const active = (state.route.type==="module" && t===state.route.id) ||
                   (state.route.type==="glossary" && t==="glossary") ||
                   (state.route.type==="progress" && t==="progress");
    p.classList.toggle("active", active);
  });
}

function moduleProgressFraction(id){
  const {total, correct} = QuizEngine.countQuestions(id);
  return total? correct/total : 0;
}

/* ------------------------------- HOME ------------------------------- */
function renderHome(){
  appEl.innerHTML = `
    <section class="hero">
      <h1>⚗️ Kimya 10 · Kimyasal Tepkimeler Simülasyonu</h1>
      <p>Türkiye Yüzyılı Maarif Modeli 10. Sınıf Kimya Dersi Öğretim Programı'nın "Kimyasal Tepkimeler" alt temasına
      uygun, yaparak-yaşayarak öğrenen, bağlam temelli sorularla desteklenen 7 modüllük etkileşimli öğrenme ortamı.
      Akıllı tahtada veya telefonunda, internetsiz de çalışır.</p>
      <div class="hero-tags">
        <span class="hero-tag">🔍 Bilimsel gözlem</span>
        <span class="hero-tag">🧩 Model oluşturma</span>
        <span class="hero-tag">⚖️ Mol kavramı</span>
        <span class="hero-tag">🧮 Kimyasal hesaplamalar</span>
        <span class="hero-tag">📱 Mobil + Akıllı Tahta</span>
      </div>
    </section>
    <div id="homeThemes"></div>
  `;
  const host = document.getElementById("homeThemes");
  ["degisim","mol","hesaplama"].forEach(themeKey=>{
    const theme = THEMES[themeKey];
    const mods = MODULES.filter(m=>m.theme===themeKey);
    const block = el(`<div class="theme-block">
      <div class="theme-head">
        <span class="theme-dot" style="background:${theme.color}"></span>
        <div><h2>${theme.name}</h2><p>${theme.desc}</p></div>
      </div>
      <div class="card-grid"></div>
    </div>`);
    const grid = block.querySelector(".card-grid");
    mods.forEach(m=>{
      const frac = moduleProgressFraction(m.id);
      const card = el(`<button type="button" class="mod-card">
        <div class="mod-card-top"><span class="mod-num">${m.code}</span><span class="mod-check">${frac>=1?"✅":frac>0?"🟡":"⬜"}</span></div>
        <h3>${m.num}. ${m.shortTitle}</h3>
        <p>${m.blurb}</p>
        <span class="mod-skill">🎯 ${m.skill}</span>
      </button>`);
      card.addEventListener("click", ()=> navigate({type:"module", id:m.id, tab:"hook"}));
      grid.appendChild(card);
    });
    host.appendChild(block);
  });
}

/* ----------------------------- MODULE PAGE ---------------------------- */
function renderModule(id, tab){
  const meta = MODULES.find(m=>m.id===id);
  const content = MODULE_CONTENT[id];
  if(!meta || !content){ navigate({type:"home"}); return; }
  const theme = THEMES[meta.theme];
  const visited = new Set();

  appEl.innerHTML = `
    <div class="crumb">
      <button data-crumb-home>Ana Sayfa</button> <span>›</span> <span>${theme.name}</span> <span>›</span> <span>${meta.shortTitle}</span>
    </div>
    <div class="mod-header">
      <div class="mod-title-block">
        <h1>${meta.num}. ${meta.title}</h1>
        <div class="outcome-box"><b>${meta.code}</b> — ${meta.outcome}</div>
      </div>
      <span class="theme-badge ${meta.theme}">${theme.name}</span>
    </div>
    <div class="stage-stepper" role="tablist">
      ${STAGES.map((s,i)=> (i? '<span class="stage-arrow">→</span>' : "") +
        `<button class="stage-step" data-stage="${s.key}" role="tab">
          <span class="num">${s.num}</span><span class="label">${s.icon} ${s.label}</span>
        </button>`).join("")}
    </div>
    <div class="tab-panel" data-panel="hook"></div>
    <div class="tab-panel" data-panel="explore"></div>
    <div class="tab-panel" data-panel="explain"></div>
    <div class="tab-panel" data-panel="evaluate"></div>
  `;
  appEl.querySelector("[data-crumb-home]").addEventListener("click", ()=>navigate({type:"home"}));

  const rendered = {hook:false, explore:false, explain:false, evaluate:false};
  function activateStage(t){
    state.route.tab = t;
    visited.add(t);
    appEl.querySelectorAll(".stage-step").forEach(b=>{
      const k = b.dataset.stage;
      b.classList.toggle("active", k===t);
      b.classList.toggle("done", visited.has(k) && k!==t);
      b.querySelector(".num").textContent = (visited.has(k) && k!==t) ? "✓" : STAGES.find(s=>s.key===k).num;
    });
    appEl.querySelectorAll(".tab-panel").forEach(p=> p.classList.toggle("active", p.dataset.panel===t));
    const panel = appEl.querySelector(`[data-panel="${t}"]`);
    if(!rendered[t]){
      rendered[t] = true;
      if(t==="hook") content.hook(panel, ()=>activateStage("explore"));
      else if(t==="explore") content.simulation(panel);
      else if(t==="explain") content.summary(panel);
      else if(t==="evaluate") renderEvaluateStage(panel, id);
      appendStageNav(panel, t);
    }
    syncHash();
  }
  function appendStageNav(panel, t){
    const i = STAGES.findIndex(s=>s.key===t);
    const nav = el(`<div class="stage-nav"></div>`);
    if(i < STAGES.length-1){
      const nextS = STAGES[i+1];
      const btn = el(`<button class="btn blue">Sıradaki: ${nextS.icon} ${nextS.label} →</button>`);
      btn.addEventListener("click", ()=>{ activateStage(nextS.key); window.scrollTo({top:0,behavior:"smooth"}); });
      nav.appendChild(btn);
    } else {
      const idx = MODULES.findIndex(m=>m.id===id);
      const nextMod = MODULES[idx+1];
      nav.appendChild(el(`<p class="callout tip" style="margin:0 0 .8rem"><span class="callout-title">🎉 Bu modülü tamamladın!</span>Öğrendiklerini pekiştirmek için Değerlendir bölümündeki bağlamlara tekrar dönebilirsin.</p>`));
      if(nextMod){
        const btn = el(`<button class="btn blue">Sıradaki modül: ${nextMod.num}. ${nextMod.shortTitle} →</button>`);
        btn.addEventListener("click", ()=> navigate({type:"module", id:nextMod.id, tab:"hook"}));
        nav.appendChild(btn);
      }
    }
    panel.appendChild(nav);
  }
  appEl.querySelectorAll(".stage-step").forEach(b=> b.addEventListener("click", ()=>activateStage(b.dataset.stage)));
  activateStage(tab || "hook");
}

function renderEvaluateStage(panel, id){
  const meta = MODULES.find(m=>m.id===id);
  const content = MODULE_CONTENT[id];
  panel.innerHTML = `
    <div class="callout tip" style="margin-bottom:1rem">
      <span class="callout-title">🎯 Beceri: ${meta.skill}</span>
      <p style="margin:0">Aşağıdaki bağlamları oku ve soruları yanıtla. Her bağlam, aynı beceriyi farklı açılardan ölçen alt sorulardan oluşur — bağlamı dikkatlice oku, cevaplar doğrudan orada yazmaz, çıkarım yapmanı gerektirir.</p>
    </div>`;
  content.contexts.forEach((ctx, i)=> QuizEngine.renderContext(panel, ctx, id, i));
}

/* ----------------------------- GLOSSARY ---------------------------- */
function renderGlossary(){
  appEl.innerHTML = `
    <h1>📖 Kavram Sözlüğü</h1>
    <p>Bu 7 modülde geçen anahtar kavramların tamamı burada. Ders sırasında hızlıca göz atmak için arama kutusunu kullanabilirsin.</p>
    <div class="field glossary-search"><input type="text" id="glossSearch" placeholder="Kavram ara... (örn. çökelme)"></div>
    <div class="glossary-grid" id="glossGrid"></div>
  `;
  const grid = document.getElementById("glossGrid");
  function draw(filter){
    grid.innerHTML = "";
    GLOSSARY.filter(g=> !filter || g.t.toLocaleLowerCase("tr").includes(filter) || g.d.toLocaleLowerCase("tr").includes(filter))
      .forEach(g=> grid.appendChild(el(`<div class="term-card"><h4>${g.t}</h4><p>${g.d}</p></div>`)));
    if(!grid.children.length) grid.appendChild(el(`<p style="color:var(--ink-faint)">Sonuç bulunamadı.</p>`));
  }
  draw("");
  document.getElementById("glossSearch").addEventListener("input", e=> draw(e.target.value.toLocaleLowerCase("tr")));
}

/* ----------------------------- PROGRESS ---------------------------- */
function renderProgress(){
  appEl.innerHTML = `<h1>✅ İlerlemem</h1><p>Bu ilerleme, sadece bu cihazda ve tarayıcıda saklanır (localStorage). Bağlam temelli soruları doğru yanıtladıkça ilerleme çubukları dolar.</p><div class="progress-grid" id="progGrid"></div>`;
  const grid = document.getElementById("progGrid");
  let totalC=0, totalT=0;
  MODULES.forEach(m=>{
    const {total, correct} = QuizEngine.countQuestions(m.id);
    totalC+=correct; totalT+=total;
    const pct = total? Math.round(correct/total*100) : 0;
    const card = el(`<div class="progress-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b>${m.num}. ${m.shortTitle}</b><span style="font-size:.8rem;color:var(--ink-faint)">${correct}/${total}</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${THEMES[m.theme].color}"></div></div>
    </div>`);
    card.style.cursor="pointer";
    card.addEventListener("click", ()=> navigate({type:"module", id:m.id, tab:"evaluate"}));
    grid.appendChild(card);
  });
  const overall = el(`<div class="progress-card" style="border:2px solid var(--brand)">
    <b>🏆 Genel Toplam</b>
    <div class="bar-track"><div class="bar-fill" style="width:${totalT?Math.round(totalC/totalT*100):0}%"></div></div>
    <p style="margin:.4rem 0 0;font-size:.8rem;color:var(--ink-faint)">${totalC} / ${totalT} soru doğru</p>
  </div>`);
  grid.prepend(overall);
}

function render(){
  const r = state.route;
  if(r.type==="home") renderHome();
  else if(r.type==="module") renderModule(r.id, r.tab);
  else if(r.type==="glossary") renderGlossary();
  else if(r.type==="progress") renderProgress();
}

document.addEventListener("progress-changed", ()=>{
  if(state.route.type==="progress") renderProgress();
});

state.route = parseHash();
render();
updateNavActive();
window.addEventListener("hashchange", ()=>{ state.route = parseHash(); render(); updateNavActive(); });
