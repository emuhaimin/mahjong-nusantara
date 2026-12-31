# Mahjong Nusantara — aturan kerja untuk Claude

Situs belajar & main mahjong gaya Hong Kong (144 kartu). Live di https://mahjong.rupaone.io.
Jawab pengguna dalam **bahasa Indonesia**.

## Alur setiap permintaan perubahan

Pemilik repo meminta alur ini dijalankan **otomatis, tanpa menunggu diminta lagi**:

1. Kerjakan di branch kerja sesi ini (mulai dari `main` terbaru).
2. Uji perubahannya (lihat "Pengujian" di bawah).
3. Commit dengan pesan yang jelas, lalu push.
4. **Langsung buat PR ke `main`.**
5. **Langsung merge PR itu** (merge commit).
6. Pastikan workflow **Deploy ke VPS** (`.github/workflows/deploy.yml`) berhasil, lalu laporkan hasilnya.

Catatan:
- Setiap merge ke `main` otomatis men-deploy ke VPS dan menyalakan ulang server, jadi room Online yang sedang berjalan ikut terputus. Sebutkan ini di laporan bila perubahannya menyentuh server.
- Jika deploy gagal, ambil log job-nya, perbaiki, lalu ulangi alur di atas.
- Jangan pernah melewati pengujian demi cepat merge. Kalau ada yang gagal dan belum bisa diperbaiki, jangan merge; laporkan dulu.

## Struktur singkat

