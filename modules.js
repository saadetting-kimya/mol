/* ==========================================================================
   Modül içerikleri: Konu Özeti + Uygulama (Simülasyon) + Bağlam Temelli Sorular
   Her modül KİM.10.1.X öğrenme çıktısına ve o çıktının alt süreç bileşenlerine
   birebir bağlıdır (bkz. data.js → MODULES). Bağlam Temelli Soru Yazım
   Rehberi kuralı: bir bağlama bağlı TÜM sorular modülün TEK becerisini ölçer,
   yalnızca o becerinin alt süreç bileşenleri arasında geçiş yapılabilir.
   ========================================================================== */

/* ---------------------------- yardımcı fonksiyonlar --------------------- */
function kt(text, cls){ return `<span class="key-term ${cls||""}">${text}</span>`; }
function callout(type, title, html){
  return `<div class="callout ${type}"><span class="callout-title">${title}</span>${html}</div>`;
}
function statPill(label, id, unit, cls){
  return `<div class="readout-pill ${cls||""}"><span>${label}</span><b id="${id}">–</b><span class="unit">${unit||""}</span></div>`;
}
function predictToggle(container, opts, onPick){
  const wrap = document.createElement("div");
  wrap.className = "toggle-row";
  opts.forEach(opt=>{
    const b = document.createElement("button");
    b.type="button"; b.className="toggle-btn"; b.textContent = opt;
    b.addEventListener("click", ()=>{
      [...wrap.children].forEach(c=>c.classList.remove("active"));
      b.classList.add("active");
      onPick(opt, b);
    });
    wrap.appendChild(b);
  });
  container.appendChild(wrap);
  return wrap;
}
function el(html){ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstElementChild; }
const SUB_DIGITS = {"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉"};
function fmtFormula(f){ return f.replace(/\d/g, d=>SUB_DIGITS[d]); }
function inlineNumeric(host, q){
  const row = el(`<div class="numeric-check">
    <input type="number" step="any" placeholder="${q.unit||'değer'}" aria-label="Sayısal cevap">
    <span class="unit">${q.unit||""}</span>
    <button class="btn sm" type="button">Kontrol Et</button>
    ${q.solution?'<button class="btn secondary sm" type="button" data-role="sol">Çözümü Gör</button>':""}
  </div>`);
  const fb = el(`<div class="feedback"></div>`);
  const input = row.querySelector("input");
  const checkBtn = row.querySelector("button.btn:not(.secondary)");
  const solBtn = row.querySelector('[data-role="sol"]');
  checkBtn.addEventListener("click", ()=>{
    const v = parseFloat(input.value);
    if(isNaN(v)){ QuizEngine.toast("Bir sayı gir."); return; }
    const tol = q.tolerance ?? Math.max(0.5, Math.abs(q.answer)*0.03);
    const ok = Math.abs(v-q.answer) <= tol;
    fb.className = "feedback show "+(ok?"ok":"no");
    fb.innerHTML = ok? `<b>✓ Doğru!</b>${q.explainCorrect||""}` : `<b>✗ Doğru cevap: ${q.answer} ${q.unit||""}</b>${q.explainWrong||""}`;
    if(q.onCheck) q.onCheck(ok);
  });
  if(solBtn){
    solBtn.addEventListener("click", ()=>{
      let box = fb.querySelector(".sol-box");
      if(box){ box.remove(); return; }
      fb.classList.add("show");
      box = el(`<div class="sol-box"><b>Çözüm yolu</b>${q.solution}</div>`);
      fb.appendChild(box);
    });
  }
  host.appendChild(row); host.appendChild(fb);
}

/* ========================================================================
   MODÜL 1 — Kimyasal Değişimlere İlişkin Kanıtları Belirleme (KİM.10.1.1)
   Beceri: Bilimsel Gözlem Yapma
   ======================================================================== */
const M1_EVENTS = [
  {key:"mum", name:"Mumun yanması", kimyasal:true, gostergeler:["enerji"],
    scene:{vessel:"candle", heatFX:true, smoke:true, caption:"Alev sürekli ısı ve ışık yayar; mumun üstünde ince gri bir duman/is tüter, mum eriyip azalır."},
    not_:"Alev ışık ve ısı verir (enerji değişimi göstergesi); tütmeye başlayan gri duman da tam yanmamış is zerreciklerinin göstergesidir. Mumun kendisi de yanarak farklı maddelere (CO₂, H₂O, is) dönüşür."},
  {key:"fizz", name:"Karbonat + sirke karışımı", kimyasal:true, gostergeler:["gaz"],
    scene:{vessel:"beaker", bubbles:true, bubbleRate:60, bubbleOpts:{minSize:6,sizeRange:10,spread:80}, colorFrom:"rgba(191,223,255,.3)", caption:"Karışımdan hemen yoğun, gözle görülür kabarcıklar (CO₂ gazı) fışkırır."},
    not_:"Gaz çıkışı, gözle görülen en belirgin kimyasal değişim göstergelerinden biridir."},
  {key:"agno3", name:"AgNO₃ + NaCl çözeltileri", kimyasal:true, gostergeler:["katı"],
    scene:{vessel:"beaker", precipitate:true, precipColor:"#eef1f4", colorFrom:"rgba(191,223,255,.25)", caption:"İki berrak çözelti karışınca belirgin beyaz bir katı (çökelek) oluşup kabın dibinde birikir."},
    not_:"Her iki çözelti de başlangıçta berrakken, karışımda suda çözünmeyen yeni bir katı beliriyor."},
  {key:"renk", name:"İki renksiz çözeltinin karıştırılması", kimyasal:true, gostergeler:["renk"],
    scene:{vessel:"beaker", colorFrom:"rgba(255,255,255,.15)", colorTo:"rgba(250,204,21,.55)", caption:"Renksiz iki çözelti karışınca anında sarı renk oluşur."},
    not_:"Renk değişimi, karışımda yeni bir maddenin (farklı ışık soğuran) oluştuğuna işaret eder."},
  {key:"seker", name:"Şekerin suda çözünmesi", kimyasal:false, gostergeler:[],
    scene:{vessel:"beaker", dissolve:true, colorFrom:"rgba(191,223,255,.35)", caption:"Kaşıkla eklenen şeker küpü suyun içinde gözden kaybolur; tatma/buharlaştırmayla yine şeker olarak geri elde edilebilir."},
    not_:"Hiçbir gösterge yok: ne ısı/ışık, ne gaz, ne renk, ne çökelek. Şeker hâlâ şekerdir — bu bir fiziksel değişimdir."},
];

