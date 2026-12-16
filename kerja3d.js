// Kerja baiki pulih dalam 3D: pasang papan, ketuk paku, cat dinding; dan tukar mentol.
import * as THREE from 'three';

export function buatKerja({renderer}){
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 60);
  let scene, kemasKini = null, selesai, ketik = {}, masa = 0;
  const tween = [];
  const hud = document.createElement('div'); hud.id = 'kerja'; hud.hidden = true;
  const arahan = document.createElement('div'); arahan.className = 'arahan';
  const nota = document.createElement('div'); nota.className = 'nota';
  const henti = document.createElement('button'); henti.textContent = 'Berhenti'; henti.className = 'henti';
  hud.append(arahan, nota, henti); document.body.append(hud);
  henti.onclick = () => tamat(0);

  const mats = {};
  const mat = c => mats[c] ??= new THREE.MeshStandardMaterial({color:c, roughness:.8, flatShading:true});
  function mesh(geo,c,x,y,z,ibu=scene){ const m = new THREE.Mesh(geo, typeof c==='number'?mat(c):c); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; ibu.add(m); return m; }
  const box = (w,h,d,c,x,y,z,ibu) => mesh(new THREE.BoxGeometry(w,h,d), c, x,y,z, ibu);
  const sil = (ra,rb,h,c,x,y,z,ibu,n=16) => mesh(new THREE.CylinderGeometry(ra,rb,h,n), c, x,y,z, ibu);
  const sebut = (teks, buruk) => { nota.textContent = teks; nota.style.background = buruk?'#e5533d':'#2f9e55'; nota.hidden = false; nota.dataset.t = 1.4; };

  // ---- bunyi (dijana, tiada fail) ----
  let audio;
  function bunyi(frek, lama=.12, jenis='square', kuat=.25){
    try {
      audio ??= new (window.AudioContext||window.webkitAudioContext)(); audio.resume();
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = jenis; o.frequency.setValueAtTime(frek,t); o.frequency.exponentialRampToValueAtTime(frek*.4, t+lama);
      g.gain.setValueAtTime(kuat,t); g.gain.exponentialRampToValueAtTime(.001, t+lama);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t+lama);
    } catch {}
  }
  const gerak = (obj, ke, lama, siap) => tween.push({obj, dari:obj.position.clone(), ke:new THREE.Vector3(...ke), lama, u:0, siap});

  const v = new THREE.Vector3();
  const skrin = p => { v.copy(p).project(camera); return [(v.x+1)/2*innerWidth, (1-v.y)/2*innerHeight]; };
  const sinar = new THREE.Raycaster();
  const kena = (e, objek) => { sinar.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2), camera); return sinar.intersectObjects(objek, true)[0]; };
  const kanvas = renderer.domElement;
  kanvas.addEventListener('pointerdown', e => ketik.turun?.(e));
  kanvas.addEventListener('pointermove', e => ketik.gerak?.(e));
  addEventListener('pointerup', e => ketik.naik?.(e));
  addEventListener('pointercancel', e => ketik.naik?.(e));

  function mula(latar, kam, pandang){
    scene = new THREE.Scene(); scene.background = new THREE.Color(latar);
    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x55463a, 1.5); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff0d0, 1.7); sun.position.set(3,6,8); sun.castShadow = true;
    Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7}); sun.shadow.mapSize.set(1024,1024); scene.add(sun);
    camera.position.set(...kam); camera.userData = {kam, pandang}; api.saiz();
    tween.length = 0; masa = 0; ketik = {}; kemasKini = null; hud.hidden = false; nota.hidden = true;
    return {hemi, sun};
  }
  function tamat(bintang){
    if (!selesai) return;
    const f = selesai; selesai = null; ketik = {}; kemasKini = null; hud.hidden = true; scene = null; f(bintang);
  }
  const janji = () => new Promise(r => selesai = r);

  // ================= DINDING =================
  function dinding(){
    mula(0x2b211a, [1.6,.6,8.6], [0,0,0]);
    box(11,6.4,.3, 0xd9b98a, 0,0,-.2);
    box(4.9,2.9,.05, 0x241a12, 0,.1,-.02);                                   // lubang
    for (const x of [-2.1,0,2.1]) box(.22,2.9,.06, 0x5a3d24, x,.1,.01);
    box(11,.4,2, 0x8a5a32, 0,-3,.6);
    const papan = [], paku = [];
    [1.1,.1,-.9].forEach((y,i) => {
      const p = new THREE.Group(); p.position.set(-.3+i*.3, -2.55+i*.17, 1.1); scene.add(p); p.userData.y = y;
      box(5.2,.86,.16, [0xa9713f,0x9a6437,0xb07a48][i], 0,0,0, p);
      for (let j=0;j<6;j++) box(.8+j*.3,.015,.01, 0x7a4c28, -2+j*.75, -.3+(j*.27)%.6, .085, p);
      papan.push(p);
    });
    // tukul
    const tukul = new THREE.Group(); tukul.position.set(3.3,-1.6,2); scene.add(tukul);
    const ayun = new THREE.Group(); tukul.add(ayun);
    sil(.09,.11,1.5, 0x8a5a32, .62,-.62,0, ayun).rotation.z = Math.PI/4;
    box(.34,.36,.72, 0x6b7680, 0,0,0, ayun); box(.36,.38,.14, 0xb9c2c9, 0,0,-.4, ayun);
    tukul.visible = false;
    let fasa = 'papan', pasang = 0, silap = 0, pukul = 0, goncang = 0;
    arahan.textContent = '1/3 · Ketik papan untuk pasang pada lubang';

    function pacak(){
      fasa = 'paku'; tukul.visible = true; arahan.textContent = '2/3 · Ketik tepat atas kepala paku untuk ketuk';
      for (const p of papan) for (const x of [-2.1,2.1]){
        const g = new THREE.Group(); g.position.set(x, p.userData.y, .14); scene.add(g);
        const n = new THREE.Group(); n.position.z = .6; g.add(n);
        sil(.045,.02,.66, 0xc3cbd1, 0,0,-.3, n, 8).rotation.x = Math.PI/2;
        sil(.14,.14,.07, 0xe4e9ee, 0,0,.04, n).rotation.x = Math.PI/2;
        const cincin = mesh(new THREE.RingGeometry(.22,.28,24), new THREE.MeshBasicMaterial({color:0xffd166}), x, p.userData.y, .1);
        paku.push({g, n, dalam:0, cincin});
      }
    }
    function habuk(p){ for (let i=0;i<7;i++){ const m = box(.05,.05,.05, 0xd8b98a, p.x,p.y,p.z+.1); gerak(m, [p.x+(Math.random()-.5)*1.1, p.y-.3-Math.random()*.7, p.z+.5], .4, () => scene.remove(m)); } }
    function ketuk(x,y,z, lepas){                       // tukul pergi ke sasaran, hayun, balik
      pukul = .001; tukul.userData = {sasar:new THREE.Vector3(x,y,z+.45), lepas, sudah:false};
    }

    // cat
    let lukis, tekstur, sel, rol, sedangCat = false, lapisan;
    const L = 10.6, T = 5.6;
    function mulaCat(){
      fasa = 'cat'; tukul.visible = false; arahan.textContent = '3/3 · Seret jari untuk cat seluruh dinding';
      const c = document.createElement('canvas'); c.width = 512; c.height = 272; lukis = c.getContext('2d');
      tekstur = new THREE.CanvasTexture(c); tekstur.colorSpace = THREE.SRGBColorSpace;
      lapisan = new THREE.Mesh(new THREE.PlaneGeometry(L,T), new THREE.MeshStandardMaterial({map:tekstur, transparent:true, roughness:.7, depthWrite:false}));
      lapisan.position.set(0,0,.24); scene.add(lapisan);
      sel = new Set();
      rol = new THREE.Group(); scene.add(rol); rol.position.set(0,0,.5);
      sil(.2,.2,1, 0x2f9e78, 0,0,0, rol).rotation.z = Math.PI/2; sil(.04,.04,.9, 0x6b7680, .3,-.55,.1, rol); sil(.09,.09,.5, 0x8a5a32, .3,-1.15,.15, rol);
    }
    function cat(e){
      const h = kena(e, [lapisan]); if (!h) return;
      const px = h.uv.x*512, py = (1-h.uv.y)*272;
      lukis.fillStyle = '#2f9e78'; lukis.beginPath(); lukis.roundRect(px-34,py-22,68,44,12); lukis.fill(); tekstur.needsUpdate = true;
      rol.position.set(h.point.x, h.point.y, .5);
      for (let i=0;i<20;i++) for (let j=0;j<10;j++) if (Math.abs((i+.5)*25.6-px)<36 && Math.abs((j+.5)*27.2-py)<26) sel.add(i*10+j);
      const peratus = Math.min(100, Math.round(sel.size/180*100));
      arahan.textContent = `3/3 · Cat dinding: ${peratus}%`;
      if (peratus>=100){ fasa = 'siap'; bunyi(660,.3,'sine'); sebut('Cantik! Dinding macam baru.'); setTimeout(() => tamat(silap<=2?3:silap<=5?2:1), 1200); }
    }

    ketik.turun = e => {
      if (fasa==='papan'){
        const h = kena(e, papan.filter(p => !p.userData.pasang)); if (!h) return;
        const p = papan.find(q => q===h.object || q===h.object.parent); p.userData.pasang = true;
        gerak(p, [0,p.userData.y,.06], .35, () => { bunyi(140,.14,'triangle'); if (++pasang===3) pacak(); });
      } else if (fasa==='paku' && !pukul){
        let dekat = null, jarak = 1e9;
        for (const q of paku) if (q.dalam<3){ const [x,y] = skrin(q.n.getWorldPosition(new THREE.Vector3())); const d = Math.hypot(e.clientX-x, e.clientY-y); if (d<jarak){ jarak = d; dekat = q; } }
        if (dekat && jarak<34) ketuk(dekat.g.position.x, dekat.g.position.y, dekat.n.position.z+.1, () => {
          if (dekat.n.rotation.x){ dekat.n.rotation.set(0,0,0); sebut('Paku dah diluruskan'); bunyi(500,.08); return; }
          dekat.dalam++; dekat.n.position.z -= .2; goncang = .12; bunyi(900-dekat.dalam*150,.1); habuk(dekat.n.getWorldPosition(new THREE.Vector3()));
          if (dekat.dalam===3){ scene.remove(dekat.cincin); sebut('Masuk padat!'); bunyi(220,.16,'triangle'); if (paku.every(q => q.dalam===3)) setTimeout(mulaCat, 500); }
        });
        else if (dekat && jarak<80) ketuk(dekat.g.position.x+.15, dekat.g.position.y, dekat.n.position.z+.1, () => { silap++; dekat.n.rotation.x = .35; dekat.n.rotation.y = .3; bunyi(200,.15); sebut('Senget! Ketuk tepat di tengah', true); });
      } else if (fasa==='cat'){ sedangCat = true; cat(e); }
    };
    ketik.gerak = e => { if (fasa==='cat' && sedangCat) cat(e); };
    ketik.naik = () => sedangCat = false;
    kemasKini = dt => {
      if (pukul){
        pukul += dt; const u = tukul.userData;
        tukul.position.lerp(u.sasar, Math.min(1,22*dt));
        ayun.rotation.x = pukul<.13 ? pukul/.13*1.0 : pukul<.2 ? 1-(pukul-.13)/.07*1.25 : -.25+Math.min(.25,(pukul-.2)*2);
        if (pukul>.2 && !u.sudah){ u.sudah = true; u.lepas(); }
        if (pukul>.36){ pukul = 0; ayun.rotation.x = 0; }
      }
      for (const q of paku) if (q.dalam<3) q.cincin.scale.setScalar(1+Math.sin(masa*7)*.1);
      goncang = Math.max(0, goncang-dt);
      camera.position.x = camera.userData.kam[0] + (goncang ? (Math.random()-.5)*goncang*.5 : 0);
    };
    return janji();
  }

  // ================= LAMPU =================
  function lampu(){
    const {hemi, sun} = mula(0x17202b, [0,2.2,8.4], [0,1.9,0]);
    hemi.intensity = .75; sun.intensity = .6;
    box(11,6.5,.2, 0xc9a97d, 0,1.6,-1.4); box(11,.2,4, 0x8a7458, 0,4.9,0); box(11,.2,4, 0x7a5636, 0,-1.2,0);
    sil(.03,.03,1.2, 0x222222, 0,4.2,0); sil(.55,.95,.5, 0x2f7d6d, 0,3.55,0); sil(.2,.2,.45, 0x222222, 0,3.2,0);
    for (const x of [-1.15,1.15]) box(.14,4.6,.14, 0xb07a48, x-2.6+1.15,1,-.6).rotation.z = 0;   // tangga di belakang
    for (let i=0;i<7;i++) box(1.3,.1,.3, 0x9a6437, -2.6+1.15,-.8+i*.6,-.6);
    function buatMentol(rosak){
      const g = new THREE.Group(); scene.add(g);
      const kaca = new THREE.MeshStandardMaterial({color:rosak?0x6b6458:0xfdf6d8, roughness:.15, transparent:true, opacity:.82});
      mesh(new THREE.SphereGeometry(.42,24,18), kaca, 0,-.42,0, g);
      mesh(new THREE.CylinderGeometry(.19,.3,.24,20), kaca, 0,-.05,0, g);
      sil(.17,.17,.34, 0xb9c2c9, 0,.22,0, g);
      for (let i=0;i<4;i++) mesh(new THREE.TorusGeometry(.175,.022,6,20), 0x8a9298, 0,.1+i*.085,0, g).rotation.x = Math.PI/2;
      box(.07,.07,.04, 0x3a3f44, .17,.18,0, g);                              // tanda supaya pusingan nampak
      box(.05,.3,.02, rosak?0x222222:0xffa024, 0,-.42,.41, g);
      g.userData.kaca = kaca; return g;
    }
    const lama = buatMentol(true); lama.position.set(0,2.75,0);
    box(1.2,.9,.9, 0xb98a5a, 2.4,-.5,.6); const baru = buatMentol(false); baru.position.set(2.4,.45,.6);
    // suis
    box(.8,1.1,.15, 0xf2ead3, 3.5,1.6,-1.25);
    const tuil = box(.3,.5,.18, 0xd8402f, 3.5,1.72,-1.12); const suis = [tuil];
    const hentam = mesh(new THREE.BoxGeometry(1.2,1.5,.6), new THREE.MeshBasicMaterial({visible:false}), 3.5,1.6,-1.1); suis.push(hentam);
    const cahaya = new THREE.PointLight(0xffd58a, 0, 20, 1.2); cahaya.position.set(0,2.2,.4); scene.add(cahaya);
    const panah = mesh(new THREE.TorusGeometry(.85,.045,8,40,Math.PI*1.6), new THREE.MeshBasicMaterial({color:0xffd166}), 0,2.45,.3); panah.visible = false;
    const muncung = mesh(new THREE.ConeGeometry(.14,.3,10), panah.material, 0,0,0, panah);

    let fasa = 'tutup', pusingan = 0, sudut = null, silap = 0;
    const PERLU = Math.PI*2*2.5;
    arahan.textContent = '1/5 · Selamat dulu: ketik suis untuk tutup elektrik';
    function arah(ikutJam){                              // tunjuk anak panah pusingan
      panah.visible = true; panah.userData.jam = ikutJam;
      const a = ikutJam ? 0 : Math.PI*1.6;
      muncung.position.set(Math.cos(a)*.85, Math.sin(a)*.85, 0); muncung.rotation.z = ikutJam ? a+Math.PI : a;
    }
    const sudutDi = e => { const [x,y] = skrin(new THREE.Vector3(0,2.45,0)); return Math.atan2(y-e.clientY, e.clientX-x); };
    ketik.turun = e => {
      if (fasa==='tutup' && kena(e,suis)){ fasa = 'buka'; tuil.position.y = 1.48; bunyi(300,.06); arah(false); arahan.textContent = '2/5 · Pusing jari keliling mentol lama LAWAN arah jam ↺'; }
      else if (fasa==='ambil' && kena(e,[baru])){ fasa = 'gerak'; gerak(baru, [0,2.55,0], .7, () => { fasa = 'pasang'; pusingan = 0; arah(true); arahan.textContent = '4/5 · Pusing jari keliling mentol baru IKUT arah jam ↻'; }); }
      else if (fasa==='hidup' && kena(e,suis)){
        fasa = 'siap'; tuil.position.y = 1.72; bunyi(300,.06); baru.userData.kaca.emissive.set(0xffc45e); baru.userData.kaca.emissiveIntensity = 1.4; cahaya.intensity = 30; hemi.intensity = 1.6;
        scene.background.set(0x4a3a22); setTimeout(() => bunyi(880,.4,'sine'),120); sebut('Menyala! Terang satu kedai.'); arahan.textContent = 'Siap!';
        const b = silap<=1 && masa<40 ? 3 : silap<=3 && masa<70 ? 2 : 1; setTimeout(() => tamat(b), 1800);
      } else if (fasa==='buka' || fasa==='pasang') sudut = sudutDi(e);
      else if (fasa==='tutup') sebut('Tutup suis dulu, bahaya!', true);
    };
    ketik.gerak = e => {
      if (sudut===null || (fasa!=='buka' && fasa!=='pasang')) return;
      const kini = sudutDi(e); let beza = Math.atan2(Math.sin(kini-sudut), Math.cos(kini-sudut)); sudut = kini;
      const betul = fasa==='buka' ? beza : -beza;          // positif = arah yang betul
      const g = fasa==='buka' ? lama : baru, lepas = Math.floor(pusingan/(Math.PI/2));
      if (betul<0){ g.userData.salah = (g.userData.salah||0)-betul; if (g.userData.salah>2){ g.userData.salah = 0; silap++; sebut(fasa==='buka'?'Silap arah: lawan jam untuk buka':'Silap arah: ikut jam untuk ketatkan', true); } return; }
      pusingan = Math.min(PERLU, pusingan+betul); g.rotation.y += fasa==='buka' ? betul : -betul;
      g.position.y = fasa==='buka' ? 2.75-pusingan/PERLU*.24 : 2.55+pusingan/PERLU*.2;
      if (Math.floor(pusingan/(Math.PI/2))>lepas) bunyi(1400,.03,'square',.08);
      if (pusingan>=PERLU){
        sudut = null; panah.visible = false;
        if (fasa==='buka'){ fasa = 'gerak'; gerak(lama, [-3.4,-.4,1], .8, () => { lama.rotation.z = 1.3; fasa = 'ambil'; arahan.textContent = '3/5 · Ketik mentol baru dalam kotak'; }); }
        else { fasa = 'hidup'; bunyi(500,.1); arahan.textContent = '5/5 · Ketat! Ketik suis untuk hidupkan'; }
      }
    };
    ketik.naik = () => sudut = null;
    kemasKini = () => {
      if (panah.visible) panah.rotation.z = (panah.userData.jam?-1:1)*masa*2.5;
      tuil.scale.setScalar(fasa==='tutup'||fasa==='hidup' ? 1+Math.sin(masa*7)*.12 : 1);
      if (fasa==='ambil') baru.position.y = .45+Math.abs(Math.sin(masa*4))*.15;
    };
    return janji();
  }

  const api = {
    camera, camera2:camera,
    get scene(){ return scene; },
    get aktif(){ return !!scene; },
    dinding, lampu, skrin,
    kemas(dt){
      if (!scene) return;
      masa += dt;
      for (let i=tween.length-1;i>=0;i--){ const t = tween[i]; t.u += dt/t.lama; t.obj.position.lerpVectors(t.dari, t.ke, Math.min(1,t.u)); if (t.u>=1){ tween.splice(i,1); t.siap?.(); } }
      kemasKini?.(dt);
      if (!nota.hidden && (nota.dataset.t -= dt)<=0) nota.hidden = true;
    },
    saiz(){
      const {pandang} = camera.userData; if (!pandang) return;
      camera.aspect = innerWidth/innerHeight; camera.zoom = Math.min(1, camera.aspect/1.6);
      camera.updateProjectionMatrix(); camera.lookAt(...pandang); camera.updateMatrixWorld();
    },
  };
  return api;
}
