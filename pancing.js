// Memancing 3D: pilih peralatan, lontar, tengok bawah air, sentap, karau dengan drag, ukur, gambar, rekod.
import * as THREE from 'three';

// peluang ikut umpan [tiada, cacing, udang]; tarik/lari/lompat = gaya lawan; poin asas; harga = RC sekilo
const jenis = (nama, atas, bawah, corak, badan, min, maks, kg, peluang, [tarik,lari,lompat], poin, harga, gelagat, lagi={}) =>
  ({nama, atas, bawah, corak, badan, min, maks, kg, peluang, tarik, lari, lompat, poin, harga, gelagat, ...lagi});
export const IKAN = [
  jenis('Puyu','#3f4a22','#cfc58a','jalur',.5,10,23,.35,[30,24,8],[.6,.4,0],10,10,'Kecil tapi degil'),
  jenis('Tilapia','#56707a','#eee9cd','jalur',.46,18,36,1.4,[30,28,14],[.8,.6,0],20,8,'Sentakan pendek dan laju'),
  jenis('Lampam','#8f9aa0','#fbf8e6','sisik',.48,14,35,.9,[22,22,8],[.7,.8,0],20,9,'Lincah, lari sekejap-sekejap'),
  jenis('Keli','#2b2824','#c9b98a','licin',.26,25,55,2.2,[20,24,12],[1.15,.5,0],30,9,'Tarikan berat, suka menyelam',{panjang:true,misai:true}),
  jenis('Baung','#4a4f55','#d9d6c4','licin',.3,22,60,2.5,[10,16,18],[1,.8,0],45,16,'Degil di dasar',{misai:true}),
  jenis('Haruan','#2f3a1c','#d8d0a0','tompok',.25,30,65,3.2,[5,9,18],[1.1,.9,1],55,15,'Melompat. Lepaskan karau masa dia lompat',{panjang:true}),
  jenis('Patin','#44657f','#f4f7f9','licin',.34,30,70,4.5,[7,10,18],[1,1.5,0],60,14,'Larian panjang',{misai:true}),
  jenis('Jelawat','#6b6a3a','#f0dc9a','sisik',.38,30,70,5,[3,6,10],[1.2,1,.2],75,22,'Kuat dan sabar'),
  jenis('Sebarau','#57702f','#efe7b4','jalur',.34,25,60,3,[2,3,14],[1.1,1.2,.8],90,24,'Laju dan suka melompat'),
  jenis('Toman','#1d2b33','#9fb0ad','tompok',.27,40,90,7,[1,2,8],[1.4,1,.6],130,20,'Pemangsa garang',{panjang:true}),
  jenis('Belida','#7d8288','#e8e6da','tompok',.55,35,80,4,[1,2,6],[1,1.3,.3],160,30,'Berpusing-pusing, susah dijangka',{panjang:true}),
  jenis('Kelah','#8a5a12','#f8e3a0','sisik',.4,35,80,6.5,[.4,1,6],[1.35,1.3,.6],250,60,'Raja sungai: lari dan melompat')];
export const nilaiIkan = ({nama,cm,kg}, bintang=2) => { const j = IKAN.find(j => j.nama===nama) ?? IKAN[0];
  return {poin: Math.round(j.poin*(.5+cm/j.maks)*(1+(bintang-1)*.25)), rc: Math.max(1, Math.round(kg*j.harga))}; };
const JORAN = [{id:'pinjam', nama:'Joran pinjam', tahan:1, warna:0xc9a85a}, {id:'buluh', nama:'Joran buluh', tahan:.85, warna:0x8fae4a}, {id:'karbon', nama:'Joran karbon', tahan:.65, warna:0x2b333b, harga:200}];
const KEKILI = [{id:'biasa', nama:'Kekili biasa', laju:1}, {id:'laju', nama:'Kekili laju', laju:1.35, harga:150}];
const UMPAN = [{id:null, nama:'Tanpa umpan'}, {id:'umpan', nama:'Cacing'}, {id:'udang', nama:'Udang'}];

