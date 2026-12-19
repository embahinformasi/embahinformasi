// Final episode ("Embul dituduh... ternyata kucing"): spreads and page turns on the narration timeline.
export const FPS = 30, DUR = 178.0;
// 0 pagi (recap) | 1 ingatan (kucing lewat) | 2 mencari di warung | 3 belakang warung | 4 warga terdiam | 5 ingatan (penjelasan) | 6 warung ceria | 7 penutup
export const TURNS = [[27.5, 28.8], [38.5, 39.8], [61.9, 63.1], [82.2, 83.5], [86.4, 87.7], [99.4, 100.6], [164.6, 165.9]];
export const SPREADS = 8;
export const PM = [0, 3, 4, 2, 1, 3, 0, 5];          // palette (pages.js) used by each spread
export const KIND = ['warung', 'warung', 'warung', 'belakang', 'warung', 'warung', 'warung', 'akhir'];
