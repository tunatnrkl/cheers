// Bütün çizimler: mallar, malzemeler, fabrika, sandıklar, müşteriler, simgeler. Hepsi SVG metni döndürür.
// Işık sol üstten gelir: taban renk, sağda gölge düzlemi, solda parlak kenar. Eşyalar 100×94 alana oturur.

const G = (d, o = 0.2) => `<path d="${d}" fill="#1a0a20" opacity="${o}"/>`; // gölge
const P = (d, o = 0.5) => `<path d="${d}" fill="#fff" opacity="${o}"/>`; // parlaklık
const Y = (d, f) => `<path d="${d}" fill="${f}"/>`;
const C = (d, r, k = 3) => `<path d="${d}" fill="none" stroke="${r}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`;
const D = (x, y, r, f, ek = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ek}/>`;
const E = (x, y, a, b, f, ek = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${ek}/>`;
const cizgiler = (x, y, r1, r2, n, renk, k) => C([...Array(n)].map((_, i) => { const a = (i / n) * 6.2832; return `M${(x + r1 * Math.sin(a)).toFixed(1)} ${(y - r1 * Math.cos(a)).toFixed(1)}L${(x + r2 * Math.sin(a)).toFixed(1)} ${(y - r2 * Math.cos(a)).toFixed(1)}`; }).join(""), renk, k);
const kadran = (x, y, r, cerceve, saat = "M0-1V-.55M0 0 .45.3") => D(x, y, r * 1.2, cerceve) + D(x, y, r, "#fffaf0") + cizgiler(x, y, r * 0.78, r * 0.9, 12, "#4a2b3d", r > 14 ? 2 : 1.3)
  + C(`M${x} ${y}V${y - r * 0.62}M${x} ${y}L${x + r * 0.42} ${y + r * 0.22}`, "#2d1533", r > 14 ? 3 : 2) + D(x, y, r * 0.1, "#d8432b");

