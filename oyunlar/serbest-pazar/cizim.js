// Bütün çizimler: ürün kasaları, esnaf portreleri, paketler, simgeler. Hepsi SVG metni döndürür.
// Işık hep sol üstten gelir: taban renk, sağ altta gölge düzlemi, sol üstte parlak kenar.

const g = (x, y, o, r, ic, cls = "") => `<g class="${cls}" transform="translate(${x} ${y}) rotate(${r}) scale(${o})">${ic}</g>`;

const TEK = {
  domates: `<circle r="17" fill="#e2382c"/><path d="M15-8A17 17 0 0 1-9 14.500 19 19 0 0 0 15-8Z" fill="#b3211f"/><ellipse cx="-6" cy="-6" rx="5" ry="3.500" fill="#ff8a72" transform="rotate(-35 -6 -6)"/><path d="M0-12-9-15-4-10-8-4 0-8 7-4 5-10 11-14 2-13 3-19-1-19Z" fill="#2f8a3b"/>`,
  limon: `<path d="M-21 0C-17-4-14-13 0-13S16-5 21-1C22 1 21 3 19 3 14 7 10 13 0 13S-15 6-20 4Z" fill="#ffd92e"/><path d="M19 3C14 7 10 13 0 13-7 13-11 10-14 7 0 11 10 4 14-6 17-3 19-2 21-1 22 1 21 3 19 3Z" fill="#e0a800"/><ellipse cx="-5" cy="-6" rx="6" ry="2.500" fill="#fff6b0" transform="rotate(-15 -5 -6)"/>`,
  karpuz: `<ellipse rx="29" ry="24" fill="#3f9a45"/><g fill="none" stroke="#1c5f2e" stroke-width="4.500" stroke-linecap="round"><path d="M-3-23Q-24-14-23 12M2-23Q-10-5-7 22M6-23Q10-2 10 21M10-22Q25-12 25 8"/></g><path d="M27-9A29 24 0 0 1-14 21 34 30 0 0 0 27-9Z" fill="#0e4524" opacity=".45"/><ellipse cx="-11" cy="-12" rx="7" ry="4" fill="#b9e08c" transform="rotate(-30 -11 -12)"/>`,
  zeytin: `<ellipse rx="10" ry="8" fill="#4d5a1f"/><path d="M9-4A10 8 0 0 1-6 7 11 10 0 0 0 9-4Z" fill="#2d3812"/><ellipse cx="-3" cy="-3" rx="3" ry="1.800" fill="#b8c56a"/>`,
  peynir: `<path d="M-30 4 14-14Q26-10 30 2L30 18-30 18Z" fill="#fff3c4"/><path d="M-30 4 30 2 30 18-30 18Z" fill="#f4cf6a"/><path d="M-30 4 14-14Q26-10 30 2Z" fill="#fff8df"/><g fill="#d9a63a"><ellipse cx="-12" cy="11" rx="5" ry="3.500"/><ellipse cx="8" cy="9" rx="3.500" ry="2.500"/><ellipse cx="20" cy="13" rx="4" ry="2.500"/></g>`,
  balik: `<path d="M-30 0Q-10-14 14-3L28-12Q25 0 28 11L14 4Q-10 14-30 0Z" fill="#6f93ad"/><path d="M-30 0Q-10 14 14 4L28 11Q26 4 26 0 0 5-30 0Z" fill="#e6eef2"/><path d="M-30 0Q-10-14 14-3 0-4-14-3-24-2-30 0Z" fill="#37586f"/><path d="M-17-6Q-13 0-17 6" fill="none" stroke="#37586f" stroke-width="1.800"/><circle cx="-22" cy="-1" r="2.600" fill="#fff"/><circle cx="-22" cy="-1" r="1.300" fill="#10222e"/>`,
};

