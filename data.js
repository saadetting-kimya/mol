/* ==========================================================================
   Kimya 10 · Kimyasal Tepkimeler — Müfredat verisi ve kavram sözlüğü
   Kaynak: Türkiye Yüzyılı Maarif Modeli, 10. Sınıf Kimya Dersi Öğretim
   Programı — "Kimyasal Tepkimeler" alt teması (KİM.10.1.1 – KİM.10.1.7).
   Gaz kazanımları (KİM.10.1.8-11) bu uygulamanın kapsamı dışındadır.
   ========================================================================== */

const MODULES = [
  {
    id:"m1", theme:"degisim", num:1,
    title:"Kimyasal Değişimlere İlişkin Kanıtları Belirleme",
    shortTitle:"Değişim Göstergeleri",
    code:"KİM.10.1.1",
    outcome:"Kimyasal değişimlere ilişkin kanıtları belirlemeye yönelik bilimsel gözlem yapabilme",
    skill:"Bilimsel Gözlem Yapma",
    blurb:"Bir olay kimyasal mı? Isı, ışık, gaz, renk ve çökelek ipuçlarını sanal deneyle yakala.",
  },
  {
    id:"m2", theme:"degisim", num:2,
    title:"Kimyasal Tepkimelerin Oluşumunu Açıklayan Bilimsel Model",
    shortTitle:"Tepkime Oluşum Modeli",
    code:"KİM.10.1.2",
    outcome:"Kimyasal tepkimelerin oluşumunu açıklamak için bilimsel model oluşturabilme",
    skill:"Bilimsel Model Oluşturma",
    blurb:"Tepkime öncesi ve sonrasında tanecikler nasıl yeniden diziliyor? Modelini kur, kanıtla sına.",
  },
  {
    id:"m3", theme:"degisim", num:3,
    title:"Kimyasal Tepkime Türlerinin Oluşum Sürecine İlişkin Gözlem",
    shortTitle:"Tepkime Türleri",
    code:"KİM.10.1.3",
    outcome:"Kimyasal tepkime türlerinin oluşum sürecine ilişkin bilimsel gözlem yapabilme",
    skill:"Bilimsel Gözlem Yapma",
    blurb:"Çökelme, redoks, asit-baz... 3 istasyonlu sanal deneyle tepkime türünü ayırt et.",
  },
  {
    id:"m4", theme:"mol", num:4,
    title:"Mol Kavramına İlişkin Operasyonel Tanımlama",
    shortTitle:"Mol Kavramı",
    code:"KİM.10.1.4",
    outcome:"Mol kavramına ilişkin operasyonel tanımlama yapabilme",
    skill:"Operasyonel Tanımlama Yapma",
    blurb:"Mercimek mi, pirinç mi? Tartarak saymanın kimyadaki karşılığını keşfet: mol.",
  },
  {
    id:"m5", theme:"mol", num:5,
    title:"Saf Maddelerin Ölçülebilir Özellikleri Arasındaki İlişkiler",
    shortTitle:"Kütle-Mol-Tanecik İlişkisi",
    code:"KİM.10.1.5",
    outcome:"Saf maddelerin ölçülebilir özellikleri arasındaki ilişkileri belirlemeye yönelik tümdengelimsel akıl yürütebilme",
    skill:"Tümdengelimsel Akıl Yürütme",
    blurb:"Bir metalin, bir sıvının, bir gazın 1 molü kaç tanecik, kaç gram? Hipotezini kur, test et.",
  },
  {
    id:"m6", theme:"hesaplama", num:6,
    title:"Tepkime Denklemlerindeki Tanecik Sayısı Tutarsızlığını Giderme",
    shortTitle:"Denklem Denkleştirme",
    code:"KİM.10.1.6",
    outcome:"Kimyasal tepkime denklemlerinde tanecik sayılarının tutarsızlıklarına ilişkin çelişkiyi giderebilme",
    skill:"Çelişkiyi Giderme",
    blurb:"Tepkime denkleminde atom sayıları tutmuyor mu? Çelişkiyi gider, denklemi denkleştir.",
  },
  {
    id:"m7", theme:"hesaplama", num:7,
    title:"Kimyasal Tepkimelerde Stokiyometrik İlişkiler",
    shortTitle:"Stokiyometri",
    code:"KİM.10.1.7",
    outcome:"Kimyasal tepkimelerde stokiyometrik ilişkilere yönelik tümdengelimsel akıl yürütebilme",
    skill:"Tümdengelimsel Akıl Yürütme",
    blurb:"Denkleştirilmiş bir denklemden yola çıkarak istediğin ürünün miktarını hesapla.",
  },
];