const ESYA = {
  // Kahve köşesi
  cay: E(50, 87, 32, 7, "#fff") + E(50, 85, 24, 4, "#e4d6ea") + E(50, 86, 32, 5, "#d8432b", 'opacity=".25"')
    + Y("M33 24H67Q66 42 59 54 58 62 64 72 66 82 58 85H42Q34 82 36 72 42 62 41 54 34 42 33 24Z", "#e9f4f6") + Y("M34.500 33H65.500Q64 44 57 54 56 62 62 72 63 80 57 82H43Q37 80 38 72 44 62 43 54 36 44 34.500 33Z", "#b8341b") + Y("M56 33H65.500Q64 44 57 54 56 62 62 72 63 80 57 82H53Q56 68 52 56 57 44 56 33Z", "#7d1d10") + E(50, 33, 15.500, 3, "#e8693f") + P("M38 27H42Q42 42 47 53L45 54Q38 42 38 27Z", .75) + E(50, 24, 17, 3.500, "none", 'stroke="#fff" stroke-width="2"') + C("M62 86 84 78", "#c9ccd8", 3.500) + E(87, 77, 6, 4, "#dfe2ea"),
  fincan: E(48, 86, 38, 7, "#f7f2fb") + E(48, 84, 27, 4, "#cdbfdb") + C("M72 48Q92 44 88 60 85 72 68 70", "#f7f2fb", 6) + Y("M18 40H76Q77 74 58 82H36Q17 74 18 40Z", "#fff") + G("M62 40H76Q77 74 58 82H48Q64 68 62 40Z", .14) + E(47, 40, 29, 6, "#efe6f5") + E(47, 41, 25, 4.500, "#5a2b17") + E(42, 40, 10, 2, "#8a4b28") + Y("M19 52Q47 60 75.500 52L75 58Q47 66 20 58Z", "#1c7f9c") + D(47, 60, 4, "#d8432b") + D(33, 58, 2.500, "#f4b82e") + D(61, 58, 2.500, "#f4b82e") + C("M38 28Q34 22 39 16 43 10 39 5M54 28Q50 22 55 16 59 10 55 5", "#cbb7d6", 3),
  cezve: C("M66 42 94 24", "#5b2c18", 8) + C("M70 38 92 24", "#9a5a30", 2.500) + Y("M22 36H66Q62 46 67 58 73 80 60 90H28Q15 80 21 58 26 46 22 36Z", "#d5703a") + G("M54 36H66Q62 46 67 58 73 80 60 90H46Q62 78 57 58 52 46 54 36Z", .28) + P("M27 58Q23 72 30 82L34 82Q28 70 32 56Z", .5) + E(44, 36, 24, 6, "#f0a368") + E(44, 37, 19, 4, "#4a2110") + Y("M20 36 12 30 26 32Z", "#f0a368") + C("M24 62H65M23 68H67", "#8c3f1b", 2) + C("M28 65H62", "#f4c58e", 2),
  degirmen: Y("M20 54H80V88H20Z", "#9a5a30") + G("M64 54H80V88H64Z", .3) + Y("M15 86H85V93H15Z", "#5b2c18") + Y("M15 49H85V56H15Z", "#c47a42") + Y("M34 64H66V80H34Z", "#6b3519") + Y("M36 66H64V78H36Z", "#b86b38") + D(50, 72, 4, "#f4b82e") + Y("M28 49Q30 28 50 27T72 49Z", "#e8b23a") + G("M58 28Q71 31 72 49H60Q64 38 58 28Z", .25) + P("M34 46Q36 34 46 31L47 34Q39 38 38 46Z", .6) + Y("M47 14H53V29H47Z", "#8b7a8f") + C("M50 15Q66 8 84 18", "#a99ab0", 5) + Y("M80 6H89V18H80Z", "#5b2c18") + E(84.500, 6, 4.500, 2, "#9a5a30"),
  semaver: Y("M34 82H66L74 93H26Z", "#8f5f12") + Y("M40 74H60V84H40Z", "#c08a1e") + C("M22 44Q10 44 12 54M78 44Q90 44 88 54", "#5b2c18", 6) + Y("M26 36H74Q80 60 62 76H38Q20 60 26 36Z", "#f0b93a") + G("M62 36H74Q80 60 62 76H52Q68 58 62 36Z", .28) + P("M31 41H37Q34 58 44 72L40 72Q27 60 31 41Z", .6) + Y("M22 32H78V38H22Z", "#c08a1e") + Y("M36 22H64L68 32H32Z", "#f0b93a") + Y("M38 14Q50 8 62 14L60 22H40Z", "#d8432b") + C("M62 16Q72 14 72 20", "#d8432b", 3) + C("M38 18 30 14", "#d8432b", 4) + D(50, 8, 3, "#fff") + Y("M46 58H54V68H46Z", "#8f5f12") + C("M50 66V74M44 60H56", "#8f5f12", 4) + D(50, 50, 6, "#c08a1e") + cizgiler(50, 50, 2, 5, 8, "#fff2c4", 1.300),
  // Saatler
  calar: C("M28 82 20 92M72 82 80 92", "#5b2140", 7) + D(29, 20, 13, "#f4b82e") + D(71, 20, 13, "#d99a12") + Y("M16 26 40 14 42 24 24 36Z", "#e8566d") + Y("M84 26 60 14 58 24 76 36Z", "#c43a55") + C("M50 8V20", "#5b2140", 5) + D(50, 7, 5, "#f4b82e") + D(50, 55, 37, "#e8566d") + G("M66 22A37 37 0 0 1 40 91 40 40 0 0 0 66 22Z", .22) + kadran(50, 55, 25, "#fff"),
  kum: Y("M22 8H78V17H22Z", "#9a4f2a") + Y("M22 83H78V93H22Z", "#7a3a1c") + G("M62 8H78V17H62ZM62 83H78V93H62Z", .25) + C("M27 17V83M73 17V83", "#c47a42", 5) + Y("M34 17H66Q67 38 53 50 67 62 66 83H34Q33 62 47 50 33 38 34 17Z", "#d8f0f0") + Y("M37 32H63Q60 42 51 49V74Q60 76 65 83H35Q40 76 49 74V49Q40 42 37 32Z", "#f4a62e") + P("M38 21H42Q42 34 48 44 38 36 38 21Z", .85) + P("M38 78Q38 66 46 58 43 68 42 78Z", .6),
  kol: Y("M37 4H63L60 28H40ZM40 72H60L63 95H37Z", "#6b2f1c") + G("M54 4H63L60 28H54ZM54 72H60L63 95H54Z", .3) + C("M41 8V24M59 8V24M41 76V92M59 76V92", "#d99a6a", 1.500) + D(50, 84, 1.800, "#2d1533") + D(50, 90, 1.800, "#2d1533") + Y("M76 46H84V54H76Z", "#c99a22") + D(50, 50, 28, "#f4c84a") + G("M62 25A28 28 0 0 1 42 77 30 30 0 0 0 62 25Z", .25) + kadran(50, 50, 19, "#fff4cf"),
  kostek: C("M50 24Q62 4 78 12 92 20 82 36 72 50 88 58", "#c99a22", 4) + `<path d="M50 24Q62 4 78 12 92 20 82 36 72 50 88 58" fill="none" stroke="#ffe9a0" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>` + Y("M44 20H52V32H44Z", "#c99a22") + D(48, 20, 6, "none", 'stroke="#f4c84a" stroke-width="3.500"') + D(46, 60, 33, "#f4c84a") + G("M60 30A33 33 0 0 1 38 92 36 36 0 0 0 60 30Z", .25) + kadran(46, 60, 22, "#ffe9a0") + P("M20 50A28 28 0 0 1 38 34L39 37A26 26 0 0 0 24 52Z", .8),
  // Oyuncaklar
  topac: C("M50 24V8", "#5b2c18", 6) + D(50, 8, 5, "#f4b82e") + Y("M12 42Q14 24 50 24T88 42Z", "#e8566d") + Y("M12 42H88Q86 54 72 64H28Q14 54 12 42Z", "#f4b82e") + Y("M28 64H72Q62 74 56 80H44Q38 74 28 64Z", "#1c9a94") + Y("M44 80H56L50 93Z", "#8b7a8f") + G("M70 26Q87 30 88 42 86 54 72 64 62 74 56 80L50 93 51 80Q66 62 70 26Z", .22) + P("M20 38Q26 29 40 28L38 32Q28 33 24 40Z", .6),
  bebek: Y("M32 44Q14 52 12 66L22 70Q28 60 38 58ZM68 44Q86 52 88 66L78 70Q72 60 62 58Z", "#f6d3b3") + Y("M38 80H47V94H36ZM53 80H62L64 94H53Z", "#f6d3b3") + Y("M35 90H47V95H33ZM53 90H65L67 95H53Z", "#5b2140") + Y("M36 44H64L78 84H22Z", "#7d3fa8") + G("M54 44H64L78 84H60Z", .22) + D(36, 72, 4, "#f4b82e") + D(50, 62, 4, "#f4b82e") + D(62, 74, 4, "#f4b82e") + D(50, 80, 4, "#f4b82e") + Y("M25 40Q18 12 50 8 82 12 75 40L70 50H30Z", "#d8432b") + D(50, 30, 20, "#f9dcbf") + Y("M30 28Q34 10 50 10T70 28Q60 18 50 20 38 18 30 28Z", "#d8432b") + D(43, 31, 3, "#2d1533") + D(57, 31, 3, "#2d1533") + D(37, 37, 3.500, "#f08a80") + D(63, 37, 3.500, "#f08a80") + C("M45 39Q50 43 55 39", "#8c2a2a", 2.500) + C("M20 60 24 65M76 65 80 60", "#fff", 2),
  araba: E(50, 90, 44, 4, "#1a0a20", 'opacity=".2"') + Y("M24 48 34 26H66L80 48Z", "#c02c1c") + Y("M30 48 38 31H49V48ZM53 31H63L73 48H53Z", "#c5ecee") + P("M33 45 39 33H43L37 45Z", .8) + Y("M6 48H88Q96 52 95 70V78H5V56Q4 50 6 48Z", "#e84a34") + G("M5 64H95V78H5Z", .22) + Y("M5 60H95V64H5Z", "#ffe9a0") + D(26, 78, 14, "#2d1533") + D(74, 78, 14, "#2d1533") + D(26, 78, 7, "#f4c84a") + D(74, 78, 7, "#f4c84a") + D(90, 56, 4, "#ffe9a0") + C("M6 40V48M2 36H11", "#c99a22", 4) + Y("M0 30Q5 26 6 33 8 26 13 30 13 37 6 36 0 37 0 30Z", "#f4c84a"),
  // Plakçı
  gramofon: Y("M14 72H78V88H14Z", "#7a2f1c") + G("M64 72H78V88H64Z", .3) + Y("M9 87H83V94H9Z", "#4a1c12") + Y("M9 67H83V73H9Z", "#a8542c") + C("M20 80H56", "#f4c84a", 2) + E(42, 66, 27, 5, "#221426") + E(42, 65, 8, 2, "#e8566d") + C("M80 80H92V70", "#c99a22", 4) + D(92, 68, 4, "#5b2c18") + C("M62 66V52Q62 42 54 40", "#c99a22", 6) + Y("M58 46Q42 44 12 48 -2 26 14 6 40 0 68 4 60 26 58 46Z", "#f4c84a") + Y("M12 48Q-2 26 14 6 26 14 24 28 22 42 12 48Z", "#8f5f12") + C("M14 6Q36 18 58 42M40 2Q52 18 58 42M24 28Q44 34 58 44", "#d99a12", 2.500) + G("M68 4Q60 26 58 46 42 44 24 46 52 36 68 4Z", .2) + P("M24 10Q40 6 56 7L54 10Q40 9 27 13Z", .7),
  // Yazıhane
  gozluk: C("M8 40Q4 24 18 20M92 40Q96 24 82 20", "#c99a22", 5) + D(27, 54, 22, "#c5ecee", 'opacity=".75"') + D(73, 54, 22, "#c5ecee", 'opacity=".75"') + P("M14 50A15 15 0 0 1 26 38L28 41A13 13 0 0 0 18 52ZM60 50A15 15 0 0 1 72 38L74 41A13 13 0 0 0 64 52Z", .95) + `<g fill="none" stroke="#7a3a1c" stroke-width="7"><circle cx="27" cy="54" r="21"/><circle cx="73" cy="54" r="21"/><path d="M45 48Q50 42 55 48"/></g>` + C("M12 40A21 21 0 0 1 30 33.500M58 40A21 21 0 0 1 76 33.500", "#c98855", 2.500) + E(50, 90, 40, 3, "#1a0a20", 'opacity=".18"'),
  telefon: Y("M20 50H80L92 88Q92 94 86 94H14Q8 94 8 88Z", "#1d7f78") + G("M66 50H80L92 88Q92 94 86 94H72Z", .28) + Y("M28 34H38V50H28ZM62 34H72V50H62Z", "#14605b") + Y("M6 30Q6 12 50 12T94 30V40Q94 44 88 44H76Q72 44 72 38V34Q50 28 28 34V38Q28 44 24 44H12Q6 44 6 40Z", "#25a39a") + G("M50 12Q94 12 94 30V40Q94 44 88 44H78Q88 24 50 12Z", .22) + P("M12 28Q20 18 44 17V20Q22 22 15 30Z", .55) + D(50, 70, 20, "#f4c84a") + D(50, 70, 17, "#fffaf0") + [...Array(10)].map((_, i) => { const a = (i * 32 - 130) * Math.PI / 180; return D((50 + 12 * Math.sin(a)).toFixed(1), (70 - 12 * Math.cos(a)).toFixed(1), 2.800, "#2d1533"); }).join("") + D(50, 70, 6, "#d8432b"),
  daktilo: Y("M26 4H74V40H26Z", "#fffaf0") + C("M33 12H66M33 19H60M33 26H64", "#a99ab0", 2) + Y("M8 34H92V46H8Z", "#4a3a58") + D(8, 40, 7, "#2d1533") + D(92, 40, 7, "#2d1533") + Y("M18 44H82L94 86Q94 93 88 93H12Q6 93 6 86Z", "#7d3fa8") + G("M70 44H82L94 86Q94 93 88 93H76Z", .28) + Y("M30 48H70L73 56H27Z", "#2d1533") + D(34, 52, 3, "#d8432b") + D(66, 52, 3, "#d8432b") + [[62, 6, 26], [71, 7, 22], [80, 7, 20]].map(([y, n, x]) => [...Array(n)].map((_, i) => D((x + (i * (100 - 2 * x)) / (n - 1)).toFixed(1), y, 3.700, "#fffaf0", 'stroke="#2d1533" stroke-width="1.500"')).join("")).join("") + Y("M30 86H70V90H30Z", "#fffaf0"),
  kure: Y("M28 84H72L78 94H22Z", "#7a3a1c") + Y("M46 74H54V86H46Z", "#c99a22") + `<path d="M66 7A39 39 0 1 1 20 68" fill="none" stroke="#f4c84a" stroke-width="5" stroke-linecap="round"/>` + D(46, 40, 32, "#3aa3cf") + Y("M20 24Q32 12 42 14 46 22 36 28 38 38 28 42 18 40 16 32ZM52 16Q66 18 72 30 64 40 56 34 48 28 52 16ZM44 46Q58 44 64 54 58 66 48 70 40 60 44 46ZM18 48Q28 50 28 60 22 58 18 48Z", "#6cbf5a") + G("M60 11.500A32 32 0 0 1 32 69 36 36 0 0 0 60 11.500Z", .25) + P("M20 32A28 28 0 0 1 34 16L36 19A26 26 0 0 0 24 34Z", .7) + D(66, 7, 4, "#c99a22") + D(20, 68, 4, "#c99a22"),
  // Işıklar
  fener: C("M30 26Q30 4 50 4T70 26", "#8b7a8f", 4) + Y("M34 18H66L74 30H26Z", "#d8432b") + Y("M44 10H56V19H44Z", "#a82a18") + Y("M26 30H74V36H26Z", "#a82a18") + Y("M30 36H70Q78 56 70 74H30Q22 56 30 36Z", "#fff0b8") + Y("M50 44Q60 56 50 70 40 56 50 44Z", "#f4a62e") + Y("M50 54Q55 62 50 69 45 62 50 54Z", "#fffbe0") + P("M33 40H38Q32 56 37 70H33Q27 56 33 40Z", .8) + C("M50 36V74M27 55H73", "#a82a18", 2) + Y("M24 74H76V80H24Z", "#d8432b") + Y("M20 80H80V94H20Z", "#d8432b") + G("M64 74H76V80H80V94H64Z", .28) + D(82, 86, 4, "#c99a22"),
  avize: C("M50 2V26", "#c99a22", 4) + D(50, 20, 6, "#f4c84a") + C("M50 30Q48 60 16 52M50 30Q52 60 84 52M50 34Q46 66 32 60M50 34Q54 66 68 60", "#f4c84a", 4.500) + E(50, 58, 10, 12, "#c99a22") + [[16, 42], [84, 42], [33, 48], [67, 48]].map(([x, y]) => Y(`M${x - 4} ${y}H${x + 4}V${y + 12}H${x - 4}Z`, "#fffaf0") + Y(`M${x} ${y - 14}Q${x + 5.500} ${y - 5} ${x} ${y} ${x - 5.500} ${y - 5} ${x} ${y - 14}Z`, "#ffb938")).join("") + [[16, 60], [33, 67], [50, 72], [67, 67], [84, 60]].map(([x, y], i) => C(`M${x} ${y - 4}V${y + 4}`, "#c99a22", 1.500) + Y(`M${x} ${y + 3}L${x + 5} ${y + 12} ${x} ${y + 21} ${x - 5} ${y + 12}Z`, "#8fdfe6") + Y(`M${x} ${y + 3}L${x + 5} ${y + 12} ${x} ${y + 21}Z`, "#4fb3c2")).join(""),
  // Yazlık sinema
  makine: Y("M34 14H66V32H34Z", "#4a3a58") + Y("M40 18H60V27H40Z", "#8fdfe6") + Y("M12 22H26V30H12ZM76 20H88V30H76Z", "#c99a22") + Y("M4 28H96V88H4Z", "#a8542c") + Y("M4 28H96V42H4ZM4 78H96V88H4Z", "#dfe2ea") + G("M82 28H96V88H82Z", .25) + D(50, 60, 27, "#dfe2ea") + D(50, 60, 22, "#2d1533") + D(50, 60, 15, "#3f7fae") + D(50, 60, 8, "#1d3658") + E(43, 52, 6, 4, "#fff", 'opacity=".85" transform="rotate(-35 43 52)"') + D(86, 50, 4, "#f4b82e") + D(14, 35, 3, "#d8432b"),
  tv: C("M50 20 30 2M50 20 72 4", "#8b7a8f", 3) + Y("M20 84 14 95M80 84 86 95", "none") + C("M22 84 16 93M78 84 84 93", "#5b2c18", 6) + Y("M6 26Q6 18 14 18H86Q94 18 94 26V78Q94 86 86 86H14Q6 86 6 78Z", "#e08a2c") + G("M80 18H86Q94 18 94 26V78Q94 86 86 86H80Z", .25) + Y("M13 32Q14 25 40 25T67 32Q70 52 67 72 66 79 40 79T13 72Q10 52 13 32Z", "#2d1533") + Y("M17 34Q18 29 40 29T63 34Q66 52 63 70 62 75 40 75T17 70Q14 52 17 34Z", "#8fdfe6") + Y("M16 58Q40 46 64 60L63 70Q62 75 40 75T17 70Z", "#4fb3c2") + P("M21 36Q26 32 38 32L36 36Q28 36 23 44Z", .9) + D(82, 36, 6, "#fffaf0") + D(82, 52, 6, "#fffaf0") + C("M82 36V32M82 52 85 49", "#5b2c18", 2) + C("M76 66H88M76 71H88M76 76H88", "#7a3a1c", 2),
  // Saray
  kolye: Y("M14 94Q14 72 38 66V30Q38 10 50 10T62 30V66Q86 72 86 94Z", "#5b2140") + G("M54 10Q62 12 62 30V66Q86 72 86 94H70Q68 70 54 62Z", .3) + [...Array(13)].map((_, i) => { const a = Math.PI * (i / 12), x = 50 - 27 * Math.cos(a), y = 54 + 22 * Math.sin(a); return D(x.toFixed(1), y.toFixed(1), i === 6 ? 0 : 5, "#fff6ee") + D((x - 1.500).toFixed(1), (y - 1.500).toFixed(1), i === 6 ? 0 : 1.800, "#fff") + D((x + 1).toFixed(1), (y + 1.500).toFixed(1), i === 6 ? 0 : 2.500, "#d9b8c8"); }).join("") + D(50, 79, 9.500, "#f4c84a") + D(50, 79, 6.500, "#1fae7a") + E(48, 77, 2.200, 1.500, "#d4ffe9"),
  hancer: `<g transform="rotate(35 50 50)">` + Y("M42 40H58Q64 70 48 104 38 72 42 40Z", "#dfe6ee") + Y("M50 40H58Q64 70 48 104 54 72 50 40Z", "#a3afc0") + C("M47 46Q47 70 48 88", "#fff", 1.800) + Y("M28 34Q50 26 72 34L70 43Q50 36 30 43Z", "#f4c84a") + D(28, 38, 5, "#c9910f") + D(72, 38, 5, "#c9910f") + Y("M43 2H57L56 32H44Z", "#1c7f5c") + G("M51 2H57L56 32H51Z", .3) + C("M44 10H56M44 18H56M44 26H56", "#f4c84a", 2.500) + D(50, -2, 8, "#f4c84a") + D(50, -2, 4.500, "#d8432b") + D(50, 36, 4, "#d8432b") + "</g>",
  tac: E(50, 90, 38, 5, "#1a0a20", 'opacity=".2"') + Y("M22 38Q28 24 50 24T78 38V70H22Z", "#8c1f3f") + G("M62 26Q78 28 78 38V70H62Z", .3) + Y("M10 30 26 52 34 20 50 46 66 20 74 52 90 30 82 74H18Z", "#f4c84a") + G("M66 20 74 52 90 30 82 74H62Z", .22) + D(10, 28, 5.500, "#fff6ee") + D(34, 17, 6, "#fff6ee") + D(66, 17, 6, "#fff6ee") + D(90, 28, 5.500, "#fff6ee") + Y("M16 72H84V88H16Z", "#e0a81f") + G("M68 72H84V88H68Z", .25) + D(50, 80, 5.500, "#d8432b") + D(32, 80, 4, "#1fae7a") + D(68, 80, 4, "#1fae7a") + D(50, 58, 6, "#38a6d8") + E(48, 56, 2, 1.300, "#fff") + C("M20 75H80", "#fff2c4", 1.800),
};