// Baharat ve halı kasada değil: çuval ve top olarak dururlar.
const cuval = (renk, golge) => `<path d="M-22 6Q-24 34-19 44L19 44Q24 34 22 6Z" fill="#cfa36a"/><path d="M8 6Q12 30 6 44L19 44Q24 34 22 6Z" fill="#a87b45"/><path d="M-20 5Q-8-24 0-25 8-24 20 5Z" fill="${renk}"/><path d="M0-25Q8-24 20 5L6 5Q8-12 0-25Z" fill="${golge}"/><ellipse cy="6" rx="24" ry="6" fill="#e6c28f"/><ellipse cy="5" rx="19" ry="4" fill="${golge}"/>`;
const top = (a, b, c) => `<rect x="-13" y="-52" width="26" height="98" rx="4" fill="${a}"/><path d="M4-52h5q4 0 4 4v90q0 4-4 4H4Z" fill="#000" opacity=".22"/><g fill="${b}"><path d="M-13-40h26v5h-26ZM-13 28h26v5h-26Z"/><path d="M0-28 9-14 0 0-9-14ZM0-2 9 12 0 26-9 12Z"/></g><g fill="${c}"><path d="M0-20 4-14 0-8-4-14ZM0 6 4 12 0 18-4 12Z"/></g><ellipse cy="-52" rx="13" ry="5" fill="${b}"/><path d="M-7-52a7 2.600 0 0 1 14 0 4 1.600 0 0 1-8 0" fill="none" stroke="${a}" stroke-width="1.800"/>`;

const DIZ = {
  domates: [[38, 60, 1, 0], [70, 58, 1, 20], [102, 60, 1, -15], [54, 40, 1, 10], [87, 39, 1, -10], [70, 22, 1, 5], [27, 72, .9, 0], [114, 72, .9, 10], [70, 74, 1, 0]],
  limon: [[36, 62, 1, -10], [72, 60, 1, 12], [105, 62, 1, -18], [53, 43, 1, 8], [90, 42, 1, -8], [71, 25, 1, -4], [28, 76, .9, 10], [112, 76, .9, 0], [70, 76, 1, 6]],
  karpuz: [[42, 58, 1, -8], [99, 58, 1, 8], [70, 28, 1, 0]],
  zeytin: [[26, 72], [44, 70], [62, 71], [80, 70], [98, 71], [115, 72], [35, 59], [53, 57], [71, 58], [89, 57], [106, 59], [45, 45], [62, 44], [80, 44], [97, 46], [54, 32], [71, 31], [88, 33], [71, 19]].map(([x, y], i) => [x, y, 1, (i * 47) % 70 - 35]),
  peynir: [[42, 66, 1, 0], [100, 66, 1, 0], [70, 44, 1, 0], [72, 22, .9, 0]],
  balik: [[44, 66, 1, -12], [98, 68, 1, -8], [54, 48, 1, 14], [96, 48, 1, -14], [72, 30, 1, 6]],
};

const tahta = (y) => `<rect x="8" y="${y}" width="124" height="15" rx="2" fill="#d99b55"/><path d="M8 ${y + 11}h124v2q0 2-2 2H10q-2 0-2-2Z" fill="#b1743a"/><path d="M8 ${y + 2}q0-2 2-2h120q2 0 2 2v1H8Z" fill="#f0bf82"/>`;
/** Tezgâhın kasası */
export function kasa(id) {
  let ic;
  if (id === "baharat")
    ic = [["#d8451f", "#a72c12", 30], ["#f0b323", "#c98508", 110], ["#8f5a2a", "#643a17", 70]].map(([a, b, x], i) => g(x, i === 2 ? 82 : 76, 1.05, 0, cuval(a, b), "mal")).join("");
  else if (id === "hali")
    ic = [["#a81f2d", "#f1d9a6", "#1c3f7a", 26, -4], ["#1c3f7a", "#f1c15a", "#a81f2d", 56, 2], ["#7b2a55", "#f3e2c0", "#e08a2c", 86, -2], ["#256b5b", "#f1d9a6", "#a81f2d", 115, 5]].map(([a, b, c, x, r]) => g(x, 78, 1, r, top(a, b, c), "mal")).join("");
  else {
    const buz = id === "balik" ? `<path d="M12 84 20 66 34 74 48 62 64 72 80 62 96 73 112 63 126 74 130 84Z" fill="#dff1fa"/><path d="M34 74 48 62 52 80ZM80 62 96 73 84 82Z" fill="#b8dcec"/>` : "";
    ic = `<path d="M14 66h112v24H14Z" fill="#7a4a1f"/>${buz}` + DIZ[id].map(([x, y, o, r]) => g(x, y, o, r, TEK[id], "mal")).join("");
  }
  const onu = id === "baharat" || id === "hali" ? "" : `${tahta(80)}${tahta(98)}<g fill="#b1743a"><rect x="13" y="78" width="10" height="38"/><rect x="117" y="78" width="10" height="38"/></g><g fill="#e6b06c"><rect x="13" y="78" width="3" height="38"/><rect x="117" y="78" width="3" height="38"/></g>`;
  return `<svg viewBox="0 0 140 126" aria-hidden="true"><ellipse cx="72" cy="119" rx="66" ry="6" fill="#0b2a63" opacity=".18"/>${ic}${onu}</svg>`;
}
const TENTE = `<path d="M-26-22H26V-8Q22 2 17.500 2T9-8Q5 2 0 2T-9-8Q-13 2-17.500 2T-26-8Z" fill="#d42a24"/><path d="M-9-22H9V-8Q5 2 0 2T-9-8Z" fill="#fff"/><path d="M-21 2V26H21V2" fill="none" stroke="#14213d" stroke-width="5"/><path d="M-21 14H21" stroke="#14213d" stroke-width="5"/>`;
/** Meslek simgesi */
export const kucuk = (id) =>
  id === "carsi" ? `<svg viewBox="-32 -30 64 64" aria-hidden="true">${TENTE}</svg>` :
  TEK[id] ? `<svg viewBox="-32 -28 64 56" aria-hidden="true">${g(0, 0, id === "zeytin" ? 2.200 : id === "karpuz" || id === "peynir" || id === "balik" ? 0.95 : 1.300, 0, TEK[id])}</svg>`
  : `<svg viewBox="-32 -34 64 86" aria-hidden="true">${id === "baharat" ? cuval("#d8451f", "#a72c12") : g(0, 10, .85, 8, top("#a81f2d", "#f1d9a6", "#1c3f7a"))}</svg>`;

