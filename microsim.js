/* ==========================================================================
   MicroSim — kütüphanesiz, DOM/CSS tabanlı alt mikro seviye mekanizma
   benzetimleri. Modül 3'teki üç tepkime türünün asıl mekanizmasını
   (elektron geçişi, proton aktarımı, iyonların birleşip çökmesi) 3B küre
   görünümlü taneciklerle (molecule3d.js'teki gölgeleme tekniğiyle) canlandırır.
   ========================================================================== */

const MicroSim = (function(){
  function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
  function el(html){ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstElementChild; }
  function lighten(hex){
    try{
      const n = parseInt(hex.slice(1),16);
      const r = Math.min(255, ((n>>16)&255)+70);
      const g = Math.min(255, ((n>>8)&255)+70);
      const b = Math.min(255, (n&255)+70);
      return `rgb(${r},${g},${b})`;
    }catch(e){ return hex; }
  }

  function sprite(host, opts){
    const size = opts.size||44;
    const s = el(`<div class="micro-ion"></div>`);
    s.style.width = s.style.height = size+"px";
    s.style.left = opts.x+"%"; s.style.top = opts.y+"%";
    s.style.background = `radial-gradient(circle at 35% 30%, ${lighten(opts.color)}, ${opts.color})`;
    s.style.color = opts.tcolor || "#fff";
    s.style.fontSize = Math.max(10,size*0.30)+"px";
    s.textContent = opts.label||"";
    host.appendChild(s);
    return {
      el:s,
      moveTo(x,y){ s.style.left=x+"%"; s.style.top=y+"%"; },
      setLabel(t){ s.textContent=t; },
      setColor(c){ s.style.background = `radial-gradient(circle at 35% 30%, ${lighten(c)}, ${c})`; },
      setSize(sz){ s.style.width=s.style.height=sz+"px"; s.style.fontSize=Math.max(10,sz*0.30)+"px"; },
      fadeOut(){ s.style.opacity="0"; },
      remove(){ s.remove(); },
    };
  }
  function movingDot(host, x, y, label, cls){
    const e = el(`<div class="micro-electron${cls?" "+cls:""}">${label}</div>`);
    e.style.left=x+"%"; e.style.top=y+"%";
    host.appendChild(e);
    return { el:e, moveTo(x,y){ e.style.left=x+"%"; e.style.top=y+"%"; }, remove(){ e.remove(); } };
  }

  function frame(container, title){
    container.innerHTML="";
    const shell = el(`<div class="micro-shell">
      <p class="micro-title">${title}</p>
      <div class="micro-stage"></div>
      <p class="micro-caption"></p>
      <div class="btn-row"><button class="btn sm" type="button" data-role="replay">🔁 Tekrar Oynat</button></div>
    </div>`);
    container.appendChild(shell);
    return {
      stage: shell.querySelector(".micro-stage"),
      caption: shell.querySelector(".micro-caption"),
      replayBtn: shell.querySelector('[data-role="replay"]'),
    };
  }

  function redoks(container){
    const {stage, caption, replayBtn} = frame(container, "⚡ Alt mikro seviye: elektron geçişi (Zn + 2H⁺ → Zn²⁺ + H₂)");
    let playing = false;
    async function play(){
      if(playing) return; playing = true;
      stage.innerHTML="";
      caption.textContent = "Başlangıç: katı çinko (Zn) ile sulu ortamdaki H⁺ iyonları henüz birbirinden uzak.";
      const zn = sprite(stage, {label:"Zn", color:"#8d95a1", x:18, y:50, size:52});
      const h1 = sprite(stage, {label:"H⁺", color:"#dfe6ee", tcolor:"#12211d", x:86, y:28, size:28});
      const h2 = sprite(stage, {label:"H⁺", color:"#dfe6ee", tcolor:"#12211d", x:86, y:72, size:28});
      await sleep(1000);
      caption.textContent = "H⁺ iyonları, Zn atomunun elektronlarınca çekilerek Zn yüzeyine doğru yaklaşıyor.";
      h1.moveTo(44,32); h2.moveTo(44,68);
      await sleep(950);
      caption.textContent = "Temasa yakın mesafede Zn atomu 2 elektron kaybeder (yükseltgenir); elektronler yaklaşan H⁺ iyonlarına aktarılır (indirgenir).";
      const e1 = movingDot(stage, 26, 38, "e⁻", "electron");
      const e2 = movingDot(stage, 26, 62, "e⁻", "electron");
      await sleep(150);
      e1.moveTo(42,33); e2.moveTo(42,67);
      await sleep(650);
      e1.remove(); e2.remove();
      zn.setLabel("Zn²⁺"); zn.setSize(44); zn.setColor("#a1a8b3");
      h1.setLabel("H"); h2.setLabel("H");
      await sleep(700);
      caption.textContent = "Nötr hâle gelen 2 H atomu birleşip H₂ molekülünü oluşturur ve gaz olarak ortamdan ayrılır.";
      h1.moveTo(50,48); h2.moveTo(50,52);
      await sleep(800);
      h1.moveTo(60,-12); h2.moveTo(60,-12);
      h1.fadeOut(); h2.fadeOut();
      await sleep(900);
      caption.textContent = "Sonuç: Zn → Zn²⁺ (elektron kaybı = yükseltgenme); 2H⁺ → H₂ (elektron kazancı = indirgenme). H⁺ iyonlarının Zn'ye yaklaşıp elektron çekmesi bu aktarımı başlatır.";
      playing = false;
    }
    replayBtn.addEventListener("click", play);
    play();
  }

  function asitbaz(container){
    const {stage, caption, replayBtn} = frame(container, "🧪 Alt mikro seviye: proton aktarımı (H₃O⁺ + OH⁻ → 2H₂O)");
    let playing = false;
    async function play(){
      if(playing) return; playing = true;
      stage.innerHTML="";
      const ind = el(`<div class="micro-indicator" title="İndikatör rengi"></div>`);
      stage.appendChild(ind);
      ind.style.background = "#e879a8";
      caption.textContent = "Başlangıç: H₃O⁺ (asit) ve OH⁻ (baz) iyonları birbirine yaklaşıyor. Baz ortamda indikatör pembe.";
      const h3o = sprite(stage, {label:"H₃O⁺", color:"#38bdf8", x:20, y:50, size:50});
      const oh = sprite(stage, {label:"OH⁻", color:"#a78bfa", x:78, y:50, size:46});
      await sleep(1100);
      caption.textContent = "H₃O⁺'daki bir H⁺ (proton), OH⁻'ye aktarılıyor.";
      h3o.moveTo(42,50); oh.moveTo(58,50);
      await sleep(900);
      const h = movingDot(stage, 50, 50, "H⁺", "proton");
      await sleep(750);
      h.remove();
      h3o.setLabel("H₂O"); h3o.setColor("#60a5fa"); h3o.setSize(42);
      oh.setLabel("H₂O"); oh.setColor("#60a5fa"); oh.setSize(42);
      await sleep(200);
      h3o.moveTo(38,50); oh.moveTo(62,50);
      ind.style.background = "#e9d8fd";
      await sleep(700);
      ind.style.background = "#f6f3ff";
      caption.textContent = "Sonuç: H₃O⁺ + OH⁻ → 2H₂O. İki tanecik de artık nötr su molekülü; ortam nötrleştikçe indikatör pembeden renksize döner.";
      playing = false;
    }
    replayBtn.addEventListener("click", play);
    play();
  }

  function cokelme(container){
    const {stage, caption, replayBtn} = frame(container, "🧊 Alt mikro seviye: iyonların birleşip çökmesi (Ag⁺ + Cl⁻ → AgCl↓)");
    let playing = false;
    async function play(){
      if(playing) return; playing = true;
      stage.innerHTML="";
      caption.textContent = "Başlangıç: Ag⁺ ve Cl⁻ iyonları çözelti içinde serbestçe dağılmış hâlde.";
      const startPos = [[18,18],[70,14],[35,32],[80,40],[15,55],[55,18],[25,72],[68,66],[45,50],[85,76]];
      const pairs = startPos.map(([x,y],i)=>{
        const isAg = i%2===0;
        return sprite(stage, {label:isAg?"Ag⁺":"Cl⁻", color:isAg?"#a78bfa":"#34d399", tcolor: isAg? "#fff":"#0b2b20", x, y, size:26});
      });
      await sleep(1100);
      caption.textContent = "Zıt yüklü iyonlar birbirini elektrostatik çekimle bulup eşleşiyor.";
      const targets = [[30,28],[46,28],[62,28],[30,48],[46,48],[62,48],[30,68],[46,68],[62,68],[78,48]];
      pairs.forEach((p,i)=> p.moveTo(targets[i][0], targets[i][1]));
      await sleep(1000);
      caption.textContent = "Eşleşen iyonlar katı bir örgü (AgCl) hâlinde birleşip ağırlaşarak, sırayla kabın dibine doğru çöküyor.";
      const bed = el(`<div class="micro-precip-bed"></div>`);
      stage.appendChild(bed);
      const n = pairs.length;
      for(let i=0;i<n;i++){
        const bx = 8 + i*(84/(n-1));
        const by = 87 + (i%3)*3;
        pairs[i].moveTo(bx, by);
        await sleep(70);
        const h = 4 + (i+1)*(38/n);
        bed.style.height = Math.min(42,h)+"%";
      }
      await sleep(750);
      pairs.forEach(p=>{ p.el.classList.add("settled"); });
      await sleep(500);
      caption.textContent = "Sonuç: Ag⁺ + Cl⁻ → AgCl(katı)↓. Suda çözünmeyen bu iyonik örgü, tek tek dibe çökerek katı bir çökelek tabakası hâlinde birikir — askıda kalmaz.";
      playing = false;
    }
    replayBtn.addEventListener("click", play);
    play();
  }

  return { redoks, asitbaz, cokelme };
})();