const pirilti = (x, y, o) => `<path class="pir" d="M${x} ${y - 7 * o}Q${x + o} ${y - o} ${x + 7 * o} ${y} ${x + o} ${y + o} ${x} ${y + 7 * o} ${x - o} ${y + o} ${x - 7 * o} ${y} ${x - o} ${y - o} ${x} ${y - 7 * o}Z" fill="#fff6c8"/>`;
const KAIDE = Y("M10 95H90V101H10Z", "#d08a4a") + Y("M14 101H86V109H14Z", "#9a5a30") + Y("M6 109H94V115H6Z", "#7a3f1f") + G("M74 95H90V101H86V109H94V115H78Z", .22);
// Hammaddeler: yığın hâlinde, kaidesiz
const kulce = (a, b, c) => [[4, 66], [50, 66], [27, 40]].map(([x, y]) => Y(`M${x + 8} ${y}H${x + 38}L${x + 46} ${y + 26}H${x}Z`, a) + Y(`M${x + 8} ${y}H${x + 38}L${x + 40} ${y + 7}H${x + 6}Z`, c) + Y(`M${x + 38} ${y}L${x + 46} ${y + 26}H${x + 36}L${x + 30} ${y}Z`, b)).join("");
const carkD = (x, y, r, f, i) => cizgiler(x, y, r * 0.8, r * 1.18, 9, f, r * 0.36) + D(x, y, r, f) + D(x, y, r * 0.42, i);
const HAM = {
  kil: Y("M8 92Q4 66 26 58 30 36 52 36 74 38 76 58 98 66 92 92Z", "#c4693c") + G("M60 37Q74 40 76 58 98 66 92 92H66Q80 64 60 37Z", .2) + P("M34 50Q38 42 48 41L48 45Q40 47 38 53Z", .5) + C("M24 74Q36 68 46 74M54 82Q66 76 76 82", "#8f4526", 3),
  odun: [[24, 74], [74, 74], [49, 44]].map(([x, y]) => D(x, y, 23, "#7a4423") + D(x, y, 18, "#e2ae6d") + `<g fill="none" stroke="#b97a40" stroke-width="2.500"><circle cx="${x}" cy="${y}" r="12"/><circle cx="${x}" cy="${y}" r="6"/></g>`).join(""),
  cam: Y("M14 34 58 18V80L14 92Z", "#8fdfe6") + Y("M42 40 88 28V84L42 94Z", "#5fc4d2") + P("M20 40 32 36V84L20 88ZM52 44 60 42V88L52 90Z", .6),
  kumas: Y("M10 74H90V92H10Z", "#e8566d") + Y("M14 56H86V74H14Z", "#f4b82e") + Y("M10 38H90V56H10Z", "#7d3fa8") + G("M74 38H90V56H86V74H90V92H74Z", .25) + C("M10 47H72M14 65H72M10 83H72", "#fff", 1.600) + E(16, 47, 5, 9, "#a874d6"),
  bakir: kulce("#d5703a", "#8c3f1b", "#f4a878"),
  disli: carkD(36, 58, 24, "#8b93a8", "#4a2850") + carkD(74, 34, 15, "#b5bccd", "#4a2850") + carkD(76, 78, 13, "#6d758c", "#4a2850"),
  gumus: kulce("#cfd6e2", "#8f9bb0", "#fff"), altin: kulce("#f4c03a", "#b97d10", "#fff0ad"),
  mucevher: [[32, 60, "#e8566d", "#b8344f"], [70, 64, "#2fb57e", "#14744c"], [50, 30, "#46a7e0", "#1d6a9e"]].map(([x, y, a, b]) => Y(`M${x - 13} ${y - 16}H${x + 13}L${x + 23} ${y - 3} ${x} ${y + 27} ${x - 23} ${y - 3}Z`, a) + Y(`M${x + 13} ${y - 16}L${x + 23} ${y - 3} ${x} ${y + 27} ${x + 9} ${y - 3}Z`, b) + P(`M${x - 13} ${y - 16}H${x + 13}L${x + 9} ${y - 3}H${x - 9}Z`, .45)).join(""),
};
const onbellek = {};
/** Malın çizimi. Ürünler ahşap kaidede, hammadde yığın hâlinde. */
export function esya(id, tip = HAM[id] ? "ham" : "urun") {
  const c = tip === "urun", on = c ? KAIDE : "", [x, y, o] = c ? [4, 6, 0.94] : [0, 16, 1];
  return (onbellek[id + tip] ??= `<svg class="es" viewBox="-6 -14 112 134" aria-hidden="true">${E(50, c ? 115 : 110, 50, 4, "#1a0a20", 'opacity=".22"')}<g transform="translate(${x} ${y}) scale(${o})">${ESYA[id] ?? HAM[id]}</g>${on}</svg>`);
}
/** Fabrika: seviyesi arttıkça bacası çoğalır. calisir: duman tüter */
export const fabrika = (sv, calisir) => `<svg class="fb ${calisir ? "calis" : ""}" viewBox="0 0 130 110" aria-hidden="true">${E(65, 104, 60, 5, "#1a0a20", 'opacity=".2"')}${[...Array(Math.min(3, Math.ceil(sv / 2)))].map((_, i) => Y(`M${84 + i * 14 - 8} 24H${84 + i * 14}V60H${84 + i * 14 - 8}Z`, "#b8344f") + Y(`M${84 + i * 14 - 10} 20H${84 + i * 14 + 2}V27H${84 + i * 14 - 10}Z`, "#7a2038") + `<circle class="duman" style="animation-delay:-${i * 0.7}s" cx="${84 + i * 14 - 4}" cy="14" r="6" fill="#fff"/>`).join("")}${Y("M8 60 32 42V60L56 42V60L80 42V56H122V104H8Z", "#e8566d") + G("M106 56H122V104H106Z", .25) + Y("M8 60 32 42V48L8 66ZM32 60 56 42V48L32 66ZM56 60 80 42V48L56 66Z", "#ffb3bd") + Y("M16 72H34V84H16ZM42 72H60V84H42ZM88 66H114V76H88Z", "#ffe9a0") + Y("M72 76H100V104H72Z", "#4a2850") + C("M72 83H100M72 90H100M72 97H100", "#7a4d83", 2)}</svg>`;