// ---- Esnaf portreleri ----
// [ten, saç, başlık, başlık rengi, bıyık, giysi, önlük, gözlük, gülüş]
const TEN = ["#f3c9a2", "#e2a878", "#c98855", "#a56a3e"];
const T = {
  "domates-1": [2, "#3a2a1e", "hasir", "#edc66a", "palabiyik", "#3f7fbf", "#fff"],
  "domates-2": [0, "#5a3520", "yazma", "#e2382c", "", "#ffb23e", "#fff"],
  "domates-3": [1, "#2b1c14", "topuz", "", "", "#2f8a3b", "#e7f4dd", 1],
  "limon-1": [3, "#1d1613", "kasket", "#4f6d3a", "biyik", "#e8e3d2", "#4f6d3a"],
  "limon-2": [0, "#c2632a", "kisa", "", "", "#ff7aa8", "#ffd92e", 0, 1],
  "limon-3": [1, "#e9e6df", "kel", "", "palabiyik", "#1f7a72", "#fff", 1],
  "karpuz-1": [2, "#2a1b12", "hasir", "#e3b65a", "sakal", "#c5392f", ""],
  "karpuz-2": [1, "#201813", "kel", "", "biyik", "#fff", "#3f9a45", 0, 1],
  "karpuz-3": [0, "#8a8078", "yazma", "#7e3fa0", "", "#46a36a", "#fff"],
  "zeytin-1": [2, "#c9c4bb", "kasket", "#6b5a44", "biyik", "#6d8f3a", ""],
  "zeytin-2": [1, "#2b1c14", "yazma", "#4d7a2b", "", "#f0e2c0", "#4d5a1f"],
  "zeytin-3": [1, "#f1eee7", "takke", "#fff", "sakal", "#3c4a63", "#cfa36a"],
  "peynir-1": [0, "#3a2418", "yazma", "#fff", "", "#4a90d0", "#fff", 0, 1],
  "peynir-2": [0, "#6b4a2f", "kisa", "", "biyik", "#fff", "#d9a63a", 1],
  "peynir-3": [1, "#efebe2", "topuz", "", "", "#b4456b", "#fff", 1],
  "balik-1": [1, "#1d1613", "bere", "#1f4f8f", "sakal", "#f2f2f2", "#ff7f2a"],
  "balik-2": [2, "#2b1c14", "kasket", "#22384a", "biyik", "#c5392f", "#22384a", 0, 1],
  "balik-3": [1, "#a03c22", "uzun", "#ffd92e", "", "#ffd92e", ""],
  "baharat-1": [3, "#e2ded5", "takke", "#a72c12", "sakal", "#e5b04a", ""],
  "baharat-2": [2, "#201813", "uzun", "", "", "#1f7a72", "#fff", 1],
  "baharat-3": [2, "#33241a", "hasir", "#e9c98a", "biyik", "#a8481c", "#f0d9a8"],
  "hali-1": [0, "#4a2f20", "yazma", "#1c7fa0", "", "#a81f2d", ""],
  "hali-2": [1, "#17110e", "kisa", "", "palabiyik", "#2a2f45", "", 0, 1],
  "hali-3": [2, "#1d1613", "yazma", "#a81f2d", "", "#1c3f7a", "#f1d9a6"],
  hamal: [2, "#2a1b12", "kel", "", "palabiyik", "#8a5a33", "#5a3a20"],
  zabita: [1, "#2a1b12", "polis", "#17305e", "biyik", "#5f86b8", ""],
  tellal: [1, "#5b2b1a", "uzun", "", "", "#e2382c", "", 0, 1],
  bekci: [2, "#8d877e", "polis", "#5a3f22", "palabiyik", "#7a5730", ""],
  toptanci: [0, "#d9d4ca", "kel", "", "biyik", "#22384a", "", 1],
  muhtar: [1, "#3a2418", "topuz", "", "", "#7e3fa0", "", 1, 1],
  kabzimal: [2, "#17110e", "fotr", "#4a3320", "palabiyik", "#4a3320", "", 0, 1],
};
const ALAN = { domates: "#ffc2b0", limon: "#fff0a0", karpuz: "#c4e8b4", zeytin: "#d9dfae", peynir: "#ffe3a1", balik: "#bfe0ef", baharat: "#ffcfa0", hali: "#efc0c6" };

