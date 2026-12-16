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