// ---- Sandıklar ----
const civi = (r, ...n) => n.map(([x, y]) => D(x, y, 2.300, r)).join("");
const SANDIK = {
  karton: {
    ic: Y("M20 46H120V60H20Z", "#5b3a1e"),
    govde: Y("M16 54H124L118 112H22Z", "#cf9a5e") + G("M100 54H124L118 112H98Z", .2) + Y("M62 54H78V80L70 75 62 80Z", "#f1d5a0") + C("M30 98H46M30 104H40", "#8a5a2c", 2.500) + C("M92 92 100 84 108 92M100 84V102", "#8a5a2c", 3),
    kapak: Y("M16 54 6 38 66 32 70 54Z", "#e6b578") + Y("M124 54 134 38 74 32 70 54Z", "#b98246"),
  },
  ahsap: {
    ic: Y("M18 46H122V62H18Z", "#3a1a10"),
    govde: Y("M14 56H126V112H14Z", "#b0672f") + C("M14 75H126M14 94H126", "#7a3f1a", 2.500) + G("M104 56H126V112H104Z", .25) + Y("M26 56H36V112H26ZM104 56H114V112H104Z", "#6d3a1b") + civi("#f0b67a", [31, 64], [31, 84], [31, 104], [109, 64], [109, 84], [109, 104]) + Y("M14 108H126V114H14Z", "#6d3a1b"),
    kapak: Y("M10 40H130V57H10Z", "#cf8443") + C("M12 49H128", "#8f4f22", 2) + Y("M26 38H36V58H26ZM104 38H114V58H104Z", "#6d3a1b") + Y("M62 48H78V66H62Z", "#e8b23a") + D(70, 57, 3, "#4a2110"),
  },
  demir: {
    ic: Y("M18 42H122V62H18Z", "#1a1226"),
    govde: Y("M12 56H128V112H12Z", "#5f7390") + G("M104 56H128V112H104Z", .28) + Y("M12 56H128V63H12ZM12 104H128V112H12Z", "#8ea3bf") + Y("M28 56H40V112H28ZM100 56H112V112H100Z", "#39485e") + civi("#cfdcec", [34, 66], [34, 84], [34, 102], [106, 66], [106, 84], [106, 102], [18, 84], [122, 84]) + P("M16 68H20V100H16Z", .35),
    kapak: Y("M12 57V42Q12 22 34 22H106Q128 22 128 42V57Z", "#74899f") + G("M100 22H106Q128 22 128 42V57H108Q112 36 100 22Z", .28) + Y("M28 23Q34 22 40 22V57H28ZM100 22Q106 22 112 23V57H100Z", "#39485e") + Y("M12 50H128V57H12Z", "#a9bcd4") + P("M20 36Q22 28 34 27H56V30H36Q26 31 23 40Z", .5) + Y("M58 44H82V72H58Z", "#cfdcec") + Y("M61 47H79V69H61Z", "#39485e") + D(70, 55, 4, "#f4b82e") + Y("M68 56H72V64H68Z", "#f4b82e"),
  },
  hazine: {
    ic: Y("M16 40H124V62H16Z", "#3d0b22") + [[30, 52], [46, 47], [62, 51], [78, 46], [94, 51], [110, 48]].map(([x, y]) => D(x, y, 9, "#ffd75a") + D(x, y, 6, "#e0a81f")).join(""),
    govde: Y("M10 56H130V112H10Z", "#a11d4b") + G("M104 56H130V112H104Z", .28) + Y("M10 56H130V64H10ZM10 103H130V112H10Z", "#f4c84a") + Y("M26 56H38V112H26ZM102 56H114V112H102Z", "#f4c84a") + G("M34 56H38V112H34ZM110 56H114V112H110Z", .22) + Y("M54 76 60 70 66 76 60 82ZM74 76 80 70 86 76 80 82ZM64 90 70 84 76 90 70 96Z", "#e8566d") + civi("#fff6cf", [32, 72], [32, 94], [108, 72], [108, 94]),
    kapak: Y("M10 57V40Q10 14 36 14H104Q130 14 130 40V57Z", "#c22a5c") + G("M100 14H104Q130 14 130 40V57H108Q114 30 100 14Z", .28) + Y("M26 15Q32 14 38 14V57H26ZM102 14Q108 14 114 15V57H102Z", "#f4c84a") + Y("M10 49H130V57H10Z", "#f4c84a") + P("M17 36Q20 21 38 20H60V23H40Q26 24 21 38Z", .55) + Y("M56 38H84V72Q70 80 56 72Z", "#ffe08a") + D(70, 51, 5, "#5b1030") + Y("M67.500 52H72.500L74 64H66Z", "#5b1030") + pirilti(48, 28, 1) + pirilti(96, 34, .8),
  },
};
export const sandik = (tip) => `<svg class="sn" viewBox="0 -4 140 124" aria-hidden="true">${E(70, 113, 62, 6, "#1a0a20", 'opacity=".25"')}${SANDIK[tip].ic}<g class="kapak">${SANDIK[tip].kapak}</g>${SANDIK[tip].govde}</svg>`;