MODULE_CONTENT_M1 = {
  hook(container, goNext){
    container.innerHTML = `<div class="hook-card">
      <span class="hook-eyebrow">🔍 Merak Et</span>
      <p class="hook-phenomenon">Bir elmayı kesip bekletirsen kesit yüzeyi kahverengileşir. Bir küp şekeri suda karıştırırsan gözden kaybolur.
      İkisi de gözle görülür bir "değişim" ama biri kimyasal, diğeri fiziksel.</p>
      <p style="font-weight:700;margin-bottom:.4rem">Bir değişimin kimyasal mı fiziksel mi olduğunu, o değişimi hiç görmeden sadece anlatımını dinleyerek nasıl anlarsın?</p>
      <div id="hookPredict"></div>
      <div class="hook-reveal" id="hookReveal"></div>
      <div class="btn-row"><button class="btn" id="hookGo">🧪 Şimdi Keşfet'e Geç →</button></div>
    </div>`;
    predictToggle(container.querySelector("#hookPredict"),
      ["Madde tekrar eski hâline dönebiliyor mu diye bakarım","Ortamda ısı/ışık, gaz, renk değişimi veya yeni bir katı oluşup oluşmadığına bakarım","Değişimin hızlı mı yavaş mı olduğuna bakarım"],
      ()=>{
        const r = container.querySelector("#hookReveal");
        r.classList.add("show");
        r.innerHTML = "İlginç bir tahmin! Doğru göstergeleri birazdan <b>Keşfet</b> bölümündeki sanal deneylerde birlikte bulacağız.";
      });
    container.querySelector("#hookGo").addEventListener("click", goNext);
  },

  simulation(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🧪 Sanal Laboratuvar: Bu Değişim Kimyasal mı?</h2>
      <p>Bir olay seç. Önce hangi göstergeleri (ısı/ışık, gaz, renk, çökelek) göreceğini <b>tahmin et</b>, sonra deneyi çalıştır ve gözlemini gözlem defterine kaydet.</p>
      <div class="field"><label for="m1select">Olay seç</label><select id="m1select"></select></div>
      <div id="m1predictWrap"></div>
      <div class="two-col" style="margin-top:1rem">
        <div>
          <div id="m1scene"></div>
          <div class="btn-row"><button class="btn sm" id="m1run">▶ Deneyi Çalıştır</button></div>
        </div>
        <div>
          <div id="m1result"></div>
        </div>
      </div>
    </div>
    <div class="section-card">
      <h2>📓 Gözlem Defteri</h2>
      <p style="font-size:.85rem;color:var(--ink-faint)">Çalıştırdığın her deneyin gözlemlenebilir verisi burada birikir — bilimsel gözlemde veri toplamanın ilk adımı budur.</p>
      <div class="table-wrap"><table class="data-table" id="m1log">
        <thead><tr><th>Olay</th><th>Gözlenen gösterge(ler)</th><th>Sınıflandırma</th></tr></thead>
        <tbody></tbody>
      </table></div>
    </div>`;
    const sel = container.querySelector("#m1select");
    M1_EVENTS.forEach(ev=> sel.appendChild(el(`<option value="${ev.key}">${ev.name}</option>`)));
    let picked = new Set();
    const GOST = [["isi","🌡️/💡 Isı veya ışık"],["gaz","💨 Gaz çıkışı"],["renk","🎨 Renk değişimi"],["kati","🧊 Yeni katı (çökelek)"]];
    function drawPredict(){
      const wrap = container.querySelector("#m1predictWrap");
      wrap.innerHTML = `<p style="font-size:.85rem;font-weight:700;margin:.6rem 0 .3rem">Bu olayda hangi göstergeleri beklersin? (0 veya daha fazla seç)</p>`;
      const row = el(`<div class="chip-row"></div>`);
      GOST.forEach(([k,label])=>{
        const c = el(`<button type="button" class="toggle-btn">${label}</button>`);
        c.addEventListener("click", ()=>{ c.classList.toggle("active"); if(picked.has(k)) picked.delete(k); else picked.add(k); });
        row.appendChild(c);
      });
      wrap.appendChild(row);
    }
    function loadScene(){
      picked = new Set();
      drawPredict();
      const ev = M1_EVENTS.find(e=>e.key===sel.value);
      const host = container.querySelector("#m1scene");
      const sim = Scenes.build(host, ev.scene);
      ACTIVE_SIMS.push(sim);
      container.querySelector("#m1result").innerHTML = "";
    }
    sel.addEventListener("change", loadScene);
    container.querySelector("#m1run").addEventListener("click", ()=>{
      const ev = M1_EVENTS.find(e=>e.key===sel.value);
      const sim = ACTIVE_SIMS[ACTIVE_SIMS.length-1];
      sim.setActive(true);
      const seen = new Set(ev.gostergeler.map(g=> g==="enerji"?"isi": g==="gaz"?"gaz": g==="renk"?"renk":"kati"));
      const gostList = GOST.filter(([k])=>seen.has(k)).map(([,l])=>l).join(", ") || "— (gösterge yok)";
      container.querySelector("#m1result").innerHTML = `
        <div class="callout ${ev.kimyasal?'example':'tip'}">
          <span class="callout-title">${ev.kimyasal?'✅ Kimyasal değişim':'🔁 Fiziksel değişim'}</span>
          <p style="margin:.2rem 0"><b>Gözlenen gösterge(ler):</b> ${gostList}</p>
          <p style="margin:0">${ev.not_}</p>
        </div>`;
      const tbody = container.querySelector("#m1log tbody");
      tbody.insertAdjacentHTML("beforeend", `<tr><td>${ev.name}</td><td>${gostList}</td><td>${ev.kimyasal?"Kimyasal":"Fiziksel"}</td></tr>`);
    });
    loadScene();
  },

  summary(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🔎 Kimyasal Değişimin 4 Göstergesi</h2>
      <p>Keşfet bölümünde gözlemlediğin ipuçlarını sınıflandıralım. Bir olayda bu göstergelerden <b>en az biri</b> varsa, olayın kimyasal
      olma ihtimali yüksektir — ama kesin karar için taneciklerin gerçekten yeni maddelere dönüşüp dönüşmediğine (alt mikro seviyeye) bakmak gerekir.</p>
      <div class="chip-row">
        <span class="chip">🌡️/💡 Enerji değişimi (sıcaklık değişimi VEYA ışık oluşumu)</span>
        <span class="chip">💨 Gaz çıkışı</span>
        <span class="chip">🎨 Renk değişimi</span>
        <span class="chip">🧊 Yeni bir katının (çökelek) oluşumu</span>
      </div>
      ${callout("tip","💡 Dikkat","<p style='margin:0'>Enerji değişimi göstergesi tek başına ısı değildir — bazı tepkimeler ısı vermeden sadece ışık yayar (ör. kimyasal ışıldama). İkisinden biri yeterlidir.</p>")}
      ${callout("example","🔬 Alt mikro seviye bağlantısı","<p style='margin:0'>Şekerin suda çözünmesinde şeker molekülleri hâlâ şeker molekülüdür, sadece dağılmıştır — bu yüzden gösterge yoktur. Mumun yanmasında ise yakıt molekülleri parçalanıp CO₂ ve H₂O gibi tamamen farklı taneciklere dönüşür; bu yeniden düzenlenmeyi Modül 2'de modelleyeceğiz.</p>")}
    </div>`;
  },

  contexts:[
    {
      title:"Mutfakta Kek Pişirme",
      text:`Bir öğrenci kek karışımını fırına koyup gözlemliyor. Fırına koymadan önce karışım akıcı bir sıvı kıvamındaydı ve
      açık sarı renkteydi. 170°C'de 30 dakika sonra fırından çıkarılan kekin dış yüzeyi koyu altın sarısı renkte, kesit
      yüzeyinde ise gözle görülür küçük boşluklar (delikler) oluşmuş. Karışım fırına konmadan önce tartılan kütle, pişmiş kek
      soğutulup tartıldığında biraz daha düşük çıkmış.`,
      visualHTML:`<div class="callout example" style="margin:0"><span class="callout-title">Öğrencinin gözlem notu</span>
        <p style="margin:0">"Kek kabarırken üstünden ince bir buhar/duman çıktığını fark ettim, oda hafif ısındı."</p></div>`,
      questions:[
        {id:"m1c1a", type:"mc", skillTag:"Gösterge tanımlama",
          stem:"Öğrencinin gözlemlerinden hangi ikisi, bu olayın kimyasal bir değişim içerdiğine dair en güçlü kanıttır?",
          options:[
            {text:"Kekin soğuduktan sonra tartılması"},
            {text:"Karışımın akıcı olması ve fırına konması"},
            {text:"Renk değişimi (açık sarı → koyu altın sarısı) ve kesitte boşlukların (gaz çıkışının izi) oluşması"},
            {text:"Kekin fırından sıcak çıkması"},
          ],
          correctIndex:2,
          explainCorrect:"<p>Renk değişimi ve kesitteki boşluklar (pişme sırasında gaz çıkışının kalıcı izi) doğrudan gösterge niteliğindedir.</p>",
          explainWrong:"<p>Sadece ısıtılmış/sıcak olması tek başına kanıt değildir; asıl kanıt gözlemlenen renk değişimi ve gaz çıkışının izidir.</p>"},
        {id:"m1c1b", type:"mc", skillTag:"Veri toplama ve kaydetme",
          stem:"Öğrenci bu gözlemi bilimsel bir gözlem defterine kaydedecek olsa, aşağıdakilerden hangisi kayda geçirilecek en uygun VERİ türüdür?",
          options:[
            {text:"Pişirme öncesi/sonrası renk, kütle ve kesit görünümüne dair ölçülebilir/gözlemlenebilir kayıtlar"},
            {text:"Sadece tarifin adı ve pişirme süresi"},
            {text:"Kekin lezzetiyle ilgili bir tahmin"},
            {text:"'Kek çok güzel koktu' gibi kişisel bir yorum"},
          ],
          correctIndex:0,
          explainCorrect:"<p>Bilimsel veri, tekrar kontrol edilebilir, ölçülebilir ya da nesnel olarak gözlemlenebilir kayıtlardır (renk, kütle, görünüm).</p>",
          explainWrong:"<p>Kişisel yorum veya sadece tarif bilgisi, gözlemlenebilir göstergelere dayalı bilimsel veri sayılmaz.</p>"},
        {id:"m1c1c", type:"mc", skillTag:"Alt mikro seviyede açıklama",
          stem:"Kek kütlesinin pişirme sonrası biraz azalmış olması, alt mikro seviyede en iyi nasıl açıklanır?",
          options:[
            {text:"Terazi pişirmeden sonra yanlış ölçüm yapmıştır"},
            {text:"Kek soğurken küçülmüştür, tanecik sayısı değişmemiştir"},
            {text:"Kekteki tanecikler küçülerek yok olmuştur"},
            {text:"Karışımdaki bazı taneciklerin bir kısmı gaz hâline geçip ortama karışarak kabın dışına çıkmıştır, kütle kaybı bu tanecik kaybındandır"},
          ],
          correctIndex:3,
          explainCorrect:"<p>Gaz çıkışı, bir kısım maddenin taneciklerinin gaz hâline geçip ortamı terk etmesidir; bu da ölçülen kütlenin azalmasına yol açar (kütle korunur, sadece sistemin dışına tanecik çıkmıştır).</p>",
          explainWrong:"<p>Tanecikler yok olmaz; kütledeki azalma, gaz hâline geçen taneciklerin kabı terk etmesinden kaynaklanır.</p>"},
      ],
    },
    {
      title:"İki Bardak Deneyi",
      text:`Bir öğretmen sınıfa iki bardak gösteriyor. 1. bardakta buz küpleri oda sıcaklığında bekletiliyor ve zamanla eriyor.
      2. bardakta ise küçük bir mum parçası yakılıyor; alev bir süre sonra sönüyor ve mumun boyu kısalmış, altında bir miktar
      is (siyah kalıntı) birikmiş oluyor.`,
      visualHTML:`<div class="table-wrap"><table class="data-table">
        <thead><tr><th></th><th>Başlangıç</th><th>Bitiş</th><th>Enerji</th></tr></thead>
        <tbody>
          <tr><td>Bardak 1 (buz)</td><td>Katı buz</td><td>Sıvı su</td><td>Ortamdan ısı alır</td></tr>
          <tr><td>Bardak 2 (mum)</td><td>Katı mum + alev</td><td>Kısalmış mum + is</td><td>Ortama ısı ve ışık verir</td></tr>
        </tbody>
      </table></div>`,
      questions:[
        {id:"m1c2a", type:"mc", skillTag:"Gösterge tanımlama",
          stem:"Tabloya göre, iki bardaktan hangisinde kimyasal değişimin göstergesi (enerji değişimi TÜRÜ dikkate alınarak) daha güçlüdür ve neden?",
          options:[
            {text:"Bardak 1; çünkü ısı alışverişi vardır"},
            {text:"Bardak 2; çünkü hem ısı hem de ışık yayılımı birlikte gözlenmiştir ve yeni bir katı (is) oluşmuştur"},
            {text:"İkisi de eşit derecede kimyasaldır çünkü ikisinde de enerji değişimi vardır"},
            {text:"Hiçbiri, çünkü ikisi de sadece hâl değişimidir"},
          ],
          correctIndex:1,
          explainCorrect:"<p>Bardak 1'deki tek gösterge ısı alışverişidir ve madde hâlâ sudur (fiziksel). Bardak 2'de ışık + is (yeni katı) birlikte görülür — bu ikisi kimyasal değişime işaret eder.</p>",
          explainWrong:"<p>Sadece ısı alışverişi (bardak 1) fiziksel hâl değişiminde de görülür; asıl ayırt edici olan ışık yayılımı ve yeni katı oluşumudur.</p>"},
        {id:"m1c2b", type:"mc", skillTag:"Alt mikro seviyede açıklama",
          stem:"Bardak 1'de buzun erimesi sırasında su moleküllerine ne olur?",
          options:[
            {text:"Su moleküllerinin sayısı azalır"},
            {text:"Su molekülleri parçalanıp hidrojen ve oksijen atomlarına ayrılır"},
            {text:"Su molekülleri aynı kalır, sadece aralarındaki düzen ve hareket serbestliği değişir"},
            {text:"Su molekülleri yok olup yerine yeni moleküller oluşur"},
          ],
          correctIndex:2,
          explainCorrect:"<p>Hâl değişimi fizikseldir: molekülün kendisi (H₂O) değişmez, sadece taneciklerin düzeni/hareketi değişir.</p>",
          explainWrong:"<p>Erime sırasında molekül kimliği değişmez; sadece katı örgüdeki sıkı düzen bozulup sıvı hâlin serbest hareketine geçilir.</p>"},
      ],
    },
  ],
};

/* ========================================================================
   MODÜL 2 — Kimyasal Tepkimelerin Oluşumunu Açıklayan Bilimsel Model (KİM.10.1.2)
   Beceri: Bilimsel Model Oluşturma
   ======================================================================== */
function atomDot(sym, small){
  const st = ATOM_STYLE[sym] || {color:"#999", label:sym};
  const r = small ? 15 : 20;
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:${r*2}px;height:${r*2}px;
    border-radius:50%;background:${st.color};color:${st.tcolor||'#fff'};font-size:.68rem;font-weight:800;
    margin:2px;box-shadow:inset -3px -3px 6px rgba(0,0,0,.25)">${st.label}</span>`;
}
function moleculeGroup(atoms){
  return `<span style="display:inline-flex;align-items:center;padding:2px 4px;margin:3px;border:1px dashed var(--border);border-radius:10px">
    ${atoms.map(a=>atomDot(a)).join("")}</span>`;
}