const THEMES = {
  degisim:{ name:"Kimyasal Değişim ve Tepkimeler", color:"var(--brand)", desc:"Kimyasal değişimin göstergeleri, tepkime oluşum modeli ve tepkime türleri" },
  mol:{ name:"Mol Kavramı", color:"var(--brand-2)", desc:"Mol kavramının operasyonel tanımı ve kütle-mol-tanecik sayısı ilişkileri" },
  hesaplama:{ name:"Kimyasal Hesaplamalar", color:"var(--brand-3)", desc:"Tepkime denklemlerinin denkleştirilmesi ve stokiyometrik hesaplamalar" },
};

const GLOSSARY = [
  {t:"Fiziksel Değişim", d:"Maddenin türünün değişmediği, sadece hâlinin veya görünümünün değiştiği olay (erime, çözünme gibi)."},
  {t:"Kimyasal Değişim", d:"Tepkenlerin yeni maddelere (ürünlere) dönüştüğü, tanecik düzeyinde yeniden düzenlenmenin yaşandığı olay."},
  {t:"Kimyasal Değişimin Göstergeleri", d:"Bir olayın kimyasal olabileceğine işaret eden gözlemlenebilir ipuçları: enerji değişimi (sıcaklık değişimi veya ışık oluşumu), gaz çıkışı, renk değişimi, yeni bir katının (çökelek) oluşumu."},
  {t:"Alt Mikro Seviye", d:"Maddenin atom/molekül/iyon gibi gözle görülmeyen tanecik düzeyindeki davranışını tanımlayan ölçek; makroskobik (gözle görülen) ve sembolik (denklem) seviyelerin tamamlayıcısıdır."},
  {t:"Çökelme Tepkimesi", d:"Sulu çözeltideki iki iyonun birleşip suda çözünmeyen katı bir ürün (çökelek) oluşturduğu tepkime türü; çoğunlukla çift yönlü yer değiştirme tepkimesidir."},
  {t:"İndirgenme-Yükseltgenme (Redoks) Tepkimesi", d:"Taneciklerin arasında elektron alışverişi ile gerçekleşen tepkime türü; bazıları aynı zamanda tekli yer değiştirme tepkimesidir."},
  {t:"Asit-Baz Tepkimesi", d:"Bir asit ile bir bazın tepkimeye girip tuz ve genellikle su oluşturduğu nötralleşme tepkimesi türü."},
  {t:"Çift Yönlü Yer Değiştirme Tepkimesi", d:"İki bileşiğin katyon ve anyonlarının yer değiştirerek iki yeni bileşik oluşturduğu tepkime (AB + CD → AD + CB)."},
  {t:"Tekli Yer Değiştirme Tepkimesi", d:"Bir elementin, bir bileşikteki başka bir elementin yerini aldığı tepkime (A + BC → AC + B); bazı redoks tepkimeleri bu türdendir."},
  {t:"Mol", d:"Tanecik sayısını ifade etmek için kullanılan, düzine gibi bir sayma birimi: 1 mol = 6,02×10²³ tanecik (Avogadro sayısı)."},
  {t:"Avogadro Sayısı (Nₐ)", d:"1 moldeki tanecik sayısı: 6,02×10²³. Hangi maddeye ait olursa olsun sabittir."},
  {t:"Mol Kütlesi (M)", d:"1 mol maddenin gram cinsinden kütlesi (g/mol). Değeri maddeden maddeye değişir."},
  {t:"İzotop Atom", d:"Aynı elementin, proton sayısı aynı fakat nötron sayısı (dolayısıyla kütle numarası) farklı atomları."},
  {t:"Ortalama Atom Kütlesi", d:"Bir elementin doğada bulunan izotoplarının, bolluk oranlarına göre ağırlıklandırılmış kütle ortalaması."},
  {t:"Atomik Kütle Birimi (akb / u)", d:"Atom ve molekül kütlelerini ifade etmek için kullanılan, karbon-12 izotopunun kütlesinin 1/12'si büyüklüğündeki birim."},
  {t:"Formül Birimi", d:"İyonik bileşiklerde molekül yerine kullanılan, bileşiğin en küçük yinelenen iyon birleşimini ifade eden terim (örn. 1 formül birimi NaCl = 1 Na⁺ + 1 Cl⁻)."},
  {t:"Kütlenin Korunumu Kanunu", d:"Kimyasal bir tepkimede tepkenlerin toplam kütlesi, ürünlerin toplam kütlesine eşittir; atomlar yoktan var olmaz, var olan yok olmaz."},
  {t:"Katsayı", d:"Denkleştirilmiş bir tepkime denkleminde formülün önüne yazılan, o taneciğin kaç birim (mol) katıldığını gösteren sayı."},
  {t:"Tepkime Denklemi", d:"Bir kimyasal tepkimenin tepken ve ürünlerini kimyasal formüllerle ve katsayılarla gösteren sembolik ifade."},
  {t:"Stokiyometri", d:"Denkleştirilmiş bir tepkime denklemindeki katsayılardan yola çıkarak tepken ve ürünlerin mol, kütle veya tanecik sayısı arasındaki ilişkileri hesaplama."},
  {t:"Sınırlayıcı Bileşen (Ayıraç)", d:"Bir tepkimede önce tükenerek tepkimenin durmasına ve oluşacak ürün miktarını sınırlamasına neden olan tepken."},
  {t:"Yüzde Verim", d:"Deneysel olarak elde edilen ürün miktarının, teorik (hesaplanan) ürün miktarına oranının yüzde olarak ifadesi."},
];