// ---- Müşteri portreleri ----
// [ten, saç, başlık, başlık rengi, bıyık, giysi, önlük, gözlük, gülüş]
const TEN = ["#f3c9a2", "#e2a878", "#c98855", "#a56a3e"];
const T = {
  hayri: [2, "#3a2a1e", "hasir", "#edc66a", "palabiyik", "#3f7fbf", "#fff"],
  nuriye: [0, "#5a3520", "yazma", "#e2382c", "", "#ffb23e", "#fff"],
  dilek: [1, "#2b1c14", "topuz", "", "", "#2f8a3b", "#e7f4dd", 1],
  tekin: [3, "#1d1613", "kasket", "#4f6d3a", "biyik", "#e8e3d2", "#4f6d3a"],
  ece: [0, "#c2632a", "kisa", "", "", "#ff7aa8", "#ffd92e", 0, 1],
  nazmi: [1, "#e9e6df", "kel", "", "palabiyik", "#1f7a72", "#fff", 1],
  musa: [2, "#2a1b12", "hasir", "#e3b65a", "sakal", "#c5392f", ""],
  sukru: [1, "#201813", "kel", "", "biyik", "#fff", "#3f9a45", 0, 1],
  gulsum: [0, "#8a8078", "yazma", "#7e3fa0", "", "#46a36a", "#fff"],
  emin: [2, "#c9c4bb", "kasket", "#6b5a44", "biyik", "#6d8f3a", ""],
  hatice: [1, "#2b1c14", "yazma", "#4d7a2b", "", "#f0e2c0", "#4d5a1f"],
  yakup: [1, "#f1eee7", "takke", "#fff", "sakal", "#3c4a63", "#cfa36a"],
  fadime: [0, "#3a2418", "yazma", "#fff", "", "#4a90d0", "#fff", 0, 1],
  orhan: [0, "#6b4a2f", "kisa", "", "biyik", "#fff", "#d9a63a", 1],
  perihan: [1, "#efebe2", "topuz", "", "", "#b4456b", "#fff", 1],
  temel: [1, "#1d1613", "bere", "#1f4f8f", "sakal", "#f2f2f2", "#ff7f2a"],
  fikret: [2, "#2b1c14", "kasket", "#22384a", "biyik", "#c5392f", "#22384a", 0, 1],
  asiye: [1, "#a03c22", "uzun", "#ffd92e", "", "#ffd92e", ""],
  sabri: [3, "#e2ded5", "takke", "#a72c12", "sakal", "#e5b04a", ""],
  meryem: [2, "#201813", "uzun", "", "", "#1f7a72", "#fff", 1],
  halil: [2, "#33241a", "hasir", "#e9c98a", "biyik", "#a8481c", "#f0d9a8"],
  zeliha: [0, "#4a2f20", "yazma", "#1c7fa0", "", "#a81f2d", ""],
  rifat: [1, "#17110e", "kisa", "", "palabiyik", "#2a2f45", "", 0, 1],
  sultan: [2, "#1d1613", "yazma", "#a81f2d", "", "#1c3f7a", "#f1d9a6"],
  riza: [2, "#2a1b12", "kel", "", "palabiyik", "#8a5a33", "#5a3a20"],
  kenan: [1, "#2a1b12", "polis", "#17305e", "biyik", "#5f86b8", ""],
  cemile: [1, "#5b2b1a", "uzun", "", "", "#e2382c", "", 0, 1],
  selim: [2, "#8d877e", "polis", "#5a3f22", "palabiyik", "#7a5730", ""],
  bekir: [0, "#d9d4ca", "kel", "", "biyik", "#22384a", "", 1],
  zehra: [1, "#3a2418", "topuz", "", "", "#7e3fa0", "", 1, 1],
  osman: [2, "#17110e", "fotr", "#4a3320", "palabiyik", "#4a3320", "", 0, 1],
};
const ALAN = ["#ffd7a8", "#a9dfd8", "#f7b9c4", "#cdb9ea", "#ffe28a", "#b9dcf5"];