function kedi() {
  return `<path d="M22 130Q20 88 60 86 100 88 98 130Z" fill="#8d95a3"/><path d="M60 96Q46 100 46 130H74Q74 100 60 96Z" fill="#f2f3f5"/><path d="M27 34 33 12 50 25H70L87 12 93 34Q100 60 86 74 74 84 60 84T34 74Q20 60 27 34Z" fill="#9aa2b0"/><path d="M93 34Q100 60 86 74 74 84 60 84 84 72 80 26L87 12Z" fill="#78808f"/><path d="M32 30 35 19 44 27ZM88 30 85 19 76 27Z" fill="#f0a9a9"/><path d="M52 24 54 38M60 23V39M68 24 66 38" stroke="#5d6573" stroke-width="4" stroke-linecap="round"/><path d="M36 52Q44 42 52 52 44 60 36 52ZM68 52Q76 42 84 52 76 60 68 52Z" fill="#ffe05a"/><ellipse cx="44" cy="52" rx="2.200" ry="5" fill="#16202e"/><ellipse cx="76" cy="52" rx="2.200" ry="5" fill="#16202e"/><path d="M48 68Q60 56 72 68 66 80 60 78 54 80 48 68Z" fill="#f2f3f5"/><path d="M55 62H65L60 68Z" fill="#d9707a"/><path d="M60 68V72M60 72Q54 77 50 73M60 72Q66 77 70 73M22 62 42 66M22 72 42 70M98 62 78 66M98 72 78 70" stroke="#3c4450" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M34 90Q60 104 86 90L84 98Q60 112 36 98Z" fill="#e2382c"/><circle cx="60" cy="106" r="6" fill="#ffd91a"/>`;
}

