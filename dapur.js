// Dapur gaya Overcooked: ambil bahan, potong, masak, susun atas pinggan, hidang, basuh.
import * as THREE from 'three';

// bahan yang perlu disiapkan: nama, hidangan dari satu pek yang dibeli
const BAHAN = {beras:['Beras',5,14,0xf4f1e6], santan:['Santan',5,4,0xe8f4ff], telur:['Telur',6,12,0xe9c9a0], ayam:['Ayam',4,16,0xf2b8a0],
  cili:['Cili',6,6,0xd8402f], timun:['Timun',4,3,0x4fa043], ikan:['Ikan',1,0,0x8a9aa0]};
const RESIPI = [
  {nama:'Nasi Lemak', isi:['nasi','sambal','timunp'], perlu:['beras','santan','cili','timun'], harga:9},
  {nama:'Nasi Telur', isi:['nasi','telurg'], perlu:['beras','santan','telur'], harga:8},
  {nama:'Nasi Ayam', isi:['nasi','ayamg','timunp'], perlu:['beras','santan','ayam','timun'], harga:14},
  {nama:'Nasi Ikan Bakar', isi:['nasi','ikanb','timunp'], perlu:['beras','santan','ikan','timun'], harga:18}];
const IKON = {nasi:'🍚', sambal:'🌶️', timunp:'🥒', telurg:'🍳', ayamg:'🍗', ikanb:'🐟'};
const NAMA = {nasi:'Nasi', sambal:'Sambal', timunp:'Timun potong', telurg:'Telur goreng', ayamg:'Ayam goreng', ikanb:'Ikan bakar',
  cilip:'Cili potong', ayamp:'Ayam potong', ikanp:'Ikan bersih', hangus:'Hangus', ...Object.fromEntries(Object.entries(BAHAN).map(([k,v]) => [k,v[0]]))};
const POTONG = {cili:'cilip', timun:'timunp', ayam:'ayamp', ikan:'ikanp'};
const MASAK = {periuk:{beras:['nasi',8]}, kuali:{telur:['telurg',5], cilip:['sambal',6], ayamp:['ayamg',8]}, bara:{ikanp:['ikanb',9]}};
const TONG = {beras:'🌾', telur:'🥚', ayam:'🍗', cili:'🌶️', timun:'🥒', ikan:'🐟'};
const MASA = 180, TAHAN = 75, HANGUS = 10;

