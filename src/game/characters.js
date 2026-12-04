export const CHARACTERS = [
  {
    id: 'raka', name: 'Raka', role: 'Penjelajah', icon: '🧭', accessory: 'scarf', scale: 1, unlockCrystals: 0,
    colors: { jacket: 0x249f93, jacketLight: 0x45c0aa, pants: 0x315c73, skin: 0xd99369, hair: 0x44352e, shoes: 0xf4d477, accent: 0xf0a342, eye: 0x173b45 },
  },
  {
    id: 'sari', name: 'Sari', role: 'Pelompat lincah', icon: '🌸', accessory: 'ponytail', scale: 0.98, unlockCrystals: 0,
    colors: { jacket: 0xe67d75, jacketLight: 0xf39b83, pants: 0x596a9a, skin: 0xc98261, hair: 0x382d37, shoes: 0xffd87a, accent: 0x63c9b3, eye: 0x27354a },
  },
  {
    id: 'bimo', name: 'Bimo', role: 'Penjaga hutan', icon: '🍃', accessory: 'leaf', scale: 1.04, unlockCrystals: 0,
    colors: { jacket: 0x6e9d48, jacketLight: 0x91ba62, pants: 0x70533c, skin: 0x9e6248, hair: 0x342c26, shoes: 0xc18a51, accent: 0xf2c756, eye: 0x312c26 },
  },
  {
    id: 'piko', name: 'Piko', role: 'Robot cepat', icon: '🤖', accessory: 'visor', scale: 1, unlockCrystals: 5,
    colors: { jacket: 0x5394b7, jacketLight: 0x83bfd0, pants: 0x536779, skin: 0xb1d0c8, hair: 0x4a6b7c, shoes: 0xf3a45e, accent: 0xffd45c, eye: 0x183c54 },
  },
  {
    id: 'luna', name: 'Luna', role: 'Pemburu kristal', icon: '⭐', accessory: 'flower', scale: 0.96, unlockCrystals: 10,
    colors: { jacket: 0x7965ae, jacketLight: 0xa18bd2, pants: 0x555c8a, skin: 0xe0a17b, hair: 0x47394f, shoes: 0x73c3a9, accent: 0xf4d474, eye: 0x392949 },
  },
];

export const getCharacter = (id) => CHARACTERS.find((character) => character.id === id) ?? CHARACTERS[0];
