// Cari laluan (A*) atas grid 1x1: elak bangunan, pokok dan sungai, utamakan jalan raya.
const X0 = -130, Z0 = -110, W = 306, H = 221;

export function buatPeta(kos){                 // kos(x,z): 0 = tak boleh lalu, 1 = jalan, >1 = tanah
  const g = new Float32Array(W*H);
  for (let j=0;j<H;j++) for (let i=0;i<W;i++) g[j*W+i] = kos(X0+i, Z0+j);
  const sel = (x,z) => {
    const i = Math.round(x)-X0, j = Math.round(z)-Z0;
    return i<0||j<0||i>=W||j>=H ? -1 : j*W+i;
  };
  const boleh = (x,z) => { const s = sel(x,z); return s>=0 && g[s]>0; };

  function terdekat(x,z){                      // sel bebas paling hampir
    for (let r=0;r<14;r++) for (let a=-r;a<=r;a++) for (const [dx,dz] of [[a,-r],[a,r],[-r,a],[r,a]])
      if (boleh(x+dx,z+dz)) return sel(x+dx,z+dz);
    return -1;
  }

  function cari(x1,z1,x2,z2){
    const mula = terdekat(x1,z1), tamat = terdekat(x2,z2);
    if (mula<0 || tamat<0) return [];
    const jarak = new Float32Array(W*H).fill(Infinity), dari = new Int32Array(W*H).fill(-1);
    const heap = [];                           // [anggaran, sel]
    const tolak = v => { heap.push(v); let i = heap.length-1;
      while (i){ const p = (i-1)>>1; if (heap[p][0]<=v[0]) break; heap[i] = heap[p]; i = p; } heap[i] = v; };
    const ambil = () => { const atas = heap[0], v = heap.pop(); if (heap.length){ let i = 0;
      for (;;){ let c = 2*i+1; if (c>=heap.length) break; if (c+1<heap.length && heap[c+1][0]<heap[c][0]) c++;
        if (heap[c][0]>=v[0]) break; heap[i] = heap[c]; i = c; } heap[i] = v; } return atas; };
    const ti = tamat%W, tj = (tamat/W)|0;
    jarak[mula] = 0; tolak([0,mula]);
    while (heap.length){
      const s = ambil()[1]; if (s===tamat) break;
      const i = s%W, j = (s/W)|0;
      for (let dj=-1;dj<=1;dj++) for (let di=-1;di<=1;di++){
        const a = i+di, b = j+dj; if ((!di&&!dj) || a<0||b<0||a>=W||b>=H) continue;
        const n = b*W+a; if (!g[n]) continue;
        if (di && dj && (!g[j*W+a] || !g[b*W+i])) continue;            // jangan potong bucu
        const d = jarak[s] + (di&&dj?1.414:1)*g[n];
        if (d<jarak[n]){ jarak[n] = d; dari[n] = s; tolak([d+Math.hypot(a-ti,b-tj), n]); }
      }
    }
    if (tamat!==mula && dari[tamat]<0) return [];
    const titik = [];
    for (let s=tamat; s!==mula; s=dari[s]) titik.push([X0+s%W, Z0+((s/W)|0)]);
    titik.reverse();
    // buang titik di tengah garis lurus
    return titik.filter((p,k) => { const a = titik[k-1], b = titik[k+1]; return !a || !b || (p[0]-a[0])*(b[1]-p[1]) !== (p[1]-a[1])*(b[0]-p[0]); });
  }
  return {cari, boleh};
}
