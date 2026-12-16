// Cerita dan mini game. Setiap permainan pulangkan 0-3 bintang.
const el = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks) e.textContent = teks; return e; };

export function buatLapisan(){
  const lapis = el('div'); lapis.id = 'lapis'; lapis.hidden = true; document.body.append(lapis);
  let hidup = [];                                            // pemasa permainan semasa
  const bersih = () => { hidup.forEach(f => f()); hidup = []; lapis.replaceChildren(); };
  const tutup = () => { bersih(); lapis.hidden = true; };
  const ulang = f => { let id, lama = performance.now(); const g = t => { const dt = Math.max(0, Math.min(.05,(t-lama)/1000)); lama = t; id = requestAnimationFrame(g); f(dt); }; id = requestAnimationFrame(g); hidup.push(() => cancelAnimationFrame(id)); };
  const lepas = (ms,f) => { const id = setTimeout(f,ms); hidup.push(() => clearTimeout(id)); };

  function kad(tajuk){
    bersih(); lapis.hidden = false;
    const k = el('div','kotak'); k.append(el('h2','',tajuk)); lapis.append(k); return k;
  }
  function butang(teks, f, ibu){ const b = el('button','',teks); b.onclick = f; ibu.append(b); return b; }

  // dialog cerita: [[siapa, ayat], ...]
  const cerita = baris => new Promise(siap => {
    let i = 0;
    const tunjuk = () => {
      const [siapa, ayat] = baris[i];
      const k = kad(siapa); k.classList.add('cerita'); k.append(el('p','',ayat));
      butang(i<baris.length-1 ? 'Seterusnya' : 'Baik', () => { if (++i<baris.length) tunjuk(); else { tutup(); siap(); } }, k);
    };
    tunjuk();
  });

  function rangka(tajuk, arahan, batal){
    const k = kad(tajuk); k.append(el('p','',arahan));
    const info = el('b','info'), medan = el('div','medan'); k.append(info, medan);
    butang('Berhenti', batal, k).classList.add('kedua');
    return {info, medan};
  }

  // 1. sapu: ketik atau seret atas semua kotoran sebelum masa tamat
  const sapu = (tajuk) => new Promise(siap => {
    const {info, medan} = rangka(tajuk, 'Seret atau ketik semua kotoran sebelum masa habis.', () => { tutup(); siap(0); });
    medan.classList.add('lantai');
    let baki = 16, masa = 20, tamat = false;
    const hapus = d => { if (tamat || d.dataset.hilang) return; d.dataset.hilang = 1; d.style.transform = 'scale(0)'; baki--;
      if (!baki) akhir(masa>9 ? 3 : masa>4 ? 2 : 1); };
    for (let i=0;i<baki;i++){
      const d = el('i','kotor'); d.style.left = (4+Math.random()*88)+'%'; d.style.top = (6+Math.random()*78)+'%';
      d.style.width = d.style.height = (26+Math.random()*24)+'px'; d.onpointerdown = () => hapus(d); medan.append(d);
    }
    medan.onpointermove = e => { const d = document.elementFromPoint(e.clientX,e.clientY); if (d?.classList.contains('kotor')) hapus(d); };
    const akhir = n => { if (tamat) return; tamat = true; lepas(300, () => { tutup(); siap(n); }); };
    ulang(dt => { if (tamat) return; masa -= dt; info.textContent = `Masa ${Math.max(0,masa).toFixed(1)}s · Tinggal ${baki}`; if (masa<=0) akhir(0); });
  });

  // penanda bergerak; ketik bila berada dalam zon hijau
  function zon(medan, laju, lebar, selesai){
    const bar = el('div','bar'), hijau = el('span'), jarum = el('u'); bar.append(hijau, jarum); medan.append(bar);
    let x = 0, arah = 1, kiri, sibuk = false;
    const baru = () => { kiri = .1+Math.random()*(.8-lebar); hijau.style.left = kiri*100+'%'; hijau.style.width = lebar*100+'%'; };
    baru();
    ulang(dt => { x += arah*laju*dt; if (x>1){ x=1; arah=-1; } if (x<0){ x=0; arah=1; } jarum.style.left = x*100+'%'; });
    return () => { if (sibuk) return; const kena = x>=kiri && x<=kiri+lebar; sibuk = true; lepas(250, () => { sibuk = false; baru(); }); selesai(kena); };
  }

  // 2. tukul / pasang: enam cubaan
  const tukul = (tajuk, kerja='Ketuk!') => new Promise(siap => {
    const {info, medan} = rangka(tajuk, 'Tekan butang bila jarum masuk zon hijau.', () => { tutup(); siap(0); });
    let cuba = 0, kena = 0;
    const papar = t => info.textContent = `${t??''} ${kena}/6 kena · cubaan ${cuba}/6`;
    const ketik = zon(medan, .9, .2, k => { if (cuba>=6) return; cuba++; if (k) kena++; papar(k?'Padu! ':'Tersasar. ');
      if (cuba===6) lepas(600, () => { tutup(); siap(kena>=5?3:kena>=3?2:kena>=1?1:0); }); });
    butang(kerja, ketik, medan).classList.add('besar'); papar();
  });

  // keputusan
  const keputusan = (bintang, ganjaran) => new Promise(siap => {
    const k = kad(bintang ? 'Berjaya!' : 'Belum berjaya'); k.classList.add('cerita');
    k.append(el('div','bintang','★'.repeat(bintang)+'☆'.repeat(3-bintang)), el('p','',ganjaran));
    butang('Teruskan', () => { tutup(); siap(); }, k);
  });

  return {cerita, sapu, tukul, keputusan, get buka(){ return !lapis.hidden; }};
}
