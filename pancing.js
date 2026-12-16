// Memancing 3D: lontar, tunggu, sentap, karau, angkat, ukur dan ambil gambar.
import * as THREE from 'three';

// [nama, warna badan, warna perut, cm min, cm maks, kg pada saiz maks]
const IKAN = [['Tilapia',0x8a9aa0,0xe8e2c8,18,36,1.4], ['Keli',0x3f3a34,0xc9b98a,25,55,2.2], ['Patin',0x6f8fa8,0xf1f4f6,30,70,4.5],
  ['Haruan',0x4d5a30,0xd8d0a0,30,65,3.2], ['Kelah',0xc98a2c,0xf6dc8a,35,80,6.5]];

export function buatPancing({renderer, model, bahanAir, pokok}){
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9bd3ee); scene.fog = new THREE.Fog(0x9bd3ee, 28, 75);
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 200);
  scene.add(new THREE.HemisphereLight(0xe4f6ff, 0x5f8438, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0cf, 2.2); sun.position.set(6,14,8); sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12}); sun.shadow.mapSize.set(1024,1024); scene.add(sun);

  const mats = {};
  const mat = c => mats[c] ??= new THREE.MeshStandardMaterial({color:c, roughness:.85, flatShading:true});
  function mesh(geo,c,x=0,y=0,z=0,ibu=scene){ const m = new THREE.Mesh(geo, mat(c)); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; ibu.add(m); return m; }
  const box = (w,h,d,c,x,y,z,ibu) => mesh(new THREE.BoxGeometry(w,h,d), c, x,y,z, ibu);

  // ---- pemandangan: sungai, jeti, tebing seberang ----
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
  box(.45,.4,.45, 0xa8823f, 1.1,.85,.4);                                        // bakul

  // ---- joran, tali, pelampung ----
  const joran = []; let induk = new THREE.Group(); induk.position.set(.32,1.95,.35); induk.rotation.x = .95; scene.add(induk);
  const pangkalJoran = induk;
  for (let i=0;i<4;i++){
    mesh(new THREE.CylinderGeometry(.045-i*.008,.052-i*.008,.62,6), i?0xc9a85a:0x6b3f24, 0,.31,0, induk);
    const sambung = new THREE.Group(); sambung.position.y = .62; induk.add(sambung); joran.push(sambung); induk = sambung;
  }
  const hujung = joran[3];
  const tali = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:12},()=>new THREE.Vector3())), new THREE.LineBasicMaterial({color:0xffffff}));
  tali.frustumCulled = false; scene.add(tali);
  const pelampung = new THREE.Group(); scene.add(pelampung);
  mesh(new THREE.SphereGeometry(.14,10,8), 0xd8402f, 0,.06,0, pelampung); mesh(new THREE.SphereGeometry(.1,10,8), 0xf7f3e8, 0,.19,0, pelampung);

  // riak dan percikan
  const riak = [...Array(10)].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.3,.38,24).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0, depthWrite:false})); m.userData.u = 9; scene.add(m); return m; });
  const titis = [...Array(40)].map(() => { const m = mesh(new THREE.IcosahedronGeometry(.07,0), 0xcdeff8); m.visible = false; return m; });
  let iRiak = 0, iTitis = 0;
  const beriak = (x,z,besar=1) => { const m = riak[iRiak++%riak.length]; m.position.set(x,.05,z); m.userData = {u:0, besar}; };
  const percik = (x,z,n=12) => { for (let i=0;i<n;i++){ const m = titis[iTitis++%titis.length]; m.visible = true; m.position.set(x,.1,z);
    m.userData.v = new THREE.Vector3((Math.random()-.5)*2.4, 2+Math.random()*3, (Math.random()-.5)*2.4); } beriak(x,z,2); };

  function buatIkan([nama,badan,perut]){
    const g = new THREE.Group();                         // panjang 2 unit, kepala di +x
    const b = mesh(new THREE.SphereGeometry(.62,12,9), badan, 0,0,0, g); b.scale.set(1.35,.62,.36);
    const p = mesh(new THREE.SphereGeometry(.56,12,9), perut, .04,-.1,0, g); p.scale.set(1.3,.52,.37);
    const ekor = new THREE.Group(); ekor.position.x = -.76; g.add(ekor);
    const e = mesh(new THREE.ConeGeometry(.34,.5,4), badan, -.2,0,0, ekor); e.rotation.z = -Math.PI/2; e.scale.z = .2;
    mesh(new THREE.ConeGeometry(.22,.42,4), badan, -.05,.42,0, g).scale.z = .2;
    for (const s of [-1,1]){
      mesh(new THREE.SphereGeometry(.075,8,6), 0xffffff, .52,.08,.19*s, g); mesh(new THREE.SphereGeometry(.042,8,6), 0x14181a, .55,.08,.245*s, g);
      const f = mesh(new THREE.ConeGeometry(.12,.36,4), badan, .1,-.16,.25*s, g); f.rotation.z = 2.2; f.scale.z = .25;
      if (nama==='Keli') for (const dy of [.04,-.1]){ const m = box(.5,.015,.015, 0x2a2622, .9,dy,.1*s, g); m.rotation.y = -.5*s; }
    }
    g.userData.ekor = ekor; return g;
  }

  // ---- paparan butang ----
  const hud = document.createElement('div'); hud.id = 'hud'; hud.hidden = true; document.body.append(hud);
  const el = (tag, kelas, teks, ibu=hud) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks) e.textContent = teks; ibu.append(e); return e; };
  let info, kotak;
  function susun(teks){ hud.replaceChildren(); info = el('div','kad-atas',teks); kotak = el('div','bawah'); }
  const butang = (teks, f, ibu=kotak) => { const b = el('button','besar',teks,ibu); b.onclick = f; return b; };

  let fasa = null, masa = 0, selesai, watak, ikan, bayang, tahan = false, data = {}, umpan = false;
  const sasar = new THREE.Vector3(.3,0,8), v = new THREE.Vector3(), v2 = new THREE.Vector3();
  const pandang = new THREE.Vector3(), lihat = new THREE.Vector3(), lihatKini = new THREE.Vector3();
  function kamera(x,y,z, tx,ty,tz, terus){ pandang.set(x,y,z); lihat.set(tx,ty,tz); if (terus){ camera.position.copy(pandang); lihatKini.copy(lihat); } }

  function tukar(f){ fasa = f; masa = 0; }
  function sedia(){
    tukar('sedia'); susun('Tekan Lontar untuk campak tali.');
    pelampung.visible = false; butang('🎣 Lontar', () => { tukar('lontar'); sasar.set((Math.random()-.3)*3, 0, 6.5+Math.random()*3); susun('Wuiii...'); });
    butang('Balik', () => tamat(0)).classList.add('kedua');
    kamera(6.2,4.4,-4.6, 0,1.2,3.6);
  }
  function tunggu(){
    tukar('tunggu'); data.gigit = (umpan?2:4)+Math.random()*3; susun(umpan ? 'Umpan dah dipasang. Tunggu pelampung tenggelam...' : 'Tak ada umpan, sabar sikit. Tunggu pelampung tenggelam...');
    butang('Sentap!', () => { if (fasa==='gigit') mulaKarau(); else gagal('Awal sangat, ikan lari.'); });
  }
  function mulaKarau(){
    const r = Math.random(), j = IKAN[r<.32?0 : r<.56?1 : r<.76?2 : r<.93?3 : 4], nisbah = Math.random();
    data = {j, cm:Math.round(j[3]+(j[4]-j[3])*nisbah), jarak:1, tegang:.3, puncak:0, meronta:0, seterusnya:1.2};
    data.kg = +(j[5]*Math.pow(data.cm/j[4],3)).toFixed(2);
    bayang = buatIkan(j); bayang.scale.setScalar(.35+data.cm/90); scene.add(bayang);
    tukar('karau'); percik(sasar.x,sasar.z);
    susun('Tahan KARAU untuk tarik. Lepaskan bila tali terlalu tegang!');
    const bar = el('div','tegang', '', info), isi = el('span','', '', bar), jauh = el('div','', '', info);
    data.isi = isi; data.jauh = jauh;
    const b = butang('🎣 KARAU (tahan)', () => {});
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); tahan = true; }; b.onpointerup = b.onpointercancel = () => tahan = false;
  }
  function gagal(teks){ tukar('gagal'); tahan = false; if (bayang){ scene.remove(bayang); bayang = null; } susun(teks);
    butang('Cuba lagi', sedia); butang('Balik', () => tamat(0)).classList.add('kedua'); }
  function naik(){
    tukar('naik'); tahan = false; data.bintang = data.puncak<.75 ? 3 : data.puncak<.9 ? 2 : 1; data.mula = bayang.position.clone();
    percik(data.mula.x, data.mula.z, 24); pelampung.visible = false; susun('Naik dah!!');
  }
  function pegang(){
    tukar('pegang'); watak.rotation.y = 0; pangkalJoran.visible = tali.visible = false;
    bayang.rotation.set(0,0,0); bayang.scale.setScalar(.2+data.cm/200); kamera(.9,2.35,4.3, 0,1.7,0);
    susun(`${data.j[0]}! ${'★'.repeat(data.bintang)}`);
    butang('📏 Ukur', ukur); butang('📸 Ambil gambar', gambar);
    butang('Masuk bakul', () => tamat(data.bintang)).classList.add('kedua');
  }
  let pembaris;
  function ukur(){
    if (!pembaris){
      pembaris = new THREE.Group(); scene.add(pembaris);
      const L = bayang.scale.x*2;
      box(L,.09,.03, 0xffd166, 0,0,0, pembaris);
      for (let i=0;i<=10;i++) box(.012, i%5?.04:.07, .035, 0x3a2600, -L/2+L*i/10, .01,.004, pembaris);
    }
    info.textContent = `📏 ${data.j[0]} · panjang ${data.cm} cm · berat ${data.kg} kg`;
  }
  function gambar(){
    renderer.render(scene,camera);                       // ambil terus selepas lukis
    const url = renderer.domElement.toDataURL('image/jpeg', .85);
    const bingkai = el('div','polaroid'); const img = el('img','', '', bingkai); img.src = url; img.alt = 'Gambar tangkapan';
    el('b','', `${data.j[0]} · ${data.cm} cm · ${data.kg} kg`, bingkai);
    const a = el('a','', 'Simpan gambar', bingkai); a.href = url; a.download = `tangkapan-${data.j[0]}.jpg`;
    butang('Tutup', () => bingkai.remove(), bingkai);
  }
  function tamat(bintang){
    tukar(null); hud.hidden = true; hud.replaceChildren(); tahan = false;
    for (const o of [watak, bayang, pembaris]) if (o) scene.remove(o);
    watak = bayang = pembaris = null; selesai(bintang);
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
    for (const [s,k] of [['L',1],['R',-1]]){
      halakan(data.tulang['UpperArm'+s], .3*k, -1, .22);
      halakan(data.tulang['LowerArm'+s], -.05*k, -.05, 1);
    }
  }
  function tengahTangan(){                              // ikan duduk di antara dua pergelangan tangan
    v.set(0,0,0); let n = 0;
    for (const s of ['L','R']){ const w = data.tulang['LowerArm'+s]?.children.find(c => c.isBone); if (w){ w.updateWorldMatrix(true,false); v.add(w.getWorldPosition(v2)); n++; } }
    return n ? v.divideScalar(n).add(v2.set(0,.04,.14)) : v.set(0,1.6,.6);
  }

  function bingkai(dt){
    masa += dt;
    const t = performance.now()/1000;
    bahanAir.uniforms.t.value += dt;
    camera.position.lerp(pandang, Math.min(1,3*dt)); lihatKini.lerp(lihat, Math.min(1,4*dt)); camera.lookAt(lihatKini);
    perahu.position.y = .1+Math.sin(t*1.4)*.05;
    let lentur = .03;
    if (fasa==='lontar'){
      const p = Math.min(1,masa/1);
      pangkalJoran.rotation.x = p<.35 ? .95-p*4 : -.45+Math.min(1,(p-.35)*3)*1.7;
      pelampung.visible = p>.4;
      const k = Math.max(0,(p-.4)/.6);
      pelampung.position.set(.3+(sasar.x-.3)*k, 3+(0-3)*k + Math.sin(k*Math.PI)*2, 1.5+(sasar.z-1.5)*k);
      if (p===1){ pangkalJoran.rotation.x = .95; percik(sasar.x,sasar.z,8); tunggu(); }
    } else if (fasa==='tunggu'){
      pelampung.position.set(sasar.x, Math.sin(t*3)*.04, sasar.z);
      if (Math.random()<dt*.6) beriak(sasar.x,sasar.z,.8);
      if (masa>data.gigit){ tukar('gigit'); percik(sasar.x,sasar.z,8); info.textContent = '❗ Ikan makan! Sentap sekarang!'; info.classList.add('gegar'); }
    } else if (fasa==='gigit'){
      pelampung.position.set(sasar.x+Math.sin(t*30)*.08, -.16+Math.sin(t*20)*.08, sasar.z); lentur = .12;
      if (Math.random()<dt*7) beriak(sasar.x,sasar.z,1.4);
      if (masa>(umpan?1.6:1.1)) gagal('Lambat, ikan terlepas.');
    } else if (fasa==='karau'){
      data.seterusnya -= dt;
      if (data.seterusnya<0){ data.meronta = .6+Math.random()*.8; data.seterusnya = 1.8+Math.random()*1.8; percik(bayang.position.x,bayang.position.z,8); }
      data.meronta -= dt; const ronta = data.meronta>0;
      data.tegang = Math.max(0, data.tegang + dt*(tahan ? (ronta?.75:.22) : (ronta?-.12:-.55)));
      data.puncak = Math.max(data.puncak, data.tegang);
      data.jarak = Math.min(1.25, data.jarak + dt*(tahan ? -(ronta?.05:.17) : (ronta?.08:.02)));
      const x = sasar.x*data.jarak + Math.sin(t*(ronta?9:2.5))*(ronta?1.1:.35)*data.jarak;
      bayang.position.set(x, -.12+(ronta?Math.sin(t*14)*.12:0), 2.2+(sasar.z-2.2)*data.jarak);
      bayang.rotation.y = Math.sin(t*(ronta?9:2.5))>0 ? 0 : Math.PI;
      pelampung.position.copy(bayang.position).setY(.02);
      if (Math.random()<dt*(ronta?12:4)) beriak(bayang.position.x,bayang.position.z,ronta?1.6:.9);
      lentur = .06+data.tegang*.3; pangkalJoran.rotation.x = .95-data.tegang*.35;
      data.isi.style.width = Math.min(100,data.tegang*100)+'%'; data.isi.style.background = data.tegang>.75?'#e5533d':data.tegang>.5?'#f4a22d':'#4caf50';
      data.jauh.textContent = `Jarak ${Math.max(0,data.jarak*12).toFixed(1)} m${ronta?' · Ikan meronta!':''}`;
      if (data.tegang>=1) gagal('Tali putus! Jangan karau masa ikan meronta.');
      else if (data.jarak<=0) naik();
    } else if (fasa==='naik'){
      const p = Math.min(1,masa/1.1);
      bayang.position.lerpVectors(data.mula, v.set(0,2.1,.75), p); bayang.position.y += Math.sin(p*Math.PI)*2;
      bayang.rotation.set(0, 0, Math.sin(t*18)*.5);
      if (p===1) pegang();
    } else if (fasa==='pegang'){
      posTangan();
      bayang.position.copy(tengahTangan()); bayang.rotation.set(0,0,Math.sin(t*6)*.04);
      if (pembaris) pembaris.position.set(0, bayang.position.y - bayang.scale.y*.55, 1.25);
    }
    if (bayang) bayang.userData.ekor.rotation.y = Math.sin(t*(fasa==='pegang'?5:14))*.45;
    // joran melentur, tali ikut hujung joran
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

  const api = {
    scene, camera,
    get aktif(){ return !!watak; },
    get fasa(){ return fasa; },
    kemas(dt){ bingkai(dt); },
    saiz(){ camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); },
    async mula(adaUmpan, fail){
      umpan = adaUmpan; data = {};
      const w = await model(fail, 0,0, {tinggi:2.4, ibu:scene}); w.position.y = .64;
      watak = w; pangkalJoran.visible = true; hud.hidden = false; api.saiz();
      sedia(); camera.position.copy(pandang); lihatKini.copy(lihat);
      return new Promise(r => selesai = r);
    },
  };
  return api;
}
