# SPEC — CLIFFHAVEN: LEVIATHAN LINE (verifikasi §15 blueprint)
Title iklan skala: 5 depth zones, 18 species, 6 rig upgrades, one leviathan before dawn (DAY 7).
Kontrak: verb REEL; physics object SENAR pegas 1D; slack->bite->hooked->tension->snap|surface->log/shop->cast deeper.
## Angka terkunci
- Formula: $ = round(kg x DEPTH x RARE x CLEAN). DEPTH Z1 1.0 Z2 1.6 Z3 2.4 Z4 3.4 Z5 4.2; RARE 1/1.5/3; CLEAN 2 bila tak pernah >85%, else 1.
- Worked: 38x4.2x3x2=957.6->$958. DAY5 papan: 958+486(27x3.0x3x2)+612(34x3.0x3x2)+840(35x4.0x3x2)=$2,896. Aritmetika terverifikasi.
- Wait lognormal: Z1-2 2-6s, Z3 4-9s, Z4-5 6-12s. Hook window 250-400ms (per zona/ikan, +Hook upgrade).
- Tension: band aman 60-80, drift ikan 8%/s (naik saat thrash, turun saat lepas/give), danger >=85, snap >100 dengan 3-strike (strike tiap >100, reset <85) + grace 150ms (+Line). Reel tahan menaikkan progress+ tension, lepas menurunkan tension tapi ikan menarik balik sedikit.
- Snap reward parsial: 15% nilai ikan (Basket+ -> +50% dari parsial), log "It got away!" + why-lost line.
- Ekonomi: 1 mata uang; 18 spesies (Z1 sprat/mackerel/mullet/sea bream; Z2 pollack/wrasse/conger/red mullet; Z3 hake/ling/monkfish/john dory; Z4 grenadier/gulper/oarfish; Z5 abyssal cod/tripod fish/snailfish) kg & nilai tipikal §15.6; run 90-120s ~3 ikan Z1-3.
- Upgrade 6: Line+ $180 grace+50ms; Basket+ $200 parsial+50%; Hook+ $240 window+60ms; Lamp+ $300 shadow Z4 awal; Rod II $450 +10% headroom (snap threshold efektif); Rod III $1080 +10% lagi. Rod tier harga 1x/2.5x/6x basis 180.
- Hari: DAY n/7, DAWN IN countdown per hari (180s), E di papan/fade-to-night ganti hari; hari7 leviathan 75-105s 3 fase SOUNDING x1.3 / THRASH x1.6 band 65-78 / DAWN RUN x2.0 CLEAN=1. Fail-forward: ulangi hari7, gagal ke-2 ending "It waits below" + statistik.
- Input §15.7: 1-5 zona, SPACE/klik tahan-lepas cast, SPACE/klik hook, tahan reel, lepas give line, R cast lagi, E jual/upgrade/log (panel), A/D atau klik bangunan (fokus panel), P/H pause/help. Mouse penuh: klik zona, tahan-lepas, klik upgrade.
- Audio WebAudio synth 4 lapis §15.2: water bed, whoosh+plop, tell bite sesudah diam 200ms, reel klik kadensi tension, warning 85, snap, sting catch. Mulai sesudah gesture pertama.
- Kru: Sari (tension), Bimo (nilai/timbang), Raka (kedalaman/leviathan) speech bubble per kejadian.
- Dunia: tebing kiri kapsul batu amber bertingkat (Rumah Lampu, Pasar Gantung, Bengkel Rig, Balai Catatan dinding 18, Penginapan sarang, platform cast TINGGI), lift keranjang bergerak, berkas lampu menyapu, laut berombak jauh di bawah + horizon langit fajar/malam, senar kurva sag, bobber, bayangan ikan, ikan utuh ditimbang di platform, penggaris kedalaman kanan 0-4000m, leviathan keluar tepi frame.
- HUD inti besar: TENSION bar+%, DEPTH/zona, SPECIES n/18 + DAY n/7 + DAWN IN, formula strip >=36px saat membayar; pendukung: log strip, counter tangkapan, one-rule, prompt berlabel.
## Matriks 4x5 (air/senar/ikan/terhitung/log-shop) — §15.3, semua sel terisi di staging shot1-4.
## Tabel kalah blind-round §15.5: margin1-2 pertahankan 1 variabel; 3 ganti frame terlemah; 4-5 revert/ganti cover. Satu perubahan per round.
## Staging ?shot=1..4 render kode sama, state deterministik (seed tetap): 1 cover leviathan tension puncak formula $958; 2 fight HOLD/RELEASE; 3 pilihan Z2 aman vs Z4 berisiko harga tertulis + ikan sebelumnya tergantung; 4 pasar DAY5 TOTAL $2,896 dinding 14/18.