MODULE_CONTENT_M2 = {
  hook(container, goNext){
    container.innerHTML = `<div class="hook-card">
      <span class="hook-eyebrow">🔍 Merak Et</span>
      <p class="hook-phenomenon">Hidrojen gazı (H₂) ile oksijen gazı (O₂) tutuşturulduğunda şiddetle tepkimeye girer ve
      su (H₂O) oluşur. Tepkime öncesi ortamda sadece H₂ ve O₂ molekülleri varken, tepkime sonrasında ortada tek bir H veya
      O atomu tek başına bulunmaz — hepsi H₂O içinde birleşmiştir.</p>
      <p style="font-weight:700;margin-bottom:.4rem">Sence tepkime sırasında atomların kendisi mi değişiyor, yoksa sadece nasıl bir araya geldikleri mi?</p>
      <div id="hookPredict"></div>
      <div class="hook-reveal" id="hookReveal"></div>
      <div class="btn-row"><button class="btn" id="hookGo">🧪 Şimdi Keşfet'e Geç →</button></div>
    </div>`;
    predictToggle(container.querySelector("#hookPredict"),
      ["Atomların kendisi başka atomlara dönüşür","Atomlar aynı kalır, sadece yeniden gruplanır/dizilir","Bazı atomlar yok olur, yerine yenileri oluşur"],
      ()=>{
        const r = container.querySelector("#hookReveal");
        r.classList.add("show"); r.innerHTML = "Bunu birazdan kendi modelini kurup sınayarak test edeceksin.";
      });
    container.querySelector("#hookGo").addEventListener("click", goNext);
  },

  simulation(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🧩 Model Kurma ve Sınama: 2H₂ + O₂ → 2H₂O</h2>
      <p><b>Tepkime öncesi</b> ortamda 2 tane H₂ molekülü ve 1 tane O₂ molekülü var (toplam 4 H atomu + 2 O atomu):</p>
      <div id="m2before" style="text-align:center;padding:.6rem;background:var(--surface-2);border-radius:var(--radius-sm)"></div>
      <p style="margin-top:1rem">Aşağıdaki üç modelden hangisi, <b>tepkime sonrasında</b> ortamda ne olduğunu doğru temsil eder? Seç ve kanıtlarla sına.</p>
      <div id="m2options" style="display:grid;gap:.6rem"></div>
      <div class="feedback" id="m2fb"></div>
    </div>
    <div class="section-card" id="m2refineCard" style="display:none">
      <h2>🔧 Modeli Geliştirme</h2>
      <p>Bir sınıf arkadaşın <b>N₂ + 3H₂ → 2NH₃</b> tepkimesi için şu modeli önerdi. Modelinde bir sorun var — bul ve nasıl düzeltileceğini seç.</p>
      <div id="m2peerModel" style="text-align:center;padding:.6rem;background:var(--surface-2);border-radius:var(--radius-sm)"></div>
      <div id="m2fixOptions" style="display:grid;gap:.6rem;margin-top:.8rem"></div>
      <div class="feedback" id="m2fb2"></div>
    </div>`;
    container.querySelector("#m2before").innerHTML =
      moleculeGroup(["H","H"]) + moleculeGroup(["H","H"]) + moleculeGroup(["O","O"]);

    const OPTIONS = [
      {ok:true,  html: moleculeGroup(["H","H","O"]) + moleculeGroup(["H","H","O"]),
        why:"Doğru: 4 H + 2 O atomu, hiç kaybolmadan/eklenmeden 2 su molekülü (H₂O) hâlinde yeniden gruplandı. Kütlenin korunumu sağlanıyor."},
      {ok:false, html: moleculeGroup(["H","H","O"]) + atomDot("H") + atomDot("H") + atomDot("O"),
        why:"Yanlış: Burada bazı atomlar hâlâ tek başına, gruplanmamış duruyor. Gerçek bir tepkimede tüm tepkenler ürüne dönüşür; ortalıkta 'eşleşmemiş' atom kalmaz."},
      {ok:false, html: moleculeGroup(["H","H","O"]) + moleculeGroup(["H","H","O"]) + atomDot("O"),
        why:"Yanlış: Bu modelde 3 O atomu var ama başlangıçta sadece 2 O atomu vardı. Modelde atom sayısı, tepkime öncesiyle uyuşmuyor — bu kütlenin korunumu kanununu ihlal eder."},
      ];
    // karışık sırada göster
    const order = [2,1,0];
    const optHost = container.querySelector("#m2options");
    order.forEach(i=>{
      const o = OPTIONS[i];
      const b = el(`<button type="button" class="mc-opt" style="justify-content:center;text-align:center">${o.html}</button>`);
      b.addEventListener("click", ()=>{
        if(optHost.dataset.locked) return;
        optHost.dataset.locked = "1";
        [...optHost.children].forEach(c=>c.disabled=true);
        b.classList.add(o.ok?"correct":"incorrect");
        if(!o.ok){
          const correctBtn = [...optHost.children][order.indexOf(0)];
          correctBtn.classList.add("correct");
        }
        const fb = container.querySelector("#m2fb");
        fb.className = "feedback show " + (o.ok?"ok":"no");
        fb.innerHTML = `<b>${o.ok?"✓ Doğru model!":"✗ Bu model kanıtlarla uyuşmuyor"}</b>${o.why}`;
        container.querySelector("#m2refineCard").style.display = "block";
      });
      optHost.appendChild(b);
    });

    container.querySelector("#m2peerModel").innerHTML =
      `<p style="font-size:.8rem;color:var(--ink-faint);margin:0 0 .4rem">Öncesi: </p>` + moleculeGroup(["N","N"]) + moleculeGroup(["H","H"]) + moleculeGroup(["H","H"]) + moleculeGroup(["H","H"]) +
      `<p style="font-size:.8rem;color:var(--ink-faint);margin:.6rem 0 .4rem">Arkadaşının önerdiği "sonrası" modeli: </p>` + moleculeGroup(["N","H","H","H"]) + atomDot("N") + atomDot("H") + atomDot("H") + atomDot("H");

    const FIX = [
      {ok:false, text:"Model eksik: kalan N ve H atomları ortamda serbest tek atom olarak bırakılmalı."},
      {ok:false, text:"Model doğrudur, değiştirmeye gerek yok."},
      {ok:true,  text:"Model eksik: kalan 1 N ve 3 H atomu da bir NH₃ molekülü daha oluşturacak şekilde gruplanmalı, çünkü N₂ + 3H₂ → 2NH₃ tepkimesi 2 mol NH₃ üretir."},
    ];
    const fixHost = container.querySelector("#m2fixOptions");
    FIX.forEach(f=>{
      const b = el(`<button type="button" class="mc-opt">${f.text}</button>`);
      b.addEventListener("click", ()=>{
        if(fixHost.dataset.locked) return;
        fixHost.dataset.locked="1";
        [...fixHost.children].forEach(c=>c.disabled=true);
        b.classList.add(f.ok?"correct":"incorrect");
        if(!f.ok) [...fixHost.children][2].classList.add("correct");
        const fb = container.querySelector("#m2fb2");
        fb.className = "feedback show " + (f.ok?"ok":"no");
        fb.innerHTML = f.ok
          ? "<b>✓ Doğru geliştirme!</b>Denklemin katsayısı (2NH₃) bize kaç molekül oluşması gerektiğini söyler; modelde serbest atom bırakılamaz."
          : "<b>✗ Bu düzeltme kanıtlarla uyuşmuyor.</b>Denkleştirilmiş denklem 2NH₃ diyor; demek ki tüm atomlar 2 tam NH₃ molekülü oluşturacak şekilde gruplanmalı.";
      });
      fixHost.appendChild(b);
    });
  },

  summary(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🔎 Tepkime Modeli Nasıl Kurulur ve Geliştirilir?</h2>
      <p>Bir kimyasal tepkimenin alt mikro modelini kurarken iki adım izlenir:</p>
      <div class="two-col">
        <div class="callout example"><span class="callout-title">1️⃣ Sınama</span>
          Önerilen model, <b>kütlenin korunumu kanunu</b> ile test edilir: tepkime öncesi ve sonrasında her element için
          atom sayısı aynı olmalı, hiçbir atom serbest/eşleşmemiş kalmamalı.</div>
        <div class="callout example"><span class="callout-title">2️⃣ Geliştirme</span>
          Model bu sınamayı geçemezse (eksik/fazla atom, serbest tanecik varsa), <b>denkleştirilmiş tepkime denklemindeki
          katsayılar</b> rehber alınarak model düzeltilir.</div>
      </div>
      ${callout("tip","💡 Unutma","<p style='margin:0'>"+kt('Tepkimeler')+" yeni atom yaratmaz, atom yok etmez — sadece mevcut atomları yeniden gruplar. Bu ilkeye aykırı her model geçersizdir.</p>")}
    </div>`;
  },

  contexts:[
    {
      title:"Ozon Ayrışması",
      text:`Ozon gazı (O₃) kararsızdır ve kendiliğinden ayrışarak oksijen gazına (O₂) dönüşür: 2O₃ → 3O₂. Bir öğrenci bu
      tepkimeyi modellerken, tepkime öncesinde 2 tane O₃ molekülü (toplam 6 O atomu) çizmiş. Tepkime sonrası için ise
      sadece 2 tane O₂ molekülü (toplam 4 O atomu) çizip modelini tamamlamış.`,
      questions:[
        {id:"m2c1a", type:"mc", skillTag:"Modeli kanıtla sınama",
          stem:"Öğrencinin çizdiği 'tepkime sonrası' modeli, kütlenin korunumu kanıtıyla sınandığında ne çıkar?",
          options:[
            {text:"Model yanlıştır: sonrasında 4 O atomu var ama öncesinde 6 O atomu vardı, 2 atom kayıp"},
            {text:"Model yanlıştır: sonrasında fazla atom var"},
            {text:"Modelin doğruluğu atom sayısıyla değil, molekül sayısıyla test edilir"},
            {text:"Model doğrudur, çünkü hem öncesinde hem sonrasında sadece oksijen atomları var"},
          ],
          correctIndex:0,
          explainCorrect:"<p>Öncesi 2×3=6 O atomu, öğrencinin modelindeki sonrası ise 2×2=4 O atomu. 2 atom kayıp — model kanıtla (atom sayısı korunumu) çelişiyor.</p>",
          explainWrong:"<p>Atom sayısını say: öncesi 6 O, öğrencinin modelindeki sonrası sadece 4 O. Bu, kütlenin korunumuna aykırıdır.</p>"},
        {id:"m2c1b", type:"mc", skillTag:"Modeli geliştirme",
          stem:"2O₃ → 3O₂ denklemine göre, öğrencinin modelini doğru hâle getirmek için 'tepkime sonrası' kısmına ne eklenmelidir?",
          options:[
            {text:"2 tane serbest O atomu"},
            {text:"1 tane O₃ molekülü daha"},
            {text:"Hiçbir şey eklenmemeli, model zaten denklemle uyumlu"},
            {text:"1 tane daha O₂ molekülü (toplam 3 tane O₂, 6 O atomu olacak şekilde)"},
          ],
          correctIndex:3,
          explainCorrect:"<p>Denklemdeki katsayı 3O₂'dir; 3 molekül × 2 O = 6 O atomu, başlangıçtaki 6 O atomuyla eşleşir.</p>",
          explainWrong:"<p>Katsayı 3O₂ diyor: eksik olan 1 molekül daha O₂ eklenmeli, serbest atom bırakılmamalı.</p>"},
      ],
    },
    {
      title:"Metan Yanması Modeli Tartışması",
      text:`Sınıfta CH₄ + 2O₂ → CO₂ + 2H₂O tepkimesi tartışılıyor. Bir grup, tepkime sonrası modelinde 1 tane CO₂ molekülü
      ve 1 tane H₂O molekülü çizmiş; kalan 2 H ve 1 O atomunu ise modelin kenarına "serbest atom" olarak eklemiş ve
      "atomlar bazen tek başına da kalabilir" diye savunmuş.`,
      questions:[
        {id:"m2c2a", type:"mc", skillTag:"Modeli kanıtla sınama",
          stem:"Grubun savunması, gerçek bir kimyasal tepkime modeli için bilimsel olarak kabul edilebilir mi?",
          options:[
            {text:"Evet, tepkimelerde bazı atomlar tepkimeye girmeden serbest kalabilir"},
            {text:"Hayır; denkleştirilmiş bir denklemdeki tüm tepkenler, katsayılara uygun şekilde tümüyle ürünlere dönüşür, serbest atom kalmaz"},
            {text:"Evet, çünkü toplam atom sayısı zaten korunuyor"},
            {text:"Hayır, çünkü CH₄ yanma tepkimesi değildir"},
          ],
          correctIndex:1,
          explainCorrect:"<p>Denkleştirilmiş denklem 2H₂O diyor; bu, tüm H ve O atomlarının 2 tam su molekülü oluşturacak şekilde gruplanması gerektiği anlamına gelir. Serbest atom bırakmak modeli geçersiz kılar.</p>",
          explainWrong:"<p>Toplam atom sayısının korunması yetmez — atomların denkleştirilmiş denklemdeki katsayılara uygun moleküller hâlinde gruplanması da gerekir.</p>"},
        {id:"m2c2b", type:"mc", skillTag:"Modeli geliştirme",
          stem:"Grubun modelini düzeltmek için 'tepkime sonrası' kısmı nasıl olmalıdır?",
          options:[
            {text:"2 CO₂ + 1 H₂O"},
            {text:"1 CO₂ + 1 H₂O₂"},
            {text:"1 CO₂ + 2 H₂O (tüm atomlar iki tam su molekülüne ve bir CO₂ molekülüne dağıtılarak)"},
            {text:"1 CO₂ + 1 H₂O + serbest atomlar (mevcut hâliyle bırakılmalı)"},
          ],
          correctIndex:2,
          explainCorrect:"<p>CH₄ + 2O₂ → CO₂ + 2H₂O: 1 karbon → 1 CO₂, 4 hidrojen → 2 H₂O (2×2H), 4 oksijen (2O₂'den) → CO₂'deki 2 O + 2H₂O'daki 2 O. Hiç serbest atom kalmaz.</p>",
          explainWrong:"<p>Katsayılara göre ürün tarafı tam olarak 1 CO₂ + 2 H₂O olmalı; tüm atomlar bu iki molekül türü içinde tam olarak yer almalı.</p>"},
      ],
    },
  ],
};

/* ========================================================================
   MODÜL 3 — Kimyasal Tepkime Türlerinin Oluşum Sürecine İlişkin Gözlem (KİM.10.1.3)
   Beceri: Bilimsel Gözlem Yapma
   ======================================================================== */
