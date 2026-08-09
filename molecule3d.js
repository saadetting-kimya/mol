/* ==========================================================================
   Molecule3D — kütüphanesiz, saf CSS 3D transform tabanlı topak-çubuk
   (ball-and-stick) molekül görüntüleyici. Parmak/mouse ile sürükleyip
   döndürülebilir. Akıllı tahta ve dokunmatik ekranlarla uyumludur.
   ========================================================================== */

const Mol3D = (function(){

  const BL = 52; // temel bağ uzunluğu (px)

  function tetra(){
    const v = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
    return v.map(([x,y,z])=>{
      const n = Math.sqrt(x*x+y*y+z*z);
      return [x/n*BL, y/n*BL, z/n*BL];
    });
  }

  const MOLECULES = {
    CH4:{
      label:"Metan (CH₄)",
      atoms:[
        {el:"C", x:0,y:0,z:0},
        ...tetra().map(p=>({el:"H", x:p[0],y:p[1],z:p[2]}))
      ],
      bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],
    },
    H2O:{
      label:"Su (H₂O)",
      atoms:(()=>{
        const half = 104.5/2 * Math.PI/180;
        return [
          {el:"O", x:0,y:-14,z:0},
          {el:"H", x:-Math.sin(half)*BL, y:-14+Math.cos(half)*BL, z:0},
          {el:"H", x: Math.sin(half)*BL, y:-14+Math.cos(half)*BL, z:0},
        ];
      })(),
      bonds:[[0,1,1],[0,2,1]],
    },
    CO2:{
      label:"Karbondioksit (CO₂)",
      atoms:[
        {el:"O", x:-70,y:0,z:0},
        {el:"C", x:0,y:0,z:0},
        {el:"O", x:70,y:0,z:0},
      ],
      bonds:[[0,1,2],[1,2,2]],
    },
    H2:{ label:"Hidrojen (H₂)", atoms:[{el:"H",x:-22,y:0,z:0},{el:"H",x:22,y:0,z:0}], bonds:[[0,1,1]] },
    O2:{ label:"Oksijen (O₂)", atoms:[{el:"O",x:-32,y:0,z:0},{el:"O",x:32,y:0,z:0}], bonds:[[0,1,2]] },
    N2:{ label:"Azot (N₂)", atoms:[{el:"N",x:-27,y:0,z:0},{el:"N",x:27,y:0,z:0}], bonds:[[0,1,3]] },
    Cl2:{ label:"Klor (Cl₂)", atoms:[{el:"Cl",x:-38,y:0,z:0},{el:"Cl",x:38,y:0,z:0}], bonds:[[0,1,1]] },
    HCl:{ label:"Hidrojen klorür (HCl)", atoms:[{el:"H",x:-28,y:0,z:0},{el:"Cl",x:28,y:0,z:0}], bonds:[[0,1,1]] },
    NH3:{
      label:"Amonyak (NH₃)",
      atoms:(()=>{
        const angle = 106.8 * Math.PI/180; // H–N–H bağ açısı
        const alpha = Math.acos(Math.sqrt((Math.cos(angle)+0.5)/1.5)); // simetri ekseninden sapma
        const r = BL*Math.sin(alpha), dy = -BL*Math.cos(alpha);
        const hs = [0,1,2].map(k=>{
          const phi = k*2*Math.PI/3;
          return {el:"H", x:r*Math.cos(phi), y:dy, z:r*Math.sin(phi)};
        });
        return [{el:"N", x:0,y:0,z:0}, ...hs];
      })(),
      bonds:[[0,1,1],[0,2,1],[0,3,1]],
    },
    NaCl:{
      label:"Sodyum Klorür (NaCl) — iyonik kristal (örgü)",
      lattice:true,
      atoms:(()=>{
        const sp = 40; // Na/Cl iyonları arası uzaklık — molekül değil, örgüdeki en yakın komşu mesafesi
        const atoms = [];
        for(let i=0;i<3;i++) for(let j=0;j<3;j++) for(let k=0;k<2;k++){
          atoms.push({
            el: (i+j+k)%2===0 ? "Na+" : "Cl-",
            x:(i-1)*sp, y:(j-1)*sp, z:(k-0.5)*sp,
            idx:{i,j,k},
          });
        }
        return atoms;
      })(),
      bonds:(()=>{
        // örgüdeki en yakın komşuları (x, y, z eksenlerinde bir adım ötesi) ince çubuklarla bağla
        const idxOf = (i,j,k)=> i*6 + j*2 + k; // atoms diziliş sırasıyla birebir (i,j,k döngü sırası)
        const bonds = [];
        for(let i=0;i<3;i++) for(let j=0;j<3;j++) for(let k=0;k<2;k++){
          if(i<2) bonds.push([idxOf(i,j,k), idxOf(i+1,j,k), 1]);
          if(j<2) bonds.push([idxOf(i,j,k), idxOf(i,j+1,k), 1]);
          if(k<1) bonds.push([idxOf(i,j,k), idxOf(i,j,k+1), 1]);
        }
        return bonds;
      })(),
    },
  };

  function build(container, key){
    const mol = MOLECULES[key];
    if(!mol){ container.textContent = "Molekül bulunamadı: "+key; return; }
    container.innerHTML = "";
    container.classList.add("mol-stage");

    const world = document.createElement("div");
    world.className = "mol-world";
    world.style.position = "absolute";
    world.style.left = "50%"; world.style.top = "50%";
    container.appendChild(world);

    mol.bonds.forEach(([ai,bi,order])=>{
      const a = mol.atoms[ai], b = mol.atoms[bi];
      const dx=b.x-a.x, dy=b.y-a.y, dz=b.z-a.z;
      const len = Math.sqrt(dx*dx+dy*dy+dz*dz);
      const ux=dx/len, uy=dy/len, uz=dz/len;
      const beta = Math.asin(-uz);
      const cosb = Math.cos(beta);
      const gamma = Math.atan2(uy, ux);
      const midX=(a.x+b.x)/2, midY=(a.y+b.y)/2, midZ=(a.z+b.z)/2;
      const n = order||1;
      for(let k=0;k<n;k++){
        const bond = document.createElement("div");
        bond.className = "mol-bond"+(mol.lattice?" lattice":"");
        const thick = mol.lattice ? 2.5 : 6;
        const offset = n>1 ? (k-(n-1)/2)*(thick+3) : 0;
        bond.style.width = len+"px";
        bond.style.height = thick+"px";
        bond.style.left = "50%"; bond.style.top = "50%";
        bond.style.marginLeft = (-len/2)+"px"; bond.style.marginTop = (-thick/2 + offset)+"px";
        bond.style.transform = `translate3d(${midX}px,${midY}px,${midZ}px) rotateZ(${gamma}rad) rotateY(${beta}rad)`;
        world.appendChild(bond);
      }
    });

    mol.atoms.forEach(atom=>{
      const style = ATOM_STYLE[atom.el] || {color:"#999", r:16, label:atom.el};
      const div = document.createElement("div");
      div.className = "mol-atom";
      div.style.width = div.style.height = (style.r*2)+"px";
      div.style.left = "50%"; div.style.top = "50%";
      div.style.marginLeft = (-style.r)+"px"; div.style.marginTop = (-style.r)+"px";
      div.style.background = `radial-gradient(circle at 35% 30%, ${lighten(style.color)}, ${style.color})`;
      div.style.transform = `translate3d(${atom.x}px,${atom.y}px,${atom.z}px)`;
      div.textContent = style.label;
      div.style.color = style.tcolor || "#fff";
      world.appendChild(div);
    });

    const hint = document.createElement("div");
    hint.className = "mol-hint";
    hint.textContent = "🖱️ / 👆 sürükle, döndür";
    container.appendChild(hint);

    const label = document.createElement("div");
    label.className = "mol-hint";
    label.style.left="10px"; label.style.right="auto"; label.style.fontWeight="700";
    label.textContent = mol.label;
    container.appendChild(label);

    attachDrag(container, world);
  }

  function lighten(hex){
    try{
      const n = parseInt(hex.slice(1),16);
      const r = Math.min(255, ((n>>16)&255)+70);
      const g = Math.min(255, ((n>>8)&255)+70);
      const b = Math.min(255, (n&255)+70);
      return `rgb(${r},${g},${b})`;
    }catch(e){ return hex; }
  }

  function attachDrag(container, world){
    let rx = -18, ry = 25, dragging=false, lastX=0, lastY=0, autoTimer=null, autoRot=0.15, autoT=0;

    function apply(){ world.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; }
    apply();

    function startAuto(){
      stopAuto();
      /* Yalnızca Y ekseninde değil X ekseninde de hafif salınım: iki atomlu (doğrusal)
         moleküllerde bile derinlik/perspektif her an belirgin olsun, düz/2B görünmesin. */
      autoTimer = setInterval(()=>{
        ry += autoRot; autoT += 0.012;
        rx = -18 + Math.sin(autoT)*14;
        apply();
      }, 30);
    }
    function stopAuto(){ if(autoTimer){ clearInterval(autoTimer); autoTimer=null; } }

    container.addEventListener("pointerdown", e=>{
      dragging = true; lastX=e.clientX; lastY=e.clientY;
      container.setPointerCapture(e.pointerId);
      stopAuto();
    });
    container.addEventListener("pointermove", e=>{
      if(!dragging) return;
      const dx = e.clientX-lastX, dy = e.clientY-lastY;
      lastX=e.clientX; lastY=e.clientY;
      ry += dx*0.5; rx -= dy*0.5;
      rx = Math.max(-85, Math.min(85, rx));
      apply();
    });
    function endDrag(){ if(!dragging) return; dragging=false; startAuto(); }
    container.addEventListener("pointerup", endDrag);
    container.addEventListener("pointerleave", endDrag);
    container.addEventListener("pointercancel", endDrag);

    startAuto();
  }

  return { render: build, list: Object.keys(MOLECULES) };
})();
