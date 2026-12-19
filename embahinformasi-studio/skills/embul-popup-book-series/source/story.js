// Story data: narration timing (from voice/timing.json via alignment), subtitle cues, bubbles, spreads and turns.
export const FPS = 30, DUR = 90.0;
export const NARR = 89.33;
// clause timings [id, t0, t1]
export const CL = {
  c01: [0.01, 1.38], c02: [1.64, 5.48], c03: [6.03, 7.97], c04: [8.61, 11.29], c05: [11.94, 14.33], c06: [14.96, 16.62], c07: [17.14, 18.90],
  c08: [19.70, 22.05], c09: [22.73, 24.05], c10: [24.43, 28.21], c11: [28.90, 29.89], c12: [30.15, 32.26], c13: [33.24, 34.48], c14: [34.84, 36.72],
  c15: [37.56, 39.94], c16: [40.57, 41.08], c17: [41.52, 45.48], c18: [46.42, 47.45], c19: [47.92, 51.29], c20: [52.20, 56.87], c21: [57.68, 61.30],
  c22: [62.25, 64.22], c23: [64.88, 69.63], c24: [70.18, 74.26], c25: [75.01, 77.16], c26: [77.79, 79.89], c27: [80.40, 82.72], c28: [83.33, 85.09], c29: [85.74, 89.23],
};
// Subtitle cues (merged where a clause is too short to read alone)
export const SUBS = [
  [0.00, 5.95, 'Di sebuah desa kecil, ada seorang nenek yang setiap hari jualan di warung sederhana miliknya.'],
  [5.95, 8.45, 'Nenek punya seorang anak bernama Anik.'],
  [8.45, 11.75, 'Setiap pagi, Anik selalu membantu nenek berjualan.'],
  [11.75, 14.80, 'Anak ini dikenal rajin dan nggak pernah macam-macam.'],
  [14.85, 17.05, 'Tapi, hari itu…'],
  [17.05, 19.40, 'sesuatu yang nggak terduga terjadi.'],
  [19.55, 22.45, 'Kotak uang milik nenek tiba-tiba hilang!'],
  [22.55, 24.40, 'Semua orang langsung panik.'],
  [24.40, 28.60, 'Apalagi, Anik adalah orang yang kebetulan berada paling dekat dengan pintu warung.'],
  [28.75, 32.65, 'Tanpa pikir panjang, warga mulai menuduh Anik sebagai pencurinya.'],
  [33.05, 34.80, 'Anik cuma bisa terdiam.'],
  [34.80, 37.30, 'Padahal, dia sama sekali nggak mengambil uang itu.'],
  [37.45, 40.40, 'Nenek pun mendekatinya dan bertanya dengan lembut:'],
  // 40.57–45.5: Nenek's words are shown in her speech bubble
  [46.30, 47.85, 'Anik semakin bingung.'],
  [47.85, 51.70, 'Dia ingin menjelaskan, tapi tiba-tiba teringat sesuatu.'],
  [52.05, 57.30, 'Tadi, sebelum kotak uang itu hilang, ada seekor hewan yang melintas di depan warung!'],
  [57.55, 61.90, 'Tapi… apakah orang-orang akan percaya kalau dia menceritakan hal itu?'],
  [62.10, 64.70, 'Sekarang Anik harus mengambil keputusan.'],
  [64.75, 70.05, 'Apakah dia akan mencari bukti sendiri untuk membuktikan kalau dirinya tidak bersalah?'],
  [70.05, 74.80, 'Atau meminta bantuan seseorang agar bisa menemukan pencuri sebenarnya?'],
  [74.90, 77.60, 'Opsi A: Anik mencari bukti sendiri.'],
  [77.65, 80.20, 'Opsi B: Anik meminta bantuan warga.'],
  [80.25, 83.10, 'Menurut kalian, Anik harus pilih yang mana?'],
  [83.20, 85.50, 'Tulis pilihan kalian di kolom komentar!'],
  [85.60, 89.70, 'Jangan lupa follow channel Embah Informasi supaya nggak ketinggalan episode selanjutnya!'],
];
// Speech bubble (typed on, blips). [who, t0, t1, text]
export const BUB = [
  ['nenek', 40.50, 45.90, 'Anik, Nak… kalau memang kamu tahu sesuatu, coba ceritakan sama Nenek.'],
];
// Spreads: 0 pagi, 1 panik, 2 hening, 3 ingatan, 4 ragu, 5 pilihan
export const TURNS = [[21.95, 23.35], [32.45, 33.75], [49.15, 50.75], [57.05, 58.35], [62.30, 63.60]];
export const SPREADS = 6;