MODULE_CONTENT_M3 = {
  hook(container, goNext){
    container.innerHTML = `<div class="hook-card">
      <span class="hook-eyebrow">🔍 Merak Et</span>
      <p class="hook-phenomenon">Modül 1'de bir olayın kimyasal olup olmadığını göstergelerden anladık. Ama kimyasal
      tepkimelerin de kendi içinde farklı "türleri" var: bazılarında beyaz bir toz çöker, bazılarında metal parçası
      gaz çıkararak erir, bazılarında ise iki berrak sıvı karışıp sadece ısınır.</p>
      <p style="font-weight:700;margin-bottom:.4rem">Sence aynı gösterge (örneğin gaz çıkışı), farklı tepkime türlerinde de görülebilir mi?</p>
      <div id="hookPredict"></div>
      <div class="hook-reveal" id="hookReveal"></div>
      <div class="btn-row"><button class="btn" id="hookGo">🧪 Şimdi Keşfet'e Geç →</button></div>
    </div>`;
    predictToggle(container.querySelector("#hookPredict"),
      ["Hayır, her gösterge tek bir tepkime türüne özeldir","Evet, aynı gösterge farklı türlerde de görülebilir; türü ayırt etmek için tepkenlerin/ürünlerin kimliğine de bakmak gerekir"],
      ()=>{
        const r = container.querySelector("#hookReveal");
        r.classList.add("show"); r.innerHTML = "3 istasyonlu sanal deneyde bunu birlikte gözlemleyeceğiz.";
      });
    container.querySelector("#hookGo").addEventListener("click", goNext);
  },

  simulation(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🧪 3 İstasyonlu Sanal Deney</h2>
      <p>Bir istasyon seç, tepkeni oku, göstergeyi tahmin et, sonra deneyi çalıştır ve gözlemini gözlem defterine kaydet.</p>
      <div class="field"><label for="m3select">İstasyon seç</label><select id="m3select"></select></div>
      <div id="m3eqn" class="callout example" style="margin-top:.6rem"></div>
      <div id="m3predictWrap"></div>
      <div class="two-col" style="margin-top:1rem">
        <div>
          <div id="m3scene"></div>
          <div class="btn-row"><button class="btn sm" id="m3run">▶ Deneyi Çalıştır</button></div>
        </div>
        <div><div id="m3result"></div></div>
      </div>
    </div>
    <div class="section-card">
      <h2>🔬 Alt Mikro Seviyede Ne Oluyor?</h2>
      <p style="font-size:.85rem;color:var(--ink-faint)">Gözlemlediğin gösterge (kabarcık, çökelek, renk...) aslında taneciklerin görünmeyen dünyasındaki bir mekanizmanın sonucu. Aşağıda o mekanizmayı canlandır.</p>
      <div id="m3micro"></div>
    </div>
    <div class="section-card">
      <h2>📓 Gözlem Defteri</h2>
      <div class="table-wrap"><table class="data-table" id="m3log">
        <thead><tr><th>İstasyon</th><th>Gözlenen gösterge</th><th>Tepkime türü</th></tr></thead>
        <tbody></tbody>
      </table></div>
    </div>`;
    const sel = container.querySelector("#m3select");
    Object.values(REACTION_STATIONS).forEach(st=> sel.appendChild(el(`<option value="${st.key}">${st.label}</option>`)));
    const GUESS = ["Isı/ışık değişimi","Gaz çıkışı (kabarcık)","Renk değişimi","Yeni katı (çökelek) oluşumu"];
    function drawPredict(){
      const wrap = container.querySelector("#m3predictWrap");
      wrap.innerHTML = `<p style="font-size:.85rem;font-weight:700;margin:.6rem 0 .3rem">Hangi göstergeyi göreceğini tahmin et:</p>`;
      predictToggle(wrap, GUESS, ()=>{});
    }
    function loadStation(){
      const st = REACTION_STATIONS[sel.value];
      container.querySelector("#m3eqn").innerHTML = `<span class="callout-title">Tepkime</span><p style="margin:0">${st.eqn}</p><p style="margin:.4rem 0 0;font-size:.85rem">${st.desc}</p>`;
      drawPredict();
      const host = container.querySelector("#m3scene");
      const sim = Scenes.build(host, st.scene);
      ACTIVE_SIMS.push(sim);
      container.querySelector("#m3result").innerHTML = "";
      MicroSim[st.key](container.querySelector("#m3micro"));
    }
    sel.addEventListener("change", loadStation);
    container.querySelector("#m3run").addEventListener("click", ()=>{
      const st = REACTION_STATIONS[sel.value];
      ACTIVE_SIMS[ACTIVE_SIMS.length-1].setActive(true);
      const gostMap = {cokelme:"Yeni katı (çökelek) oluşumu", redoks:"Gaz çıkışı (kabarcık)", asitbaz:"Isı/ışık değişimi (hafif ısınma)"};
      container.querySelector("#m3result").innerHTML = `<div class="callout example"><span class="callout-title">Gözlenen gösterge: ${gostMap[st.key]}</span><p style="margin:0">${st.scene.caption}</p></div>`;
      container.querySelector("#m3log tbody").insertAdjacentHTML("beforeend", `<tr><td>${st.label}</td><td>${gostMap[st.key]}</td><td>${st.label}</td></tr>`);
    });
    loadStation();
  },

  summary(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🔎 Üç Tepkime Türü</h2>
      <div class="two-col">
        <div class="callout example"><span class="callout-title">🧊 Çökelme</span>Sulu iki çözeltideki iyonlar birleşip
        suda çözünmeyen bir katı oluşturur. Gösterge: yeni katı oluşumu.</div>
        <div class="callout example"><span class="callout-title">⚡ İndirgenme-Yükseltgenme (Redoks)</span>Tanecikler
        arasında elektron alışverişi olur (örn. metal + asit). Gösterge: çoğunlukla gaz çıkışı.</div>
      </div>
      <div class="callout example" style="margin-top:.9rem"><span class="callout-title">🧪 Asit-Baz</span>Bir asit ile
      bir baz tepkimeye girip tuz ve su oluşturur (nötralleşme). Gösterge: genellikle hafif ısınma ve indikatör renk değişimi.</div>
      ${callout("tip","💡 Önemli ayrım","<p style='margin:0'>"+kt("Çökelme tepkimeleri")+" genellikle "+kt("çift yönlü yer değiştirme")+" tepkimeleridir (AB+CD→AD+CB). Bazı "+kt("redoks tepkimeleri")+" ise aynı zamanda "+kt("tekli yer değiştirme")+" tepkimeleridir (A+BC→AC+B) — bir tepkime aynı anda iki sınıflandırmaya da girebilir.</p>")}
    </div>`;
  },

  contexts:[
    {
      title:"Gümüş Takı Temizliği",
      text:`Bir kuyumcu, kararmış (yüzeyinde siyahımsı Ag₂S tabakası oluşmuş) bir gümüş yüzüğü temizlemek için özel bir
      çözeltiye batırıyor. Yüzük çözeltiden çıkarıldığında yüzeyindeki siyah tabaka kayboluyor ve altındaki parlak gümüş
      ortaya çıkıyor; bu sırada çözeltide ince kabarcıklar gözleniyor ve çözeltinin kokusu hafifçe değişiyor.`,
      questions:[
        {id:"m3c1a", type:"mc", skillTag:"Gösterge tanımlama",
          stem:"Bu işlemde gözlenen ipuçları (siyah tabakanın kaybolması ve gaz kabarcıkları) hangi tepkime türüne işaret eder?",
          options:[
            {text:"Redoks (indirgenme-yükseltgenme) tepkimesi, çünkü Ag₂S bileşiğindeki gümüş yeniden metalik hâle (Ag) dönüşüyor ve gaz çıkışı gözleniyor"},
            {text:"Asit-baz tepkimesi, çünkü çözeltinin kokusu değişiyor"},
            {text:"Fiziksel bir değişim, çünkü sadece görünüm değişiyor"},
            {text:"Çökelme tepkimesi, çünkü ortamda bir katı görülüyor"},
          ],
          correctIndex:0,
          explainCorrect:"<p>Siyah Ag₂S'nin parlak metalik Ag'a dönüşmesi elektron alışverişini (indirgenmeyi) gösterir; eşlik eden gaz çıkışı da redoks tepkimelerinde sık görülen bir göstergedir.</p>",
          explainWrong:"<p>Katı bir tabakanın kaybolup metalik gümüşün ortaya çıkması, yeni bir katının oluşması değil; tam tersine bir bileşiğin elementel hâle dönüşmesidir — bu redoks işaretidir.</p>"},
        {id:"m3c1b", type:"mc", skillTag:"Veri toplama",
          stem:"Kuyumcunun bu gözlemi bilimsel olarak kayda geçirebilmesi için hangi ek veriyi toplaması EN gerekli olurdu?",
          options:[
            {text:"Yüzüğün fiyatını"},
            {text:"Kuyumcunun bu işlemi kaç yıldır yaptığını"},
            {text:"Yüzüğün marka bilgisini"},
            {text:"İşlem öncesi ve sonrası yüzük kütlesini ve çözeltideki değişimin süresini"},
          ],
          correctIndex:3,
          explainCorrect:"<p>Kütle ve süre gibi ölçülebilir/gözlemlenebilir veriler, tepkimenin bilimsel olarak belgelenmesini sağlar.</p>",
          explainWrong:"<p>Marka, fiyat gibi bilgiler tepkimenin bilimsel gözlemiyle ilgisizdir; ölçülebilir veriler (kütle, süre) toplanmalıdır.</p>"},
        {id:"m3c1c", type:"mc", skillTag:"Sembolik ve alt mikro seviyede açıklama",
          stem:"Bu tepkime sembolik olarak Ag₂S + 2Al → 2Ag + Al₂S₃ şeklinde yazılabilir. Bu denklemde gümüşün (Ag) yaşadığı değişim alt mikro seviyede nasıl açıklanır?",
          options:[
            {text:"Ag atomu başka bir elemente dönüşür"},
            {text:"Ag⁺ iyonu elektron alarak nötr Ag atomuna dönüşür (indirgenir)"},
            {text:"Ag atomu proton kaybederek Ag⁺ iyonuna dönüşür"},
            {text:"Ag atomunun kütlesi değişir"},
          ],
          correctIndex:1,
          explainCorrect:"<p>Ag₂S içindeki Ag⁺ iyonu, alüminyumdan elektron alarak nötr metalik Ag atomuna indirgenir — bu tam olarak bir redoks sürecidir.</p>",
          explainWrong:"<p>Değişen şey Ag'nin yük durumudur: iyon hâlindeyken elektron alıp nötr atom hâline (indirgenerek) dönüşür.</p>"},
      ],
    },
    {
      title:"Su Sertliği Şikayeti",
      text:`Bir apartmanda sakinler, çeşme sularının içine sabun eklendiğinde suyun köpürmek yerine beyaz, bulanık bir katı
      oluşturduğundan şikayet ediyor. Bir kimyager, bu suda çözünmüş kalsiyum ve magnezyum iyonlarının, sabundaki
      iyonlarla tepkimeye girip suda çözünmeyen bir bileşik oluşturduğunu, oluşan bu katının boru ve musluklarda birikerek
      tıkanıklığa yol açabileceğini açıklıyor.`,
      questions:[
        {id:"m3c2a", type:"mc", skillTag:"Gösterge tanımlama",
          stem:"Kimyagerin açıklamasına göre, bu olayda gözlemlenen kanıt hangi tepkime türüne özgüdür?",
          options:[
            {text:"Hiçbiri, bu sadece fiziksel bir karışım"},
            {text:"Redoks, çünkü metal iyonları var"},
            {text:"Çökelme, çünkü sulu ortamdaki iyonlar birleşip suda çözünmeyen yeni bir katı oluşturuyor"},
            {text:"Asit-baz, çünkü su ile ilgili bir olay"},
          ],
          correctIndex:2,
          explainCorrect:"<p>İki farklı iyon türünün sulu ortamda birleşip çözünmeyen bir katı (çökelek) oluşturması, çökelme tepkimesinin tanımıdır.</p>",
          explainWrong:"<p>Burada elektron alışverişi ya da asit-baz nötralleşmesi değil, iyonların birleşip çözünmeyen katı oluşturması söz konusu — bu çökelme tepkimesidir.</p>"},
        {id:"m3c2b", type:"mc", skillTag:"Sembolik ve alt mikro seviyede açıklama",
          stem:"Bu çökelme tepkimesi genel olarak Ca²⁺(suda) + 2X⁻(suda) → CaX₂(katı) biçiminde yazılabilir. Bu denklemin türü ve mikro yapısı hakkında hangisi doğrudur?",
          options:[
            {text:"Bu bir çift yönlü yer değiştirme tepkimesidir; sulu ortamdaki serbest iyonlar bir araya gelerek katı örgü hâlinde birleşiyor"},
            {text:"Bu tepkimede herhangi bir yeniden gruplanma yoktur, iyonlar sadece yer değiştiriyor"},
            {text:"Bu tepkime redoks tepkimesidir çünkü iyonlar var"},
            {text:"Bu bir tekli yer değiştirme tepkimesidir, çünkü tek bir element serbest hâlde ayrılıyor"},
          ],
          correctIndex:0,
          explainCorrect:"<p>Çökelme tepkimeleri, sulu ortamda serbest gezinen iyonların katı bir iyonik örgü hâlinde bir araya gelmesiyle sonuçlanan çift yönlü yer değiştirme tepkimeleridir.</p>",
          explainWrong:"<p>Burada elektron alışverişi (redoks) yoktur; iyonların katyon-anyon eşleşmesiyle katı oluşturması söz konusudur — bu çift yönlü yer değiştirmedir.</p>"},
      ],
    },
  ],
};

/* ========================================================================
   MODÜL 4 — Mol Kavramına İlişkin Operasyonel Tanımlama (KİM.10.1.4)
   Beceri: Operasyonel Tanımlama Yapma
   ======================================================================== */
