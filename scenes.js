/* ==========================================================================
   Scenes — kütüphanesiz CSS/DOM tabanlı mini deney sahneleri.
   enerji-ve-h-z'deki alev/kaynama/buz sahnelerine ek olarak burada:
   renk değişimi, çökelek oluşumu ve gaz çıkışı (redoks) sahneleri de var —
   Modül 1 (göstergeler) ve Modül 3 (tepkime türleri) sanal deneyleri için.
   ========================================================================== */

const Scenes = (function(){
  function el(html){ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstElementChild; }

  /* ---- bağımsız (standalone) efektler: herhangi bir konteynere uygulanabilir ---- */
  function spawnBubbleIn(host, opts){
    if(!host) return;
    opts = opts||{};
    const b = el(`<span class="bubble"></span>`);
    b.style.left = (opts.spread!=null ? (50-opts.spread/2)+Math.random()*opts.spread : (15+Math.random()*70))+"%";
    const sz = (opts.minSize||4)+Math.random()*(opts.sizeRange||6);
    b.style.width = sz+"px"; b.style.height = sz+"px";
    b.style.animationDuration = (0.9+Math.random()*0.6)+"s";
    host.appendChild(b);
    b.addEventListener("animationend", ()=> b.remove());
  }
  function spawnSteamIn(host){
    if(!host) return;
    const s = el(`<span class="steam"></span>`);
    s.style.left = (30+Math.random()*40)+"%";
    s.style.animationDuration = (1.6+Math.random()*0.8)+"s";
    host.appendChild(s);
    s.addEventListener("animationend", ()=> s.remove());
  }
  /* mumun isten koyu/gri dumanı — beyaz buhardan (steam) görsel olarak ayrışır */
  function spawnSmokeIn(host){
    if(!host) return;
    const s = el(`<span class="smoke"></span>`);
    s.style.left = (36+Math.random()*28)+"%";
    s.style.animationDuration = (1.8+Math.random()*1.0)+"s";
    host.appendChild(s);
    s.addEventListener("animationend", ()=> s.remove());
  }
  /* şeker/tuz gibi katıların kaşıkla eklenip sıvı içinde eriyip kaybolması */
  function spawnDissolve(host){
    if(!host) return;
    const g = el(`<span class="dissolve-spoon">🥄</span>`);
    host.appendChild(g);
    g.addEventListener("animationend", ()=> g.remove());
    setTimeout(()=>{
      const cube = el(`<span class="dissolve-cube"></span>`);
      host.appendChild(cube);
      cube.addEventListener("animationend", ()=> cube.remove());
    }, 550);
  }
  function burst(container, opts){
    opts = opts||{};
    const cs = getComputedStyle(container);
    if(cs.position==="static") container.style.position = "relative";
    const b = el(`<div class="scene-burst"></div>`);
    b.style.setProperty("--burst-color", opts.color || "#e08a1e");
    container.appendChild(b);
    b.addEventListener("animationend", ()=> b.remove());
  }
  /* dibe çöken tanecik (çökelek) üretir — sıvının İÇİNDE oluşur, dışarıdan düşmez */
  function spawnPrecipitateIn(host, color){
    if(!host) return;
    const p = el(`<span class="precip-particle"></span>`);
    p.style.left = (10+Math.random()*80)+"%";
    p.style.top = (40+Math.random()*22)+"%";
    p.style.background = color||"#f5f5f0";
    p.style.animationDuration = (0.7+Math.random()*0.5)+"s";
    host.appendChild(p);
    p.addEventListener("animationend", ()=>{
      p.remove();
      const bed = host.parentElement.querySelector(".precip-bed");
      if(bed){
        const h = parseFloat(bed.style.height)||0;
        bed.style.height = Math.min(46, h+1.6)+"%";
        bed.style.background = color||"#f5f5f0";
      }
    });
  }
  function loopBubbles(host, intervalMs, opts){
    const id = setInterval(()=>spawnBubbleIn(host, opts), intervalMs);
    return ()=>clearInterval(id);
  }
  function loopSteam(host, intervalMs){
    const id = setInterval(()=>spawnSteamIn(host), intervalMs);
    return ()=>clearInterval(id);
  }
  function loopPrecipitate(host, intervalMs, color){
    const id = setInterval(()=>spawnPrecipitateIn(host, color), intervalMs);
    return ()=>clearInterval(id);
  }

  function build(container, cfg){
    container.innerHTML = "";
    container.classList.add("scene-stage");
    const wrap = el(`<div class="scene-wrap"></div>`);
    container.appendChild(wrap);

    let vesselEl;
    if(cfg.vessel==="flame-kettle"){
      vesselEl = el(`
        <div class="scene-flamekettle">
          <div class="scene-steam-host"></div>
          <div class="kettle-body">
            <div class="kettle-lid"></div>
            <div class="kettle-spout"></div>
            <div class="water"></div>
            <div class="bubble-host"></div>
          </div>
          <div class="burner">
            <div class="flame f1"></div><div class="flame f2"></div><div class="flame f3"></div>
          </div>
        </div>`);
    } else if(cfg.vessel==="candle"){
      vesselEl = el(`
        <div class="scene-candle">
          <div class="scene-steam-host"></div>
          <div class="candle-flame"><div class="flame f1"></div></div>
          <div class="candle-body"></div>
        </div>`);
    } else if(cfg.vessel==="beaker"){
      const pourRow = cfg.dualPour ? `
          <div class="pour-row">
            <div class="pour-beaker pour-left"><div class="pour-liquid" style="background:${cfg.pourA?.color||'#bcdfff'}"></div><div class="pour-label">${cfg.pourA?.label||""}</div></div>
            <div class="pour-beaker pour-right"><div class="pour-liquid" style="background:${cfg.pourB?.color||'#bcdfff'}"></div><div class="pour-label">${cfg.pourB?.label||""}</div></div>
          </div>` : "";
      vesselEl = el(`
        <div class="scene-beaker${cfg.dualPour?" dual":""}">
          <div class="scene-steam-host"></div>
          ${pourRow}
          <div class="beaker-body">
            <div class="frost-overlay"></div>
            <div class="liquid"></div>
            <div class="precip-drop-host"></div>
            <div class="precip-bed"></div>
            <div class="bubble-host"></div>
          </div>
          <div class="dissolve-host"></div>
        </div>`);
    } else if(cfg.vessel==="ice"){
      vesselEl = el(`
        <div class="scene-ice">
          <div class="ice-cube"></div>
          <div class="puddle"></div>
        </div>`);
    }
    wrap.appendChild(vesselEl);

    const capEl = el(`<div class="scene-caption">${cfg.caption||""}</div>`);
    container.appendChild(capEl);

    let timers = [];
    function setActive(active){
      wrap.classList.toggle("active", active);
      timers.forEach(t=>clearInterval(t)); timers=[];
      const water = wrap.querySelector(".water");
      const liquid = wrap.querySelector(".liquid");
      if(active){
        if(cfg.bubbles) timers.push(setInterval(()=>spawnBubbleIn(wrap.querySelector(".bubble-host"), cfg.bubbleOpts), cfg.bubbleRate||200));
        if(cfg.heatFX) timers.push(setInterval(()=>spawnSteamIn(wrap.querySelector(".scene-steam-host")), 380));
        if(cfg.smoke) timers.push(setInterval(()=>spawnSmokeIn(wrap.querySelector(".scene-steam-host")), 500));
        if(cfg.vessel==="ice"){
          wrap.querySelector(".ice-cube").classList.add("melting");
          wrap.querySelector(".puddle").classList.add("grow");
        }
        if(cfg.coldFX) wrap.querySelector(".frost-overlay")?.classList.add("show");
        if(cfg.heatFX) wrap.querySelector(".liquid")?.classList.add("warm");
        if(cfg.dissolve){
          const dh = wrap.querySelector(".dissolve-host");
          spawnDissolve(dh);
          timers.push(setInterval(()=>spawnDissolve(dh), 2200));
        }
        if(cfg.shake){
          wrap.classList.add("shake");
          setTimeout(()=>wrap.classList.remove("shake"), 650);
        }
        if(cfg.dualPour){
          if(water) water.style.height = "42%";
          const bed = wrap.querySelector(".precip-bed");
          if(bed) bed.style.height = "0%";
          const pourRow = wrap.querySelector(".pour-row");
          pourRow?.classList.add("pouring");
          timers.push(setTimeout(()=>{
            if(liquid){ liquid.style.height = "58%"; if(cfg.colorTo) liquid.style.background = cfg.colorTo; }
            pourRow?.classList.add("poured");
            if(cfg.precipitate && liquid){
              timers.push(setInterval(()=>spawnPrecipitateIn(wrap.querySelector(".precip-drop-host"), cfg.precipColor), 160));
            }
          }, 750));
        } else {
          if(water) water.style.height = "42%";
          if(liquid) liquid.style.height = "58%";
          if(cfg.colorTo && liquid) liquid.style.background = cfg.colorTo;
          if(cfg.precipitate && liquid){
            const bed = wrap.querySelector(".precip-bed");
            bed.style.height = "0%";
            timers.push(setInterval(()=>spawnPrecipitateIn(wrap.querySelector(".precip-drop-host"), cfg.precipColor), 160));
          }
        }
      } else {
        if(water) water.style.height = "18%";
        if(cfg.dualPour){
          if(liquid){ liquid.style.height = "0%"; liquid.style.background = ""; }
          wrap.querySelector(".pour-row")?.classList.remove("pouring","poured");
        } else if(liquid){
          liquid.style.height = "34%"; if(cfg.colorFrom) liquid.style.background = cfg.colorFrom;
        }
        const bed = wrap.querySelector(".precip-bed");
        if(bed){ bed.style.height = "0%"; }
      }
    }
    if(cfg.colorFrom && vesselEl){
      const liquid = wrap.querySelector(".liquid");
      if(liquid) liquid.style.background = cfg.colorFrom;
    }
    function destroy(){ timers.forEach(t=>clearInterval(t)); }
    return { setActive, destroy };
  }

  return { build, spawnBubbleIn, spawnSteamIn, spawnSmokeIn, spawnDissolve, spawnPrecipitateIn, burst, loopBubbles, loopSteam, loopPrecipitate };
})();