- `index.html`, `css/style.css`: tampilan (desktop: meja; HP: tab bar bawah).
- `js/tiles.js`, `js/rules.js`: kartu, shanten, hitung fan (dipakai juga oleh server).
- `js/ai.js`: bot AI 4 tingkat (easy/medium/hard/expert), dipakai `js/game.js` (offline) **dan** `server/engine.js` (Online).
- `js/variants.js`: aturan varian Hong Kong / Taiwan (16 kartu, tai) / Riichi (yaku, han/fu, dora, furiten) — skor, pembayaran, dealer. `js/rules.js` (`analyzeWin`, `shantenAll`, `waitingTiles`) menerima parameter `sets` (4 atau 5).
- `js/game.js`: Main vs Mesin & Simulasi (semua varian). Online (`server/engine.js`) masih Hong Kong saja. `js/online.js`: klien Online. `js/learn.js`: pelajaran.
- `js/share.js`: bagikan aplikasi (teks promosi + gambar) & hasil permainan sebagai gambar canvas (WhatsApp/Instagram/X/Facebook, unduh, salin). Pratinjau memakai `data:` URL karena CSP `img-src` tidak mengizinkan `blob:`.
- `js/tools.js` (Alat Meja `#tools`): dadu, pencatat skor 4 pemain (memakai `pay`/`draw` dari `js/variants.js`, localStorage `mjn-score`), kalkulator nilai dari kartu. `server/scan.js` + `POST /api/scan`: kenali kartu dari foto via Claude API (raw `fetch`, tanpa npm; aktif bila `ANTHROPIC_API_KEY` ada; wajib login, 30/jam). Uji dengan server Anthropic tiruan lewat `ANTHROPIC_BASE_URL`.
- `js/sound.js`: musik latar generatif (gamelan/guzheng/hujan/ombak/hutan) & efek suara via Web Audio, tanpa file audio. Pengaturan di localStorage `mjn-sound`. Hook: `Sound.callout(text)` dari `FX.callout`, `Sound.tile()` saat buang kartu (game.js & online.js), `Sound.dice()`. Musik hanya bunyi bila `body.in-game`. Opsi "Musik sendiri (MP3)" menyimpan file pemain di IndexedDB `mjn-music` (tidak ke server) dan memutarnya lewat `<audio>` blob: — CSP butuh `media-src 'self' blob:` (server/server.js). Tombol cepat di meja `.snd-dock` (⏭ ganti lagu, 🔊/🔇 bisukan → `S.muted`) dibuat oleh sound.js, tampil hanya saat `body.in-game`. Panggil lewat `window.Sound` / `window.FX` (keduanya `const` global, jadi diekspor eksplisit ke `window`).
- Penanda kursi `mjnRelTag()` (di `js/fx.js`, dipakai game.js & online.js): label Kanan/Depan/Kiri (hanya di HP, relatif ke kursimu; tidak di Simulasi) & "▶ berikutnya" pada pemain yang jalan setelah giliran sekarang. Urutan giliran mahjong: Timur → Selatan → Barat → Utara, berlawanan arah jarum jam (kursi 0 bawah → 1 kanan → 2 depan → 3 kiri).
- Set jadi yang masih tertutup: `groupConcealed(tiles)` & `hintOutsideSets(...)` di `js/rules.js`. Tangan pemain (game.js & online.js) dikelompokkan jadi `.hand-set` (dipisah + garis bawah emas), dan saran buang tidak memilih kartu di dalam set. Bisa dimatikan lewat kotak centang `[data-group-opt]` di menu meja (localStorage `mjn-group`, `mjnGroupPref` di `js/fx.js`). Saran Online dari server disesuaikan di klien (`adjHint`).
- `js/handdrag.js` (`MjnHand`): susun kartu tangan dengan drag (urutan diingat per hand: kunci `off:<handNo>` / `on:<room>:<handNo>`; set dihitung dari 3 kartu berdampingan sesuai susunan pemain, tombol ↺ kembali otomatis) & buang dengan menarik kartu ke atas. Dipakai game.js & online.js lewat `MjnHand.html()/attach()/pool()`; `hintOutsideSets(..., poolOverride)` memakai kartu lepas dari susunan pemain.
- Tata letak meja saat bermain: di tablet/desktop/HP landscape (`min-width:821px` atau `min-width:640px` + landscape) `.table` setinggi `100dvh` tanpa scroll halaman; `.me-wrap` (tombol aksi + tanganmu) selalu di bawah, kursi kiri/kanan & tengah menggulir sendiri bila penuh. HP portrait: halaman boleh scroll, `.me-wrap` sticky di bawah.
- Mode "Sembunyikan teks tips" (`mjnQuietPref` di `js/fx.js`, localStorage `mjn-quiet`, kotak centang `[data-quiet-opt]` di menu meja; `<html class="quiet-tips">`): teks giliran & saran di action bar disembunyikan, `.me-wrap.my-turn .slot-me` berkedip saat giliranmu, kartu `.tile.hint` tetap disorot. Pesan yang wajib tetap tampil diberi kelas `ab-keep` (klaim Pong/Chow/Kong, Riichi), juga `.ab-hint.warn` & timer Online.
- Keterangan "Chow hanya dari pemain kiri": `mjnCanChow()/mjnChowNoteHTML()/mjnChowToast()` di `js/fx.js`. Muncul di kotak klaim bila kartu bisa di-Chow tapi pembuang bukan pemain kiri; bila tidak ada tawaran klaim sama sekali → toast (maks. 3× per perangkat, localStorage `mjn-chow-note`, hanya bila Saran langkah aktif).
- `js/progress.js`: tingkat pemain (Pemula → Dewa Mahjong, RP) & 26 badge, dihitung server (`/api/stats` → `progress`) dan ditampilkan di Profil.
- `js/account.js` + `server/auth.js`, `server/stats.js`: login Google, rekaman sesi, statistik. **Main vs Mesin & Online wajib login** (`Account.canPlay()` / `requireLogin()`, event `mjn-auth`; server menolak create/join tanpa akun bila `GOOGLE_CLIENT_ID` aktif). Belajar, Simulasi & Aturan bebas. **Tamu boleh mencoba 1 permainan Main vs Mesin** (`Account.trialLeft()/useTrial()`, localStorage `mjn-trial`, kelas `html.trial-left`); hasilnya disimpan di antrean `mjn-queue` dan terkirim ke akun saat login. Online tetap wajib login.
- Data pemain: `server/store-sqlite.js` (SQLite `DATA_DIR/mahjong.db`, utama; butuh Node 22.13+) dengan cadangan `server/store.js` (file JSON). Keduanya punya antarmuka yang sama — ubah keduanya bila menambah method. `server/backup.js`: backup harian otomatis ke `DATA_DIR/backups` (14 terakhir).
- **Panel Owner** (Profil, `loadAdmin()` di `js/account.js`): tampil hanya bila email akun ada di env `ADMIN_EMAILS` (dipisah koma; `isAdmin()` di server, `publicUser().admin`). Data dari `GET /api/admin/stats` (`server/adminstats.js`, cache 2 menit, pakai `store.userIds()/getUser()/games()` + log nginx `ACCESS_LOG`). `ADMIN_EMAILS` dipasang ke VPS oleh deploy dari GitHub Secret `ADMIN_EMAILS` — **jangan** tulis email owner di repo (repo publik).
- Statistik pemain: workflow `.github/workflows/stats.yml` (manual, `workflow_dispatch`) mengirim `deploy/stats.js` lewat SSH stdin ke VPS dan menulis angka agregat ke Summary. Bila pemilik bertanya jumlah pemain, jalankan workflow ini lalu baca log/summary job-nya. Jangan pernah mencetak nama/email/IP.
- Data di VPS: `/var/lib/mahjong-nusantara`. **Jangan pernah** menghapus/menimpa folder ini atau isinya saat deploy.
- `sw.js`: service worker / mode offline. Setiap menambah file JS/CSS/aset baru, **masukkan ke daftar `CORE`**. `deploy/install.sh` menaikkan `VERSION` otomatis saat deploy. Versi baru **tidak** memuat ulang halaman saat tampil (bisa memutus login Google); `js/pwa.js` memuat ulang diam-diam saat aplikasi ke latar belakang dan tidak sedang bermain.
- `apps/android`: aplikasi Android untuk Play Store (paket `io.rupaone.mahjong`, tetap setelah unggahan pertama). Trusted Web Activity: menampilkan situs ini lewat Chrome, bukan WebView, karena Google menolak login di WebView. Perubahan situs langsung tampil di aplikasi tanpa versi baru. Dikenali lewat `?app=android` (`mjnStoreApp` di `js/fx.js`, kelas `html.store-app`): tanpa ajakan memasang dan tanpa chat bebas (aturan UGC Google Play). Sidik jari sertifikat di `server/android.js` → `/.well-known/assetlinks.json`. Rakit: `gradle -p apps/android lintRelease assembleRelease bundleRelease` (Android SDK 36; kunci dari env `ANDROID_KEYSTORE*`, tidak pernah di repo). Poin permainan tidak boleh bisa dibeli atau ditukar uang/hadiah.
- `server/server.js`: HTTP + WebSocket, tanpa dependensi npm (Node 18+).

## Pengujian

- `node --check` untuk setiap file JS yang diubah.
- Jalankan `npm start` (port 3000) lalu cek di browser dengan Playwright (Chromium sudah terpasang), baik ukuran desktop maupun HP (mis. `devices['iPhone 13']`). Pastikan tidak ada error JavaScript.
- Perubahan AI/aturan: jalankan simulasi tanpa browser (muat `js/tiles.js`, `rules.js`, `record.js`, `ai.js`, `game.js` di `vm` dengan DOM tiruan & timer instan) dan uji `server/engine.js` dengan 4 kursi bot. Pastikan tidak ada error dan tingkat AI tetap berjenjang (Easy < Medium < Hard ≤ Expert).