MODULE_CONTENT_M4 = {
  hook(container, goNext){
    container.innerHTML = `<div class="hook-card">
      <span class="hook-eyebrow">🔍 Merak Et</span>
      <p class="hook-phenomenon">Manavda "30 tane yumurta" demeyiz, "bir koli" deriz. Çünkü çok sayıda küçük şeyi tek tek
      saymak zahmetlidir; onun yerine bir demete isim veririz: çift (2), deste (10), düzine (12), koli (30).</p>
      <p style="font-weight:700;margin-bottom:.4rem">Peki hırdavatçı, 1 kilogram çiviyi satarken içinde kaç tane çivi olduğunu nasıl bilir — tek tek sayar mı?</p>
      <div id="hookPredict"></div>
      <div class="hook-reveal" id="hookReveal"></div>
      <div class="btn-row"><button class="btn" id="hookGo">🧪 Şimdi Keşfet'e Geç →</button></div>
    </div>`;
    predictToggle(container.querySelector("#hookPredict"),
      ["Evet, satmadan önce tek tek sayar","Hayır, tartarak sayıya çevirir: az sayıda çiviyi tartıp 'birinin kaç gram olduğunu' bulur, sonra oranlar"],
      ()=>{
        const r = container.querySelector("#hookReveal");
        r.classList.add("show"); r.innerHTML = "Doğru cevap ikincisi: <b>tartarak saymak</b>. Kimyada da tanecikleri tam olarak bu mantıkla sayacağız.";
      });
    container.querySelector("#hookGo").addEventListener("click", goNext);
  },

  simulation(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>⚖️ Tartarak Saymak: Mercimek, Pirinç, Nohut</h2>
      <p>Küçük taneli bir madde seç. Önce birkaç tanesini tartarak "1 tanenin ortalama kütlesi"ni bul, sonra istediğin kütlede
      kaç tane olduğunu tek tek saymadan hesapla.</p>
      <div class="field"><label>Tanecik türü</label><div id="m4grainSel" class="toggle-row"></div></div>
      <div class="scale-widget">
        <div class="grain-tray" id="m4tray"></div>
        <div class="scale-plate"><div class="fill" id="m4fill"></div></div>
        <div class="scale-readout" id="m4readout">0,00 g</div>
      </div>
      <div class="chain-row" style="margin-top:1rem">
        <div class="chain-box"><b id="m4n">10</b><span>tartılan tane sayısı</span></div>
        <div class="chain-arrow"><b>→</b>÷N</div>
        <div class="chain-box"><b id="m4per">–</b><span>1 tanenin kütlesi</span></div>
      </div>
      <div class="field inline" style="margin-top:.8rem">
        <label for="m4target">Şimdi kaç gram tartsam?</label>
        <input type="number" id="m4target" value="5" step="0.1" style="width:110px">
        <button class="btn sm" id="m4calc">Tanecik sayısını hesapla</button>
      </div>
      <div id="m4calcOut" class="callout example" style="display:none"></div>
    </div>
    <div class="section-card">
      <h2>🔍 Aynı Sayıda Tanecik, Farklı Kütle</h2>
      <p>Üç taneden de <b>tam olarak aynı sayıda</b> (örn. 500 tane) tartsak, kütleleri eşit olur mu?</p>
      <div class="table-wrap"><table class="data-table" id="m4compare">
        <thead><tr><th>Tanecik</th><th>1 tanenin kütlesi</th><th>500 tanenin kütlesi</th></tr></thead>
        <tbody></tbody>
      </table></div>
      ${callout("tip","💡 Gözlem","<p style='margin:0'>Tanecik sayısı aynı olsa bile kütleler farklı çıkar — çünkü her tanenin kendi kütlesi farklıdır. Kimyada da durum tıpatıp aynı: 1 mol atomun kütlesi maddeden maddeye değişir, ama tanecik sayısı hep aynıdır.</p>")}
    </div>`;

    let grain = "mercimek", n = 10;
    const selHost = container.querySelector("#m4grainSel");
    Object.entries(GRAIN_TYPES).forEach(([k,g])=>{
      const b = el(`<button type="button" class="toggle-btn">${g.ad}</button>`);
      if(k===grain) b.classList.add("active");
      b.addEventListener("click", ()=>{ grain=k; [...selHost.children].forEach(c=>c.classList.remove("active")); b.classList.add("active"); draw(); });
      selHost.appendChild(b);
    });
    function draw(){
      const g = GRAIN_TYPES[grain];
      const mass = n*g.teKutle;
      container.querySelector("#m4n").textContent = n;
      container.querySelector("#m4per").textContent = g.teKutle.toFixed(3)+" g";
      container.querySelector("#m4readout").textContent = mass.toFixed(2)+" g";
      container.querySelector("#m4fill").style.width = Math.min(100, mass*8)+"%";
      const tray = container.querySelector("#m4tray");
      tray.innerHTML = "";
      for(let i=0;i<Math.min(n,40);i++) tray.appendChild(el(`<span class="grain" style="background:${g.color}"></span>`));
      container.querySelector("#m4calcOut").style.display="none";
      const cbody = container.querySelector("#m4compare tbody");
      cbody.innerHTML = "";
      Object.values(GRAIN_TYPES).forEach(gg=>{
        cbody.insertAdjacentHTML("beforeend", `<tr><td>${gg.ad}</td><td>${gg.teKutle.toFixed(3)} g</td><td>${(gg.teKutle*500).toFixed(1)} g</td></tr>`);
      });
    }
    draw();
    container.querySelector("#m4calc").addEventListener("click", ()=>{
      const g = GRAIN_TYPES[grain];
      const target = parseFloat(container.querySelector("#m4target").value)||0;
      const count = target/g.teKutle;
      const out = container.querySelector("#m4calcOut");
      out.style.display = "block";
      out.innerHTML = `<span class="callout-title">Tek tek saymadan bulduk!</span>
        <p style="margin:0">${target} g ${g.ad} ÷ ${g.teKutle.toFixed(3)} g/tane ≈ <b>${Math.round(count)} tane</b>. Hiçbir taneyi tek tek saymadık — tarttık ve oranladık.</p>`;
    });
  },

  summary(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🔎 Mol: Tanecikleri Saymak İçin Bir Birim</h2>
      <p>Hırdavatçının çiviyle, senin mercimekle yaptığını, kimyagerler atom ve moleküllerle yapar. Ama atomlar mercimekten
      trilyonlarca kat daha küçüktür — bu yüzden çok ama çok büyük bir "demet" birimine ihtiyaç vardır. Bu birime
      ${kt("mol")} denir.</p>
      <div class="cards-mol" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.8rem;margin:1rem 0">
        <div class="callout example"><span class="callout-title">🥚 1 düzine</span>12 tane — yumurta saymak için</div>
        <div class="callout example" style="border-color:var(--brand-2)"><span class="callout-title">⚛️ 1 mol</span>6,02×10²³ tane — atom/molekül/iyon saymak için</div>
      </div>
      ${callout("tip","💡 Operasyonel tanım","<p style='margin:0'>"+kt("Mol")+" bir kütle ya da hacim DEĞİLDİR; bir <b>sayıdır</b>. 'Kaç tane?' sorusunun cevabı her zaman aynıdır (6,02×10²³ × mol sayısı); 'kaç gram?' sorusunun cevabı ise maddeden maddeye değişir — tıpkı mercimek ile nohudun aynı sayıda tanede farklı kütlede olması gibi.</p>")}
      ${callout("example","📎 Sadece tanım düzeyinde","<p style='margin:0'>Elementlerin atomları arasında <b>izotop</b> farkları vardır (proton sayısı aynı, nötron sayısı farklı); bir elementin <b>ortalama atom kütlesi</b>, izotoplarının bolluk-ağırlıklı ortalamasıdır ve <b>atomik kütle birimi (akb)</b> ile ifade edilir. Bu kavramları burada sadece tanıyoruz; hesaplamalarına ileride gireceğiz.</p>")}
    </div>`;
  },

  contexts:[
    {
      title:"Baharatçının Tartısı",
      text:`Bir baharatçı, küçük kimyon tanelerini tek tek satmak yerine tartarak satıyor. Önce 20 tane kimyon tanesini
      tartıyor ve toplam kütlenin 0,12 gram geldiğini görüyor. Bir müşteri 3 gram kimyon istediğinde, baharatçı taneleri
      tek tek saymadan hemen bir miktar tartıp müşteriye veriyor.`,
      questions:[
        {id:"m4c1a", type:"mc", skillTag:"Ölçülebilir özellik belirleme",
          stem:"Baharatçının kimyon 'miktarını' ifade etmek için kullandığı ölçülebilir özellik(ler) nedir?",
          options:[
            {text:"Sadece rengi"},
            {text:"Kimyonun kokusu"},
            {text:"Sadece tanecik sayısı"},
            {text:"Kütle (gram) — ve bu kütleden dolaylı olarak tanecik sayısı"},
          ],
          correctIndex:3,
          explainCorrect:"<p>Baharatçı doğrudan kütleyi ölçüyor; bu kütle, daha önce bulduğu 'bir tanenin kütlesi' oranıyla tanecik sayısına da dönüştürülebilir.</p>",
          explainWrong:"<p>Baharatçının elindeki doğrudan ölçülebilir veri kütledir (gram); tanecik sayısı bu kütleden hesaplanır.</p>"},
        {id:"m4c1b", type:"numeric", unit:"tane", skillTag:"Tanecik sayısına uygun tanım yapma",
          stem:"Baharatçının verileriyle (20 tane = 0,12 g), 3 gramlık siparişte yaklaşık kaç tane kimyon vardır?",
          answer:500, tolerance:20,
          explainCorrect:"<p>1 tanenin kütlesi 0,12/20 = 0,006 g. 3 g ÷ 0,006 g/tane = 500 tane.</p>",
          explainWrong:"<p>Önce 1 tanenin kütlesini bul: 0,12 g ÷ 20 = 0,006 g. Sonra 3 g ÷ 0,006 g = 500 tane.</p>",
          solution:"<p>1 tane kütlesi = 0,12/20 = 0,006 g<br>3 g ÷ 0,006 g/tane = 500 tane</p>"},
        {id:"m4c1c", type:"mc", skillTag:"Aynı sayıda tanecik içeren örneklerin kütlesini ölçme",
          stem:"Baharatçı aynı yöntemi büyük taneli nohuta uygulasa (1 nohut tanesi kimyondan çok daha ağır), 500 TANE nohutun kütlesi kimyona göre nasıl olurdu?",
          options:[
            {text:"Aynı olurdu, çünkü tane sayısı aynı"},
            {text:"Çok daha fazla olurdu, çünkü nohut tanesinin kendi kütlesi kimyondan büyüktür"},
            {text:"Daha az olurdu"},
            {text:"Karşılaştırma yapılamaz"},
          ],
          correctIndex:1,
          explainCorrect:"<p>Tanecik sayısı eşit olsa da (500=500), her tanenin kütlesi farklı olduğundan toplam kütleler de farklı olur — nohut çok daha ağır basar.</p>",
          explainWrong:"<p>Sayı eşitliği kütle eşitliği anlamına gelmez; tane başına kütle farklıysa toplam kütle de farklı olur.</p>"},
      ],
    },
    {
      title:"Sınıfta Mol Tartışması",
      text:`Bir öğrenci "1 mol demir ile 1 mol karbonun kütleleri birbirine eşit olmalı, çünkü ikisi de 1 mol" diyor.
      Arkadaşı ise "hayır, kütleleri farklıdır ama tanecik sayıları eşittir" diyerek itiraz ediyor.`,
      questions:[
        {id:"m4c2a", type:"mc", skillTag:"Tanecik sayısına uygun tanım yapma",
          stem:"Bu tartışmada kim haklıdır ve mol kavramının operasyonel tanımına göre neden?",
          options:[
            {text:"İkinci öğrenci haklı; mol bir tanecik SAYISI birimidir (6,02×10²³ tanecik), kütle değildir — bu yüzden 1 mol farklı maddelerin kütleleri farklı olabilir ama tanecik sayıları hep eşittir"},
            {text:"İkisi de haksız; mol hem kütle hem hacim birimidir"},
            {text:"Karşılaştırma imkansız çünkü demir katı, karbon değildir"},
            {text:"İlk öğrenci haklı; 'mol' zaten bir kütle birimidir"},
          ],
          correctIndex:0,
          explainCorrect:"<p>Mol, düzine gibi bir SAYMA birimidir. 1 mol her zaman 6,02×10²³ tanecik demektir; kütle ise maddenin kendi tane kütlesine bağlı olarak değişir.</p>",
          explainWrong:"<p>Mol bir kütle birimi değildir; sabit olan tanecik sayısıdır (6,02×10²³), kütle değil.</p>"},
        {id:"m4c2b", type:"mc", skillTag:"Ölçülebilir özellik belirleme",
          stem:"Bu tartışmayı deneysel olarak çözmek isteyen bir öğrencinin ölçmesi gereken en uygun iki özellik nedir?",
          options:[
            {text:"Hacmi (mL cinsinden) tek başına yeterlidir"},
            {text:"Rengi ve kokusu"},
            {text:"1 mol demirin kütlesi ile 1 mol karbonun kütlesi (hassas terazi ile)"},
            {text:"Sadece sıcaklığı"},
          ],
          correctIndex:2,
          explainCorrect:"<p>Tartışmanın odağı kütle olduğuna göre, doğrudan ölçülmesi gereken nicelik her iki maddenin 1 er molünün kütlesidir.</p>",
          explainWrong:"<p>Tartışma kütle üzerine olduğu için, doğrudan hassas terazi ile kütle ölçümü yapılmalıdır.</p>"},
      ],
    },
  ],
};

/* ========================================================================
   MODÜL 5 — Saf Maddelerin Ölçülebilir Özellikleri Arasındaki İlişkiler (KİM.10.1.5)
   Beceri: Tümdengelimsel Akıl Yürütme
   ======================================================================== */
function molCalcRow(label,id,unit){ return `<tr><td>${label}</td><td id="${id}">–</td><td>${unit||""}</td></tr>`; }