/* Basit atom renk/kısaltma tablosu — molecule3d.js için */
const ATOM_STYLE = {
  H:{color:"#dfe6ee", r:14, label:"H", tcolor:"#12211d"},
  C:{color:"#3b3f45", r:22, label:"C"},
  O:{color:"#d64545", r:20, label:"O"},
  N:{color:"#2f6fed", r:20, label:"N"},
  Cl:{color:"#3fae4e", r:22, label:"Cl"},
  "Na+":{color:"#a78bfa", r:20, label:"Na⁺"},
  "Cl-":{color:"#34d399", r:22, label:"Cl⁻", tcolor:"#0b2b20"},
};

/* Modül 4/5 — mol hesap makinesi ve tanecik-kütle örnekleri (eski mol uygulamasından genişletilerek taşındı) */
const MOLAR_SUBSTANCES = {
  Fe:   {ad:"demir",        M:56,   tur:"atom",         atom:1, color:"#f97316", ornek:"çivi", mol3d:null},
  C:    {ad:"karbon",       M:12,   tur:"atom",         atom:1, color:"#94a3b8", ornek:"kurşun kalem ucu", mol3d:null},
  H2O:  {ad:"su",           M:18,   tur:"molekül",      atom:3, color:"#60a5fa", ornek:"su", mol3d:"H2O",
         parca:[["H",2],["O",1]]},
  CO2:  {ad:"karbondioksit",M:44,   tur:"molekül",      atom:3, color:"#f472b6", ornek:"soluk verdiğimiz gaz", mol3d:"CO2",
         parca:[["C",1],["O",2]]},
  NaCl: {ad:"yemek tuzu",   M:58.5, tur:"formül birimi",atom:2, color:"#e2e8f0", ornek:"tuz", mol3d:"NaCl",
         iyon:[["Na⁺",1],["Cl⁻",1]]},
};

/* Modül 4 — tartma (mercimek/pirinç/nohut) simülatörü verisi: ortalama tane kütlesi (g) */
const GRAIN_TYPES = {
  mercimek:{ ad:"mercimek", teKutle:0.06, color:"#d97706" },
  pirinc:  { ad:"pirinç",   teKutle:0.022, color:"#f5f0dc" },
  nohut:   { ad:"nohut",    teKutle:0.33, color:"#e8c98a" },
};