export function buatPancing({renderer, model, bahanAir, pokok, kedai}){
  const scene = new THREE.Scene(), langit = new THREE.Color(0x9bd3ee), dalam = new THREE.Color(0x0f5a66);
  scene.background = langit.clone(); scene.fog = new THREE.Fog(0x9bd3ee, 28, 75);
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 200);
  scene.add(new THREE.HemisphereLight(0xe4f6ff, 0x5f8438, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0cf, 2.2); sun.position.set(6,14,8); sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12}); sun.shadow.mapSize.set(1024,1024); scene.add(sun);

  const mats = {};
  const mat = c => mats[c] ??= new THREE.MeshStandardMaterial({color:c, roughness:.85, flatShading:true});
  function mesh(geo,c,x=0,y=0,z=0,ibu=scene){ const m = new THREE.Mesh(geo, mat(c)); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; ibu.add(m); return m; }
  const box = (w,h,d,c,x,y,z,ibu) => mesh(new THREE.BoxGeometry(w,h,d), c, x,y,z, ibu);

  // ---- pemandangan atas: sungai, jeti, tebing seberang ----
  const air = new THREE.Mesh(new THREE.PlaneGeometry(120,70).rotateX(-Math.PI/2), bahanAir);
  const uv = air.geometry.attributes.uv; for (let i=0;i<uv.count;i++) uv.setXY(i,.5,0);
  air.position.z = 22; scene.add(air);
  for (let z=-6; z<=1.4; z+=.52) box(3.6,.18,.46, (z/.52&1)?0x9a6437:0x8a5a32, 0,.55,z);
  for (const x of [-1.7,1.7]) for (const z of [-4,-1.5,1.2]) mesh(new THREE.CylinderGeometry(.16,.16,1.6,8), 0x6b3f24, x,.3,z);
  box(60,.8,14, 0x86bf4b, 0,0,-12); box(60,.3,1.4, 0xdcc188, 0,.05,-4.9);
  box(80,1,12, 0x6fa83c, 0,.1,30); box(80,.4,1.6, 0xdcc188, 0,.25,23.6);
  const daun = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.95, flatShading:true});
  for (let i=0;i<46;i++){
    const m = new THREE.Mesh(pokok[i%3], daun), jauh = i<32;
    m.position.set(jauh ? -36+i*2.4 : -16+(i-32)*2.5 + ((i>38)?3:0), .4, jauh ? 25+(i*7%9) : -8-(i*5%6));
    m.rotation.y = i; m.scale.setScalar(.7+(i*13%7)/10); if (Math.abs(m.position.x)>3 || jauh) scene.add(m);
  }
  const perahu = new THREE.Group(); perahu.position.set(-4.2,.1,1); perahu.rotation.y = .25; scene.add(perahu);
  box(1.3,.45,3.2, 0x2d7fc1, 0,.2,0, perahu); box(1,.1,2.6, 0x8a5530, 0,.45,0, perahu);
  box(.45,.4,.45, 0xa8823f, 1.1,.85,.4);

  // ---- dunia bawah air (diletak jauh di bawah) ----
  const DASAR = -30;
  const bawah = new THREE.Group(); bawah.position.y = DASAR; scene.add(bawah);
  box(40,1,24, 0xb79a62, 0,-3.6,-2, bawah);
  for (let i=0;i<34;i++){ const r = mesh(new THREE.DodecahedronGeometry(.2+(i*7%9)/11,0), i%2?0x6f7468:0x8a8d7c, -12+(i*47%240)/10, -3, -7+(i*29%90)/10, bawah); r.scale.y = .6; }
  const rumpai = [...Array(46)].map((_,i) => { const g = new THREE.Group(); g.position.set(-11+(i*53%220)/10, -3.1, -6+(i*31%70)/10); bawah.add(g);
    const t = .6+(i*11%14)/10; mesh(new THREE.ConeGeometry(.09,t,4), i%3?0x3f8f4a:0x6fae3a, 0,t/2,0, g); return g; });
  const gelembung = [...Array(50)].map((_,i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.02+(i%4)*.012,6,5), new THREE.MeshBasicMaterial({color:0xcdeff8, transparent:true, opacity:.55})); m.position.set(-8+(i*37%160)/10, -3+(i*23%60)/10, -4+(i*17%60)/10); bawah.add(m); return m; });
  const sinar = [...Array(7)].map((_,i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.7+(i%3)*.5, 9), new THREE.MeshBasicMaterial({color:0xbfeee8, transparent:true, opacity:.07, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending})); m.position.set(-9+i*3, 1, -3-(i%2)*2); m.rotation.z = .35; bawah.add(m); return m; });
  const mataKail = new THREE.Group(); bawah.add(mataKail);
  mesh(new THREE.TorusGeometry(.14,.022,6,14,Math.PI*1.4), 0xd9dee2, 0,0,0, mataKail).rotation.z = Math.PI*.8;
  const cacing = mesh(new THREE.TorusKnotGeometry(.09,.032,40,6,2,3), 0xc9645a, 0,-.1,0, mataKail);
  const udang = mesh(new THREE.TorusGeometry(.12,.05,6,12,Math.PI*1.2), 0xf4a27d, 0,-.1,0, mataKail);
  const taliBawah = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({color:0xe8ffff, transparent:true, opacity:.7}));
  taliBawah.frustumCulled = false; bawah.add(taliBawah);

  // ---- model ikan: badan dibentuk, kulit dilukis (belakang gelap, perut cerah, sisik/corak) ----
  const kulit = {};
  function lukisKulit(j){
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = c.getContext('2d');
    const g = t.createLinearGradient(0,0,0,256); g.addColorStop(.12,j.atas); g.addColorStop(.52,j.atas); g.addColorStop(.72,j.bawah); g.addColorStop(1,j.bawah);
    t.fillStyle = g; t.fillRect(0,0,512,256);
    if (j.corak==='jalur'){ t.fillStyle = '#1d2a2f55'; for (let x=20;x<512;x+=62) t.fillRect(x,20,18,140); }
    if (j.corak==='tompok'){ t.fillStyle = '#10140888'; for (let i=0;i<70;i++){ t.beginPath(); t.ellipse((i*97)%512, 40+(i*53)%130, 8+i%14, 6+i%9, i, 0, 7); t.fill(); } }
    if (j.corak!=='licin'){
      const s = j.corak==='sisik' ? 26 : 17; t.lineWidth = 2;
      for (let y=20,b=0;y<236;y+=s*.62,b++) for (let x=(b%2)*s/2;x<512;x+=s){
        t.strokeStyle = '#0000003a'; t.beginPath(); t.arc(x,y,s*.52,-1.2,1.2); t.stroke(); t.strokeStyle = '#ffffff30'; t.beginPath(); t.arc(x-3,y,s*.52,-1,1); t.stroke(); }
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
  }
  const sirip = (titik, warna, ibu) => { const s = new THREE.Shape(titik.map(p => new THREE.Vector2(...p)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({color:warna, roughness:.7, side:THREE.DoubleSide, transparent:true, opacity:.92})); m.castShadow = true; ibu.add(m); return m; };
  function buatIkan(j){
    const g = new THREE.Group();                                   // panjang lebih kurang 2 unit, kepala di +x
    const geo = new THREE.SphereGeometry(1,48,32), p = geo.attributes.position, u = geo.attributes.uv;
    const tinggi = j.badan;
    for (let i=0;i<p.count;i++){
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const tirus = x<0 ? 1-Math.pow(-x,1.6)*.78 : 1-Math.pow(x,3)*.3;        // ekor tirus, kepala tumpul
      const lebar = j.panjang && x>.3 ? 1.35 : 1;
      p.setXYZ(i, x, y*tinggi*tirus*(y<0?1.08:1), z*.2*tirus*lebar);
      u.setXY(i, x*.5+.5, y*.5+.5);                                          // kulit dipeta dari sisi
    }
    geo.computeVertexNormals();
    const badan = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: kulit[j.nama] ??= lukisKulit(j), roughness:.38, metalness:.15}));
    badan.castShadow = true; g.add(badan);
    const warna = new THREE.Color(j.atas).multiplyScalar(1.15);
    const ekor = new THREE.Group(); ekor.position.x = -.93; g.add(ekor);
    sirip(j.panjang ? [[.04,.07],[-.3,.22],[-.42,0],[-.3,-.22],[.04,-.07]] : [[.04,.07],[-.46,.36],[-.24,0],[-.46,-.36],[.04,-.07]], warna, ekor);
    const panjang = j.panjang;
    sirip(panjang ? [[.3,0],[.15,.14],[-.6,.11],[-.65,0]] : [[.25,0],[.02,.3],[-.2,.18],[-.35,0]], warna, g).position.y = tinggi*.88;
    sirip(panjang ? [[.1,0],[-.55,-.1],[-.62,0]] : [[-.15,0],[-.4,-.22],[-.5,0]], warna, g).position.y = -tinggi*.72;
    for (const s of [-1,1]){
      const d = sirip([[0,0],[-.32,-.06],[-.26,-.22],[-.04,-.08]], warna, g); d.position.set(.32,-tinggi*.3,.22*s); d.rotation.y = .5*s;
      mesh(new THREE.SphereGeometry(.07,12,10), 0xf2e6b0, .7,tinggi*.22,.135*s, g); mesh(new THREE.SphereGeometry(.04,10,8), 0x0c0f10, .72,tinggi*.22,.19*s, g);
      const ins = new THREE.Mesh(new THREE.TorusGeometry(tinggi*.55,.008,4,20,Math.PI*.9), mat(0x3a3428)); ins.position.set(.45,0,.19*s); ins.rotation.z = Math.PI*.55; g.add(ins);
      if (j.misai) for (const [dy,l] of [[.02,.55],[-.08,.4]]){ const m = box(j.nama==='Keli'?l:l*.6,.012,.012, 0x2a2622, .98,dy,.14*s, g); m.rotation.set(0,-.7*s,dy*3); }
    }
    g.userData.ekor = ekor; return g;
  }
  const kawan = [...Array(9)].map((_,i) => { const f = buatIkan(IKAN[0]); f.scale.setScalar(.14+(i%3)*.03); bawah.add(f); return f; });

  // ---- joran, tali, pelampung, riak ----
  const joran = [], ruas = []; let induk = new THREE.Group(); induk.position.set(.32,1.95,.35); induk.rotation.x = .95; scene.add(induk);
  const pangkalJoran = induk;
  for (let i=0;i<4;i++){
    ruas.push(mesh(new THREE.CylinderGeometry(.045-i*.008,.052-i*.008,.62,6), 0xc9a85a, 0,.31,0, induk));
    const sambung = new THREE.Group(); sambung.position.y = .62; induk.add(sambung); joran.push(sambung); induk = sambung;
  }
  mesh(new THREE.CylinderGeometry(.11,.11,.08,12), 0x8a8f94, .07,.18,0, pangkalJoran).rotation.z = Math.PI/2;
  const hujung = joran[3];
  const tali = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:12},()=>new THREE.Vector3())), new THREE.LineBasicMaterial({color:0xffffff}));
  tali.frustumCulled = false; scene.add(tali);
  const pelampung = new THREE.Group(); scene.add(pelampung);
  mesh(new THREE.SphereGeometry(.14,10,8), 0xd8402f, 0,.06,0, pelampung); mesh(new THREE.SphereGeometry(.1,10,8), 0xf7f3e8, 0,.19,0, pelampung);
  const riak = [...Array(10)].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.3,.38,24).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0, depthWrite:false})); m.userData.u = 9; scene.add(m); return m; });
  const titis = [...Array(40)].map(() => { const m = mesh(new THREE.IcosahedronGeometry(.07,0), 0xcdeff8); m.visible = false; return m; });
  let iRiak = 0, iTitis = 0;
  const beriak = (x,z,besar=1) => { const m = riak[iRiak++%riak.length]; m.position.set(x,.05,z); m.userData = {u:0, besar}; };
  const percik = (x,z,n=12) => { for (let i=0;i<n;i++){ const m = titis[iTitis++%titis.length]; m.visible = true; m.position.set(x,.1,z);
    m.userData.v = new THREE.Vector3((Math.random()-.5)*2.4, 2+Math.random()*3, (Math.random()-.5)*2.4); } beriak(x,z,2); };

  // ---- paparan butang ----
  const hud = document.createElement('div'); hud.id = 'hud'; hud.hidden = true; document.body.append(hud);
  const el = (tag, kelas, teks, ibu=hud) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks) e.textContent = teks; ibu.append(e); return e; };
  let info, kotak, butangPandang;
  function susun(teks){ hud.replaceChildren(); info = el('div','kad-atas',teks); kotak = el('div','bawah'); butangPandang = null; }
  const butang = (teks, f, ibu=kotak, kelas='besar') => { const b = el('button',kelas,teks,ibu); b.onclick = f; return b; };

  let fasa = null, masa = 0, selesai, watak, ikan, pembaris, tahan = false, data = {}, pandangan = 'atas';
  const sasar = new THREE.Vector3(.3,0,8), v = new THREE.Vector3(), v2 = new THREE.Vector3();
  const pandang = new THREE.Vector3(), lihat = new THREE.Vector3(), lihatKini = new THREE.Vector3();
  function kamera(x,y,z, tx,ty,tz){ pandang.set(x,y,z); lihat.set(tx,ty,tz); }
  function tukarPandang(p, terus=true){
    pandangan = p; const air_ = p==='bawah';
    if (air_) kamera(0,DASAR+.2,7.2, 0,DASAR-.5,0); else kamera(6.2,4.4,-4.6, 0,1.2,3.6);
    if (terus){ camera.position.copy(pandang); lihatKini.copy(lihat); }
    scene.background.copy(air_?dalam:langit); scene.fog.color.copy(scene.background); scene.fog.near = air_?4:28; scene.fog.far = air_?19:75;
    if (butangPandang) butangPandang.textContent = air_ ? '⬆ Atas air' : '👁 Bawah air';
  }
  const tambahPandang = () => { butangPandang = butang('', () => tukarPandang(pandangan==='atas'?'bawah':'atas'), kotak, 'kedua'); tukarPandang(pandangan); };
  function tukar(f){ fasa = f; masa = 0; }

  // ---- peralatan (disimpan bersama RC pemain) ----
  const simpan = kedai.simpan;
  const alat = () => simpan.alat ??= {joran:'pinjam', kekili:'biasa', umpan:'umpan', drag:3, punya:[]};
  const ada = x => !x.harga ? (x.id!=='buluh' || simpan.barang.joran>0) : alat().punya.includes(x.id);
  const pakai = (senarai, id) => senarai.find(x => x.id===id && ada(x)) ?? senarai[0];
  const bilUmpan = u => u.id ? simpan.barang[u.id]||0 : null;
  function panelAlat(){
    hud.querySelector('.kiri')?.remove();
    const k = el('div','kiri'), a = alat();
    const baris = (tajuk, senarai, kunci) => {
      const kini = senarai.find(x => x.id===a[kunci]) ?? senarai[0];
      const teks = kunci==='umpan' ? `${tajuk}: ${kini.nama}${kini.id?' ('+bilUmpan(kini)+')':''}` : `${kini.nama}${ada(kini)?'':' 🔒'}`;
      butang(teks+' ▸', () => { a[kunci] = senarai[(senarai.indexOf(kini)+1)%senarai.length].id; kedai.kemas(); panelAlat(); }, k, 'kedua');
      if (!ada(kini) && kini.harga){
        const b = butang(`Beli RC ${kini.harga}`, () => { if (simpan.rc<kini.harga) return; simpan.rc -= kini.harga; a.punya.push(kini.id); kedai.kemas(); panelAlat(); }, k, '');
        b.disabled = simpan.rc<kini.harga;
      } else if (!ada(kini)) el('small','', 'Beli di kedai Ah Seng', k);
    };
    baris('Joran', JORAN, 'joran'); baris('Kekili', KEKILI, 'kekili'); baris('Umpan', UMPAN, 'umpan');
    butang('📖 Buku rekod', bukuRekod, k, 'kedua');
    const warna = pakai(JORAN, a.joran).warna; ruas.forEach((r,i) => r.material = mat(i?warna:0x6b3f24));
  }
  function bukuRekod(){
    const b = el('div','polaroid buku'); el('b','', `📖 Buku rekod · ${Number(simpan.poin)||0} poin`, b);
    el('small','', `Peti ikan: ${simpan.peti?.length||0} ekor. Jual di Ah Seng atau masak di dapur.`, b);
    for (const j of IKAN){ const r = simpan.rekod?.[j.nama]; const d = el('div','', '', b);
      el('b','', r ? j.nama : '???', d); el('small','', (r ? ` · ${Number(r.jumlah)} ekor · terbesar ${Number(r.cm)} cm, ${Number(r.kg)} kg. ${j.gelagat}.` : ' Belum ditangkap.')+` ${j.poin} poin · RC ${j.harga}/kg`, d); }
    butang('Tutup', () => b.remove(), b, '');
  }

  function sedia(){
    tukar('sedia'); if (ikan){ ikan.removeFromParent(); ikan = null; }
    susun('Pilih peralatan, lepas tu tekan Lontar.'); pelampung.visible = false; mataKail.visible = taliBawah.visible = false; tukarPandang('atas', false);
    butang('🎣 Lontar', lontar); butang('Balik', () => tamat(0), kotak, 'kedua'); panelAlat();
  }
  function lontar(){
    const a = alat(), u = UMPAN.find(x => x.id===a.umpan) ?? UMPAN[0];
    const umpan = u.id && bilUmpan(u)>0 ? u : UMPAN[0];
    if (umpan.id){ simpan.barang[umpan.id]--; kedai.kemas(); }
    const ui = UMPAN.indexOf(umpan); let r = Math.random()*IKAN.reduce((s,j) => s+j.peluang[ui],0);
    const j = IKAN.find(j => (r -= j.peluang[ui])<0) ?? IKAN[0], nisbah = Math.pow(Math.random(),1.3);
    data = {j, umpan:ui, joran:pakai(JORAN,a.joran), kekili:pakai(KEKILI,a.kekili), cm:Math.round(j.min+(j.maks-j.min)*nisbah)};
    data.kg = +(j.kg*Math.pow(data.cm/j.maks,3)).toFixed(2);
    ikan = buatIkan(j); ikan.scale.setScalar(.3+data.cm/90); ikan.visible = false; scene.add(ikan);
    cacing.visible = ui===1; udang.visible = ui===2;
    tukar('lontar'); sasar.set((Math.random()-.3)*3, 0, 6.5+Math.random()*3); susun('Wuiii...');
  }
  function tunggu(){
    tukar('tunggu'); data.gigit = (data.umpan?5:7.5)+Math.random()*3;
    susun(data.umpan ? 'Tengok bawah air: ikan tengah hampiri umpan...' : 'Tak ada umpan, sabar sikit...');
    butang('Sentap!', () => { if (fasa==='gigit') mulaKarau(); else gagal('Awal sangat, ikan lari.'); });
    pandangan = 'bawah'; tambahPandang(); ikan.visible = true; bawah.add(ikan); mataKail.visible = taliBawah.visible = true;
  }
  function mulaKarau(){
    Object.assign(data, {jarak:1, tegang:.3, puncak:0, meronta:0, lompat:0, seterusnya:1.2});
    tukar('karau'); percik(sasar.x,sasar.z);
    susun('Tahan KARAU untuk tarik. Lepaskan bila tali tegang atau ikan melompat!');
    const bar = el('div','tegang', '', info); data.isi = el('span','', '', bar); data.jauh = el('div','', '', info);
    const b = butang('🎣 KARAU (tahan)', () => {});
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); tahan = true; }; b.onpointerup = b.onpointercancel = () => tahan = false;
    const a = alat(), kump = el('span','drag','',kotak);
    butang('−', () => ubahDrag(-1), kump, 'kedua'); const papar = el('b','', '', kump); butang('+', () => ubahDrag(1), kump, 'kedua');
    function ubahDrag(d){ a.drag = THREE.MathUtils.clamp(a.drag+d,1,5); papar.textContent = 'Drag '+a.drag; }
    ubahDrag(0);
    pandangan = 'atas'; tambahPandang();
  }
  function gagal(teks){ tukar('gagal'); tahan = false; if (ikan){ ikan.removeFromParent(); ikan = null; } mataKail.visible = taliBawah.visible = false; kedai.kemas();
    susun(teks); tukarPandang('atas'); butang('Cuba lagi', sedia); butang('Balik', () => tamat(0), kotak, 'kedua'); }
  function naik(){
    tukar('naik'); tahan = false; data.bintang = data.puncak<.75 ? 3 : data.puncak<.9 ? 2 : 1;
    susun('Naik dah!!'); tukarPandang('atas'); scene.add(ikan); ikan.position.set(sasar.x*.05, 0, 2.3); data.mula = ikan.position.clone();
    percik(data.mula.x, data.mula.z, 24); pelampung.visible = false; mataKail.visible = taliBawah.visible = false;
    const nilai = nilaiIkan({nama:data.j.nama, cm:data.cm, kg:data.kg}, data.bintang); data.nilai = nilai;
    (simpan.peti ??= []).push({nama:data.j.nama, cm:data.cm, kg:data.kg}); simpan.poin = (simpan.poin||0)+nilai.poin;
    const rekod = (simpan.rekod ??= {}), r = rekod[data.j.nama] ??= {jumlah:0, cm:0, kg:0};
    data.baru = data.cm>r.cm; r.jumlah++; if (data.baru){ r.cm = data.cm; r.kg = data.kg; } kedai.kemas();
  }
  function pegang(){
    tukar('pegang'); watak.rotation.y = 0; pangkalJoran.visible = tali.visible = false;
    ikan.rotation.set(0,0,0); ikan.scale.setScalar(.18+data.cm/190); kamera(.9,2.35,4.3, 0,1.7,0);
    susun(`${data.j.nama}! ${'★'.repeat(data.bintang)}${data.baru?' · Rekod baru!':''} · +${data.nilai.poin} poin · nilai RC ${data.nilai.rc}`);
    butang('📏 Ukur', ukur); butang('📸 Ambil gambar', gambar); butang('Simpan dalam peti', () => tamat(data.bintang), kotak, 'kedua');
  }
  function ukur(){
    if (!pembaris){
      pembaris = new THREE.Group(); scene.add(pembaris);
      const L = ikan.scale.x*2.2;
      box(L,.09,.03, 0xffd166, 0,0,0, pembaris);
      for (let i=0;i<=10;i++) box(.012, i%5?.04:.07, .035, 0x3a2600, -L/2+L*i/10, .01,.004, pembaris);
    }
    info.textContent = `📏 ${data.j.nama} · panjang ${data.cm} cm · berat ${data.kg} kg`;
  }
  function gambar(){
    renderer.render(scene,camera);                       // ambil terus selepas lukis
    const url = renderer.domElement.toDataURL('image/jpeg', .85);
    const bingkai = el('div','polaroid'); const img = el('img','', '', bingkai); img.src = url; img.alt = 'Gambar tangkapan';
    el('b','', `${data.j.nama} · ${data.cm} cm · ${data.kg} kg`, bingkai);
    const a = el('a','', 'Simpan gambar', bingkai); a.href = url; a.download = `tangkapan-${data.j.nama}.jpg`;
    butang('Tutup', () => bingkai.remove(), bingkai, '');
  }
  function tamat(bintang){
    tukar(null); hud.hidden = true; hud.replaceChildren(); tahan = false; tukarPandang('atas');
    for (const o of [watak, ikan, pembaris]) o?.removeFromParent();
    watak = ikan = pembaris = null; mataKail.visible = taliBawah.visible = false; kedai.kemas(); selesai(bintang);
  }

  // ---- tangan dihalakan ke depan supaya nampak memegang ----
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), pa = new THREE.Vector3(), pb = new THREE.Vector3();
  function halakan(tulang, x,y,z){
    const anak = tulang?.children.find(c => c.isBone); if (!anak) return;
    tulang.updateWorldMatrix(true,true);
    tulang.getWorldPosition(pa); anak.getWorldPosition(pb);
    qa.setFromUnitVectors(pb.sub(pa).normalize(), v2.set(x,y,z).normalize().applyQuaternion(watak.quaternion));
    tulang.getWorldQuaternion(qb); qa.multiply(qb);
    tulang.parent.getWorldQuaternion(qb); tulang.quaternion.copy(qb.invert().multiply(qa));
  }
  function posTangan(){
    if (!data.tulang){ data.tulang = {}; watak.traverse(o => { const m = o.isBone && o.name.match(/^(UpperArm|LowerArm)_?\.?(L|R)$/); if (m) data.tulang[m[1]+m[2]] = o; }); }
    for (const [s,k] of [['L',1],['R',-1]]){ halakan(data.tulang['UpperArm'+s], .3*k,-1,.22); halakan(data.tulang['LowerArm'+s], -.05*k,-.05,1); }
  }
  function tengahTangan(){
    v.set(0,0,0); let n = 0;
    for (const s of ['L','R']){ const w = data.tulang['LowerArm'+s]?.children.find(c => c.isBone); if (w){ w.updateWorldMatrix(true,false); v.add(w.getWorldPosition(v2)); n++; } }
    return n ? v.divideScalar(n).add(v2.set(0,.04,.14)) : v.set(0,1.6,.6);
  }

  function lawan(dt,t){
    const j = data.j, a = alat(), drag = a.drag/3;
    data.seterusnya -= dt;
    if (data.seterusnya<0){
      if (Math.random() < j.lompat*.5) data.lompat = 1; else data.meronta = (.6+Math.random()*.8)*j.lari;
      data.seterusnya = 2+Math.random()*1.8; percik(pelampung.position.x,pelampung.position.z,8);
    }
    data.meronta -= dt; const ronta = data.meronta>0, lompat = data.lompat>0;
    if (lompat){ const sebelum = data.lompat; data.lompat -= dt; if (data.lompat<=0 && sebelum>0) percik(pelampung.position.x,pelampung.position.z,16); }
    const kuat = j.tarik*(.7+data.cm/j.maks*.5);
    const naikTegang = tahan ? (lompat ? 1.1 : ronta ? .6 : .2)*kuat*data.joran.tahan*(.4+drag*.6) : (lompat ? .05 : ronta ? (drag-.9)*.25*kuat : -.55);
    data.tegang = Math.max(0, data.tegang + dt*naikTegang);
    data.puncak = Math.max(data.puncak, data.tegang);
    const tarikMasuk = tahan ? -(ronta?.04:.14)*data.kekili.laju*(.55+drag*.45) : 0;
    const lariKeluar = ronta ? .1*j.lari*(1.6-drag*.7) : .012;
    data.jarak = Math.min(1.3, data.jarak + dt*(tarikMasuk + (tahan&&!ronta?0:lariKeluar)));
    const goyang = Math.sin(t*(ronta?9:2.5)), arah = goyang>0 ? 0 : Math.PI;
    const x = sasar.x*data.jarak + goyang*(ronta?1.1:.35)*data.jarak, z = 2.2+(sasar.z-2.2)*data.jarak;
    pelampung.position.set(x,.02,z); pelampung.visible = !lompat;
    if (pandangan==='atas'){
      if (ikan.parent!==scene) scene.add(ikan);
      const h = lompat ? Math.sin((1-data.lompat)*Math.PI)*1.7 : -.12+(ronta?Math.sin(t*14)*.12:0);
      ikan.position.set(x,h,z); ikan.rotation.set(0, arah, lompat ? (.5-data.lompat)*1.8 : 0);
    } else {
      if (ikan.parent!==bawah) bawah.add(ikan);
      const dalamIkan = j.nama==='Keli' ? -1.8 : -.5;
      ikan.position.set(goyang*(ronta?3:1.4), lompat?2.4:dalamIkan+Math.sin(t*3)*.3, 0); ikan.rotation.set(0, arah, ronta?Math.sin(t*11)*.3:0);
    }
    if (Math.random()<dt*(ronta?12:4)) beriak(x,z,ronta?1.6:.9);
    pangkalJoran.rotation.x = .95-Math.min(1,data.tegang)*.35;
    data.isi.style.width = Math.min(100,data.tegang*100)+'%'; data.isi.style.background = data.tegang>.75?'#e5533d':data.tegang>.5?'#f4a22d':'#4caf50';
    data.jauh.textContent = `Jarak ${Math.max(0,data.jarak*12).toFixed(1)} m${lompat?' · IKAN MELOMPAT!':ronta?' · Ikan meronta!':''}`;
    if (data.tegang>=1) gagal('Tali putus! Lepaskan karau bila ikan meronta atau melompat.');
    else if (data.jarak>=1.3) gagal('Ikan dah lari jauh. Ketatkan drag sikit.');
    else if (data.jarak<=0) naik();
    return .06+data.tegang*.3;
  }

  function bingkai(dt){
    masa += dt;
    const t = performance.now()/1000;
    bahanAir.uniforms.t.value += dt;
    camera.position.lerp(pandang, Math.min(1,3*dt)); lihatKini.lerp(lihat, Math.min(1,4*dt)); camera.lookAt(lihatKini);
    perahu.position.y = .1+Math.sin(t*1.4)*.05;
    rumpai.forEach((r,i) => r.rotation.z = Math.sin(t*1.3+i)*.18);
    gelembung.forEach(m => { m.position.y += dt*.5; if (m.position.y>4) m.position.y = -3; });
    sinar.forEach((m,i) => m.material.opacity = .05+Math.sin(t*.7+i*2)*.03);
    kawan.forEach((f,i) => { const k = t*(.25+i*.02)+i*.9, x = Math.cos(k)*(5+i*.4); f.position.set(x, -1.6+(i%4)*.9, -4+Math.sin(k)*2.2);
      f.rotation.y = Math.atan2(-Math.cos(k)*2.2, -Math.sin(k)*(5+i*.4)); f.userData.ekor.rotation.y = Math.sin(t*9+i)*.4; });
    let lentur = .03;
    if (fasa==='lontar'){
      const p = Math.min(1,masa);
      pangkalJoran.rotation.x = p<.35 ? .95-p*4 : -.45+Math.min(1,(p-.35)*3)*1.4;
      pelampung.visible = p>.4;
      const k = Math.max(0,(p-.4)/.6);
      pelampung.position.set(.3+(sasar.x-.3)*k, 3*(1-k) + Math.sin(k*Math.PI)*2, 1.5+(sasar.z-1.5)*k);
      if (p===1){ pangkalJoran.rotation.x = .95; percik(sasar.x,sasar.z,8); tunggu(); }
    } else if (fasa==='tunggu' || fasa==='gigit'){
      const gigit = fasa==='gigit';
      pelampung.position.set(sasar.x+(gigit?Math.sin(t*30)*.08:0), gigit?-.16+Math.sin(t*20)*.08:Math.sin(t*3)*.04, sasar.z);
      if (Math.random()<dt*(gigit?7:.6)) beriak(sasar.x,sasar.z,gigit?1.4:.8);
      // ikan berpusing makin dekat, lepas tu sambar umpan
      mataKail.position.set((gigit?Math.sin(t*25)*.12:0), -.8+Math.sin(t*2)*.05+(gigit?Math.sin(t*19)*.1:0), 0);
      const h = gigit ? 1 : Math.min(1,masa/data.gigit), jauh = 1-h*h, mulut = ikan.scale.x*1.05;
      ikan.position.set(mataKail.position.x-mulut-jauh*5-Math.sin(masa*1.6)*jauh, mataKail.position.y+Math.sin(masa*2.3)*jauh*.9, Math.cos(masa*1.1)*jauh*2);
      ikan.rotation.set(0, Math.cos(masa*1.6)*jauh*.8, gigit?Math.sin(t*22)*.12:0);
      if (!gigit && masa>data.gigit){ tukar('gigit'); percik(sasar.x,sasar.z,8); info.textContent = '❗ Ikan makan! Sentap sekarang!'; info.classList.add('gegar'); }
      else if (gigit){ lentur = .12; if (masa>(data.umpan?1.8:1.2)) gagal('Lambat, ikan terlepas.'); }
    } else if (fasa==='karau'){
      lentur = lawan(dt,t);
      if (fasa==='karau') mataKail.visible = false;
    } else if (fasa==='naik'){
      const p = Math.min(1,masa/1.1);
      ikan.position.lerpVectors(data.mula, v.set(0,2.1,.75), p); ikan.position.y += Math.sin(p*Math.PI)*2;
      ikan.rotation.set(0, 0, Math.sin(t*18)*.5);
      if (p===1) pegang();
    } else if (fasa==='pegang'){
      posTangan();
      ikan.position.copy(tengahTangan()); ikan.rotation.set(0,0,Math.sin(t*6)*.04);
      if (pembaris) pembaris.position.set(0, ikan.position.y - ikan.scale.y*.55, ikan.position.z+.3);
    }
    if (ikan) ikan.userData.ekor.rotation.y = Math.sin(t*(fasa==='pegang'?5:fasa==='tunggu'?7:14))*.45;
    if (taliBawah.visible){                       // tali dari permukaan ke mata kail atau mulut ikan
      const p = taliBawah.geometry.attributes.position, hujungnya = mataKail.visible ? mataKail.position : ikan?.position;
      if (hujungnya){ const mulut = mataKail.visible ? 0 : ikan.scale.x*(ikan.rotation.y?-1:1);
        p.setXYZ(0, 1.2, 4.5, 0); p.setXYZ(1, hujungnya.x+mulut, hujungnya.y+(mataKail.visible?.14:0), hujungnya.z); p.needsUpdate = true; }
    }
    joran.forEach(s => s.rotation.x = lentur);
    tali.visible = pangkalJoran.visible && pelampung.visible;
    if (tali.visible){
      hujung.updateWorldMatrix(true,false); hujung.getWorldPosition(v);
      const p = tali.geometry.attributes.position, kendur = fasa==='karau'||fasa==='gigit' ? 0 : .5;
      for (let i=0;i<12;i++){ const k = i/11; p.setXYZ(i, v.x+(pelampung.position.x-v.x)*k, v.y+(pelampung.position.y+.2-v.y)*k - Math.sin(k*Math.PI)*kendur, v.z+(pelampung.position.z-v.z)*k); }
      p.needsUpdate = true;
    }
    for (const m of riak){ m.userData.u += dt; const u = m.userData.u/1.1; m.material.opacity = u<1 ? (1-u)*.7 : 0; if (u<1) m.scale.setScalar((.4+u*2.4)*(m.userData.besar||1)*.7); }
    for (const m of titis){ if (!m.visible) continue; m.userData.v.y -= 11*dt; m.position.addScaledVector(m.userData.v, dt); if (m.position.y<0) m.visible = false; }
  }

  return {
    scene, camera,
    get aktif(){ return !!watak; },
    get fasa(){ return fasa; },
    kemas(dt){ bingkai(dt); },
    saiz(){ camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); },
    async mula(fail){
      data = {};
      watak = await model(fail, 0,0, {tinggi:2.4, ibu:scene}); watak.position.y = .64;
      pangkalJoran.visible = true; hud.hidden = false; this.saiz();
      sedia(); camera.position.copy(pandang); lihatKini.copy(lihat);
      return new Promise(r => selesai = r);
    },
  };
}