export function portre(id, urun, efsane) {
  const alan = efsane ? "#ffd91a" : ALAN[urun] ?? { muhtar: "#e3c6f2", kabzimal: "#ffd98a", kedi: "#ffc9b8" }[id] ?? "#c5d9f7";
  let ic;
  if (id === "kedi") ic = kedi();
  else {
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
    const kadin = ["yazma", "topuz", "uzun"].includes(bas) || id === "limon-2";
    const agiz = biyik ? "" : gulus ? `<path d="M49 71Q60 74 71 71 69 82 60 82T49 71Z" fill="#8c2a2a"/><path d="M50 71.500Q60 74 70 71.500L69 75Q60 77 51 75Z" fill="#fff"/>` : `<path d="M51 73Q60 80 69 73" fill="none" stroke="#9c3b32" stroke-width="3" stroke-linecap="round"/>`;
    const by = {
      biyik: `<path d="M46 72Q52 64 60 67 68 64 74 72 66 74 60 72 54 74 46 72Z" fill="${sac}"/>`,
      palabiyik: `<path d="M36 67Q38 73 45 70 52 63 60 67 68 63 75 70 82 73 84 67 86 79 74 78 66 78 60 73 54 78 46 78 34 79 36 67Z" fill="${sac}"/>`,
      sakal: `<path d="M32 58Q30 92 60 96 90 92 88 58 84 68 74 68 66 62 60 65 54 62 46 68 36 68 32 58Z" fill="${sac}"/><path d="M53 74Q60 78 67 74" stroke="#9c3b32" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    }[biyik] ?? "";
    ic = `${arka}<path d="M10 132Q12 100 44 96L60 102 76 96Q108 100 110 132Z" fill="${giysi}"/><path d="M76 96Q108 100 110 132H88Q92 110 76 96Z" fill="#000" opacity=".16"/>
<path d="M49 80H71V96Q60 108 49 96Z" fill="${golge}"/>${onluk ? `<path d="M38 132V108L46 97 50 110H70L74 97 82 108V132Z" fill="${onluk}"/><path d="M50 110H70L74 97 82 108V132H72V112H50Z" fill="#000" opacity=".1"/>` : ""}
<ellipse cx="31" cy="57" rx="6" ry="8" fill="${golge}"/><ellipse cx="89" cy="57" rx="6" ry="8" fill="${golge}"/><path d="M32 50Q32 24 60 24T88 50Q88 90 60 91 32 90 32 50Z" fill="${ten}"/><path d="M88 50Q88 90 60 91 53 91 48 88 78 86 79 32 88 38 88 50Z" fill="${golge}" opacity=".55"/>
<circle cx="41" cy="68" r="6" fill="#ef7f6a" opacity=".45"/><circle cx="79" cy="68" r="6" fill="#ef7f6a" opacity=".45"/>
<ellipse cx="48" cy="55" rx="5" ry="${gulus ? 4 : 5}" fill="#fff"/><ellipse cx="72" cy="55" rx="5" ry="${gulus ? 4 : 5}" fill="#fff"/><circle cx="49" cy="55.500" r="3" fill="#2a1a12"/><circle cx="73" cy="55.500" r="3" fill="#2a1a12"/><path d="${kadin ? "M42 53Q48 47 54 53M66 53Q72 47 78 53" : ""}" stroke="#2a1a12" stroke-width="2" fill="none"/>
<path d="M41 46Q48 41 55 45M65 45Q72 41 79 46" stroke="${sac === "#fff" ? "#aaa" : sac}" stroke-width="${kadin ? 2.500 : 4}" fill="none" stroke-linecap="round"/>
${agiz}${by}<path d="M58 54Q54 65 58 67 62 69 65 65" fill="${golge}" /><path d="M54 64Q60 71 66 64" fill="none" stroke="${golge}" stroke-width="3" stroke-linecap="round"/>${on}
${gozluk ? `<g fill="#fff" fill-opacity=".25" stroke="#22283a" stroke-width="2.500"><circle cx="48" cy="55" r="9"/><circle cx="72" cy="55" r="9"/><path d="M57 54Q60 51 63 54"/></g>` : ""}`;
  }
  return `<svg viewBox="0 0 120 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="120" height="130" fill="${alan}"/>${efsane ? `<path d="M60 60-20-10V20ZM60 60 0-20H30ZM60 60 50-20H75ZM60 60 100-20 130 0ZM60 60 140 20V50ZM60 60 140 80V110ZM60 60-20 50V80ZM60 60-20 110V150Z" fill="#ff9d1f"/>` : `<path d="M0 0H120V60Q60 20 0 74Z" fill="#fff" opacity=".35"/>`}${ic}</svg>`;
}

// ---- Paketler ----
const PR = {
  kese: { a: "#d9a05b", b: "#b97d3a", c: "#f0c48a", s: "#e0332c", y: "#fff" },
  koli: { a: "#2f7be0", b: "#1b57b0", c: "#74adf7", s: "#ffd91a", y: "#14213d" },
  kalfa: { a: "#8b9bb3", b: "#64748e", c: "#c3cede", s: "#1650b8", y: "#fff" },
  usta: { a: "#e6b422", b: "#bd8b0c", c: "#ffe07a", s: "#14213d", y: "#ffd91a" },
  efsane: { a: "#2a1036", b: "#180720", c: "#6b2f86", s: "#ffd91a", y: "#7a0f18" },
  sandik: { a: "#c4242b", b: "#8f1420", c: "#f0605c", s: "#ffd91a", y: "#7a0f18" },
};
export function paket(tip, ad) {
  const r = PR[tip];
  const dis = (yx) => { let d = ""; for (let x = 10; x < 150; x += 10) d += `L${x + 5} ${yx[0]}L${x + 10} ${yx[1]}`; return d; };
  const govde = `M10 12${dis([4, 12])}V208${[...Array(14)].map((_, i) => `L${145 - i * 10} 216L${140 - i * 10} 208`).join("")}Z`;
  const susler = tip === "kese" ? `<g transform="translate(80 160)">${g(-26, 6, .8, -12, TEK.domates)}${g(24, 8, .8, 10, TEK.limon)}${g(0, -2, .9, 4, TEK.domates)}</g>`
    : tip === "koli" ? `<g transform="translate(80 160)">${g(-24, 4, .7, -8, TEK.karpuz)}${g(26, 6, .75, 6, TEK.peynir)}</g>`
    : tip === "sandik" ? `<g transform="translate(80 162)">${g(-4, 0, 1.100, -8, TEK.balik)}</g>`
    : `<path d="M80 134 87 152 106 153 91 165 96 184 80 173 64 184 69 165 54 153 73 152Z" fill="${r.c}"/><path d="M80 134 87 152 106 153 91 165 96 184 80 173Z" fill="${r.s}"/>`;
  return `<svg viewBox="0 0 160 220" aria-hidden="true"><path d="${govde}" fill="${r.a}"/><path d="M118 12 150 12V208L104 208Q132 110 118 12Z" fill="${r.b}"/><path d="M18 34 30 34Q22 110 32 200L18 200Z" fill="${r.c}"/><path d="M10 12H150V30H10Z" fill="${r.b}"/><path d="M10 28H150V31H10Z" fill="${r.c}"/><path d="M10 194H150V208H10Z" fill="${r.b}"/><path d="M10 46H150" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity=".8"/>
<g transform="translate(80 98) rotate(-7)"><path d="M-54-26H54L48 0 54 26H-54L-48 0Z" fill="#000" opacity=".2" transform="translate(3 5)"/><path d="M-54-26H54L48 0 54 26H-54L-48 0Z" fill="${r.s}"/><text text-anchor="middle" y="13" font-size="${ad.length > 5 ? 32 : ad.length > 4 ? 34 : 40}" fill="${r.y}" class="el">${ad}</text></g>${susler}</svg>`;
}
export const kartArkasi = `<svg viewBox="0 0 120 170" preserveAspectRatio="none" aria-hidden="true"><rect width="120" height="170" fill="#e0332c"/><g fill="#fff"><path d="M15 0h15v170H15ZM45 0h15v170H45ZM75 0h15v170H75ZM105 0h15v170h-15Z"/></g><circle cx="60" cy="85" r="34" fill="#0d3a8c"/><circle cx="60" cy="85" r="30" fill="#ffd91a"/><text x="60" y="102" text-anchor="middle" font-size="46" fill="#0d3a8c" class="el">SP</text></svg>`;

// ---- Simgeler ----
const sim = (d) => `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const SIMGE = {
  pazar: sim(`<path d="M4 11 6 4H22L24 11A3.300 3.300 0 0 1 17.300 11 3.300 3.300 0 0 1 10.700 11 3.300 3.300 0 0 1 4 11ZM6 14V24H22V14M6 19H22"/>`),
  kulup: sim(`<rect x="4" y="7" width="12" height="17" rx="2"/><path d="M11 4 21 5.500A2 2 0 0 1 22.600 7.800L20.500 22M7.500 19H12.500"/><circle cx="10" cy="13" r="2.200"/>`),
  kkg: sim(`<path d="M4 5H11V12H4ZM17 5H24V12H17ZM4 17H11V24H4ZM16.500 20.500 19.500 23.500 25 17"/>`),
  paket: sim(`<path d="M7 4H21V24H7ZM7 9H21M11 14 17 13V18L11 19Z"/>`),
  tezgah: sim(`<path d="M3 13H25V18H3ZM3 18H25V23H3ZM6 13V23M22 13V23"/><circle cx="10" cy="8.500" r="3.500"/><circle cx="18" cy="8.500" r="3.500"/>`),
  ayar: sim(`<path d="M4 8H15M21 8H24M4 20H7M13 20H24"/><circle cx="18" cy="8" r="3"/><circle cx="10" cy="20" r="3"/>`),
  kapat: sim(`<path d="M7 7 21 21M21 7 7 21"/>`),
  geri: sim(`<path d="M17 5 8 14 17 23"/>`),
  tamam: sim(`<path d="M5 15 11 21 23 8"/>`),
  yok: sim(`<circle cx="14" cy="14" r="8"/>`),
  arti: sim(`<path d="M14 5V23M5 14H23"/>`),
};
