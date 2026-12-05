const baseThemes = [
  { title: 'Lembah Embun', subtitle: 'Jalur lembah yang basah oleh kabut pagi', sky: 0x65d9ef, fog: 0xcdf7d9, track: 0x32dba3, edge: 0x14ad83, accent: 0xffe463, land: 0x75dc72, mountain: 0x35b765, farMountain: 0x91ed9f },
  { title: 'Benteng Matahari', subtitle: 'Terjang platform berputar di bawah cahaya emas', sky: 0x69d8ef, fog: 0xffe6a8, track: 0xffa84f, edge: 0xe96e38, accent: 0xffef55, land: 0xb9e95d, mountain: 0x69bd58, farMountain: 0xdaf05d },
  { title: 'Koridor Kristal', subtitle: 'Temukan jalan melalui batu kristal yang tajam', sky: 0x82affc, fog: 0xdacaff, track: 0x9a78ff, edge: 0x6650e4, accent: 0x66f3d6, land: 0x9eb7fa, mountain: 0x7770cf, farMountain: 0xd1b9ff },
  { title: 'Sungai Guguran', subtitle: 'Berpindah cepat sebelum pulau rapuh gugur', sky: 0x58cff5, fog: 0xcaf9ed, track: 0x25cfb5, edge: 0x087e97, accent: 0xffdd55, land: 0x66d6a5, mountain: 0x2795a2, farMountain: 0xa1ebd1 },
  { title: 'Punggung Aurora', subtitle: 'Lari mengikuti cahaya di langit malam', sky: 0x7d74ed, fog: 0xcbbef9, track: 0x5fcfc4, edge: 0x4a58b8, accent: 0x91ff79, land: 0x758ed9, mountain: 0x604eae, farMountain: 0xc4a3f2 },
  { title: 'Kawah Berangin', subtitle: 'Abaikan angin dan atasi serangkaian spinner', sky: 0x65cef0, fog: 0xffdeb0, track: 0xff7a50, edge: 0xbc5136, accent: 0xffe34f, land: 0xd8a45f, mountain: 0xa35d48, farMountain: 0xf1bd74 },
  { title: 'Samudra Awan', subtitle: 'Melompat di atas rute paling terbuka', sky: 0x49cdf7, fog: 0xd1f8ff, track: 0x27d8b1, edge: 0x148e9d, accent: 0xffed59, land: 0x72d7ad, mountain: 0x318fb5, farMountain: 0x9fdfea },
  { title: 'Gerbang Fajar', subtitle: 'Rintangan cepat membuka jalan menuju puncak', sky: 0x73d6f2, fog: 0xffd09a, track: 0xff8f69, edge: 0xbc5d50, accent: 0xffec55, land: 0xb4d66b, mountain: 0xa18a57, farMountain: 0xe2ca82 },
  { title: 'Mahkota Langit', subtitle: 'Level final: seluruh kemampuan parkourmu diuji', sky: 0x55bdf5, fog: 0xe2efff, track: 0x4de7ca, edge: 0x168e9d, accent: 0xffea55, land: 0x75cbb1, mountain: 0x4a8fb2, farMountain: 0xb9edf8, snow: 0xffffff },
];

const extraThemeNames = [
  ['Hutan Jamur', 'Melompat di antara raksasa jamur dan akar licin'],
  ['Pantai Karang', 'Ikuti jalur karang di atas laut tropis'],
  ['Kota Permen', 'Hindari jebakan manis di jalan permen warna-warni'],
  ['Gua Kristal', 'Jelajahi gua bercahaya dengan pijakan sempit'],
  ['Pulau Bambu', 'Lincah melewati hutan bambu dan jembatan goyah'],
  ['Kuil Teratai', 'Seimbangkan lompatan di atas kolam teratai'],
  ['Gurun Kaktus', 'Hindari duri dan panas di lintasan gurun'],
  ['Kastil Es', 'Lari di atas es licin menuju menara salju'],
  ['Kebun Lebah', 'Menyelinap di antara sarang dan bunga raksasa'],
  ['Kota Neon', 'Terobos jalur neon yang bergerak cepat'],
  ['Hutan Dinosaurus', 'Lewati jejak purba dan platform prasejarah'],
  ['Pulau Vulkanik', 'Menyeberangi batu panas di tepi kawah'],
  ['Taman Kincir', 'Atur waktu lompatan melewati kincir berputar'],
  ['Teluk Mutiara', 'Temukan lintasan berkilau di atas teluk biru'],
  ['Gunung Permata', 'Daki punggung gunung penuh kristal warna-warni'],
  ['Kota Awan', 'Berpindah cepat antarpulau di atas awan'],
  ['Hutan Bambu Emas', 'Jalur bambu keemasan menyimpan rintangan kejutan'],
  ['Lembah Pelangi', 'Ikuti jembatan warna-warni dan pijakan melayang'],
  ['Kapal Terbang', 'Lompat di antara dek kapal udara yang bergoyang'],
  ['Taman Robot', 'Hindari mesin bergerak di taman futuristik'],
  ['Pulau Jam Pasir', 'Pijakan rapuh menguji kecepatan dan ketepatan'],
  ['Kebun Sakura', 'Menari di antara kelopak dan platform yang bergeser'],
  ['Rawa Gelembung', 'Hindari rawa lengket dan gelembung yang meletus'],
  ['Kota Jam', 'Atasi mekanisme berputar di lorong jam raksasa'],
  ['Tebing Safir', 'Lintasi tebing biru dengan lompatan panjang'],
  ['Kebun Labu', 'Jalur musim gugur dipenuhi jebakan bergulir'],
  ['Hutan Lumut', 'Cari pijakan aman di hutan hijau yang tersembunyi'],
  ['Pabrik Mainan', 'Hindari palu dan sabuk bergerak di pabrik'],
  ['Danau Cermin', 'Lompati pulau-pulau kecil di atas danau'],
  ['Puncak Badai', 'Hadapi rintangan cepat di tengah badai'],
  ['Kuil Matahari', 'Buka jalan melewati gerbang dan perangkap kuno'],
  ['Ladang Bunga', 'Berlari di atas kelopak raksasa yang bergoyang'],
  ['Kota Bawah Laut', 'Jelajahi dunia laut dengan jalur gelembung'],
  ['Pulau Topeng', 'Lintasan misterius dengan jebakan tak terduga'],
  ['Lembah Naga', 'Menyeberangi lembah berapi menuju sarang naga'],
  ['Stasiun Bintang', 'Lompat di antara platform luar angkasa'],
  ['Jalur Juara', 'Rangkaian rintangan paling menantang sebelum final'],
  ['Puncak Legenda', 'Tuntaskan tantangan legendaris Pulau Parkour'],
];

