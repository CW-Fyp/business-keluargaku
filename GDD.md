# Bisnes Keluargaku: GDD (versi pendek)

## Idea
Seorang anak muda baru habis degree (keputusan sederhana) balik menghidupkan bisnes keluarga: kedai makan yang terbengkalai sejak bapanya jatuh sakit.

**Core game: bina dan urus restoran.** Aktiviti lain menyokong core ni.

## Gaya
- Low-poly kemas dan berwarna (rujukan rasa: Geng Pekan). Masa kini, Malaysia.
- Open world (bukan grid): **kampung** (restoran, gerai, rumah watak utama, rumah NPC, jeti) dan **bandar** (tempat beli barang, tempat NPC kerja).
- Siang dan malam.
- Bahasa Melayu santai gaya Selangor. English kemudian.

## Pemain
- Watak lelaki atau perempuan.
- Jalan, duduk, baring, naik kenderaan.
- Ada rumah; tidur = simpan progres.
- PC, telefon, iPad.

## Gameplay
1. Baiki kedai terbengkalai (mini game, dapat duit)
2. Susun atur dan hias
3. Beli barang di bandar (mini game dalam perjalanan)
4. Susun stok, masak, hidang, jaga kaunter

| Tahap | Peranan |
|---|---|
| 1 | Buat semua sendiri |
| 2+ | Upah pekerja ikut stesen |
| Tinggi | Manager: beli barang, ubah suai, buka cawangan |

**Menu:** 10 resipi. Dibuka ikut level, kemudian dibayar. Setiap resipi ada bahan sendiri.

## Ekonomi
- Mata wang: **Royal Cash (RC)**
- Modal awal: cukup untuk bahan satu menu
- Belanja: perabot, peralatan, bahan
- Side quest: 3 bintang = hadiah + RC. Memancing = ikan + RC.

## NPC
| Nama | Kedai | Perangai (cadangan, belum disahkan) |
|---|---|---|
| Ah Seng | Umpan | Kedekut sikit, tapi baik |
| Pak Long | Barang basah dan harian | Suka bersembang |
| Zeti | Hardware | Cekap, terus terang |
| Aisyah | Perabot | Ramah, pandai pujuk beli |

## Rutin NPC
Pagi keluar rumah kampung ke bandar (jalan kaki, basikal atau kenderaan), petang/malam balik.

## Cerita (disahkan)
- Watak utama: **Zahir** (lelaki) atau **Zati** (perempuan).
- Kampung **Keladan**, bandar **Legenda**, kedai makan **Air Tangan Ibu**.
- Ayah masih hidup, sakit di rumah, dan mengajar pemain cara urus kedai (tutorial).
- Motivasi: rasa tanggungjawab meneruskan bisnes keluarga.
- Tiada pesaing atau watak jahat. Suasana positif.
- Tiada pengakhiran. Bila RC 1,000,000 dan tahap 30: buka cawangan di Legenda, urus dua cawangan.
- Cerita diselang-seli dengan mini game; ada babak pendek sebelum mini game.

### Keluarga (side quest)
| Watak | Peranan |
|---|---|
| Ayah | Tutorial |
| Ibu | Ajar resipi dan penyediaan bahan |
| Atuk | Bersihkan surau, sediakan jamuan |
| Adik-beradik | Tolong kerja rumah dan hantar pesanan |

## 10 menu (cadangan)
| # | Menu | Dibuka pada tahap |
|---|---|---|
| 1 | Nasi Lemak | 1 |
| 2 | Teh Tarik | 2 |
| 3 | Mi Goreng Mamak | 4 |
| 4 | Roti Canai | 6 |
| 5 | Nasi Goreng Kampung | 9 |
| 6 | Laksa | 12 |
| 7 | Ayam Goreng Berempah | 15 |
| 8 | Ikan Bakar | 18 |
| 9 | Satay | 23 |
| 10 | Nasi Kerabu | 28 |

## Babak cerita (cadangan)
1. **Kunci kedai** (tahap 1): ayah serahkan kunci; baiki dinding dan meja.
2. **Resipi Ibu** (tahap 2): belajar nasi lemak; pelanggan pertama.
3. **Jamuan surau** (tahap 5): atuk tempah 50 pek.
4. **Ayah datang ke kedai** (tahap 10): kali pertama sejak sakit.
5. **Jalan ke Legenda** (tahap 20): pelanggan bandar mula datang.
6. **Cawangan** (tahap 30): buka kedai kedua.

## Aktiviti sampingan
Memancing, menanam, memandu lori, sukan, berniaga. Event bermusim (perincian kemudian).

## Fasa
1. Kampung kecil + restoran + watak berjalan (seorang pemain)
2. Gelung restoran: baiki, beli, masak, hidang
3. UI penuh, RC, menu, level
4. Bandar, kenderaan, NPC, mini game
5. Login Google, simpan di server, chat, kawan, main ramai
6. Pekerja, manager, cawangan, event

Fasa 1-4 simpan progres dalam peranti.

## Teknikal
- Three.js, hos di GitHub Pages (percuma, fail statik sahaja).
- Login dan multiplayer perlukan servis berasingan (Firebase atau Supabase) pada Fasa 5.
- Belum diputuskan: duit sebenar/iklan. Cadangan: percuma, tanpa iklan, buat masa ni.