MODULE_CONTENT_M5 = {
  hook(container, goNext){
    container.innerHTML = `<div class="hook-card">
      <span class="hook-eyebrow">🔍 Merak Et</span>
      <p class="hook-phenomenon">Modül 4'te öğrendik: 1 mol her zaman 6,02×10²³ tanecik demek. Demirin mol kütlesi
      (1 mol demirin kütlesi) 56 g/mol olarak veriliyor.</p>
      <p style="font-weight:700;margin-bottom:.4rem">Sence 1 mol demirdeki atom sayısı ile kütlesi arasında nasıl bir ilişki (hipotez) kurabiliriz?</p>
      <div id="hookPredict"></div>
      <div class="hook-reveal" id="hookReveal"></div>
      <div class="btn-row"><button class="btn" id="hookGo">🧪 Şimdi Keşfet'e Geç →</button></div>
    </div>`;
    predictToggle(container.querySelector("#hookPredict"),
      ["Atom sayısı arttıkça kütle de orantılı olarak artar (n mol = n×6,02×10²³ atom = n×56 g)","Atom sayısı ile kütle arasında bir ilişki yoktur, ikisi bağımsızdır"],
      ()=>{
        const r = container.querySelector("#hookReveal");
        r.classList.add("show"); r.innerHTML = "Bu hipotezi önce demirle kuracak, sonra su ve karbondioksit gibi moleküllerle test edeceğiz.";
      });
    container.querySelector("#hookGo").addEventListener("click", goNext);
  },

  simulation(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>1️⃣ Hipotez Kur: 1 Mol Demir</h2>
      <p>Demirin mol kütlesi M(Fe) = 56 g/mol'dür (yani 6,02×10²³ tane Fe atomunun toplam kütlesi 56 gramdır).
      Buna göre <b>2 mol</b> demirin kütlesi kaç gram olur? Önce tahmin et.</p>
      <div id="m5hyp"></div>
    </div>
    <div class="section-card">
      <h2>2️⃣ Hipotezi Test Et: Farklı Maddelerle</h2>
      <p>Aynı ilişkiyi (kütle = mol sayısı × mol kütlesi) şimdi bir <b>element</b> yerine <b>bileşiklerle</b> (moleküllerle) test edelim.</p>
      <div class="field"><label>Madde seç</label><div id="m5subSel" class="toggle-row"></div></div>
      <div class="two-col">
        <div>
          <div class="chain-row">
            <div class="chain-box"><b id="m5n">2</b><span>mol</span></div>
            <div class="chain-arrow"><b>→</b>× M</div>
            <div class="chain-box"><b id="m5mass">–</b><span>kütle (g)</span></div>
          </div>
          <div class="chain-row">
            <div class="chain-box"><b id="m5n2">2</b><span>mol</span></div>
            <div class="chain-arrow"><b>→</b>×6,02×10²³</div>
            <div class="chain-box" style="min-width:170px"><b id="m5molec">–</b><span id="m5moleclbl">tanecik</span></div>
          </div>
          <div class="field inline" style="margin-top:.8rem">
            <label for="m5ninput">mol sayısı (n)</label>
            <input type="number" id="m5ninput" value="2" step="0.5" min="0.5" style="width:100px">
          </div>
          <div class="table-wrap"><table class="data-table">
            <tbody id="m5tbl"></tbody>
          </table></div>
        </div>
        <div id="m5molViewer" class="sim-stage" style="min-height:240px"></div>
      </div>
    </div>`;

    // Adım 1: hipotez
    const hyp = container.querySelector("#m5hyp");
    inlineNumeric(hyp, {
      unit:"g", answer:112, tolerance:2,
      explainCorrect:"<p>2 mol × 56 g/mol = 112 g. Kütle, mol sayısıyla DOĞRU ORANTILI artıyor: kütle = n × M.</p>",
      explainWrong:"<p>2 mol Fe = 2 × 56 g/mol = 112 g. İlişki: kütle = mol sayısı (n) × mol kütlesi (M).</p>",
      solution:"<p>kütle = n × M = 2 mol × 56 g/mol = 112 g</p>",
    });

    // Adım 2: hesap makinesi + molekül görüntüleyici
    let subKey = "H2O", n = 2;
    const selHost = container.querySelector("#m5subSel");
    Object.entries(MOLAR_SUBSTANCES).forEach(([k,s])=>{
      const b = el(`<button type="button" class="toggle-btn">${fmtFormula(k)} — ${s.ad}</button>`);
      if(k===subKey) b.classList.add("active");
      b.addEventListener("click", ()=>{ subKey=k; [...selHost.children].forEach(c=>c.classList.remove("active")); b.classList.add("active"); draw(); });
      selHost.appendChild(b);
    });
    const ninput = container.querySelector("#m5ninput");
    ninput.addEventListener("input", ()=>{ n = parseFloat(ninput.value)||0; draw(); });

    function draw(){
      const s = MOLAR_SUBSTANCES[subKey];
      container.querySelector("#m5n").textContent = n;
      container.querySelector("#m5n2").textContent = n;
      container.querySelector("#m5mass").textContent = (n*s.M).toFixed(1)+" g";
      container.querySelector("#m5molec").textContent = (n*6.02).toFixed(2)+"×10²³";
      container.querySelector("#m5moleclbl").textContent = s.tur;
      const tbody = container.querySelector("#m5tbl");
      let rows = "";
      rows += `<tr><td>Mol kütlesi (M)</td><td>${s.M} g/mol</td></tr>`;
      rows += `<tr><td>Toplam atom sayısı</td><td>${(n*s.atom*6.02).toFixed(2)}×10²³ atom</td></tr>`;
      if(s.parca){
        const p = s.parca.map(x=>`${(x[1]*n).toFixed(1)} mol ${fmtFormula(x[0])}`).join(" + ");
        rows += `<tr><td>İçerdiği atomlar</td><td>${p}</td></tr>`;
      }
      if(s.iyon){
        const q = s.iyon.map(x=>`${(x[1]*n).toFixed(1)} mol ${x[0]}`).join(" + ");
        rows += `<tr><td>İçerdiği iyonlar</td><td>${q}</td></tr>`;
      }
      tbody.innerHTML = rows;
      const viewer = container.querySelector("#m5molViewer");
      if(s.mol3d && Mol3D.list.includes(s.mol3d)){
        Mol3D.render(viewer, s.mol3d);
      } else {
        viewer.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--ink-faint);font-size:.85rem;text-align:center;padding:1rem">${fmtFormula(subKey)} — ${s.tur==="atom"?"element, tek atomlu":"3B model bu madde için gösterilmiyor"}</div>`;
      }
    }
    draw();
  },

  summary(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🔎 Kütle ↔ Mol ↔ Tanecik Sayısı</h2>
      <p>Hipotezini demirle kurup su ve karbondioksitle test ettin. Sonuç: bu orantısal ilişki, element ya da bileşik
      fark etmeksizin HER madde için geçerlidir.</p>
      <div class="chain-row">
        <div class="chain-box"><b>KÜTLE</b><span>gram</span></div>
        <div class="chain-arrow"><b>→</b>÷ M</div>
        <div class="chain-box"><b>MOL (n)</b><span></span></div>
        <div class="chain-arrow"><b>→</b>× 6,02×10²³</div>
        <div class="chain-box"><b>TANECİK</b><span>atom/molekül/iyon</span></div>
      </div>
      ${callout("tip","💡 Tümdengelim","<p style='margin:0'>Demirle kurduğun 'kütle = n × M' ilişkisi genel bir kurala dönüştü: hangi madde olursa olsun aynı formül geçerli. Bu, tek bir örnekten (demir) genel bir kurala varmanın (tümdengelim değil, önce tümevarım — sonra bu genel kuralı YENİ durumlara uygulaman tümdengelimdir) tam örneğidir.</p>")}
      ${callout("example","⚠️ Molekül sayısı ≠ atom sayısı","<p style='margin:0'>1 mol H₂O = 1 mol molekül AMA 3 mol atom (2 mol H + 1 mol O). Soru 'kaç molekül' mü 'kaç atom' mu diye soruyor, dikkat et!</p>")}
    </div>`;
  },

  contexts:[
    {
      title:"Vitamin Hapı Etiketi",
      text:`Bir vitamin hapının etiketinde "1 tablet 500 mg C vitamini (askorbik asit, C₆H₈O₆, mol kütlesi 176 g/mol)
      içerir" yazıyor. Bir öğrenci bu bilgiyi kullanarak tablette kaç mol ve kaç molekül C vitamini olduğunu hesaplamak istiyor.`,
      questions:[
        {id:"m5c1a", type:"numeric", unit:"mol", skillTag:"Hipotezi yeni duruma uygulama",
          stem:"1 tabletteki 500 mg (0,5 g) C vitamini kaç mol'dür?",
          answer:0.00284, tolerance:0.0003,
          explainCorrect:"<p>n = kütle/M = 0,5 g ÷ 176 g/mol ≈ 0,00284 mol.</p>",
          explainWrong:"<p>n = kütle/M = 0,5 g ÷ 176 g/mol ≈ 0,00284 mol.</p>",
          solution:"<p>n = m/M = 0,5 g / 176 g/mol ≈ 2,84×10⁻³ mol</p>"},
        {id:"m5c1b", type:"mc", skillTag:"Atom/molekül sayısı-kütle-mol ilişkisini test etme",
          stem:"Bir arkadaşın 'tabletteki molekül sayısını bulmak için 500'ü direkt 6,02×10²³ ile çarpmam yeterli' diyor. Bu doğru mudur?",
          options:[
            {text:"Evet, çünkü mol kütlesi önemsizdir"},
            {text:"Hayır, çünkü C vitamini bir element değildir"},
            {text:"Evet, kütle direkt tanecik sayısına çarpılabilir"},
            {text:"Hayır; önce kütle mol kütlesine bölünüp mol sayısı bulunmalı, molekül sayısı ancak mol sayısının 6,02×10²³ ile çarpılmasıyla bulunur"},
          ],
          correctIndex:3,
          explainCorrect:"<p>Kütleden tanecik sayısına doğrudan geçilemez; ara adım olarak mutlaka mol sayısı (n = m/M) hesaplanmalıdır.</p>",
          explainWrong:"<p>Zincir hep aynıdır: kütle → (÷M) → mol → (×6,02×10²³) → tanecik. Ara adım atlanamaz.</p>"},
      ],
    },
    {
      title:"İki Farklı Gaz Tüpü",
      text:`Bir laboratuvarda aynı boyutta iki tüp var. 1. tüpte 2 mol O₂ gazı, 2. tüpte 2 mol CO₂ gazı bulunuyor.
      (M(O₂)=32 g/mol, M(CO₂)=44 g/mol)`,
      questions:[
        {id:"m5c2a", type:"mc", skillTag:"Hipotezi yeni duruma uygulama",
          stem:"İki tüpteki toplam MOLEKÜL sayısı ile toplam ATOM sayısı karşılaştırıldığında hangisi doğrudur?",
          options:[
            {text:"Atom sayısı sadece kütleye bağlıdır, molekül yapısına bağlı değildir"},
            {text:"Molekül sayıları eşit (her ikisi de 2 mol × 6,02×10²³), ama toplam atom sayıları farklıdır: O₂'de 2×2 mol atom, CO₂'de 2×3 mol atom"},
            {text:"Hem molekül hem atom sayıları birebir eşittir"},
            {text:"Molekül sayıları farklıdır çünkü kütleleri farklıdır"},
          ],
          correctIndex:1,
          explainCorrect:"<p>Her ikisi de 2 mol olduğu için molekül sayıları eşittir. Ama O₂ molekülü 2 atomlu, CO₂ molekülü 3 atomludur; bu yüzden toplam atom sayıları farklıdır (4 mol atom'a karşı 6 mol atom).</p>",
          explainWrong:"<p>Mol sayısı eşit olduğunda molekül sayısı da eşittir; ama atom sayısı molekül başına atom sayısına (O₂'de 2, CO₂'de 3) bağlı olduğundan farklı çıkar.</p>"},
        {id:"m5c2b", type:"numeric", unit:"g", skillTag:"Atom/molekül sayısı-kütle-mol ilişkisini test etme",
          stem:"İki tüpün kütleleri arasındaki fark kaç gramdır?",
          answer:24, tolerance:1,
          explainCorrect:"<p>CO₂: 2×44=88 g. O₂: 2×32=64 g. Fark: 88−64=24 g.</p>",
          explainWrong:"<p>Her madde için kütle=n×M hesapla: CO₂ 2×44=88 g, O₂ 2×32=64 g. Fark 24 g.</p>",
          solution:"<p>m(CO₂)=2×44=88 g, m(O₂)=2×32=64 g, fark=88−64=24 g</p>"},
      ],
    },
  ],
};

/* ========================================================================
   MODÜL 6 — Tepkime Denklemlerindeki Tanecik Sayısı Tutarsızlığını Giderme (KİM.10.1.6)
   Beceri: Çelişkiyi Giderme
   ======================================================================== */
function eqnElements(eq){
  const set = new Set();
  [...eq.left, ...eq.right].forEach(t=> Object.keys(t.atoms).forEach(e=>set.add(e)));
  return [...set];
}
function eqnTally(eq, coefL, coefR){
  const els = eqnElements(eq);
  const left = {}, right = {};
  els.forEach(e=>{ left[e]=0; right[e]=0; });
  eq.left.forEach((t,i)=> els.forEach(e=> left[e] += (t.atoms[e]||0)*coefL[i]));
  eq.right.forEach((t,i)=> els.forEach(e=> right[e] += (t.atoms[e]||0)*coefR[i]));
  return {els, left, right};
}