function hslToHex(hue, saturation, lightness) {
  const h = ((hue % 360) + 360) % 360 / 360;
  const s = saturation;
  const l = lightness;
  const channel = (n) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return (channel(0) << 16) | (channel(8) << 8) | channel(4);
}

const extraThemes = extraThemeNames.map(([title, subtitle], index) => {
  const hue = (index * 137.508 + 18) % 360;
  const skyHue = (hue + 190) % 360;
  return {
    title,
    subtitle,
    sky: hslToHex(skyHue, 0.78, 0.69),
    fog: hslToHex(skyHue, 0.68, 0.88),
    track: hslToHex(hue, 0.76, 0.59),
    edge: hslToHex(hue, 0.72, 0.39),
    accent: hslToHex((hue + 52) % 360, 0.92, 0.66),
    land: hslToHex((hue + 74) % 360, 0.58, 0.67),
    mountain: hslToHex((hue + 36) % 360, 0.48, 0.48),
    farMountain: hslToHex((hue + 36) % 360, 0.46, 0.78),
    ...(index === extraThemeNames.length - 1 ? { snow: 0xffffff } : {}),
  };
});

const themes = [...baseThemes, ...extraThemes];
const obstacleTypes = ['hurdle', 'spinner', 'laser', 'saw', 'hammer', 'lava'];
const bossPresets = [
  { title: 'Raja Gempa', subtitle: 'Boss 10: bertahan dari gempa dan hantaman meteor', platformCount: 17, meteorCount: 4, meteorInterval: 7.2, meteorFallTime: 0.78, earthquakeInterval: 13, earthquakeDuration: 1.25, earthquakeIntensity: 0.12 },
  { title: 'Pemburu Meteor', subtitle: 'Boss 20: hujan meteor makin rapat dan gempa makin kuat', platformCount: 19, meteorCount: 5, meteorInterval: 6.4, meteorFallTime: 0.68, earthquakeInterval: 12, earthquakeDuration: 1.35, earthquakeIntensity: 0.15 },
  { title: 'Raja Longsor Es', subtitle: 'Boss 30: hindari meteor dan lari dari longsor es', platformCount: 21, meteorCount: 6, meteorInterval: 5.8, meteorFallTime: 0.59, earthquakeInterval: 11, earthquakeDuration: 1.45, earthquakeIntensity: 0.18, avalancheSpeed: 3.8 },
  { title: 'Naga Bencana', subtitle: 'Boss 40: gempa, meteor cepat, dan longsor yang mengejar', platformCount: 23, meteorCount: 7, meteorInterval: 5.2, meteorFallTime: 0.52, earthquakeInterval: 10, earthquakeDuration: 1.55, earthquakeIntensity: 0.22, avalancheSpeed: 4.6 },
  { title: 'Penguasa Badai', subtitle: 'FINAL BOSS 50: hadapi semua bencana dengan kecepatan penuh', platformCount: 25, meteorCount: 8, meteorInterval: 4.7, meteorFallTime: 0.46, earthquakeInterval: 9, earthquakeDuration: 1.7, earthquakeIntensity: 0.27, avalancheSpeed: 5.4 },
];

