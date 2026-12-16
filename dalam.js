// Dalam kedai: bilik 3D, senarai barang, beli dengan Royal Cash.
import * as THREE from 'three';
import {nilaiIkan} from './pancing.js';

const KEDAI = {
  ibu:    {nama:'Air Tangan Ibu', lantai:0xb9b2a4, dinding:0xd9b98a},
  paklong:{nama:'Pasar Pak Long', tuan:'watak/Casual_2.gltf', lantai:0xbfc6c0, dinding:0xf0c76e, ayat:'Pilih lah, semua segar.', barang:[
    ['beras','Beras 5kg',14],['santan','Santan',4],['telur','Telur sepapan',12],['ayam','Ayam seekor',16],['bilis','Ikan bilis',8],['cili','Cili kering',6],['timun','Timun',3],['kacang','Kacang tanah',5]]},
  zeti:   {nama:'Hardware Zeti', tuan:'watak/Wanita.glb', lantai:0x9ea3a8, dinding:0x7fc4c9, ayat:'Nak baiki apa dulu?', barang:[
    ['penyapu','Penyapu dan mop',8],['paku','Paku sekotak',6],['papan','Papan kayu',25],['cat','Cat dinding',30],['paip','Paip sinki',18],['mentol','Mentol lampu',7]]},
  aisyah: {nama:'Perabot Aisyah', tuan:'watak/Wanita.glb', lantai:0xc99a62, dinding:0xd99a8b, ayat:'Yang ni tahan lama, percayalah.', barang:[
    ['meja','Meja makan',40],['kerusi','Kerusi',15],['rak','Rak dapur',45],['kipas','Kipas siling',60],['peti','Peti sejuk',120],['pasu','Pasu hiasan',12]]},
  ahseng: {nama:'Umpan Ah Seng', tuan:'watak/Worker.gltf', lantai:0x9a7a55, dinding:0x9fb7a0, ayat:'Umpan baru sampai pagi tadi.', barang:[
    ['umpan','Umpan cacing',3],['udang','Umpan udang',5],['joran','Joran buluh',35],['bakul','Bakul ikan',10]]},
};
const SEMUA = {...Object.fromEntries(Object.values(KEDAI).flatMap(k => (k.barang??[]).map(([id,n]) => [id,n]))), ikan:'Ikan segar'};
export const KERJA = [               // [id, nama, bahan diperlukan, bahan habis guna]
  ['sapu','Bersihkan habuk',['penyapu'],false], ['dinding','Baiki dinding',['papan','paku','cat'],true],
  ['lampu','Pasang lampu',['mentol'],true], ['meja','Cukupkan meja',['meja','kerusi'],false],
  ['bahan','Belajar masak nasi lemak',['beras','santan','telur','bilis','cili','timun','kacang'],false]];
const WARNA = {beras:0xf4f1e6, santan:0xe8f4ff, telur:0xe9c9a0, ayam:0xf2b8a0, bilis:0xb9c2c9, cili:0xd8402f, timun:0x4fa043, kacang:0xb98a5a,
  penyapu:0xc99a35, paku:0x8a8f94, papan:0x9a6437, cat:0x2d7fc1, paip:0x6b7680, mentol:0xfff1b0, umpan:0x8a5530, udang:0xf4a27d, joran:0xc9a85a, bakul:0xa8823f};

