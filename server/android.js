/* android.js — Digital Asset Links: memberi tahu Android bahwa aplikasi Mahjong Nusantara (apps/android)
   boleh menampilkan situs ini layar penuh. Sidik jari sertifikat bersifat publik, bukan rahasia. */
'use strict';
const PACKAGE = 'io.rupaone.mahjong';           // tetap setelah unggahan pertama ke Play Store
const CERTS = [
  // Aplikasi percobaan (di luar Play Store). Hapus setelah sidik jari Play App Signing dipasang di sini.
  'E4:FA:62:42:E2:4A:2E:34:38:17:7F:DA:E6:CC:C0:C1:7B:30:51:1E:D8:04:89:58:BE:D0:ED:50:63:52:2E:EA',
];
const assetLinks = () => [{
  relation: ['delegate_permission/common.handle_all_urls'],
  target: { namespace: 'android_app', package_name: PACKAGE, sha256_cert_fingerprints: CERTS },
}];
module.exports = { assetLinks };
