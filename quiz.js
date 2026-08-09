/* ==========================================================================
   QuizEngine — Bağlam Temelli Soru render motoru.
   "BAĞLAMA TEMELLİ SORU YAZIM REHBERİ" kurallarına uygun tasarlanmıştır:
   - Her bağlam TEK bir beceriyi (ve o becerinin alt süreç bileşenlerini) ölçer.
   - Sorular bağlam kapatıldığında ezberle çözülemeyecek şekilde kurgulanır.
   - Görseller metindeki bilgiyi tekrar etmez, tamamlayıcı bilgi sunar.
   ========================================================================== */

const QuizEngine = (function(){

  const STORE_KEY = "kimya10_answers_v1";
  function loadStore(){ try{ return JSON.parse(localStorage.getItem(STORE_KEY))||{}; }catch(e){ return {}; } }
  function saveStore(s){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(s)); }catch(e){} }

  function markAnswered(qid, correct){
    const s = loadStore();
    s[qid] = correct;
    saveStore(s);
    document.dispatchEvent(new CustomEvent("progress-changed"));
  }

  function countQuestions(moduleId){
    const mod = MODULE_CONTENT[moduleId];
    if(!mod) return {total:0, correct:0};
    let total=0, correct=0;
    const s = loadStore();
    (mod.contexts||[]).forEach(c=>c.questions.forEach(q=>{
      total++;
      if(s[q.id]) correct++;
    }));
    return {total, correct};
  }

  function renderContext(container, ctx, moduleId, idx){
    const block = document.createElement("div");
    block.className = "context-block";
    block.innerHTML = `
      <span class="ctx-label">Bağlam ${idx+1}${ctx.title? " · "+ctx.title:""}</span>
      <div class="ctx-text">${ctx.text}</div>
    `;
    if(ctx.visualHTML){
      const v = document.createElement("div");
      v.className = "context-visual";
      v.innerHTML = ctx.visualHTML;
      block.appendChild(v);
    }
    container.appendChild(block);
    if(ctx.visualRender){ ctx.visualRender(block.querySelector(".context-visual") || block); }

    ctx.questions.forEach((q,qi)=>{
      const qEl = document.createElement("div");
      qEl.className = "q-item";
      qEl.innerHTML = `<div class="q-stem">${String.fromCharCode(97+qi)}) ${q.stem} ${q.skillTag?`<span class="q-skill-tag">${q.skillTag}</span>`:""}</div>`;
      block.appendChild(qEl);

      if(q.type==="mc") renderMC(qEl, q);
      else if(q.type==="numeric") renderNumeric(qEl, q);
      else if(q.type==="sort") renderSort(qEl, q);
    });
  }

  function renderMC(qEl, q){
    const wrap = document.createElement("div");
    wrap.className = "mc-options";
    let selected = -1;
    const store = loadStore();
    const already = store[q.id];

    q.options.forEach((opt, i)=>{
      const b = document.createElement("button");
      b.className = "mc-opt"; b.type="button";
      b.innerHTML = `<span class="opt-letter">${String.fromCharCode(65+i)}</span><span>${opt.text}</span>`;
      b.addEventListener("click", ()=>{
        if(wrap.dataset.locked) return;
        selected = i;
        [...wrap.children].forEach(c=>c.classList.remove("selected"));
        b.classList.add("selected");
      });
      wrap.appendChild(b);
    });

    const fb = document.createElement("div");
    fb.className = "feedback";

    const btnRow = document.createElement("div");
    btnRow.className = "btn-row";
    const checkBtn = document.createElement("button");
    checkBtn.className = "btn"; checkBtn.type="button"; checkBtn.textContent = "Cevabı Kontrol Et";
    checkBtn.addEventListener("click", ()=>{
      if(selected<0){ toast("Önce bir seçenek işaretle."); return; }
      wrap.dataset.locked = "1";
      [...wrap.children].forEach((c,i)=>{
        c.disabled = true;
        if(i===q.correctIndex) c.classList.add("correct");
        else if(i===selected) c.classList.add("incorrect");
      });
      const ok = selected===q.correctIndex;
      fb.className = "feedback show " + (ok?"ok":"no");
      fb.innerHTML = `<b>${ok? "✓ Doğru!" : "✗ Bir daha düşün"}</b>${ok? q.explainCorrect : q.explainWrong}`;
      checkBtn.disabled = true;
      markAnswered(q.id, ok);
    });
    btnRow.appendChild(checkBtn);
    qEl.appendChild(wrap); qEl.appendChild(btnRow); qEl.appendChild(fb);
  }

  function renderNumeric(qEl, q){
    const row = document.createElement("div");
    row.className = "numeric-check";
    row.innerHTML = `<input type="number" step="any" placeholder="Değer" aria-label="Sayısal cevap"><span class="unit">${q.unit||""}</span>
      <button class="btn" type="button">Kontrol Et</button>
      ${q.solution? '<button class="btn secondary sm" type="button" data-role="sol">Çözümü Gör</button>' : ""}`;
    const input = row.querySelector("input");
    const btn = row.querySelector("button.btn:not(.secondary)");
    const solBtn = row.querySelector('[data-role="sol"]');
    const fb = document.createElement("div");
    fb.className = "feedback";

    btn.addEventListener("click", ()=>{
      const v = parseFloat(input.value);
      if(isNaN(v)){ toast("Bir sayı gir."); return; }
      const tol = q.tolerance ?? Math.max(0.5, Math.abs(q.answer)*0.03);
      const ok = Math.abs(v-q.answer) <= tol;
      fb.className = "feedback show " + (ok?"ok":"no");
      fb.innerHTML = ok
        ? `<b>✓ Doğru!</b>${q.explainCorrect||""}`
        : `<b>✗ Yaklaşık değer: ${q.answer} ${q.unit||""}</b>${q.explainWrong||"Hesabını tekrar gözden geçir."}`;
      markAnswered(q.id, ok);
    });
    if(solBtn){
      solBtn.addEventListener("click", ()=>{
        if(fb.dataset.solOpen){ fb.dataset.solOpen=""; fb.querySelector(".sol-box")?.remove(); return; }
        fb.dataset.solOpen="1";
        fb.className = "feedback show ok";
        const box = document.createElement("div");
        box.className="sol-box";
        box.innerHTML = `<b>Çözüm yolu</b>${q.solution}`;
        fb.appendChild(box);
      });
    }
    qEl.appendChild(row); qEl.appendChild(fb);
  }

  /* classification / drag-sort mini activity (ekzo/endo etc.) */
  function renderSort(qEl, q){
    const wrap = document.createElement("div");
    wrap.className = "sorter";
    const pool = document.createElement("div"); pool.className="sorter-pool";
    const bins = document.createElement("div"); bins.className="sorter-bins";
    q.bins.forEach(bin=>{
      const b = document.createElement("div");
      b.className = "sorter-bin "+bin.key;
      b.innerHTML = `<h4>${bin.label}</h4>`;
      b.dataset.key = bin.key;
      bins.appendChild(b);
    });
    const items = q.items.map((it,i)=>({...it, id:"si"+i}));
    let dragged = null;
    function selectCard(c){
      if(dragged) dragged.classList.remove("selected");
      dragged = (dragged===c) ? null : c;
      if(dragged) dragged.classList.add("selected");
    }
    items.sort(()=>Math.random()-0.5).forEach(it=>{
      const c = document.createElement("div");
      c.className = "sort-card"; c.draggable = true; c.textContent = it.text; c.dataset.bin = it.bin; c.dataset.id = it.id;
      c.addEventListener("dragstart", ()=>{ dragged = c; });
      /* Native DnD taşımaz dokunmatik cihazlarda: dokunuşla seç/yerleştir yedeği */
      c.addEventListener("click", e=>{ e.stopPropagation(); selectCard(c); });
      pool.appendChild(c);
    });
    [pool, ...bins.children].forEach(zone=>{
      zone.addEventListener("dragover", e=>e.preventDefault());
      zone.addEventListener("drop", e=>{
        e.preventDefault();
        if(dragged){ zone.appendChild(dragged); dragged.classList.remove("selected"); dragged=null; }
      });
      zone.addEventListener("click", ()=>{
        if(dragged){ zone.appendChild(dragged); dragged.classList.remove("selected"); dragged=null; }
      });
    });
    wrap.appendChild(pool); wrap.appendChild(bins);

    const btnRow = document.createElement("div"); btnRow.className="btn-row";
    const checkBtn = document.createElement("button"); checkBtn.className="btn"; checkBtn.type="button"; checkBtn.textContent="Yerleştirmeleri Kontrol Et";
    const fb = document.createElement("div"); fb.className="feedback";
    checkBtn.addEventListener("click", ()=>{
      let correct=0, total=items.length;
      [...bins.children].forEach(binEl=>{
        [...binEl.querySelectorAll(".sort-card")].forEach(card=>{
          const ok = card.dataset.bin === binEl.dataset.key;
          card.classList.remove("correct","wrong");
          card.classList.add(ok?"correct":"wrong");
          if(ok) correct++;
        });
      });
      [...pool.querySelectorAll(".sort-card")].forEach(card=>card.classList.add("wrong"));
      fb.className = "feedback show " + (correct===total?"ok":"no");
      fb.innerHTML = `<b>${correct}/${total} doğru yerleştirildi.</b>${correct===total? (q.explainCorrect||"Harika, hepsi doğru!") : "Kırmızı işaretli kartları tekrar sürükleyip taşı."}`;
      markAnswered(q.id, correct===total);
    });
    btnRow.appendChild(checkBtn);
    qEl.appendChild(wrap); qEl.appendChild(btnRow); qEl.appendChild(fb);
  }

  function toast(msg){
    const t = document.getElementById("toast");
    if(!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._tm); t._tm = setTimeout(()=>t.classList.remove("show"), 2200);
  }

  return { renderContext, countQuestions, toast, loadStore };
})();
