// "Pagar yang Pindah Sendiri" (Embul, Igit, Dudut and Pak RT's goat): paper pop-up book, 9:16. Spreads and page turns on the narration timeline.
export const FPS = 30, DUR = 128.6;
// 0 pagi: pagar pindah (0-19) | 1 panik: Ibu Anti marah, tim penyelidik (20.5-41.7) | 2 malam: berjaga (42.9-62.9) | 3 lampu: ternyata kambing (64.1-98.4) | 4 solusi: tiang garuk (99.6-113.4) | 5 pagi: tiang listrik (114.6-128.6)
export const TURNS = [[19.3, 20.5], [41.7, 42.9], [62.9, 64.1], [98.4, 99.6], [113.4, 114.6]];
export const SPREADS = 6;
export const PM = [0, 1, 6, 7, 5, 0];                         // palette (pages.js) used by each spread
export const KIND = ['rumah', 'rumah', 'rumah', 'rumah', 'kandang', 'tiang'];