MODULE_CONTENT_M6 = {
  hook(container, goNext){
    container.innerHTML = `<div class="hook-card">
      <span class="hook-eyebrow">🔍 Merak Et</span>
      <p class="hook-phenomenon">Fe + O₂ → Fe₂O₃ denklemine bak. Sol tarafta 1 Fe ve 2 O atomu var; sağ tarafta ise 2 Fe
      ve 3 O atomu var. Kütlenin korunumu kanununa göre bu bir ÇELİŞKİDİR — atom sayıları iki tarafta eşit olmalıydı.</p>
      <p style="font-weight:700;margin-bottom:.4rem">Bu çelişkiyi gidermek için denklemdeki neyi değiştirebiliriz?</p>
      <div id="hookPredict"></div>
      <div class="hook-reveal" id="hookReveal"></div>
      <div class="btn-row"><button class="btn" id="hookGo">🧪 Şimdi Keşfet'e Geç →</button></div>
    </div>`;
    predictToggle(container.querySelector("#hookPredict"),
      ["Formüllerin alt indislerini (Fe₂O₃'teki 2 ve 3'ü) değiştiririm","Formüllerin önüne katsayı eklerim, alt indislere dokunmam"],
      ()=>{
        const r = container.querySelector("#hookReveal");
        r.classList.add("show"); r.innerHTML = "Doğrusu: sadece <b>katsayı</b> eklenir. Alt indisleri değiştirmek maddenin kimliğini (formülünü) değiştirir — bu yasak!";
      });
    container.querySelector("#hookGo").addEventListener("click", goNext);
  },

  simulation(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>⚖️ Denkleştirme Atölyesi</h2>
      <p>Bir denklem seç. Katsayı butonlarıyla (+/−) sol ve sağ taraftaki atom sayılarını EŞİTLE. Tablo yeşile dönünce denklem denkleşmiş demektir.</p>
      <div class="field"><label for="m6select">Denklem seç</label><select id="m6select"></select></div>
      <div class="eqn-row" id="m6eqn"></div>
      <table class="tally-table" id="m6tally"></table>
      <div class="btn-row"><button class="btn sm" id="m6check">✓ Denkliği Değerlendir</button></div>
      <div class="feedback" id="m6fb"></div>
    </div>`;
    const sel = container.querySelector("#m6select");
    BALANCE_SET.forEach(b=> sel.appendChild(el(`<option value="${b.id}">${b.left.map(t=>t.f).join(" + ")} → ${b.right.map(t=>t.f).join(" + ")}</option>`)));

    let coefL, coefR, cur;
    function load(){
      cur = BALANCE_SET.find(b=>b.id===sel.value);
      coefL = cur.left.map(()=>1);
      coefR = cur.right.map(()=>1);
      drawEqn(); drawTally();
      container.querySelector("#m6fb").className = "feedback";
    }
    function stepper(idx, side){
      return `<div class="eqn-coef-btns"><button data-i="${idx}" data-s="${side}" data-d="1">▲</button><button data-i="${idx}" data-s="${side}" data-d="-1">▼</button></div>`;
    }
    function drawEqn(){
      const host = container.querySelector("#m6eqn");
      let html = "";
      cur.left.forEach((t,i)=>{
        html += `<div class="eqn-term">${stepper(i,"L")}<b id="m6cL${i}">${coefL[i]}</b><span class="eqn-formula">${fmtFormula(t.f)}</span></div>`;
        if(i<cur.left.length-1) html += `<span class="eqn-plus">+</span>`;
      });
      html += `<span class="eqn-arrow">→</span>`;
      cur.right.forEach((t,i)=>{
        html += `<div class="eqn-term">${stepper(i,"R")}<b id="m6cR${i}">${coefR[i]}</b><span class="eqn-formula">${fmtFormula(t.f)}</span></div>`;
        if(i<cur.right.length-1) html += `<span class="eqn-plus">+</span>`;
      });
      host.innerHTML = html;
      host.querySelectorAll("button[data-i]").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          const i = +btn.dataset.i, side = btn.dataset.s, d = +btn.dataset.d;
          const arr = side==="L"?coefL:coefR;
          arr[i] = Math.max(1, arr[i]+d);
          container.querySelector(`#m6c${side}${i}`).textContent = arr[i];
          drawTally();
        });
      });
    }
    function drawTally(){
      const {els,left,right} = eqnTally(cur, coefL, coefR);
      const tbl = container.querySelector("#m6tally");
      tbl.innerHTML = `<tr><th>Element</th>${els.map(e=>`<th>${e}</th>`).join("")}</tr>
        <tr><td>Sol taraf</td>${els.map(e=>`<td class="${left[e]===right[e]?'match':'mismatch'}">${left[e]}</td>`).join("")}</tr>
        <tr><td>Sağ taraf</td>${els.map(e=>`<td class="${left[e]===right[e]?'match':'mismatch'}">${right[e]}</td>`).join("")}</tr>`;
    }
    sel.addEventListener("change", load);
    container.querySelector("#m6check").addEventListener("click", ()=>{
      const {els,left,right} = eqnTally(cur, coefL, coefR);
      const ok = els.every(e=>left[e]===right[e]);
      const fb = container.querySelector("#m6fb");
      fb.className = "feedback show " + (ok?"ok":"no");
      fb.innerHTML = ok
        ? `<b>✓ Denkleşti!</b>Her elementin sol ve sağ taraftaki atom sayısı eşit — kütlenin korunumu kanıtlanmış oldu.<br><span style="font-size:.85rem;color:var(--ink-faint)">${cur.note}</span>`
        : `<b>✗ Henüz denkleşmedi.</b>Kırmızı hücrelere bak: o elementin sol/sağ sayıları hâlâ eşit değil. Katsayıları ayarlamaya devam et.`;
    });
    load();
  },

  summary(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🔎 Çelişkiyi Giderme: Denkleştirme Stratejisi</h2>
      <p>Bir denklemi denkleştirirken rastgele katsayı denemek yerine, sınıfta tartışılan şu SIRA işini kolaylaştırır:</p>
      <ol style="padding-left:1.3rem;line-height:1.9">
        <li>Önce sadece bir bileşikte geçen <b>metal/az sayıda geçen elementleri</b> eşitle</li>
        <li>Sonra ametal/çok geçen elementleri eşitle</li>
        <li><b>Hidrojeni</b> eşitle</li>
        <li>En son <b>oksijeni</b> eşitle (çünkü O genelde birçok bileşikte birden geçer, en değişken olan odur)</li>
        <li>Sonunda tüm elementlerin sol/sağ atom sayılarını tekrar say ve <b>denkliği değerlendir</b></li>
      </ol>
      ${callout("warn","🚫 Asla yapma","<p style='margin:0'>Alt indisleri (formüldeki küçük sayıları) değiştirmek yasaktır — bu, maddenin kimliğini değiştirir (H₂O yerine H₂O₂ gibi farklı bir madde olur). Sadece katsayı (formülün önündeki büyük sayı) değiştirilir.</p>")}
      ${callout("tip","💡 Neden önemli?","<p style='margin:0'>"+kt("Kütlenin korunumu kanunu")+" gereği bir tepkimede atom yoktan var olmaz, var olan yok olmaz. Denkleştirme, bu kanunu tepkime denkleminde görünür kılma işlemidir.</p>")}
    </div>`;
  },

  contexts:[
    {
      title:"Propan Tüpü Yanması",
      text:`Bir doğalgaz teknisyeni, propan tüplerinin yanma tepkimesini şöyle not almış: "C₃H₈ + O₂ → CO₂ + H₂O".
      Teknisyen bu denklemi kontrol etmeden tüpün güvenli yanıp yanmadığına dair bir rapor yazmaya başlıyor.`,
      questions:[
        {id:"m6c1a", type:"mc", skillTag:"Tutarsızlığı belirleme",
          stem:"Teknisyenin yazdığı (katsayısız) C₃H₈ + O₂ → CO₂ + H₂O denklemini atom sayısı açısından incelersen, hangi element sayımı doğrudur?",
          options:[
            {text:"Hidrojen (H): sol tarafta 2, sağ tarafta 8 — eşit değil, tutarsızlık var"},
            {text:"Bütün elementlerde sol ve sağ taraf zaten eşit, tutarsızlık yok"},
            {text:"Karbon (C): sol tarafta 3, sağ tarafta 1 — eşit değil, tutarsızlık var"},
            {text:"Karbon (C): sol tarafta 1, sağ tarafta 3 — eşit değil, tutarsızlık var"},
          ],
          correctIndex:2,
          explainCorrect:"<p>C₃H₈'de 3 karbon var (sol=3), CO₂'de katsayısız 1 karbon var (sağ=1). 3≠1 olduğundan karbon sayısında tutarsızlık vardır — bu denklem denkleştirilmeden kullanılamaz.</p>",
          explainWrong:"<p>Formüllerdeki alt indislere dikkatle bak: C₃H₈'de 3 karbon, CO₂'de (katsayısız) sadece 1 karbon var. Sol ve sağ taraf eşit değil.</p>"},
        {id:"m6c1b", type:"mc", skillTag:"Uygun yolu uygulama",
          stem:"Bu denklemi denkleştirirken önerilen sıra izlenirse (önce az geçen elementler, en son O), hangi katsayı seti doğru sonucu verir?",
          options:[
            {text:"C₃H₈ + 5O₂ → 3CO₂ + 4H₂O"},
            {text:"2C₃H₈ + 5O₂ → 3CO₂ + 4H₂O"},
            {text:"C₃H₈ + 5O₂ → 3CO₂ + 8H₂O"},
            {text:"C₃H₈ + 3O₂ → 3CO₂ + 4H₂O"},
          ],
          correctIndex:0,
          explainCorrect:"<p>Önce C: katsayı 3 (CO₂ önüne). Sonra H: katsayı 4 (H₂O önüne, 8H/2=4). Son olarak O: sağda 3×2+4×1=10 O atomu var, bu yüzden solda O₂ katsayısı 10/2=5 olmalı.</p>",
          explainWrong:"<p>Sırayla: C→3CO₂ (3 karbon), H→4H₂O (8 hidrojen), son olarak O sayısını (3×2+4=10) eşitlemek için O₂ katsayısı 5 olmalı: C₃H₈+5O₂→3CO₂+4H₂O.</p>"},
        {id:"m6c1c", type:"mc", skillTag:"Denkliği değerlendirme",
          stem:"C₃H₈ + 5O₂ → 3CO₂ + 4H₂O denklemi için oksijen atomu sayısını kontrol edersen sonuç nedir?",
          options:[
            {text:"Sol: 5, Sağ: 3+4=7 → eşit değil"},
            {text:"Sol: 10, Sağ: 3 → eşit değil"},
            {text:"Oksijen kontrolüne gerek yok, C ve H yeterlidir"},
            {text:"Sol: 10, Sağ: 6+4=10 → eşit, denklem denkleşmiştir"},
          ],
          correctIndex:3,
          explainCorrect:"<p>Sol: 5×2=10 O atomu. Sağ: 3×2 (CO₂'den) + 4×1 (H₂O'dan) = 6+4=10 O atomu. Eşit — denklem gerçekten denkleşmiştir.</p>",
          explainWrong:"<p>Sol taraf 5O₂'den 10 O atomu; sağ taraf 3CO₂'den 6 ve 4H₂O'dan 4, toplam 10 O atomu. Bu eşitlik denkliği doğrular.</p>"},
      ],
    },
    {
      title:"Öğrenci Tartışması: Alüminyum Oksitlenmesi",
      text:`İki öğrenci Al + O₂ → Al₂O₃ denklemini denkleştirmeye çalışıyor. Birinci öğrenci "Al₂O₃'ü Al₂O₃'e çevirip
      alt indisi değiştireyim, daha kolay olur" diyor. İkinci öğrenci ise "hayır, sadece katsayı ekleyeceğiz, 4Al + 3O₂ → 2Al₂O₃ olmalı" diyor.`,
      questions:[
        {id:"m6c2a", type:"mc", skillTag:"Uygun yolu uygulama",
          stem:"Hangi öğrenci doğru yöntemi kullanıyor ve neden?",
          options:[
            {text:"Birinci öğrenci; alt indis değiştirmek daha hızlı sonuç verir"},
            {text:"İkinci öğrenci; çünkü sadece katsayı değiştirilir, alt indisler değiştirilirse madde kimliği (formülü) bozulur"},
            {text:"İkisi de doğru, ikisi de aynı sonucu verir"},
            {text:"İkisi de yanlış, doğru sonuç 2Al+O₂→Al₂O₃'tür"},
          ],
          correctIndex:1,
          explainCorrect:"<p>Alt indisleri değiştirmek yeni/farklı bir madde formülü yaratır (kimyasal olarak yanlış); doğru yol sadece katsayı eklemektir. İkinci öğrencinin 4Al+3O₂→2Al₂O₃ önerisi doğrudur.</p>",
          explainWrong:"<p>Alt indisi değiştirmek maddenin formülünü (kimliğini) bozar; bu asla yapılmaz. Doğru yöntem katsayı eklemektir.</p>"},
        {id:"m6c2b", type:"mc", skillTag:"Denkliği değerlendirme",
          stem:"4Al + 3O₂ → 2Al₂O₃ denklemini atom sayısı yönünden değerlendirdiğinde ne bulursun?",
          options:[
            {text:"O: sol 6, sağ 3 (eşit değil)"},
            {text:"Denklem hâlâ dengesizdir, 5Al gerekir"},
            {text:"Al: sol 4, sağ 2×2=4 (eşit); O: sol 3×2=6, sağ 2×3=6 (eşit) → denklem denkleşmiştir"},
            {text:"Al: sol 4, sağ 2 (eşit değil)"},
          ],
          correctIndex:2,
          explainCorrect:"<p>Al: 4=2×2=4. O: 3×2=6=2×3=6. Her iki elementte de sol ve sağ taraf eşit — denklem doğru denkleştirilmiştir.</p>",
          explainWrong:"<p>Dikkatli say: Al için sol 4, sağ 2×2=4. O için sol 3×2=6, sağ 2×3=6. İkisi de eşit.</p>"},
      ],
    },
  ],
};

/* ========================================================================
   MODÜL 7 — Kimyasal Tepkimelerde Stokiyometrik İlişkiler (KİM.10.1.7)
   Beceri: Tümdengelimsel Akıl Yürütme
   ======================================================================== */