/* Modül 3 — tepkime türü istasyonları (metinde geçen somut örnekler) */
const REACTION_STATIONS = {
  cokelme:{
    label:"Çökelme", key:"cokelme",
    eqn:"AgNO₃(suda) + NaCl(suda) → AgCl(katı)↓ + NaNO₃(suda)",
    desc:"Gümüş nitrat çözeltisi ile sofra tuzu çözeltisi karıştırılır. Suda çözünmeyen beyaz gümüş klorür katısı hemen oluşur ve dibe çöker.",
    scene:{vessel:"beaker", dualPour:true,
      pourA:{label:"AgNO₃", color:"rgba(226,232,240,.55)"}, pourB:{label:"NaCl", color:"rgba(191,223,255,.45)"},
      precipitate:true, precipColor:"#eef1f4", colorTo:"rgba(210,222,236,.55)",
      caption:"İki kaptaki AgNO₃ ve NaCl çözeltileri birleştirilince, karışan sıvının içinde belirgin beyaz AgCl çökeleği anında oluşur ve kabın dibinde birikir."},
  },
  redoks:{
    label:"İndirgenme-Yükseltgenme", key:"redoks",
    eqn:"Zn(katı) + 2HCl(suda) → ZnCl₂(suda) + H₂(gaz)↑",
    desc:"Çinko parçası seyreltik hidroklorik asit içine atılır. Çinko yüzeyinde hızla gaz kabarcıkları (H₂) oluşur; çözelti ılınır.",
    scene:{vessel:"beaker", bubbles:true, bubbleRate:70, bubbleOpts:{minSize:6,sizeRange:9,spread:70}, heatFX:false, colorFrom:"rgba(191,223,255,.4)", caption:"Zn + HCl tepkimesinde çinko yüzeyinde gözle görülür hidrojen gazı kabarcıkları oluşur."},
  },
  asitbaz:{
    label:"Asit-Baz", key:"asitbaz",
    eqn:"HCl(suda) + NaOH(suda) → NaCl(suda) + H₂O(sıvı)",
    desc:"Kuvvetli bir asit (HCl) ile kuvvetli bir baz (NaOH) çözeltisi karıştırılır. İndikatör rengi değişir, çözelti ılınır; tuz ve su oluşur.",
    scene:{vessel:"beaker", heatFX:true, colorFrom:"rgba(255,214,153,.5)", colorTo:"rgba(255,214,153,.15)", caption:"HCl + NaOH nötralleşme tepkimesinde indikatör rengi değişir ve çözelti hafifçe ısınır."},
  },
};

/* Modül 6 — denkleştirme alıştırma seti (formül: {sym, count}) */
const BALANCE_SET = [
  {id:"b1", left:[{f:"Fe",atoms:{Fe:1}},{f:"O₂",atoms:{O:2}}], right:[{f:"Fe₂O₃",atoms:{Fe:2,O:3}}],
    answer:{left:[4,3], right:[2]}, note:"Önce Fe'yi, sonra O'yu eşitle: 4Fe + 3O₂ → 2Fe₂O₃."},
  {id:"b2", left:[{f:"H₂",atoms:{H:2}},{f:"O₂",atoms:{O:2}}], right:[{f:"H₂O",atoms:{H:2,O:1}}],
    answer:{left:[2,1], right:[2]}, note:"2H₂ + O₂ → 2H₂O."},
  {id:"b3", left:[{f:"N₂",atoms:{N:2}},{f:"H₂",atoms:{H:2}}], right:[{f:"NH₃",atoms:{N:1,H:3}}],
    answer:{left:[1,3], right:[2]}, note:"N₂ + 3H₂ → 2NH₃ (Haber prosesi)."},
  {id:"b4", left:[{f:"CH₄",atoms:{C:1,H:4}},{f:"O₂",atoms:{O:2}}], right:[{f:"CO₂",atoms:{C:1,O:2}},{f:"H₂O",atoms:{H:2,O:1}}],
    answer:{left:[1,2], right:[1,2]}, note:"Önce C, sonra H, en son O'yu eşitle: CH₄ + 2O₂ → CO₂ + 2H₂O."},
  {id:"b5", left:[{f:"Al",atoms:{Al:1}},{f:"O₂",atoms:{O:2}}], right:[{f:"Al₂O₃",atoms:{Al:2,O:3}}],
    answer:{left:[4,3], right:[2]}, note:"4Al + 3O₂ → 2Al₂O₃."},
  {id:"b6", left:[{f:"Na",atoms:{Na:1}},{f:"H₂O",atoms:{H:2,O:1}}], right:[{f:"NaOH",atoms:{Na:1,O:1,H:1}},{f:"H₂",atoms:{H:2}}],
    answer:{left:[2,2], right:[2,1]}, note:"2Na + 2H₂O → 2NaOH + H₂."},
];

/* Modül 7 — stokiyometri senaryoları */
const STOICH_SET = [
  {id:"s1", eqn:"N₂ + 3H₂ → 2NH₃", coeffs:{N2:1,H2:3,NH3:2}, M:{N2:28,H2:2,NH3:17},
    label:"Haber prosesiyle amonyak sentezi"},
  {id:"s2", eqn:"2Mg + O₂ → 2MgO", coeffs:{Mg:2,O2:1,MgO:2}, M:{Mg:24,O2:32,MgO:40},
    label:"Magnezyumun yanması"},
  {id:"s3", eqn:"CH₄ + 2O₂ → CO₂ + 2H₂O", coeffs:{CH4:1,O2:2,CO2:1,H2O:2}, M:{CH4:16,O2:32,CO2:44,H2O:18},
    label:"Doğal gazın (metan) yanması"},
];
