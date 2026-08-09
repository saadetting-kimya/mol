/* ==========================================================================
   Charts — bağımlılıksız (kütüphanesiz) canvas çizim araçları.
   Akıllı tahta / mobil için devicePixelRatio duyarlı, tema (light/dark) uyumlu.
   ========================================================================== */

const Charts = (function(){

  function css(varName){
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || "#333";
  }

  function fitCanvas(canvas, cssHeight){
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(280, rect.width);
    const h = cssHeight || Math.max(220, Math.min(360, w*0.55));
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = w+"px";
    canvas.style.height = h+"px";
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return {ctx, w, h};
  }

  function niceStep(range, targetTicks){
    const raw = range/targetTicks;
    const mag = Math.pow(10, Math.floor(Math.log10(raw||1)));
    const norm = raw/mag;
    let step;
    if(norm < 1.5) step = 1; else if(norm < 3) step = 2; else if(norm < 7) step = 5; else step = 10;
    return step*mag;
  }

  /* ---------- Line / scatter chart (derişim-zaman, vb.) ---------- */
  function lineChart(canvas, opts){
    const {ctx, w, h} = fitCanvas(canvas, opts.height);
    ctx.clearRect(0,0,w,h);

    const pad = {l:52, r:18, t:18, b:42};
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;

    const xs = opts.points.map(p=>p.x);
    const ys = opts.points.map(p=>p.y);
    let xMin = opts.xMin ?? Math.min(...xs), xMax = opts.xMax ?? Math.max(...xs);
    let yMin = opts.yMin ?? 0, yMax = opts.yMax ?? Math.max(...ys)*1.15;
    if(xMax===xMin) xMax = xMin+1;
    if(yMax===yMin) yMax = yMin+1;

    const X = x => pad.l + (x-xMin)/(xMax-xMin)*plotW;
    const Y = y => pad.t + plotH - (y-yMin)/(yMax-yMin)*plotH;

    const ink = css('--ink'), faint = css('--ink-faint'), border = css('--border'), brand = opts.color || css('--brand-2');

    // grid + axes
    ctx.strokeStyle = border; ctx.fillStyle = faint; ctx.font = "11px "+getComputedStyle(document.body).fontFamily;
    ctx.lineWidth = 1;
    const yStep = niceStep(yMax-yMin, 5);
    ctx.beginPath();
    for(let v = Math.ceil(yMin/yStep)*yStep; v<=yMax; v+=yStep){
      const yy = Y(v);
      ctx.moveTo(pad.l, yy); ctx.lineTo(w-pad.r, yy);
    }
    ctx.stroke();
    ctx.textAlign="right"; ctx.textBaseline="middle";
    for(let v = Math.ceil(yMin/yStep)*yStep; v<=yMax; v+=yStep){
      ctx.fillText(v.toFixed(yStep<1?2:(yStep<1?1:0)), pad.l-8, Y(v));
    }
    const xStep = niceStep(xMax-xMin, 6);
    ctx.textAlign="center"; ctx.textBaseline="top";
    for(let v = Math.ceil(xMin/xStep)*xStep; v<=xMax; v+=xStep){
      ctx.fillText(Math.round(v*100)/100, X(v), h-pad.b+8);
    }
    // axes lines
    ctx.strokeStyle = ink; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h-pad.b); ctx.lineTo(w-pad.r, h-pad.b); ctx.stroke();

    // axis labels
    ctx.fillStyle = ink; ctx.font = "600 12px "+getComputedStyle(document.body).fontFamily;
    ctx.textAlign="center";
    if(opts.xLabel) ctx.fillText(opts.xLabel, pad.l+plotW/2, h-10);
    ctx.save();
    ctx.translate(14, pad.t+plotH/2); ctx.rotate(-Math.PI/2);
    if(opts.yLabel) ctx.fillText(opts.yLabel, 0, 0);
    ctx.restore();

    // curve
    ctx.strokeStyle = brand; ctx.lineWidth = 2.6; ctx.lineJoin="round"; ctx.lineCap="round";
    ctx.beginPath();
    opts.points.forEach((p,i)=>{ i? ctx.lineTo(X(p.x),Y(p.y)) : ctx.moveTo(X(p.x),Y(p.y)); });
    ctx.stroke();

    // fill under curve (light)
    if(opts.fill){
      ctx.lineTo(X(xs[xs.length-1]), Y(yMin)); ctx.lineTo(X(xs[0]), Y(yMin)); ctx.closePath();
      ctx.fillStyle = brand+"22"; ctx.fill();
    }

    // points
    ctx.fillStyle = brand;
    opts.points.forEach(p=>{ ctx.beginPath(); ctx.arc(X(p.x),Y(p.y),3.2,0,7); ctx.fill(); });

    // secant / markers (for average rate tool)
    if(opts.markers && opts.markers.length===2){
      const [a,b] = opts.markers;
      ctx.strokeStyle = css('--accent'); ctx.setLineDash([6,4]); ctx.lineWidth=2.2;
      ctx.beginPath(); ctx.moveTo(X(a.x),Y(a.y)); ctx.lineTo(X(b.x),Y(a.y)); ctx.lineTo(X(b.x),Y(b.y)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = css('--accent'); ctx.lineWidth=3;
      ctx.beginPath(); ctx.moveTo(X(a.x),Y(a.y)); ctx.lineTo(X(b.x),Y(b.y)); ctx.stroke();
      [a,b].forEach(p=>{
        ctx.fillStyle = "#fff"; ctx.strokeStyle=css('--accent'); ctx.lineWidth=2.5;
        ctx.beginPath(); ctx.arc(X(p.x),Y(p.y),6,0,7); ctx.fill(); ctx.stroke();
      });
    }

    return {X,Y,pad,plotW,plotH,xMin,xMax,yMin,yMax};
  }

  /* ---------- Bar chart (yakıt kıyaslama vb.) ---------- */
  function barChart(canvas, opts){
    const {ctx, w, h} = fitCanvas(canvas, opts.height);
    ctx.clearRect(0,0,w,h);
    const pad = {l:52, r:16, t:18, b:56};
    const plotW = w-pad.l-pad.r, plotH = h-pad.t-pad.b;
    const maxV = opts.yMax ?? Math.max(...opts.bars.map(b=>b.value))*1.2;
    const n = opts.bars.length;
    const gap = plotW*0.18/n;
    const bw = (plotW - gap*(n+1))/n;
    const Y = v => pad.t + plotH - (v/maxV)*plotH;

    const ink=css('--ink'), faint=css('--ink-faint'), border=css('--border');
    ctx.strokeStyle=border; ctx.lineWidth=1;
    const yStep = niceStep(maxV,5);
    ctx.fillStyle=faint; ctx.font="11px "+getComputedStyle(document.body).fontFamily;
    ctx.textAlign="right"; ctx.textBaseline="middle";
    ctx.beginPath();
    for(let v=0; v<=maxV; v+=yStep){ ctx.moveTo(pad.l,Y(v)); ctx.lineTo(w-pad.r,Y(v)); }
    ctx.stroke();
    for(let v=0; v<=maxV; v+=yStep){ ctx.fillText(Math.round(v), pad.l-8, Y(v)); }

    opts.bars.forEach((b,i)=>{
      const x = pad.l + gap + i*(bw+gap);
      const y = Y(b.value);
      ctx.fillStyle = b.color || css('--brand');
      const r = 6;
      ctx.beginPath();
      ctx.moveTo(x, pad.t+plotH);
      ctx.lineTo(x, y+r);
      ctx.arcTo(x,y,x+r,y,r);
      ctx.lineTo(x+bw-r,y);
      ctx.arcTo(x+bw,y,x+bw,y+r,r);
      ctx.lineTo(x+bw, pad.t+plotH);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = ink; ctx.font="700 12px "+getComputedStyle(document.body).fontFamily; ctx.textAlign="center";
      ctx.fillText(b.value, x+bw/2, y-8);
      ctx.fillStyle = faint; ctx.font="11px "+getComputedStyle(document.body).fontFamily;
      wrapText(ctx, b.label, x+bw/2, pad.t+plotH+16, bw+gap*0.8, 12);
    });

    ctx.strokeStyle=ink; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(pad.l,pad.t); ctx.lineTo(pad.l,pad.t+plotH); ctx.lineTo(w-pad.r,pad.t+plotH); ctx.stroke();

    if(opts.yLabel){
      ctx.save(); ctx.fillStyle=ink; ctx.font="600 12px "+getComputedStyle(document.body).fontFamily;
      ctx.translate(14, pad.t+plotH/2); ctx.rotate(-Math.PI/2); ctx.textAlign="center"; ctx.fillText(opts.yLabel,0,0);
      ctx.restore();
    }
  }

  function wrapText(ctx, text, cx, y, maxWidth, lh){
    const words = String(text).split(" ");
    let line = "", lines=[];
    words.forEach(word=>{
      const test = line? line+" "+word : word;
      if(ctx.measureText(test).width > maxWidth && line){ lines.push(line); line = word; }
      else line = test;
    });
    lines.push(line);
    lines = lines.slice(0,2);
    ctx.textAlign="center";
    lines.forEach((l,i)=> ctx.fillText(l, cx, y+i*lh));
  }

  /* ---------- Potential energy (tepkime koordinatı) diyagramı ---------- */
  function peDiagram(canvas, opts){
    // opts: reactantY, productY, peakY, exo(optional-auto), catalyzedPeakY(optional), labels
    const {ctx, w, h} = fitCanvas(canvas, opts.height || 260);
    ctx.clearRect(0,0,w,h);
    const pad = {l:54, r:56, t:26, b:44};
    const plotW = w-pad.l-pad.r, plotH = h-pad.t-pad.b;

    const allY = [opts.reactantY, opts.productY, opts.peakY, opts.catalyzedPeakY].filter(v=>v!=null);
    const yMin = Math.min(...allY) - 40, yMax = Math.max(...allY) + 30;
    const Y = v => pad.t + plotH - (v-yMin)/(yMax-yMin)*plotH;
    const X = t => pad.l + t*plotW; // t: 0..1 along reaction coordinate

    const ink=css('--ink'), faint=css('--ink-faint'), border=css('--border');
    ctx.strokeStyle=ink; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(pad.l,pad.t); ctx.lineTo(pad.l,h-pad.b); ctx.lineTo(w-pad.r,h-pad.b); ctx.stroke();
    ctx.fillStyle=ink; ctx.font="600 12px "+getComputedStyle(document.body).fontFamily; ctx.textAlign="center";
    ctx.fillText(opts.xLabel || "Tepkime Koordinatı", pad.l+plotW/2, h-10);
    ctx.save(); ctx.translate(16, pad.t+plotH/2); ctx.rotate(-Math.PI/2); ctx.fillText(opts.yLabel || "Potansiyel Enerji", 0,0); ctx.restore();

    function curvePath(peakY, dashed){
      ctx.beginPath();
      ctx.moveTo(X(0), Y(opts.reactantY));
      ctx.lineTo(X(0.18), Y(opts.reactantY));
      ctx.bezierCurveTo(X(0.32),Y(opts.reactantY), X(0.38),Y(peakY), X(0.5),Y(peakY));
      ctx.bezierCurveTo(X(0.62),Y(peakY), X(0.68),Y(opts.productY), X(0.82),Y(opts.productY));
      ctx.lineTo(X(1), Y(opts.productY));
      if(dashed) ctx.setLineDash([6,5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if(opts.catalyzedPeakY != null){
      ctx.strokeStyle = css('--accent-2'); ctx.lineWidth=2.4;
      curvePath(opts.catalyzedPeakY, true);
    }

    ctx.strokeStyle = opts.color || css('--exo'); ctx.lineWidth=3;
    curvePath(opts.peakY, false);

    // reactant / product level lines
    ctx.strokeStyle = border; ctx.setLineDash([3,4]); ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(pad.l, Y(opts.reactantY)); ctx.lineTo(w-pad.r, Y(opts.reactantY)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad.l, Y(opts.productY)); ctx.lineTo(w-pad.r, Y(opts.productY)); ctx.stroke();
    ctx.setLineDash([]);

    // labels: Tepkenler / Ürünler
    ctx.fillStyle = ink; ctx.font="700 12px "+getComputedStyle(document.body).fontFamily; ctx.textAlign="left";
    ctx.fillText(opts.reactantLabel || "Tepkenler", X(0), Y(opts.reactantY)-10);
    ctx.textAlign="right";
    ctx.fillText(opts.productLabel || "Ürünler", X(1), Y(opts.productY)-10);

    // Ea bracket
    ctx.strokeStyle = css('--accent'); ctx.fillStyle = css('--accent'); ctx.lineWidth=1.6;
    const eaX = X(0.5)+16;
    arrowV(ctx, eaX, Y(opts.reactantY), Y(opts.peakY));
    ctx.font="700 12px "+getComputedStyle(document.body).fontFamily; ctx.textAlign="left";
    ctx.fillText("Ea", eaX+8, (Y(opts.reactantY)+Y(opts.peakY))/2);

    // ΔH bracket
    const dH = opts.productY - opts.reactantY;
    ctx.strokeStyle = dH<0 ? css('--good') : css('--endo'); ctx.fillStyle = ctx.strokeStyle;
    const dhX = X(0.87);
    ctx.textAlign="left";
    if(Math.abs(Y(opts.reactantY)-Y(opts.productY)) > 4){
      arrowV(ctx, dhX, Y(opts.reactantY), Y(opts.productY));
      ctx.fillText("ΔH "+(dH<0?"< 0":"> 0"), dhX+8, (Y(opts.reactantY)+Y(opts.productY))/2);
    } else {
      ctx.beginPath(); ctx.arc(dhX, Y(opts.reactantY), 3, 0, 7); ctx.fill();
      ctx.fillText("ΔH ≈ 0", dhX+8, Y(opts.reactantY));
    }
  }

  function arrowV(ctx, x, y1, y2){
    ctx.beginPath(); ctx.moveTo(x,y1); ctx.lineTo(x,y2); ctx.stroke();
    [y1,y2].forEach(y=>{
      const dir = y===y1 ? (y2>y1?-1:1) : (y1>y2?-1:1);
      ctx.beginPath();
      ctx.moveTo(x,y); ctx.lineTo(x-4, y+6*dir); ctx.moveTo(x,y); ctx.lineTo(x+4, y+6*dir);
      ctx.stroke();
    });
  }

  /* ---------- Maxwell–Boltzmann tipi enerji dağılım eğrisi ---------- */
  /* f(x;a) = (x/a²)·e^(1 − x/a) : tek-pikli, sağa doğru uzun kuyruklu (MB benzeri) eğri.
     a arttıkça (sıcaklık arttıkça) pik sağa kayar, alçalır ve yayvanlaşır; Ea eşiğini
     aşan alan (gölgeli bölge) büyür — çarpışma teorisinde sıcaklık etkisinin görsel kanıtı. */
  function mbCurve(x, a){ return (x/(a*a)) * Math.exp(1 - x/a); }

  function energyDistribution(canvas, opts){
    const o = Object.assign({ aLow:2.5, aHigh:4.5, ea:10, xMax:14, lowLabel:"Düşük Sıcaklık", highLabel:"Yüksek Sıcaklık" }, opts||{});
    const {ctx, w, h} = fitCanvas(canvas, o.height || 240);
    ctx.clearRect(0,0,w,h);
    const pad = {l:50, r:20, t:20, b:40};
    const plotW = w-pad.l-pad.r, plotH = h-pad.t-pad.b;

    const yMax = Math.max(mbCurve(o.aLow,o.aLow), mbCurve(o.aHigh,o.aHigh)) * 1.15;
    const X = x => pad.l + (x/o.xMax)*plotW;
    const Y = y => pad.t + plotH - (y/yMax)*plotH;

    const ink=css('--ink'), faint=css('--ink-faint'), border=css('--border');
    ctx.strokeStyle=ink; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(pad.l,pad.t-4); ctx.lineTo(pad.l,h-pad.b); ctx.lineTo(w-pad.r,h-pad.b); ctx.stroke();
    ctx.fillStyle=ink; ctx.font="600 12px "+getComputedStyle(document.body).fontFamily; ctx.textAlign="center";
    ctx.fillText(o.xLabel || "Kinetik Enerji", pad.l+plotW/2, h-10);
    ctx.save(); ctx.translate(14, pad.t+plotH/2); ctx.rotate(-Math.PI/2); ctx.fillText(o.yLabel || "Tanecik Sayısı", 0,0); ctx.restore();

    function pathFor(a, N){
      const pts = [];
      for(let i=0;i<=N;i++){ const x=o.xMax*i/N; pts.push([X(x), Y(mbCurve(x,a))]); }
      return pts;
    }

    function drawShaded(a, color, alpha){
      const pts = pathFor(a, 80).filter(p=>true);
      ctx.beginPath();
      ctx.moveTo(X(o.ea), h-pad.b);
      pts.forEach(([px,py])=>{ if(px>=X(o.ea)) ctx.lineTo(px,py); });
      ctx.lineTo(X(o.xMax), h-pad.b);
      ctx.closePath();
      ctx.fillStyle = color; ctx.globalAlpha = alpha; ctx.fill(); ctx.globalAlpha = 1;
    }

    drawShaded(o.aLow, css('--endo'), .35);
    drawShaded(o.aHigh, css('--exo'), .35);

    function stroke(a, color, dashed){
      const pts = pathFor(a, 80);
      ctx.beginPath();
      pts.forEach(([px,py],i)=> i===0? ctx.moveTo(px,py) : ctx.lineTo(px,py));
      ctx.strokeStyle = color; ctx.lineWidth = 2.4;
      if(dashed) ctx.setLineDash([6,4]);
      ctx.stroke(); ctx.setLineDash([]);
    }
    stroke(o.aLow, css('--endo'), false);
    stroke(o.aHigh, css('--exo'), true);

    // Ea çizgisi
    ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.setLineDash([3,3]);
    ctx.beginPath(); ctx.moveTo(X(o.ea), pad.t-4); ctx.lineTo(X(o.ea), h-pad.b); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = ink; ctx.font="700 12px "+getComputedStyle(document.body).fontFamily; ctx.textAlign="center";
    ctx.fillText("Ea", X(o.ea), pad.t-8);

    // etiketler
    ctx.textAlign="left"; ctx.font="700 11px "+getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = css('--endo'); ctx.fillText(o.lowLabel, pad.l+6, pad.t+10);
    ctx.fillStyle = css('--exo'); ctx.fillText(o.highLabel, pad.l+6, pad.t+26);
  }

  return { lineChart, barChart, peDiagram, energyDistribution, fitCanvas, css };
})();