MODULE_CONTENT_M7 = {
  hook(container, goNext){
    container.innerHTML = `<div class="hook-card">
      <span class="hook-eyebrow">🔍 Merak Et</span>
      <p class="hook-phenomenon">N₂ + 3H₂ → 2NH₃ denkleştirilmiş denklemine bak. Katsayılar 1, 3 ve 2.</p>
      <p style="font-weight:700;margin-bottom:.4rem">Bu katsayılar sence sadece "kaç molekül" bilgisini mi verir, yoksa başka bir işe de yarar mı?</p>
      <div id="hookPredict"></div>
      <div class="hook-reveal" id="hookReveal"></div>
      <div class="btn-row"><button class="btn" id="hookGo">🧪 Şimdi Keşfet'e Geç →</button></div>
    </div>`;
    predictToggle(container.querySelector("#hookPredict"),
      ["Sadece molekül sayısını gösterir, başka işe yaramaz","Aynı zamanda tepken ve ürünler arasındaki MOL ORANINI verir; bu oranla istediğim miktarda ürün/tepken hesaplayabilirim"],
      ()=>{
        const r = container.querySelector("#hookReveal");
        r.classList.add("show"); r.innerHTML = "Doğru cevap ikincisi — bu ilişkiye <b>stokiyometri</b> denir ve şimdi kullanacağız.";
      });
    container.querySelector("#hookGo").addEventListener("click", goNext);
  },

  simulation(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🧮 Stokiyometri Hesap Makinesi</h2>
      <p>Bir tepkime seç, tepkenlerden birinin miktarını gir; katsayı oranını kullanarak diğer tepken ve ürünlerin miktarı hesaplansın.</p>
      <div class="field"><label for="m7select">Tepkime</label><select id="m7select"></select></div>
      <div id="m7eqn" class="callout example"></div>
      <div class="field inline"><label id="m7givenLbl">Verilen</label><input type="number" id="m7given" value="2" step="0.5" min="0" style="width:100px"></div>
      <div class="table-wrap"><table class="data-table" id="m7out"><thead><tr><th>Tanecik</th><th>mol</th><th>kütle (g)</th></tr></thead><tbody></tbody></table></div>
    </div>
    <div class="section-card">
      <h2>🚧 Sınırlayıcı Bileşen (Temel Düzey)</h2>
      <p>İki tepkenden de belirli miktarlarda versem, hangisi önce tükenir ve tepkimeyi durdurur? Değerleri değiştirip dene —
      <b>peki ya tepkenleri TAM denklemdeki katsayı oranında verirsem, o zaman da bir sınırlayıcı çıkar mı?</b> Bunu da keşfet.</p>
      <div id="m7limInputs" style="display:flex;gap:1rem;flex-wrap:wrap"></div>
      <div class="btn-row"><button class="btn sm" id="m7limCalc">Sınırlayıcı Bileşeni Bul</button></div>
      <div class="callout example" id="m7limOut" style="display:none"></div>
    </div>`;
    const sel = container.querySelector("#m7select");
    STOICH_SET.forEach(s=> sel.appendChild(el(`<option value="${s.id}">${s.label} (${s.eqn})</option>`)));
    let cur;
    function load(){
      cur = STOICH_SET.find(s=>s.id===sel.value);
      // basit: ilk tepken referans alınır
      const firstKey = Object.keys(cur.coeffs)[0];
      container.querySelector("#m7eqn").innerHTML = `<span class="callout-title">${cur.label}</span><p style="margin:0">${cur.eqn}</p>`;
      container.querySelector("#m7givenLbl").textContent = `Verilen ${fmtFormula(firstKey)} (mol)`;
      calc();
      drawLimInputs();
    }
    function calc(){
      const given = parseFloat(container.querySelector("#m7given").value)||0;
      const firstKey = Object.keys(cur.coeffs)[0];
      const nRef = cur.coeffs[firstKey];
      const tbody = container.querySelector("#m7out tbody");
      tbody.innerHTML = "";
      Object.entries(cur.coeffs).forEach(([k,c])=>{
        const mol = given * (c/nRef);
        const mass = mol * cur.M[k];
        tbody.insertAdjacentHTML("beforeend", `<tr><td>${fmtFormula(k)}</td><td>${mol.toFixed(2)}</td><td>${mass.toFixed(1)}</td></tr>`);
      });
    }
    function drawLimInputs(){
      const keys = Object.keys(cur.coeffs);
      const reactKeys = keys.slice(0,2); // her senaryoda ilk iki anahtar tepkendir
      const host = container.querySelector("#m7limInputs");
      host.innerHTML = "";
      reactKeys.forEach(k=>{
        host.appendChild(el(`<div class="field"><label>${fmtFormula(k)} (mol)</label><input type="number" class="m7lim" data-k="${k}" value="1" step="0.5" min="0" style="width:100px"></div>`));
      });
      container.querySelector("#m7limOut").style.display="none";
    }
    sel.addEventListener("change", load);
    container.querySelector("#m7given").addEventListener("input", calc);
    container.querySelector("#m7limCalc").addEventListener("click", ()=>{
      const keys = Object.keys(cur.coeffs).slice(0,2);
      const given = {};
      container.querySelectorAll(".m7lim").forEach(inp=> given[inp.dataset.k] = parseFloat(inp.value)||0);
      // her tepken için "1 katsayı başına düşen mol" oranı hesapla; en küçük olan sınırlayıcıdır
      const ratios = keys.map(k=> given[k]/cur.coeffs[k]);
      const minRatio = Math.min(...ratios);
      const maxRatio = Math.max(...ratios);
      const prodKey = Object.keys(cur.coeffs).find(k=>!keys.includes(k));
      const prodMol = minRatio * cur.coeffs[prodKey];
      const out = container.querySelector("#m7limOut");
      out.style.display = "block";
      const ratioTxt = keys.map(k=>`${fmtFormula(k)}=${(given[k]/cur.coeffs[k]).toFixed(2)}`).join(", ");
      // oranlar (ölçüm/yuvarlama payıyla) eşitse: iki tepken de tam stokiyometrik oranda,
      // aynı anda tükeniyor demektir — bu durumda "sınırlayıcı" bileşen YOKTUR.
      const tie = maxRatio===0 ? true : Math.abs(maxRatio-minRatio)/maxRatio < 0.01;
      if(tie){
        out.innerHTML = `<span class="callout-title">⚖️ Sınırlayıcı bileşen yok</span>
          <p style="margin:0">Her tepkenin "verilen mol ÷ katsayı" oranı: ${ratioTxt}. Oranlar EŞİT — yani her iki tepken de tam stokiyometrik (denklemdeki katsayı oranında) miktarda verilmiş; ikisi de aynı anda, tam olarak tükeniyor. Fazla kalan tepken yok, dolayısıyla sınırlayıcı bileşen kavramı burada uygulanmaz.
          Oluşabilecek en fazla ${fmtFormula(prodKey)} miktarı: <b>${prodMol.toFixed(2)} mol</b>.</p>`;
      } else {
        const limIdx = ratios.indexOf(minRatio);
        const limKey = keys[limIdx];
        out.innerHTML = `<span class="callout-title">🔑 Sınırlayıcı bileşen: ${fmtFormula(limKey)}</span>
          <p style="margin:0">Her tepkenin "verilen mol ÷ katsayı" oranı: ${ratioTxt}.
          En küçük oran ${fmtFormula(limKey)}'a ait — bu yüzden önce o tükenir ve tepkimeyi durdurur.
          Oluşabilecek en fazla ${fmtFormula(prodKey)} miktarı: <b>${prodMol.toFixed(2)} mol</b>.</p>`;
      }
    });
    load();
  },

  summary(container){
    container.innerHTML = `
    <div class="section-card">
      <h2>🔎 Stokiyometrik İlişkiler</h2>
      <p>Denkleştirilmiş bir tepkime denklemindeki katsayılar, tepken ve ürünler arasındaki <b>mol oranını</b> verir.
      Bu ilişki genel bir kural olarak her tepkimede geçerlidir (tümdengelim):</p>
      <div class="chain-row">
        <div class="chain-box"><b>Verilen madde</b><span>mol / kütle</span></div>
        <div class="chain-arrow"><b>→</b>katsayı oranı</div>
        <div class="chain-box"><b>İstenen madde</b><span>mol / kütle</span></div>
      </div>
      ${callout("tip","💡 Sınırlayıcı bileşen","<p style='margin:0'>"+kt("Sınırlayıcı bileşen")+", her tepkenin miktarını kendi katsayısına bölüp en KÜÇÜK sonucu bulan tepkendir — o tepken önce biter ve oluşacak ürün miktarını sınırlar. Diğer tepkenden artan kısım tepkimeye girmeden kalır. <b>Bu oranlar tam olarak eşitse</b> (tepkenler denklemdeki katsayı oranında verilmişse), ikisi de aynı anda tükenir ve sınırlayıcı bileşen YOKTUR.</p>")}
      ${callout("example","📎 Yüzde verim","<p style='margin:0'>Gerçek deneylerde hesapladığımız (teorik) ürün miktarı ile gerçekte elde edilen (deneysel) miktar bazen farklıdır. "+kt("Yüzde verim")+" = (deneysel/teorik)×100 formülüyle bu fark yüzde olarak ifade edilir. Bu konuya temel düzeyde değinilir.</p>")}
    </div>`;
  },

  contexts:[
    {
      title:"Amonyak Fabrikası",
      text:`Bir gübre fabrikasında Haber prosesiyle amonyak üretiliyor: N₂ + 3H₂ → 2NH₃. Depoda 6 mol N₂ ve 12 mol H₂
      bulunuyor. Fabrika mühendisi, mevcut stokla en fazla ne kadar amonyak üretilebileceğini hesaplamak istiyor.`,
      questions:[
        {id:"m7c1a", type:"mc", skillTag:"Katsayı-mol sayısı ilişkisini belirleme",
          stem:"6 mol N₂'nin tamamı tepkimeye girebilmesi için kaç mol H₂ gerekir?",
          options:[
            {text:"18 mol (katsayı oranı 1:3 olduğundan 6×3)"},
            {text:"12 mol (elde mevcut olan kadar)"},
            {text:"2 mol (katsayı oranı 3:1 kullanılarak)"},
            {text:"6 mol (1:1 oranında)"},
          ],
          correctIndex:0,
          explainCorrect:"<p>Denklemde N₂:H₂ oranı 1:3'tür. 6 mol N₂ için gereken H₂ = 6×3 = 18 mol.</p>",
          explainWrong:"<p>Katsayı oranı N₂:H₂ = 1:3 olduğundan, 6 mol N₂'nin tamamı için 6×3=18 mol H₂ gerekir.</p>"},
        {id:"m7c1b", type:"mc", skillTag:"Çıkarım yapma (sınırlayıcı bileşen)",
          stem:"Depoda sadece 12 mol H₂ olduğuna göre, hangi tepken sınırlayıcıdır ve neden?",
          options:[
            {text:"İkisi de aynı anda biter, sınırlayıcı yoktur"},
            {text:"Sınırlayıcı bileşen sadece kütleyle belirlenir, mol ile belirlenemez"},
            {text:"N₂ sınırlayıcıdır, çünkü mol sayısı H₂'den az"},
            {text:"H₂ sınırlayıcıdır; çünkü 6 mol N₂'nin tepkimeye girmesi için 18 mol H₂ gerekirken elde sadece 12 mol var, H₂ önce tükenecek"},
          ],
          correctIndex:3,
          explainCorrect:"<p>Gereken H₂ (18 mol) elde bulunan H₂'den (12 mol) fazla olduğu için H₂ yetersiz kalır ve önce biter — sınırlayıcı bileşen H₂'dir.</p>",
          explainWrong:"<p>Mol sayısının az olması tek başına sınırlayıcı yapmaz; katsayı oranına göre GEREKEN miktarla ELDEKİ miktar karşılaştırılmalı. 12 mol H₂, gereken 18 moldan az olduğu için H₂ sınırlayıcıdır.</p>"},
        {id:"m7c1c", type:"numeric", unit:"mol", skillTag:"Stokiyometrik ilişki kurma",
          stem:"H₂ sınırlayıcı olduğuna göre, 12 mol H₂ ile en fazla kaç mol NH₃ üretilebilir?",
          answer:8, tolerance:0.3,
          explainCorrect:"<p>H₂:NH₃ oranı 3:2'dir. 12 mol H₂ × (2/3) = 8 mol NH₃.</p>",
          explainWrong:"<p>Katsayı oranını kullan: H₂:NH₃ = 3:2. 12 × (2/3) = 8 mol NH₃.</p>",
          solution:"<p>n(NH₃) = n(H₂) × (katsayı NH₃/katsayı H₂) = 12 × (2/3) = 8 mol</p>"},
      ],
    },
    {
      title:"Magnezyum Şeridinin Yanması",
      text:`Bir laboratuvarda 4,8 g magnezyum şeridi (M=24 g/mol) açık havada yakılıyor: 2Mg + O₂ → 2MgO (M(MgO)=40 g/mol).
      Ortamdaki oksijen sınırsız kabul ediliyor.`,
      questions:[
        {id:"m7c2a", type:"numeric", unit:"mol", skillTag:"Katsayı-mol sayısı ilişkisini belirleme",
          stem:"4,8 g magnezyum kaç mol'dür?",
          answer:0.2, tolerance:0.02,
          explainCorrect:"<p>n = m/M = 4,8/24 = 0,2 mol.</p>", explainWrong:"<p>n = m/M = 4,8 g ÷ 24 g/mol = 0,2 mol.</p>",
          solution:"<p>n(Mg) = 4,8/24 = 0,2 mol</p>"},
        {id:"m7c2b", type:"numeric", unit:"g", skillTag:"Stokiyometrik ilişki kurma",
          stem:"Oksijen sınırsız olduğuna göre, bu magnezyumdan kaç gram MgO oluşur? (Mg:MgO oranı 2:2 = 1:1'dir)",
          answer:8, tolerance:0.5,
          explainCorrect:"<p>Mg:MgO oranı 1:1 olduğundan n(MgO)=0,2 mol. Kütle = 0,2×40 = 8 g.</p>",
          explainWrong:"<p>Katsayı oranı 2Mg:2MgO yani 1:1'dir; n(MgO)=n(Mg)=0,2 mol → kütle=0,2×40=8 g.</p>",
          solution:"<p>n(MgO)=n(Mg)=0,2 mol (oran 1:1)<br>m(MgO)=0,2×40=8 g</p>"},
        {id:"m7c2c", type:"mc", skillTag:"Çıkarım yapma",
          stem:"Deney sonunda tartılan gerçek MgO kütlesi 7,2 g çıkıyor. Bu durumda yüzde verim yaklaşık kaçtır ve ne anlama gelir?",
          options:[
            {text:"%111 — deneyde teorikten fazla ürün elde edilmiş, bu normaldir"},
            {text:"%90 — deneysel verim, teorik olarak hesaplanan miktarın %90'ı kadar ürün elde edildiği anlamına gelir"},
            {text:"%100 — tam verim elde edilmiştir"},
            {text:"Yüzde verim hesaplanamaz çünkü kütle farklı çıkmıştır"},
          ],
          correctIndex:1,
          explainCorrect:"<p>Yüzde verim = (deneysel/teorik)×100 = (7,2/8)×100 = %90. Bu, gerçek koşullarda (kayıplar, yan tepkimeler vb. nedeniyle) teorik miktarın tamamına ulaşılamadığını gösterir.</p>",
          explainWrong:"<p>Yüzde verim = (deneysel/teorik)×100 = (7,2/8)×100 = %90 — teorik miktarın altında kalınmıştır, bu deneylerde sık görülen normal bir durumdur.</p>"},
      ],
    },
  ],
};

const MODULE_CONTENT = {
  m1: MODULE_CONTENT_M1, m2: MODULE_CONTENT_M2, m3: MODULE_CONTENT_M3, m4: MODULE_CONTENT_M4,
  m5: MODULE_CONTENT_M5, m6: MODULE_CONTENT_M6, m7: MODULE_CONTENT_M7,
};