export function buatDapur({renderer, model, kedai}){
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x10262b);
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x6a5a48, 1.8));
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.7); sun.position.set(5,14,9); sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12}); sun.shadow.mapSize.set(1024,1024); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 100);

  const mats = {};
  const mat = c => mats[c] ??= new THREE.MeshStandardMaterial({color:c, roughness:.85, flatShading:true});
  function mesh(geo,c,x,y,z,ibu=scene){ const m = new THREE.Mesh(geo, mat(c)); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; ibu.add(m); return m; }
  const box = (w,h,d,c,x,y,z,ibu) => mesh(new THREE.BoxGeometry(w,h,d), c, x,y,z, ibu);
  const sil = (r,h,c,x,y,z,ibu,n=14) => mesh(new THREE.CylinderGeometry(r,r,h,n), c, x,y,z, ibu);
  const bola = (r,c,x,y,z,ibu) => mesh(new THREE.IcosahedronGeometry(r,1), c, x,y,z, ibu);

  // ---- rupa setiap bahan ----
  function rupa(n){
    const g = new THREE.Group();
    const ketul = (c,r=.09) => { for (let i=0;i<6;i++) box(r,r,r, c, Math.cos(i)*.14, .06, Math.sin(i*1.7)*.14, g).rotation.y = i; };
    if (n==='beras'){ box(.34,.36,.26, 0xf4f1e6, 0,.18,0, g); box(.35,.1,.27, 0x2f9e55, 0,.18,0, g); }
    else if (n==='santan') sil(.13,.34, 0xe8f4ff, 0,.17,0, g);
    else if (n==='telur') bola(.14, 0xe9c9a0, 0,.16,0, g).scale.y = 1.3;
    else if (n==='ayam'){ bola(.22, 0xf2b8a0, 0,.16,0, g).scale.set(1.3,.8,1); for (const s of [-1,1]) bola(.1, 0xeaa890, -.2,.14,.16*s, g); }
    else if (n==='cili') for (let i=0;i<3;i++){ const m = mesh(new THREE.ConeGeometry(.06,.36,6), 0xd8402f, 0,.07,(i-1)*.12, g); m.rotation.z = 1.45+i*.1; }
    else if (n==='timun'){ sil(.09,.46, 0x4fa043, 0,.1,0, g).rotation.z = Math.PI/2; }
    else if (n==='ikan'||n==='ikanp'||n==='ikanb'){ const c = n==='ikanb'?0x8a4b1f:n==='ikanp'?0xc9d4d8:0x6f8fa8; bola(.2, c, 0,.12,0, g).scale.set(1.5,.55,.7);
      const e = mesh(new THREE.ConeGeometry(.14,.2,4), c, -.36,.12,0, g); e.rotation.z = -Math.PI/2; e.scale.z = .3;
      if (n==='ikanb') for (const x of [-.1,.02,.14]) box(.03,.02,.24, 0x3a1d08, x,.23,0, g); }
    else if (n==='cilip') ketul(0xd8402f,.08);
    else if (n==='ayamp') ketul(0xf2b8a0,.13);
    else if (n==='timunp') for (let i=0;i<3;i++) sil(.11,.04, 0xb9e08a, -.1+i*.1,.04+i*.02,0, g);
    else if (n==='nasi') mesh(new THREE.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI/2), 0xfffdf4, 0,0,0, g);
    else if (n==='sambal') bola(.14, 0xb8231a, 0,.06,0, g).scale.y = .5;
    else if (n==='telurg'){ sil(.2,.03, 0xfffdf4, 0,.03,0, g); bola(.08, 0xffc21a, .02,.07,0, g); }
    else if (n==='ayamg'){ bola(.17, 0xb8641c, 0,.12,0, g).scale.set(1.3,.8,1); sil(.04,.22, 0xf4ead2, .27,.12,0, g).rotation.z = Math.PI/2; }
    else if (n==='hangus') bola(.2, 0x17120f, 0,.12,0, g);
    return g;
  }
  function rupaBarang(b){
    if (typeof b==='string') return rupa(b);
    const g = new THREE.Group(); sil(.42,.06, b.kotor?0xb9a98a:0xfafafa, 0,.03,0, g, 20);
    b.isi?.forEach((n,i) => { const m = rupa(n); m.position.set([0,.2,-.18,.02][i]||0, .06, [0,.1,.12,-.2][i]||0); m.scale.setScalar(.85); g.add(m); });
    return g;
  }

  // ---- susun atur ----
  for (let x=-7;x<=8;x++) for (let z=-4;z<=4;z++) box(.98,.1,.98, (x+z)&1?0xd9c7a3:0xcbb690, x,-.05,z);
  box(14,2.6,.3, 0x2f7d6d, 0,1.3,-4.5); box(.3,1.2,9, 0x2f7d6d, -7.4,.6,0);
  box(9,.5,.12, 0xf2ead3, 0,2.1,-4.32);
  const hud = document.createElement('div'); hud.id = 'dapur'; hud.hidden = true; document.body.append(hud);
  const stesen = [], kena = [];
  function buat(jenis, x, z, depan, tajuk, hias, lagi={}){
    box(1.2,1,1, 0x8a5a32, x,.5,z); box(1.28,.1,1.08, 0xe4c28c, x,1.05,z);
    hias?.(x,z);
    const s = {jenis, x, z, depan:new THREE.Vector3(...depan), tajuk, isi:null, t:0, ...lagi, rupa:new THREE.Group()};
    s.rupa.position.set(x,1.14,z); scene.add(s.rupa);
    const k = new THREE.Mesh(new THREE.BoxGeometry(1.35,2,1.2), new THREE.MeshBasicMaterial({visible:false})); k.position.set(x,1,z); k.userData.s = s; scene.add(k); kena.push(k);
    stesen.push(s); return s;
  }
  const m3 = (fail,x,y,z,lebar,ry=0) => model('dapur/'+fail+'.glb', x,z, {lebar, ry, ibu:scene}).then(o => o.position.y = y);
  ['beras','telur','ayam','cili','timun','ikan'].forEach((n,i) => {
    const x = -5.6+i*1.4;
    buat('tong', x,-3.6, [x,0,-2.5], NAMA[n], () => { box(.9,.3,.75, 0x9a6437, x,1.25,-3.6); for (let j=0;j<3;j++){ const r = rupa(n); r.position.set(x-.25+j*.25,1.36,-3.7+(j%2)*.2); r.scale.setScalar(.8); scene.add(r); } }, {bahan:n});
  });
  buat('periuk', 3.6,-3.6, [3.6,0,-2.5], 'Periuk', (x,z) => m3('Pot', x,1.1,z, .9));
  for (const x of [5,6.4]) buat('kuali', x,-3.6, [x,0,-2.5], 'Kuali', (x,z) => { sil(.42,.05, 0x3a3f44, x,1.12,z); m3('Pan', x,1.14,z, 1.1); });
  buat('bara', -6.6,-1.4, [-5.4,0,-1.4], 'Bara', (x,z) => { box(.95,.12,.75, 0x2a2d31, x,1.14,z); for (let i=0;i<5;i++) box(.04,.04,.75, 0xd8702f, x-.36+i*.18,1.22,z); });
  buat('sinki', -6.6,.6, [-5.4,0,.6], 'Sinki', (x,z) => { box(.85,.06,.7, 0x9aa3aa, x,1.12,z); box(.7,.05,.55, 0x4fc3d9, x,1.15,z); sil(.04,.35, 0xc3cbd1, x-.45,1.3,z); });
  for (const x of [-3.2,-1.8]) buat('papan', x,0, [x,0,1.2], 'Potong', (x,z) => box(.85,.07,.65, 0xc99a62, x,1.13,z));
  buat('letak', -.4,0, [-.4,0,1.2], 'Meja'); buat('letak', 1,0, [1,0,1.2], 'Meja');
  const rak = buat('pinggan', 2.4,0, [2.4,0,1.2], 'Pinggan');
  buat('sampah', -4.6,3.2, [-4.6,0,2.1], 'Sampah', (x,z) => { sil(.4,.5, 0x3f6f9a, x,1.35,z); });
  const hidang = buat('hidang', 5.8,.2, [4.6,0,.2], 'Hidang', (x,z) => { box(1.2,1,3, 0x8a5a32, x,.5,z); box(1.28,.1,3.1, 0x2f7d6d, x,1.05,z); });
  hidang.rupa.position.y = 1.14;

  // ---- label terapung (boleh diketik) ----
  let atas, bawah, nota, arahan;
  function paparan(){
    hud.replaceChildren();
    const el = (kelas, teks) => { const e = document.createElement('div'); e.className = kelas; e.textContent = teks||''; hud.append(e); return e; };
    atas = el('pesanan'); bawah = el('skor'); nota = el('nota'); arahan = el('nota petunjuk');
    for (const s of stesen){ const b = document.createElement('button'); b.className = 'label'; b.onclick = () => pergi(s);
      const t = document.createElement('span'), bar = document.createElement('i'); b.append(t,bar); hud.append(b); s.label = {b,t,bar}; }
    const k = document.createElement('button'); k.className = 'tutupDapur'; k.textContent = 'Tutup kedai'; k.onclick = () => habis(); hud.append(k);
  }
  function sebut(teks){ nota.textContent = teks; nota.hidden = false; data.nota = 2.5; }

  // ---- keadaan ----
  let data = null, chef, pelanggan = [], selesai, sasaran = null;
  const simpan = kedai.simpan;
  const sisa = () => simpan.sajian ??= {};
  const bil = n => data.latih ? 99 : n==='ikan' ? (simpan.peti?.length||0) : (sisa()[n]||0) + (simpan.barang[n]||0)*BAHAN[n][1];
  function guna(n){
    if (data.latih) return true;
    if (n==='ikan'){ if (!simpan.peti?.length) return false; data.ikan.push(simpan.peti.shift()); return true; }
    const s = sisa();
    if (!s[n]){ if (!simpan.barang[n]) return false; simpan.barang[n]--; s[n] = BAHAN[n][1]; }
    s[n]--; return true;
  }
  function pulang(n){ if (data.latih) return; if (n==='ikan'){ (simpan.peti ??= []).unshift(data.ikan.pop()); } else sisa()[n] = (sisa()[n]||0)+1; }

  function letakRupa(s){ s.rupa.clear(); if (s.isi) s.rupa.add(rupaBarang(s.isi)); }
  function pegangRupa(){ data.dipegang.clear(); if (data.tangan) data.dipegang.add(rupaBarang(data.tangan)); }
  function tambahKePinggan(p, n){ if (!p.pinggan || p.isi.includes(n) || !IKON[n]) return false; p.isi.push(n); return true; }

  function buatTindakan(s){
    const h = data.tangan, pinggan = h?.pinggan ? h : null;
    if (s.jenis==='tong'){
      if (!h){ if (!guna(s.bahan)) return sebut(`${NAMA[s.bahan]} habis. Beli di Pak Long${s.bahan==='ikan'?' atau pancing':''}.`); if (s.bahan==='beras' && !guna('santan')){ pulang('beras'); return sebut('Santan habis. Beli di Pak Long.'); } data.tangan = s.bahan; }
      else if (h===s.bahan){ pulang(h); if (h==='beras') pulang('santan'); data.tangan = null; }
      else return sebut('Tangan penuh.');
    } else if (s.jenis==='papan'){
      if (!s.isi && POTONG[h]){ s.isi = h; s.t = 0; data.tangan = null; }
      else if (s.isi && !POTONG[s.isi]){
        if (!h){ data.tangan = s.isi; s.isi = null; }
        else if (pinggan && tambahKePinggan(pinggan, s.isi)) s.isi = null;
        else return sebut('Ambil pinggan atau kosongkan tangan.');
      } else if (!s.isi) return sebut('Bawa cili, timun, ayam atau ikan untuk dipotong.');
    } else if (MASAK[s.jenis]){
      if (!s.isi){
        if (!MASAK[s.jenis][h]) return sebut(s.jenis==='periuk'?'Periuk untuk beras.':s.jenis==='bara'?'Bara untuk ikan yang dah dibersihkan.':'Kuali: telur, cili potong atau ayam potong.');
        s.isi = h; s.t = 0; data.tangan = null;
      } else if (s.isi==='hangus'){ if (h) return sebut('Kosongkan tangan untuk angkat yang hangus.'); data.tangan = 'hangus'; s.isi = null; }
      else if (MASAK[s.jenis][s.isi]) return sebut('Belum masak lagi.');
      else if (pinggan && tambahKePinggan(pinggan, s.isi)) s.isi = null;
      else return sebut('Ambil pinggan dulu untuk angkat.');
    } else if (s.jenis==='letak'){
      if (!s.isi && h){ s.isi = h; data.tangan = null; }
      else if (s.isi && !h){ data.tangan = s.isi; s.isi = null; }
      else if (s.isi?.pinggan && tambahKePinggan(s.isi, h)) data.tangan = null;
      else if (pinggan && tambahKePinggan(pinggan, s.isi)) s.isi = null;
    } else if (s.jenis==='pinggan'){
      if (!h && data.bersih){ data.bersih--; data.tangan = {pinggan:true, isi:[]}; }
      else if (pinggan && !pinggan.isi.length){ data.bersih++; data.tangan = null; }
      else if (IKON[h] && data.bersih){ data.bersih--; data.tangan = {pinggan:true, isi:[h]}; }
      else return sebut(data.bersih?'Tangan penuh.':'Pinggan habis. Basuh di sinki.');
    } else if (s.jenis==='sampah'){
      if (pinggan) pinggan.isi = []; else data.tangan = null;
    } else if (s.jenis==='hidang'){
      if (!pinggan?.isi.length) return sebut('Bawa pinggan yang dah lengkap.');
      const i = data.pesanan.findIndex(p => p.r.isi.length===pinggan.isi.length && p.r.isi.every(n => pinggan.isi.includes(n)));
      if (i<0) return sebut('Tak sama dengan pesanan mana-mana.');
      const p = data.pesanan.splice(i,1)[0], tip = Math.ceil(p.baki/TAHAN*4), dapat = p.r.harga+tip;
      data.hidang++; data.rc += dapat; if (!data.latih){ simpan.rc += dapat; }
      pergiPulang(p.orang); data.tangan = null; data.kotor.push(6); if (data.ajar) data.baki = Math.min(data.baki, 2.5);
      sebut(`${p.r.nama} dihantar! +RC ${dapat} (tip ${tip})`);
    } else if (s.jenis==='sinki' && !data.sinki) return sebut('Tak ada pinggan kotor.');
    letakRupa(s); pegangRupa(); if (!data.latih) kedai.kemas();
  }

  // ---- berjalan ----
  function laluan(a,b){                                  // elak pulau tengah
    const titik = [], belakang = p => p.z < -.8;
    if (belakang(a)!==belakang(b)){
      const x = [-4.5,3.7].sort((p,q) => Math.abs(a.x-p)+Math.abs(b.x-p) - Math.abs(a.x-q)-Math.abs(b.x-q))[0];
      const masuk = new THREE.Vector3(x,0,belakang(a)?-1.8:1.4), keluar = new THREE.Vector3(x,0,belakang(a)?1.4:-1.8); titik.push(masuk, keluar);
    }
    titik.push(b.clone()); return titik;
  }
  function pergi(s){ if (!data) return; sasaran = s; data.jalan = laluan(chef.position, s.depan); data.tiba = false; }
  const sinar = new THREE.Raycaster(), v = new THREE.Vector3();
  renderer.domElement.addEventListener('pointerup', e => {
    if (!data) return;
    sinar.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2), camera);
    const k = sinar.intersectObjects(kena)[0]; if (k) pergi(k.object.userData.s);
  });

  function pergiPulang(o){ o.userData.tuju = new THREE.Vector3(12,0,o.position.z); o.userData.balik = true; }
  function pesananBaru(){
    const boleh = (data.ajar ? RESIPI.slice(0,1) : RESIPI).filter(r => data.latih || (r.perlu.every(n => bil(n)>0) && (data.tahap>1 || r.harga<12 || r.perlu.includes('ikan'))));
    if (!boleh.length) return false;
    const orang = pelanggan.find(o => !o.userData.sibuk); if (!orang) return true;
    orang.userData = {sibuk:true}; orang.visible = true; orang.position.set(12,0,0);
    data.pesanan.push({r:boleh[Math.floor(Math.random()*boleh.length)], baki:TAHAN, orang});
    return true;
  }

  // ---- petunjuk: stesen mana patut diketik sekarang ----
  const RANTAI = {nasi:['beras','nasi'], sambal:['cili','cilip','sambal'], timunp:['timun','timunp'], telurg:['telur','telurg'], ayamg:['ayam','ayamp','ayamg'], ikanb:['ikan','ikanp','ikanb']};
  function petunjuk(){
    const p = data.pesanan[0], h = data.tangan, cari = f => stesen.find(f);
    const kosong = j => cari(s => s.jenis===j && !s.isi);
    const hangus = cari(s => s.isi==='hangus');
    if (h==='hangus') return [cari(s => s.jenis==='sampah'),'Buang yang hangus'];
    if (hangus && !h) return [hangus,'Angkat yang hangus'];
    if (!p) return [null,'Tunggu pelanggan datang…'];
    if (typeof h==='string'){
      if (POTONG[h]) return [kosong('papan'),'Letak atas papan untuk potong'];
      const j = Object.keys(MASAK).find(k => MASAK[k][h]);
      if (j) return [kosong(j), j==='periuk'?'Masukkan dalam periuk':j==='bara'?'Letak atas bara':'Masukkan dalam kuali'];
      const meja = cari(s => s.jenis==='letak' && s.isi?.pinggan);
      return meja ? [meja,'Letak atas pinggan'] : [cari(s => s.jenis==='pinggan'),'Letak dalam pinggan'];
    }
    if (h?.pinggan){
      if (p.r.isi.every(n => h.isi.includes(n))) return [cari(s => s.jenis==='hidang'),'Siap! Hantar ke pelanggan'];
      const sedia = cari(s => (MASAK[s.jenis] || s.jenis==='papan') && IKON[s.isi] && p.r.isi.includes(s.isi) && !h.isi.includes(s.isi));
      return sedia ? [sedia,`Angkat ${NAMA[sedia.isi]}`] : [kosong('letak'),'Letak pinggan atas meja dulu'];
    }
    const meja = cari(s => s.jenis==='letak' && s.isi?.pinggan), dalamPinggan = meja?.isi.isi ?? [];
    for (const n of p.r.isi){                            // mulakan dulu bahan yang belum dibuat
      if (dalamPinggan.includes(n)) continue;
      const s = cari(s => RANTAI[n].includes(s.isi));
      if (!s) return [cari(t => t.bahan===RANTAI[n][0]), `Ambil ${NAMA[RANTAI[n][0]]} untuk ${p.r.nama}`];
      if (s.jenis==='papan' && POTONG[s.isi]) return [s,'Tunggu sampai habis dipotong'];
      if (s.jenis==='papan' && !IKON[s.isi]) return [s,'Ambil yang dah dipotong'];
    }
    const siap = cari(s => s.jenis==='papan' && IKON[s.isi] && p.r.isi.includes(s.isi));
    if (meja && siap) return [siap,`Ambil ${NAMA[siap.isi]}`];
    const masak = cari(s => MASAK[s.jenis] && IKON[s.isi] && p.r.isi.includes(s.isi));
    if (meja) return masak || p.r.isi.every(n => dalamPinggan.includes(n)) ? [meja,'Angkat pinggan'] : [null,'Tunggu masak…'];
    return data.bersih ? [cari(s => s.jenis==='pinggan'),'Ambil pinggan'] : [cari(s => s.jenis==='sinki'),'Basuh pinggan di sinki'];
  }

  function bingkai(dt){
    data.baki -= dt; data.seterus -= dt;
    if (data.seterus<0 && data.pesanan.length<(data.ajar?1:3) && !(data.ajar&&data.hidang)){ data.seterus = 16; if (!pesananBaru() && !data.pesanan.length) return habis('Stok habis!'); }
    if ((data.nota -= dt) < 0) nota.hidden = true;
    for (let i=data.pesanan.length-1;i>=0;i--){ const p = data.pesanan[i]; p.baki -= data.latih ? 0 : dt; if (p.baki<=0){ pergiPulang(p.orang); data.pesanan.splice(i,1); sebut('Pelanggan balik, tunggu lama sangat.'); } }
    // tukang masak
    let jalan = false;
    if (data.jalan.length){
      const t = data.jalan[0]; v.copy(t).sub(chef.position); v.y = 0; const d = v.length(), langkah = 7*dt;
      if (d<=langkah){ chef.position.copy(t); data.jalan.shift(); } else chef.position.addScaledVector(v.normalize(), langkah);
      if (d>.01) chef.rotation.y = Math.atan2(v.x, v.z);
      jalan = true;
    } else if (sasaran && !data.tiba){ data.tiba = true; chef.rotation.y = Math.atan2(sasaran.x-chef.position.x, sasaran.z-chef.position.z); buatTindakan(sasaran); }
    chef.main(jalan?'Run':'Idle');
    data.dipegang.position.set(chef.position.x+Math.sin(chef.rotation.y)*.55, 1.35, chef.position.z+Math.cos(chef.rotation.y)*.55);
    // stesen
    for (const s of stesen){
      let maju = 0, warna = '#4caf50';
      if (s.jenis==='papan' && POTONG[s.isi]){
        if (sasaran===s && data.tiba){ s.t += dt; s.rupa.position.y = 1.14+Math.abs(Math.sin(s.t*18))*.08; }
        maju = s.t/2.4; if (s.t>=2.4){ s.isi = POTONG[s.isi]; s.t = 0; s.rupa.position.y = 1.14; letakRupa(s); }
      } else if (MASAK[s.jenis] && s.isi && s.isi!=='hangus'){
        s.t += dt; const m = MASAK[s.jenis][s.isi];
        if (m){ maju = s.t/m[1]; if (s.t>=m[1]){ s.isi = m[0]; s.t = 0; letakRupa(s); } }
        else { maju = 1-s.t/HANGUS; warna = s.t>HANGUS*.5 && Math.sin(s.t*14)>0 ? '#e5533d' : '#f4a22d'; if (s.t>=HANGUS){ s.isi = 'hangus'; letakRupa(s); sebut('Alamak, hangus!'); } }
      } else if (s.jenis==='sinki' && data.sinki && sasaran===s && data.tiba){
        s.t += dt; maju = s.t/2; if (s.t>=2){ s.t = 0; data.sinki--; data.bersih++; }
      }
      if (MASAK[s.jenis] && s.isi && s.isi!=='hangus') s.rupa.position.y = 1.3+Math.sin(performance.now()/90)*.015; else if (s.jenis!=='papan') s.rupa.position.y = 1.14;
      // label
      v.set(s.x, s.jenis==='tong'?2.05:1.95, s.z).project(camera);
      s.label.b.style.transform = `translate(-50%,-50%) translate(${(v.x+1)/2*innerWidth}px,${(1-v.y)/2*innerHeight}px)`;
      s.label.t.textContent = s.jenis==='tong' ? `${TONG[s.bahan]}${data.latih?'':' '+bil(s.bahan)}` : s.jenis==='pinggan' ? `Pinggan ${data.bersih}` : s.jenis==='sinki' ? `Sinki${data.sinki?' · '+data.sinki+' kotor':''}` : s.isi?.pinggan ? s.isi.isi.map(n=>IKON[n]).join('')||'Pinggan' : s.isi ? NAMA[s.isi] : s.jenis==='letak' ? '' : s.tajuk;
      s.label.b.hidden = !s.label.t.textContent;
      s.label.bar.style.width = Math.max(0,Math.min(1,maju))*100+'%'; s.label.bar.style.background = warna;
    }
    for (let i=data.kotor.length-1;i>=0;i--) if ((data.kotor[i]-=dt)<=0){ data.kotor.splice(i,1); data.sinki++; }
    // pelanggan beratur
    let n = 0;
    for (const o of pelanggan){
      if (!o.userData.sibuk) continue;
      const tuju = o.userData.balik ? o.userData.tuju : v.set(7.3,0,-1+1.5*data.pesanan.findIndex(p => p.orang===o));
      const dx = tuju.x-o.position.x, dz = tuju.z-o.position.z, d = Math.hypot(dx,dz), l = Math.min(d, 3.5*dt); n++;
      if (d>.05){ o.position.x += dx/d*l; o.position.z += dz/d*l; o.rotation.y = Math.atan2(dx,dz); o.main('Walk'); }
      else { o.rotation.y = -Math.PI/2; o.main('Idle'); if (o.userData.balik){ o.userData.sibuk = false; o.visible = false; } }
    }
    const [sasar, ayat] = petunjuk();
    for (const s of stesen){ s.label.b.classList.toggle('ini', s===sasar); if (s===sasar){ s.label.b.hidden = false; if (!s.label.t.textContent) s.label.t.textContent = 'Meja'; } }
    if (arahan.textContent!=='➤ '+ayat) arahan.textContent = '➤ '+ayat;
    // kad pesanan dan skor
    const kunci = data.pesanan.map(p => p.r.nama+Math.ceil(p.baki)).join();
    if (kunci!==data.kunci){ data.kunci = kunci;
      atas.replaceChildren(...data.pesanan.map(p => { const k = document.createElement('div'); k.className = 'kad';
        const b = document.createElement('b'); b.textContent = p.r.nama; const i = document.createElement('span'); i.textContent = p.r.isi.map(x=>IKON[x]).join(' ');
        const bar = document.createElement('i'); bar.style.width = p.baki/TAHAN*100+'%'; bar.style.background = p.baki<20?'#e5533d':p.baki<40?'#f4a22d':'#4caf50'; k.append(b,i,bar); return k; })); }
    bawah.textContent = `⏱ ${Math.floor(Math.max(0,data.baki)/60)}:${String(Math.floor(Math.max(0,data.baki)%60)).padStart(2,'0')} · Hidang ${data.hidang} · ${data.latih?'Latihan':'RC +'+data.rc}${data.tangan?' · Pegang: '+(data.tangan.pinggan?'Pinggan '+data.tangan.isi.map(x=>IKON[x]).join(''):NAMA[data.tangan]):''}`;
    if (data.baki<=0) habis();
  }

  function habis(sebab){
    if (!data) return;
    const d = data, bintang = d.ajar ? (d.hidang?3:0) : d.hidang>=6 ? 3 : d.hidang>=4 ? 2 : d.hidang>=1 ? 1 : 0;
    data = null; sasaran = null; hud.hidden = true; scene.remove(d.dipegang);
    for (const s of stesen){ s.isi = null; s.t = 0; s.rupa.clear(); }
    if (!d.latih) kedai.kemas();
    selesai({bintang, hidang:d.hidang, rc:d.latih?0:d.rc, latih:d.latih, sebab});
  }

  const api = {
    scene, camera,
    get aktif(){ return !!data; },
    get data(){ return data; },
    stesen, pergi,
    kemas(dt){ if (data) bingkai(dt); },
    saiz(){
      camera.aspect = innerWidth/innerHeight;
      const j = 16.5*Math.max(1, 2/camera.aspect);
      camera.position.set(.3, j*.82, j*.57); camera.lookAt(.3,.1,-.1); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    },
    async mula(fail, {latih=false, ajar=false}={}){
      if (!chef){
        // pelanggan guna watak yang dah dimuatkan masa mula, jadi tak perlu muat turun lagi
        const semua = await Promise.all([fail,'watak/Suit.gltf','watak/Wanita.glb','watak/Farmer.gltf','watak/Worker.gltf'].map((f,i) => model(f, i?12:0, i?0:1.6, {tinggi:2.4, ibu:scene})));
        [chef, ...pelanggan] = semua; pelanggan.forEach(o => o.visible = false);
      }
      pelanggan.forEach(o => { o.visible = false; o.userData = {}; });
      chef.position.set(0,0,1.8); chef.rotation.y = 0;
      paparan(); hud.hidden = false; nota.hidden = true;
      data = {latih, ajar, tahap:simpan.tahap, baki:MASA, seterus:1.5, pesanan:[], tangan:null, bersih:4, kotor:[], sinki:0, hidang:0, rc:0, jalan:[], tiba:true, ikan:[], nota:0, dipegang:new THREE.Group()};
      scene.add(data.dipegang); api.saiz();
      return new Promise(r => selesai = r);
    },
  };
  return api;
}