export function buatKedai({model, rcEl}){
  let simpan = {rc:250, barang:{}, siap:{}, tahap:1};
  try { simpan = {...simpan, ...JSON.parse(localStorage.getItem('bk-simpan'))}; } catch {}
  const tulis = () => { rcEl.textContent = 'RC '+simpan.rc; document.querySelector('#tahap').textContent = 'Tahap '+simpan.tahap; try { localStorage.setItem('bk-simpan', JSON.stringify(simpan)); } catch {} };
  tulis();

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x10262b);
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x6a5a48, 1.7));
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.position.set(6,14,9); sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12}); sun.shadow.mapSize.set(1024,1024); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 100);
  const panel = document.querySelector('#panel');
  let bilik, id = null;

  const mats = {};
  const mat = c => mats[c] ??= new THREE.MeshStandardMaterial({color:c, roughness:.9, flatShading:true});
  function benda(geo, c, x,y,z){ const m = new THREE.Mesh(geo, mat(c)); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; bilik.add(m); return m; }
  const box = (w,h,d,c,x,y,z) => benda(new THREE.BoxGeometry(w,h,d), c, x,y,z);
  const cyl = (r,h,c,x,y,z) => benda(new THREE.CylinderGeometry(r,r,h,12), c, x,y,z);
  const m3 = (fail,x,z,opt={}) => model('dapur/'+fail+'.glb', x,z, {...opt, ibu:bilik});

  function rangka(k){
    box(12,.3,9, k.lantai, 0,-.15,0);
    for (let x=-5;x<=5;x+=2) for (let z=-3.5;z<=3.5;z+=2) if ((x+z/1)%4) box(1.96,.02,1.96, new THREE.Color(k.lantai).offsetHSL(0,0,.05).getHex(), x,.01,z+.0);
    box(12.3,3.6,.3, k.dinding, 0,1.8,-4.65); box(.3,3.6,9, k.dinding, -6.15,1.8,0);
    for (const x of [-3,2]){ box(1.8,1.3,.1, 0xf2ead3, x,2.3,-4.48); box(1.6,1.1,.12, 0x9bd3ee, x,2.3,-4.48); box(.07,1.1,.14, 0xf2ead3, x,2.3,-4.48); }
  }

  // ---- kedai makan keluarga: ikut apa yang pemain dah beli ----
  function kedaiMakan(){
    const ada = n => simpan.barang[n]||0, baiki = simpan.siap.dinding;
    if (baiki) box(12,1.1,.1, 0x2f7d6d, 0,.55,-4.45);
    else {
      for (const [x,y,w] of [[-5,1.2,1.1],[-.4,2.9,.7],[4.4,1.6,1.3]]) box(w,.6,.05, 0x8a7458, x,y,-4.47);
      for (const [x,z,r] of [[-1,1.5,.3],[3.6,2.6,1.2],[-4,3,2]]){ const p = box(1.5,.12,.28, 0x7a4a2b, x,.08,z); p.rotation.y = r; }
    }
    if (!simpan.siap.sapu) for (let i=0;i<22;i++) cyl(.08+i%3*.07,.015, 0x8d8468, -5+(i*37%100)/10, .04, -2+(i*53%60)/10);
    m3('Stove with multi burner', -4.7,-3.7, {lebar:2}); m3('Kitchentable Sink', -2.4,-3.7, {lebar:1.9});
    m3('Kitchen Cabinet', -.3,-3.8, {lebar:1.6}); m3('Fridge', ada('peti')?4.9:1.5,-3.7, {tinggi:ada('peti')?2.6:2});
    m3('Pot of Stew', -5.2,-1.4, {lebar:.8});
    box(.5,1,3.4, 0x8a5530, 3.6,.5,-1.2); box(.8,.12,3.6, 0xe4c28c, 3.6,1.06,-1.2);                        // kaunter
    const meja = Math.min(1+ada('meja'),4), kerusi = Math.min(2+ada('kerusi'),8);
    const tapak = [[-2.6,1],[1,1.2],[-2.6,3.3],[1,3.4]];
    for (let i=0;i<meja;i++) m3('Table', ...tapak[i], {lebar:1.6});
    for (let i=0;i<kerusi;i++){ const t = tapak[Math.floor(i/2)%meja]; m3('Chair', t[0]+(i%2?1.2:-1.2), t[1], {tinggi:1.2, ry:i%2?-Math.PI/2:Math.PI/2}); }
    ['beras','santan','telur','ayam','bilis','cili','timun','kacang'].filter(ada).forEach((n,i) => stok(n, -5.4, -.2+i*.55));
    for (let i=0;i<ada('rak');i++){ box(2,.1,.5, 0x9a6437, 3.4,2.2+i*.6,-4.3); for (let j=0;j<4;j++) cyl(.16,.3, 0xe9e1c8, 2.7+j*.45,2.4+i*.6,-4.3); }
    if (ada('kipas')){ cyl(.06,.8, 0x3f454d, 0,3.4,.5); for (let i=0;i<4;i++){ const b = box(1.3,.04,.28, 0xf2ead3, 0,3,.5); b.rotation.y = i*Math.PI/4; } }
    for (let i=0;i<Math.min(ada('pasu'),3);i++){ cyl(.3,.5, 0xb5523b, 5.3,.25,1+i*1.3); benda(new THREE.IcosahedronGeometry(.45,0), 0x3f8f3a, 5.3,.9,1+i*1.3); }
    if (simpan.siap.lampu) for (const x of [-3,2]){ const m = benda(new THREE.SphereGeometry(.18,10,8), 0xfff1b0, x,3.3,-3.6); m.material = new THREE.MeshBasicMaterial({color:0xfff1b0}); }
  }
  function stok(n,x,z){ box(.55,.4,.45, 0x9a6437, x,.2,z); box(.42,.18,.34, WARNA[n]??0xcccccc, x,.48,z); }

  // ---- kedai jualan ----
  function kedaiJual(k, kid){
    k.barang.forEach(([n],i) => {                                   // rak pameran di dinding belakang
      if (kid==='aisyah') return;
      const x = -4.6+(i%4)*2.4, y = i<4 ? 1.9 : .8;
      box(2,.1,.8, 0x8a5530, x,y,-4);
      for (let j=0;j<4;j++){
        const px = x-.7+j*.46, c = WARNA[n];
        if (['santan','cat','paku','umpan','udang','telur'].includes(n)) cyl(.18,.42,c,px,y+.27,-4);
        else if (['timun','papan','joran','penyapu','paip'].includes(n)) box(.14,.14,.7,c,px,y+.13,-4);
        else box(.38,.46,.4,c,px,y+.28,-4);
      }
    });
    if (kid==='aisyah'){
      m3('Table', -3.6,-2.4, {lebar:2}); m3('Chair', -2,-2.4, {tinggi:1.3, ry:-1.57}); m3('Round Table', .6,-2.6, {lebar:1.7});
      m3('Fridge', 4.6,-3.6, {tinggi:2.6}); m3('Kitchen Cabinet', 2.6,-3.8, {lebar:1.6});
      cyl(.35,.6,0xb5523b,-5.2,.3,1); benda(new THREE.IcosahedronGeometry(.55,0),0x3f8f3a,-5.2,1.1,1);
    }
    if (kid==='paklong') ['Crate of Tomatoes','Crate of Carrots','Crate of Onions','Crate of Potatoes','Crate of steaks'].forEach((f,i) => m3(f, -4.6+i*1.5, 1.8, {lebar:1.2}));
    if (kid==='zeti') for (let i=0;i<6;i++) box(.18,.12,2.6, 0x9a6437, -5.3+i*.25, .1+i*.02, 1.4);
    if (kid==='ahseng') for (let i=0;i<3;i++){ cyl(.7,.7, 0x3f6f9a, -4.4+i*1.7,.35,1.6); cyl(.62,.05, 0x4fc3d9, -4.4+i*1.7,.72,1.6); }
    box(3,1,.8, 0x8a5530, 3.4,.5,.6); box(3.2,.12,1, 0xe4c28c, 3.4,1.06,.6);
    model(k.tuan, 3.4,-.4, {tinggi:2.4, ibu:bilik});
  }

  const nama = t => String(t).replace(/[^\p{L} ]/gu,'');
  const DAPUR = ['beras','santan','telur','ayam','cili','timun'];          // bahan masak, boleh dihantar terus
  const habis = () => DAPUR.filter(n => !simpan.barang[n] && !simpan.sajian?.[n]);
  const kosStok = () => habis().reduce((j,n) => j+KEDAI.paklong.barang.find(b => b[0]===n)[2], 0);
  let troli = {};                                           // id barang -> kuantiti, belum dibayar
  const hargaDi = n => KEDAI[id].barang.find(b => b[0]===n)[2];
  const jumlah = () => Object.entries(troli).reduce((j,[n,q]) => j+hargaDi(n)*q, 0);
  function lukisTroli(){
    const isi = Object.entries(troli);
    if (!isi.length) return '<div class="troli"><b>🛒 Troli kosong</b><small>Tekan + untuk masukkan barang.</small></div>';
    return `<div class="troli"><b>🛒 Troli</b>`+isi.map(([n,q]) =>
      `<div class="baris"><span>${SEMUA[n]}<small>RC ${hargaDi(n)*q}</small></span><span class="kira"><button data-kurang="${n}">−</button><b>${Number(q)}</b><button data-tambah="${n}">+</button><button data-buang="${n}">✕</button></span></div>`).join('')
      +`${jumlah()>simpan.rc?'<small>Duit tak cukup, kurangkan barang.</small>':''}</div>`
      +`<button class="bayar" data-bayar="1" ${jumlah()>simpan.rc?'disabled':''}>🛒 ${isi.reduce((j,[,q]) => j+q, 0)} barang · Bayar RC ${jumlah()}</button>`;
  }
  function lukisPanel(){
    const k = KEDAI[id];
    let isi = `<header><b>${k.nama}</b><b>RC ${Number(simpan.rc)||0}</b><button id="keluar">Keluar</button></header>`;
    if (id==='ibu'){
      const m = api.petunjuk?.();
      if (m) isi += `<p><b>➤ ${m.teks.replace('masuk Air Tangan Ibu, ','')}</b><br><small>Barang dalam bilik tu hiasan. Tekan butang dalam senarai ni.</small></p>`+(m.id!=='ibu'?'<button class="ini" data-pergi="1">Tunjuk jalan</button>':'');
      isi += '<h4>Senarai kerja</h4>'+KERJA.map(([kid,t,perlu]) => {
        const kurang = perlu.filter(n => !simpan.barang[n]), siap = simpan.siap[kid];
        return `<div class="baris"><span>${siap?'✅':'⬜'} ${t}<small>${siap?'Siap '+'★'.repeat(siap):kurang.length?'Perlu: '+kurang.map(n=>SEMUA[n]).join(', '):'Bahan cukup'}</small></span>${siap?'':!kurang.length?`<button data-k="${kid}">Buat</button>`:`<button data-beli="${kid}" ${(api.kos?.(kid)??0)>simpan.rc?'disabled':''}>Beli &amp; buat · RC ${api.kos?.(kid)??0}</button>`}</div>`; }).join('');
      const stoknya = Object.entries(simpan.barang).filter(([n,j]) => j>0 && SEMUA[n]);
      isi += '<h4>Dapur</h4>'+(simpan.tahap>1 ? '<button data-masak="buka">🍳 Buka kedai</button>' : '<p>Siapkan semua kerja untuk buka kedai.</p>')
        +(simpan.tahap>1 && habis().length ? `<button data-stok="1" ${kosStok()>simpan.rc?'disabled':''}>🛵 Pesan stok dari Pak Long · RC ${kosStok()}</button>` : '')+'<button data-masak="latih">👩‍🍳 Latihan masak dengan Ibu</button>';
      isi += `<p>Peti ikan: ${simpan.peti?.length||0} ekor</p>`;
      isi += '<h4>Stor</h4>'+(stoknya.length ? stoknya.map(([n,j]) => `<div class="baris"><span>${SEMUA[n]}</span><b>×${Number(j)||0}</b></div>`).join('') : '<p>Kosong. Beli barang di Legenda.</p>');
    } else {
      isi += `<p>"${k.ayat}"</p>`+k.barang.map(([n,nama,harga]) =>
        `<div class="baris"><span>${nama}<small>RC ${harga}${simpan.barang[n]?' · ada '+Number(simpan.barang[n]):''}</small></span><button data-tambah="${n}">+ Troli</button></div>`).join('')+lukisTroli();
      if (id==='ahseng'){
        isi += `<button data-mancing="1">🎣 Pergi memancing</button><h4>Peti ikan · ${Number(simpan.poin)||0} poin</h4>`;
        const peti = simpan.peti??[];
        isi += peti.length ? peti.map((f,i) => `<div class="baris"><span>${nama(f.nama)}<small>${Number(f.cm)||0} cm · ${Number(f.kg)||0} kg</small></span><button data-jual="${i}">RC ${nilaiIkan(f).rc}</button></div>`).join('')
          +'<button data-jual="semua">Jual semua</button>' : '<p>Belum ada ikan untuk dijual.</p>';
      }
    }
    const skrol = panel.scrollTop; panel.innerHTML = isi; panel.scrollTop = skrol;
    const t = api.petunjuk?.();                                   // sorot butang yang patut ditekan
    if (t?.id===id) panel.querySelector(t.b ? `[data-tambah="${t.b}"]` : t.k ? `[data-k="${t.k}"],[data-beli="${t.k}"]` : t.masak ? '[data-masak="buka"]' : null)?.classList.add('ini');
  }
  function bina(){
    if (bilik) scene.remove(bilik);
    bilik = new THREE.Group(); scene.add(bilik);
    rangka(KEDAI[id]); id==='ibu' ? kedaiMakan() : kedaiJual(KEDAI[id], id);
  }
  panel.addEventListener('click', e => {
    if (e.target.id==='keluar') return api.keluar();
    const {k,mancing,masak,jual,pergi,beli,tambah,kurang,buang,bayar,stok:pesan} = e.target.dataset;
    if (tambah){ troli[tambah] = (troli[tambah]||0)+1; return lukisPanel(); }
    if (kurang){ if (--troli[kurang]<1) delete troli[kurang]; return lukisPanel(); }
    if (buang){ delete troli[buang]; return lukisPanel(); }
    if (bayar){ if (!jumlah() || jumlah()>simpan.rc) return; simpan.rc -= jumlah();
      for (const [n,q] of Object.entries(troli)) simpan.barang[n] = (simpan.barang[n]||0)+q;
      troli = {}; return api.kemas(); }
    if (pesan){ if (simpan.rc<kosStok()) return; simpan.rc -= kosStok(); habis().forEach(n => simpan.barang[n] = 1); return api.kemas(); }
    if (beli) return api.onBeliBuat?.(beli);
    if (pergi) return api.onPergi?.();
    if (masak) return api.onMasak?.(masak==='latih');
    if (jual){ const dijual = jual==='semua' ? simpan.peti.splice(0) : simpan.peti.splice(+jual,1);
      dijual.forEach(f => simpan.rc += nilaiIkan(f).rc); tulis(); return lukisPanel(); }
    if (k) return api.onKerja?.(k);
    if (mancing) return api.onMancing?.();
  });

  const api = {
    scene, camera,
    get buka(){ return id !== null; },
    nama: k => KEDAI[k].nama,
    simpan,
    kemas(){ tulis(); if (id){ bina(); lukisPanel(); } },     // selepas ganjaran
    masuk(k){ troli = {}; id = k; bina(); lukisPanel(); panel.hidden = false; panel.scrollTop = 0; this.saiz(); },
    keluar(){ id = null; panel.hidden = true; this.onKeluar?.(); },
    saiz(){                                             // bilik di kiri panel
      camera.aspect = innerWidth/innerHeight;
      const lebarPanel = panel.offsetWidth || 0;
      const jarak = 25 * Math.max(1, 1.5 / Math.max(.5,(innerWidth-lebarPanel)/innerHeight));
      camera.position.set(jarak*.36, jarak*.6, jarak*.72); camera.lookAt(0,.6,0);
      camera.setViewOffset(innerWidth, innerHeight, lebarPanel/2, 0, innerWidth, innerHeight);
    },
  };
  return api;
}
