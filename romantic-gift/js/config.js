/** Paths resolve from index.html. UTC +07:00 covers Bangkok, Hanoi, and Jakarta. */
export const config = {
  senderName: 'Yours always',
  recipientName: 'My love',
  relationshipStart: '2026-12-06T00:00:00+07:00',
  loveLetter: `Hi, my special girl❤️😘,

Every moment with you is a beautiful memory. Thank you for making my life brighter and filling my days with happiness.

No matter how much time passes, you will always have a special place in my heart.

I love you, today, tomorrow, and always.`,
  gallery: [
    { src: './assets/images/1.jpg', alt: 'An ivory love note sealed in red wax among pink wildflowers' },
    { src: './assets/images/8.jpg', alt: 'Two little birds on a flowering branch' },
    { src: './assets/images/7.jpg', alt: 'A ribbon-tied bouquet in a warm sunny room' },
    { src: './assets/images/4.jpg', alt: 'A coral sunset over rolling hills' },
    { src: './assets/images/5.jpg', alt: 'Two cups of tea beside a pink window' },
    { src: './assets/images/6.jpg', alt: 'Golden stars over a moonlit lavender garden' },
  ],
  music: {
    src: '',
    volume: 0.4,
    playOnOpen: false,
  },
  theme: {
    blush: '#fae1e5',
    peach: '#f8ddcb',
    paper: '#fff7f0',
    ink: '#4e2632',
    muted: '#79505c',
    accent: '#a72846',
    'heart-light': '#e04b66',
    'heart-dark': '#a51d3f',
    bark: '#743b3b',
    hearts: ['#a92348', '#c73255', '#db4668', '#e96b82', '#f09bb0', '#f7bbc3', '#ec896b', '#e5a048', '#f6c573'],
  },
  animation: {
    duration: 10,
    letterCharactersPerSecond: 46,
    carouselRotationSeconds: 32,
  },
};