export const bonusLevels = themes.map((theme, index) => {
  const id = index + 4;
  const bossTier = id % 10 === 0 ? id / 10 : 0;
  const bossPreset = bossTier ? bossPresets[bossTier - 1] : null;
  const platformCount = bossPreset?.platformCount ?? 8 + (index % 4);
  const platforms = [{ x: 0, y: 0, z: -3, length: 30, width: 10 }];
  const checkpoints = [];
  const obstacles = [];
  const bouncePads = [];
  const crystals = [{ x: 0, z: -16 }];

  for (let i = 1; i <= platformCount; i += 1) {
    const z = -3 - i * 19;
    const x = (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 4) * 0.65);
    const y = (i % 3) * 0.55 + (index >= 7 ? Math.floor(i / 3) * 0.25 : 0);
    const width = i % 3 === 0 ? 7 : 8;
    const platform = { x, y, z, length: i % 4 === 0 ? 12 : 16, width };
    if (i % 4 === 2) platform.move = { axis: 'x', range: 1.8 + (i % 3) * 0.25, speed: 1.1 + index * 0.035, phase: i * 0.7 };
    if (i % 5 === 3) platform.crumble = true;
    platforms.push(platform);

    if ((i + index) % 2 === 0) {
      const seed = Math.sin((index + 1) * 127.1 + i * 311.7) * 43758.5453;
      const obstacleType = Math.floor((seed - Math.floor(seed)) * obstacleTypes.length);
      if (obstacleType === 1) {
        obstacles.push({ type: 'laser', x, z: z + 3, width: 5.2, phase: i * 0.31 });
      } else if (obstacleType === 2) {
        obstacles.push({ type: 'saw', x, z: z + 3, radius: 0.7, range: 2.1 + (index % 3) * 0.25, speed: 1.2 + index * 0.06, phase: i });
      } else if (obstacleType === 3) {
        obstacles.push({ type: 'hammer', x, z: z + 2, height: 3.2 + (i % 2) * 0.5, radius: 0.62, speed: 1.1 + index * 0.05, angle: 0.62, phase: i * 0.43 });
      } else if (obstacleType === 4) {
        obstacles.push({ type: 'lava', x, z: z + 2, radius: 1.15 });
      } else if (obstacleType === 5) {
        obstacles.push({ type: 'spinner', x, z: z + 3, width: 5.8, speed: (i % 4 === 1 ? 1 : -1) * (1.2 + index * 0.05) });
      } else {
        obstacles.push({ type: 'hurdle', x, z: z + 3, width: 4.8 });
      }
    }
    if (i % 4 === 0) bouncePads.push({ x, z: z - 4, power: 13 + (index % 3) * 0.2 });
    if (i % 2 === 1) crystals.push({ x: x * 0.55, z: z - 1 });
    if (i === 2 || (bossPreset ? i % 4 === 0 : i === 5 || i === 8) || i === platformCount - 1) {
      checkpoints.push({ x, z: z - 5, name: `Pos ${checkpoints.length + 1}` });
    }
  }

  let boss;
  if (bossPreset) {
    const meteorPlatforms = platforms.slice(2).filter((platform) => !platform.move && !platform.crumble);
    const meteors = Array.from({ length: bossPreset.meteorCount }, (_, meteorIndex) => {
      const platformIndex = Math.min(
        meteorPlatforms.length - 1,
        Math.floor(((meteorIndex + 0.5) * meteorPlatforms.length) / bossPreset.meteorCount),
      );
      const platform = meteorPlatforms[platformIndex];
      return {
        x: platform.x + (meteorIndex % 2 === 0 ? -1.65 : 1.65),
        z: platform.z + (meteorIndex % 2 === 0 ? 3 : -3),
        phase: meteorIndex * bossPreset.meteorInterval / bossPreset.meteorCount,
        radius: 1.15 + bossTier * 0.06,
      };
    });
    boss = {
      tier: bossTier,
      name: bossPreset.title,
      meteorInterval: bossPreset.meteorInterval,
      meteorFallTime: bossPreset.meteorFallTime,
      earthquakeInterval: bossPreset.earthquakeInterval,
      earthquakeDuration: bossPreset.earthquakeDuration,
      earthquakeIntensity: bossPreset.earthquakeIntensity,
      avalancheSpeed: bossPreset.avalancheSpeed ?? null,
      meteors,
    };
  }

  const finishZ = platforms[platforms.length - 1].z - 12;
  platforms.push({ x: 0, y: platforms[platforms.length - 1].y + 1.2, z: finishZ, length: 22, width: 11 });
  crystals.push({ x: 0, z: finishZ });

  return {
    id,
    title: bossPreset?.title ?? theme.title,
    subtitle: bossPreset?.subtitle ?? theme.subtitle,
    length: Math.round(Math.abs(7 - finishZ)),
    parTime: bossPreset ? 100 + bossTier * 12 : 60 + index * 5,
    start: { x: 0, z: 7 },
    finishZ,
    colors: {
      sky: theme.sky,
      fog: theme.fog,
      track: theme.track,
      edge: theme.edge,
      accent: theme.accent,
      land: theme.land,
      mountain: theme.mountain,
      farMountain: theme.farMountain,
      ...(theme.snow ? { snow: theme.snow } : {}),
    },
    platforms,
    checkpoints,
    obstacles,
    bouncePads,
    crystals,
    ...(boss ? { boss } : {}),
  };
});