/** kim: müşterinin sırası, id: portre adı */
export function portre(id, kim) {
  const alan = ALAN[kim % ALAN.length];
  const [t, sac, bas, br, biyik, giysi, onluk, gozluk, gulus] = T[id];
  const ten = TEN[t], golge = ["#dfa77b", "#c48a58", "#a96c3e", "#83502b"][t];
  const arka = {
    uzun: `<path d="M30 52Q28 14 60 14T90 52Q92 84 98 96H22Q28 84 30 52Z" fill="${sac}"/>`,
    topuz: `<circle cx="60" cy="13" r="12" fill="${sac}"/><path d="M31 54Q28 20 60 20T89 54Z" fill="${sac}"/>`,
    yazma: `<path d="M27 56Q24 12 60 12T93 56Q94 78 82 92H38Q26 78 27 56Z" fill="${br}"/>`,
  }[bas] ?? "";
  const on = {
    kisa: `<path d="M32 48Q28 16 60 16 92 14 88 48 84 34 74 32 54 38 44 32 36 36 32 48Z" fill="${sac}"/>`,
    kel: `<path d="M32 56Q29 46 33 40 37 46 36 56ZM88 56Q91 46 87 40 83 46 84 56Z" fill="${sac}"/>`,
    uzun: `<path d="M33 52Q32 20 62 20 90 22 87 52 82 36 66 30 46 34 33 52Z" fill="${sac}"/>${br ? `<path d="M29 38Q32 10 60 10T91 38Q60 26 29 38Z" fill="${br}"/><path d="M60 10Q88 12 91 38 80 32 72 31 74 18 60 10Z" fill="#000" opacity=".15"/>` : ""}`,
    topuz: `<path d="M33 50Q32 22 60 22T87 50Q80 32 60 31T33 50Z" fill="${sac}"/>`,
    yazma: `<path d="M31 54Q30 20 60 20T89 54Q84 34 60 33T31 54Z" fill="${br}"/><path d="M32 47Q38 31 60 31T88 47" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><path d="M50 92Q60 99 70 92L76 106 60 99 44 106Z" fill="${br}"/><path d="M50 92Q60 99 70 92L72 97Q60 104 48 97Z" fill="#000" opacity=".18"/>`,
    kasket: `<path d="M31 50Q34 38 36 36H84Q87 40 89 50Z" fill="${sac}"/><path d="M27 34Q30 10 62 11 92 13 92 34 92 39 60 38T27 34Z" fill="${br}"/><path d="M62 11Q92 13 92 34 92 38 76 38 86 24 62 11Z" fill="#000" opacity=".2"/><path d="M28 34Q56 28 80 35 70 44 50 43 32 42 28 34Z" fill="${br}"/><path d="M28 34Q56 28 80 35 70 44 50 43 32 42 28 34Z" fill="#000" opacity=".3"/>`,
    hasir: `<path d="M36 34Q36 10 60 10T84 34Z" fill="${br}"/><path d="M60 10Q84 10 84 34H72Q74 18 60 10Z" fill="#b07f2e" opacity=".5"/><path d="M35 28H85V35H35Z" fill="#a5432b"/><ellipse cx="60" cy="37" rx="44" ry="8" fill="${br}"/><path d="M16 37Q60 50 104 37 100 45 60 45T16 37Z" fill="#b07f2e" opacity=".55"/>`,
    bere: `<path d="M31 42Q28 10 60 10T89 42Z" fill="${br}"/><path d="M60 10Q90 10 89 42H76Q78 20 60 10Z" fill="#000" opacity=".2"/><rect x="28" y="34" width="64" height="11" rx="5" fill="${br}"/><rect x="28" y="34" width="64" height="11" rx="5" fill="#fff" opacity=".22"/>`,
    takke: `<path d="M32 50Q31 38 35 34H85Q89 38 88 50 84 40 80 38H40Q36 40 32 50Z" fill="${sac}"/><path d="M34 36Q34 14 60 14T86 36Q60 30 34 36Z" fill="${br}"/><path d="M60 14Q86 14 86 36 80 33 74 33 76 20 60 14Z" fill="#000" opacity=".14"/><path d="M35 33Q60 27 85 33" fill="none" stroke="#d9a63a" stroke-width="2.500" stroke-dasharray="4 4"/>`,
    polis: `<path d="M31 50Q34 38 36 36H84Q87 40 89 50Z" fill="${sac}"/><path d="M24 22Q28 8 60 8T96 22Q92 30 86 31H34Q28 30 24 22Z" fill="${br}"/><path d="M34 29H86V37H34Z" fill="#0b1830"/><path d="M34 36Q60 32 86 36 84 45 60 45T34 36Z" fill="#222b3a"/><path d="M60 14 63 20 69 21 64.500 25 66 31 60 28 54 31 55.500 25 51 21 57 20Z" fill="#ffd91a"/>`,
    fotr: `<path d="M32 50Q34 40 37 36H83Q87 40 88 50Z" fill="${sac}"/><path d="M36 32 40 10Q50 5 60 11 70 5 80 10L84 32Z" fill="${br}"/><path d="M36 25H84V33H36Z" fill="#c5392f"/><path d="M18 33Q60 24 102 33 100 43 60 42T18 33Z" fill="${br}"/><path d="M18 33Q60 42 102 33 100 43 60 42T18 33Z" fill="#000" opacity=".3"/>`,
  }[bas] ?? "";
  const kadin = ["yazma", "topuz", "uzun"].includes(bas) || id === "ece";
  const agiz = biyik ? "" : gulus ? `<path d="M49 71Q60 74 71 71 69 82 60 82T49 71Z" fill="#8c2a2a"/><path d="M50 71.500Q60 74 70 71.500L69 75Q60 77 51 75Z" fill="#fff"/>` : `<path d="M51 73Q60 80 69 73" fill="none" stroke="#9c3b32" stroke-width="3" stroke-linecap="round"/>`;
  const by = {
    biyik: `<path d="M46 72Q52 64 60 67 68 64 74 72 66 74 60 72 54 74 46 72Z" fill="${sac}"/>`,
    palabiyik: `<path d="M36 67Q38 73 45 70 52 63 60 67 68 63 75 70 82 73 84 67 86 79 74 78 66 78 60 73 54 78 46 78 34 79 36 67Z" fill="${sac}"/>`,
    sakal: `<path d="M32 58Q30 92 60 96 90 92 88 58 84 68 74 68 66 62 60 65 54 62 46 68 36 68 32 58Z" fill="${sac}"/><path d="M53 74Q60 78 67 74" stroke="#9c3b32" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  }[biyik] ?? "";
  const ic = `${arka}<path d="M10 132Q12 100 44 96L60 102 76 96Q108 100 110 132Z" fill="${giysi}"/><path d="M76 96Q108 100 110 132H88Q92 110 76 96Z" fill="#000" opacity=".16"/>
<path d="M49 80H71V96Q60 108 49 96Z" fill="${golge}"/>${onluk ? `<path d="M38 132V108L46 97 50 110H70L74 97 82 108V132Z" fill="${onluk}"/><path d="M50 110H70L74 97 82 108V132H72V112H50Z" fill="#000" opacity=".1"/>` : ""}
<ellipse cx="31" cy="57" rx="6" ry="8" fill="${golge}"/><ellipse cx="89" cy="57" rx="6" ry="8" fill="${golge}"/><path d="M32 50Q32 24 60 24T88 50Q88 90 60 91 32 90 32 50Z" fill="${ten}"/><path d="M88 50Q88 90 60 91 53 91 48 88 78 86 79 32 88 38 88 50Z" fill="${golge}" opacity=".55"/>
<circle cx="41" cy="68" r="6" fill="#ef7f6a" opacity=".45"/><circle cx="79" cy="68" r="6" fill="#ef7f6a" opacity=".45"/>
<ellipse cx="48" cy="55" rx="5" ry="${gulus ? 4 : 5}" fill="#fff"/><ellipse cx="72" cy="55" rx="5" ry="${gulus ? 4 : 5}" fill="#fff"/><circle cx="49" cy="55.500" r="3" fill="#2a1a12"/><circle cx="73" cy="55.500" r="3" fill="#2a1a12"/><path d="${kadin ? "M42 53Q48 47 54 53M66 53Q72 47 78 53" : ""}" stroke="#2a1a12" stroke-width="2" fill="none"/>
<path d="M41 46Q48 41 55 45M65 45Q72 41 79 46" stroke="${sac === "#fff" ? "#aaa" : sac}" stroke-width="${kadin ? 2.500 : 4}" fill="none" stroke-linecap="round"/>
${agiz}${by}<path d="M58 54Q54 65 58 67 62 69 65 65" fill="${golge}" /><path d="M54 64Q60 71 66 64" fill="none" stroke="${golge}" stroke-width="3" stroke-linecap="round"/>${on}
${gozluk ? `<g fill="#fff" fill-opacity=".25" stroke="#22283a" stroke-width="2.500"><circle cx="48" cy="55" r="9"/><circle cx="72" cy="55" r="9"/><path d="M57 54Q60 51 63 54"/></g>` : ""}`;
  return `<svg viewBox="0 0 120 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="120" height="130" fill="${alan}"/><path d="M0 0H120V60Q60 20 0 74Z" fill="#fff" opacity=".35"/>${ic}</svg>`;
}

// ---- Simgeler ----
const sim = (d) => `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const SIMGE = {
  dukkan: sim(`<path d="M4 11 6 4H22L24 11A3.300 3.300 0 0 1 17.300 11 3.300 3.300 0 0 1 10.700 11 3.300 3.300 0 0 1 4 11ZM6 14V24H22V14M11.500 24V18H16.500V24"/>`),
  fabrika: sim(`<path d="M3 24V13L10 8V13L17 8V13H25V24ZM20 13V4H23V13M8 18H11M14 18H17"/>`),
  kupa: sim(`<path d="M8 4H20V12A6 6 0 0 1 8 12ZM8 6H4Q4 12 9 13M20 6H24Q24 12 19 13M14 18V22M9 24H19"/>`),
  depo: sim(`<path d="M4 4V25M24 4V25M4 13H24M4 23H24"/><path d="M8 13V8H13V13M16 13V6H20V13M9 23V17H14V23"/><circle cx="19" cy="20" r="2.800"/>`),
  pazar: sim(`<path d="M13 4H23A1.500 1.500 0 0 1 24.500 5.500V15L14 25 3.500 14.500Z"/><circle cx="19.500" cy="9" r="1.800"/><path d="M10 14 14.500 18.500"/>`),
  sandik: sim(`<path d="M4 13V10A5 5 0 0 1 9 5H19A5 5 0 0 1 24 10V13ZM4 13V23H24V13M11.500 13V17H16.500V13"/>`),
  ayar: sim(`<path d="M4 8H15M21 8H24M4 20H7M13 20H24"/><circle cx="18" cy="8" r="3"/><circle cx="10" cy="20" r="3"/>`),
  kapat: sim(`<path d="M7 7 21 21M21 7 7 21"/>`),
  geri: sim(`<path d="M17 5 8 14 17 23"/>`),
  tamam: sim(`<path d="M5 15 11 21 23 8"/>`),
  arti: sim(`<path d="M14 5V23M5 14H23"/>`),
  ok: sim(`<path d="M5 14H23M16 7 23 14 16 21"/>`),
  kilit: sim(`<rect x="6" y="12" width="16" height="12" rx="2"/><path d="M9.500 12V9A4.500 4.500 0 0 1 18.500 9V12"/>`),
  moda: sim(`<path d="M4 20 11 13 15 17 24 7M17.500 7H24V13.500"/>`),
};
