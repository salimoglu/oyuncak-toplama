(() => {
  // Sürüm 0.1 ile başlar; 0.2 … 0.99 sonrası 1.0 olur.
  const GAME_VERSION = window.__OT_VERSION || "0.65";

  const MAX_CODE = 6;
  const STEP_MS = 420;

  function boardSize() {
    const landscape = window.matchMedia("(orientation: landscape)").matches;
    if (landscape) return { cols: 10, rows: 6 };
    return { cols: 8, rows: 6 };
  }

  function midRow() {
    return Math.floor(boardSize().rows / 2);
  }

  // look: baş çizimi, outfit: "pants" ya da uzun elbise. Kıyafetlerin hepsi uzun kollu.
  const CHARACTERS = [
    { id: "elif", name: "Elif", sub: "Pembe fiyonklu", look: "pig", color: "#ffd6e0", skin: "#f9dcc0", hair: "#6b3f22", clothes: "#ff8fab", accent: "#ffe3ec", legs: "#c73462" },
    { id: "can", name: "Can", sub: "Neşeli yardımcı", look: "short", outfit: "pants", color: "#d0ebff", skin: "#f3cfa8", hair: "#3d2b1f", clothes: "#4dabf7", accent: "#d0ebff", pants: "#3b5b8c", legs: "#e8590c" },
    { id: "lila", name: "Lila", sub: "Çiçekli başörtülü", look: "scarf", color: "#e5dbff", skin: "#f6d3b0", hair: "#5c3317", scarf: "#c8b6ff", clothes: "#9775fa", accent: "#ffe066", legs: "#6741d9" },
    { id: "karamel", name: "Karamel", sub: "Minik kedi", look: "cat", outfit: "pants", color: "#ffe8cc", skin: "#f0b35e", hair: "#f0b35e", clothes: "#ff922b", accent: "#ffe8cc", pants: "#a9714b", legs: "#7a4b2a" },
    { id: "ece", name: "Ece", sub: "Uzun örgülü", look: "braid", color: "#fff0c2", skin: "#fbdcc4", hair: "#c2571a", clothes: "#ffd43b", accent: "#ff8787", legs: "#e67700" },
    { id: "deniz", name: "Deniz", sub: "Dalgalı saçlı", look: "wavy", outfit: "pants", color: "#c5f6fa", skin: "#efc9a0", hair: "#7a4b2a", clothes: "#22b8cf", accent: "#ffffff", pants: "#0b7285", legs: "#f59f00" },
    { id: "pamuk", name: "Pamuk", sub: "Beyaz tavşan", look: "bunny", color: "#e3f3ff", skin: "#fffaf5", hair: "#fffaf5", clothes: "#74c0fc", accent: "#ffffff", legs: "#1c7ed6" },
    { id: "nane", name: "Nane", sub: "Yeşil başörtülü", look: "scarf", color: "#d3f9d8", skin: "#f9dcc0", hair: "#5c3317", scarf: "#8ce99a", clothes: "#40c057", accent: "#fff3bf", legs: "#2b8a3e" },
  ];

  const ROOMS = [
    { id: "yatak", name: "Yatak Odası", emoji: "🛏️", theme: "bedroom", toys: ["🧸", "🎀", "📚", "🧦", "🎈", "👗", "🪀", "🧩", "🌙", "🧴", "👛", "🧣"] },
    { id: "oyun", name: "Oyun Odası", emoji: "🧩", theme: "playroom", toys: ["🚗", "🧩", "🎨", "🤖", "🐴", "🚂", "🧱", "🪀", "🏀", "🛴", "🧸", "🪁"] },
    { id: "salon", name: "Salon", emoji: "🛋️", theme: "living", toys: ["📚", "🖍️", "🧸", "⚽", "🧶", "🧩", "🎀", "🪀", "✏️", "🪴", "🚗", "🎨"] },
    { id: "bahce", name: "Bahçe", emoji: "🌳", theme: "garden", toys: ["⚽", "🪁", "🚲", "🪣", "🌷", "🏐", "🌸", "🧸", "🫧", "🌻", "🛴", "🪴"] },
    { id: "mutfak", name: "Mutfak", emoji: "🍳", theme: "kitchen", toys: ["🍎", "🍌", "🧁", "🍪", "🥄", "🥣", "🧸", "🥕", "🥛", "🍞", "🍓", "🍩"] },
    { id: "banyo", name: "Banyo", emoji: "🛁", theme: "bath", toys: ["🦆", "🫧", "🧴", "🧼", "🧸", "🚤", "🐚", "🪥", "🧽", "🐠", "🪣", "🎀"] },
    { id: "plaj", name: "Plaj", emoji: "🏖️", theme: "beach", toys: ["🐚", "🏐", "🪣", "🧸", "🍦", "👒", "🪁", "🐠", "⛵", "⚽", "🐢", "🫧"] },
    { id: "atolye", name: "Atölye", emoji: "🛠️", theme: "workshop", toys: ["🚂", "🧱", "🚗", "🔧", "🧸", "🎨", "🪵", "⚙️", "🪁", "🤖", "🪀", "📏"] },
  ];

  const BASKETS = [
    { id: "pembe", name: "Çilek sepet", color: "#ff8fab", rim: "#c73462" },
    { id: "mavi", name: "Gök sepet", color: "#74c0fc", rim: "#1c7ed6" },
    { id: "sari", name: "Limon sepet", color: "#ffe066", rim: "#f59f00" },
    { id: "yesil", name: "Elma sepet", color: "#8ce99a", rim: "#2f9e44" },
    { id: "mor", name: "Üzüm sepet", color: "#d0bfff", rim: "#7048e8" },
    { id: "turuncu", name: "Şeftali sepet", color: "#ffc078", rim: "#f76707" },
    { id: "kirmizi", name: "Kiraz sepet", color: "#ffa8a8", rim: "#e03131" },
    { id: "mint", name: "Nane sepet", color: "#96f2d7", rim: "#0ca678" },
  ];

  const SKY_TOY_EMOJIS = [...new Set(ROOMS.flatMap((room) => room.toys))];
  const SKY_TOY_MAX = 14;
  let skyToyCount = 0;
  let skyToyTimer = 0;

  const MOVES = [
    { id: "up", label: "↑", name: "Yukarı", dx: 0, dy: -1 },
    { id: "down", label: "↓", name: "Aşağı", dx: 0, dy: 1 },
    { id: "left", label: "←", name: "Sola", dx: -1, dy: 0 },
    { id: "right", label: "→", name: "Sağa", dx: 1, dy: 0 },
  ];

  const DIR_MARK = `<svg class="dir-arrow" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" d="M12 2.8 20.6 13.4c.5.6.1 1.6-.7 1.6h-4.1v6.2c0 .9-.7 1.6-1.6 1.6h-3.4c-.9 0-1.6-.7-1.6-1.6v-6.2H4.1c-.8 0-1.2-1-.7-1.6L12 2.8z"/></svg>`;

  const BOT = {
    kolay: { delay: 1400, mistake: 0.4, stepMs: 560, label: "Kolay" },
    orta: { delay: 800, mistake: 0.12, stepMs: 420, label: "Orta" },
    zor: { delay: 350, mistake: 0, stepMs: 260, label: "Zor" },
  };

  const CHEERS = ["Maşallah!", "Aferin!", "Harika!", "Tebrikler!", "Ne güzel!", "Çok güzel!"];
  const DRESS_CHEERS = ["Çok şık!", "Harika kombin!", "Aferin!", "Ne güzel!", "Masal gibi!", "İşte bu!"];

  const DOLLS = [
    { id: "elif", name: "Elif", skin: "#f6d7b0", hair: "#5c3317", onesie: "#ffb3c6", hairStyle: "pig" },
    { id: "can", name: "Can", skin: "#efc9a0", hair: "#3d2b1f", onesie: "#74c0fc", hairStyle: "short" },
    { id: "lila", name: "Lila", skin: "#f3c9a3", hair: "#6d4c9a", onesie: "#d0bfff", hairStyle: "long" },
    { id: "ece", name: "Ece", skin: "#f8d4b8", hair: "#d9480f", onesie: "#ffe066", hairStyle: "braid" },
    { id: "deniz", name: "Deniz", skin: "#efc9a0", hair: "#0b7285", onesie: "#99e9f2", hairStyle: "bangs" },
    { id: "nane", name: "Nane", skin: "#f6d7b0", hair: "#2b8a3e", onesie: "#8ce99a", hairStyle: "bun" },
  ];

  const DRESS_CATS = [
    { id: "hair", label: "Saç", emoji: "💇" },
    { id: "dress", label: "Elbise", emoji: "👗" },
    { id: "hat", label: "Şapka", emoji: "👒" },
    { id: "shoes", label: "Ayak", emoji: "👟" },
    { id: "bag", label: "Çanta", emoji: "👜" },
  ];

  const DRESS_ITEMS = {
    hair: [
      { id: "pig", name: "İki örgü" },
      { id: "short", name: "Kısa" },
      { id: "long", name: "Uzun" },
      { id: "braid", name: "Örgü" },
      { id: "bun", name: "Topuz" },
      { id: "pony", name: "Atkuyruğu" },
      { id: "curl", name: "Dalgalı" },
      { id: "bangs", name: "Kare" },
    ],
    dress: [
      { id: "", name: "Tişört" },
      { id: "princess", name: "Prenses" },
      { id: "bindalli", name: "Bindallı" },
      { id: "sailor", name: "Denizci" },
      { id: "sun", name: "Güneş" },
      { id: "mint", name: "Nane" },
      { id: "starry", name: "Yıldız" },
    ],
    hat: [
      { id: "", name: "Yok" },
      { id: "bow", name: "Fiyonk" },
      { id: "fes", name: "Fes" },
      { id: "yemeni", name: "Yemeni" },
      { id: "flowers", name: "Çiçek" },
      { id: "beanie", name: "Bere" },
      { id: "glasses", name: "Gözlük" },
    ],
    shoes: [
      { id: "", name: "Çorap" },
      { id: "sneakers", name: "Spor" },
      { id: "boots", name: "Bot" },
      { id: "maryjane", name: "Babet" },
      { id: "sandal", name: "Sandalet" },
      { id: "rain", name: "Yağmur" },
      { id: "yemeni", name: "Yemeni" },
    ],
    bag: [
      { id: "", name: "Yok" },
      { id: "backpack", name: "Okul" },
      { id: "purse", name: "Omuz" },
      { id: "tote", name: "Bez" },
      { id: "kilim", name: "Kilim" },
      { id: "sport", name: "Spor" },
      { id: "nazar", name: "Nazar" },
    ],
  };

  const EMPTY_WEAR = {
    hair: "",
    hairColor: "",
    eyes: "",
    dress: "",
    hat: "",
    shoes: "",
    bag: "",
  };

  const HAIR_COLORS = [
    { id: "#5c3317", name: "Kahve" },
    { id: "#2b2118", name: "Siyah" },
    { id: "#e8c547", name: "Sarı" },
    { id: "#c2410c", name: "Kızıl" },
    { id: "#6d4c9a", name: "Mor" },
    { id: "#0b7285", name: "Deniz" },
    { id: "#f783ac", name: "Pembe" },
  ];

  const EYE_COLORS = [
    { id: "#5c3317", name: "Kahve" },
    { id: "#1c7ed6", name: "Mavi" },
    { id: "#2f9e44", name: "Yeşil" },
    { id: "#b8860b", name: "Ela" },
    { id: "#495057", name: "Gri" },
  ];

  // Oyuncak toplama çizimleri: karakterler örtülü ve uzun kollu, odalar tek SVG şerit.
  const LINE = "#5b4032";
  const line = (w = 2) => `stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  function charHairBack(c) {
    const f = `fill="${c.hair}" ${line()}`;
    if (c.look === "pig") {
      return `<path d="M32 58 C14 58 12 84 20 98 C30 96 36 78 38 66Z" ${f}/>
        <path d="M88 58 C106 58 108 84 100 98 C90 96 84 78 82 66Z" ${f}/>`;
    }
    if (c.look === "braid") {
      return [28, 92]
        .map(
          (x) =>
            [72, 82, 92, 102].map((y) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="6.5" ${f}/>`).join("") +
            `<circle cx="${x}" cy="110" r="4.5" fill="${c.accent}" ${line(1.6)}/>`
        )
        .join("");
    }
    if (c.look === "scarf") {
      return `<path d="M30 50 C22 84 28 104 42 108 L78 108 C92 104 98 84 90 50Z" fill="${c.scarf}" ${line()}/>`;
    }
    if (c.look === "cat") {
      return `<path d="M84 142 C112 146 112 116 100 112" fill="none" stroke="${LINE}" stroke-width="11" stroke-linecap="round"/>
        <path d="M84 142 C112 146 112 116 100 112" fill="none" stroke="${c.skin}" stroke-width="7" stroke-linecap="round"/>
        <path d="M32 40 L31 12 L54 24Z" fill="${c.skin}" ${line()}/><path d="M88 40 L89 12 L66 24Z" fill="${c.skin}" ${line()}/>
        <path d="M37 31 L36 20 L46 26Z" fill="#ffc9c9"/><path d="M83 31 L84 20 L74 26Z" fill="#ffc9c9"/>`;
    }
    if (c.look === "bunny") {
      return `<ellipse cx="46" cy="20" rx="8" ry="21" fill="${c.skin}" ${line()} transform="rotate(-9 46 20)"/>
        <ellipse cx="74" cy="20" rx="8" ry="21" fill="${c.skin}" ${line()} transform="rotate(9 74 20)"/>
        <ellipse cx="46" cy="20" rx="3.6" ry="14" fill="#ffc2d8" transform="rotate(-9 46 20)"/>
        <ellipse cx="74" cy="20" rx="3.6" ry="14" fill="#ffc2d8" transform="rotate(9 74 20)"/>`;
    }
    return "";
  }

  function charHairFront(c) {
    const f = `fill="${c.hair}" ${line()}`;
    const bow = (x, y, color) => `<path d="M${x} ${y} l-10 -7 v14Z M${x} ${y} l10 -7 v14Z" fill="${color}" ${line(1.6)}/>
      <circle cx="${x}" cy="${y}" r="3.4" fill="${color}" ${line(1.6)}/>`;
    if (c.look === "pig") {
      return `<path d="M29 58 C26 26 44 18 60 18 C76 18 94 26 91 58 C86 48 82 42 76 40 C66 46 50 46 40 40 C36 44 32 50 29 58Z" ${f}/>
        ${bow(82, 24, "#ff5d8f")}<path d="M22 62 l12 5 M98 62 l-12 5" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M22 62 l12 5 M98 62 l-12 5" stroke="#ff5d8f" stroke-width="5" stroke-linecap="round"/>`;
    }
    if (c.look === "braid") {
      return `<path d="M29 60 C25 26 44 18 60 18 C76 18 95 26 91 60 C88 48 78 42 60 34 C42 42 32 48 29 60Z" ${f}/>
        <path d="M33 34 Q60 14 87 34" fill="none" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>
        <path d="M33 34 Q60 14 87 34" fill="none" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/>`;
    }
    if (c.look === "short") {
      return `<path d="M30 52 C26 26 42 17 60 17 C80 17 94 28 90 52 C87 44 84 40 80 38 C70 42 56 41 46 35 C40 38 33 44 30 52Z" ${f}/>
        <path d="M56 18 Q58 8 68 9 Q64 13 67 19Z" ${f}/>`;
    }
    if (c.look === "wavy") {
      return `<path d="M29 56 C22 44 28 30 36 28 C38 18 50 16 56 19 C64 13 76 17 79 24 C90 25 97 40 91 56 C88 46 84 44 80 42 C74 46 70 40 66 38 C60 45 54 42 50 38 C44 45 34 44 29 56Z" ${f}/>`;
    }
    if (c.look === "scarf") {
      const dots = [[36, 40], [47, 26], [62, 22], [76, 28], [86, 42], [31, 64], [89, 64]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c.accent}"/><circle cx="${x}" cy="${y}" r="1" fill="#fff"/>`)
        .join("");
      return `<path fill-rule="evenodd" d="M60 14 C36 14 26 34 27 56 C28 78 42 92 60 92 C78 92 92 78 93 56 C94 34 84 14 60 14Z
          M60 31 C74 31 83 42 83 55 C83 70 73 81 60 81 C47 81 37 70 37 55 C37 42 46 31 60 31Z" fill="${c.scarf}" ${line()}/>
        <path d="M44 86 Q60 100 76 86 L82 106 Q60 116 38 106Z" fill="${c.scarf}" ${line()}/>
        <path d="M52 94 Q60 102 70 94" fill="none" stroke="${LINE}" stroke-width="1.5" opacity=".45"/>${dots}`;
    }
    return "";
  }

  function charFaceArt(c) {
    const animal = c.look === "cat" || c.look === "bunny";
    const eye = (x) => `<ellipse cx="${x}" cy="56" rx="4.8" ry="6.2" fill="#3d2b1f"/>
      <circle cx="${x + 1.6}" cy="53.4" r="1.9" fill="#fff"/><circle cx="${x - 1.4}" cy="58.6" r="1" fill="#fff" opacity=".8"/>`;
    const ears = animal || c.look === "scarf" || c.look === "pig"
      ? ""
      : `<circle cx="29" cy="58" r="6" fill="${c.skin}" ${line()}/><circle cx="91" cy="58" r="6" fill="${c.skin}" ${line()}/>`;
    const whiskers = c.look === "cat"
      ? `<path d="M34 64 L22 61 M34 69 L23 71 M86 64 L98 61 M86 69 L97 71" ${line(1.5)}/>`
      : "";
    const nose = animal
      ? `<path d="M56.5 63 h7 l-3.5 4Z" fill="#ff8787" ${line(1.2)}/>`
      : `<path d="M58 64 Q60 66 62 64" fill="none" stroke="#c98a6b" stroke-width="1.8" stroke-linecap="round"/>`;
    return `${ears}<ellipse cx="60" cy="54" rx="32" ry="31" fill="${c.skin}" ${line()}/>
      <ellipse cx="42" cy="67" rx="6" ry="4" fill="#ff8fab" opacity=".55"/><ellipse cx="78" cy="67" rx="6" ry="4" fill="#ff8fab" opacity=".55"/>
      ${eye(48)}${eye(72)}${nose}
      <path class="char-smile" d="M53 70 Q60 78 67 70" fill="none" stroke="#c0392b" stroke-width="2.4" stroke-linecap="round"/>${whiskers}`;
  }

  function charSvg(c, basket = null, mirror = false, peek = "") {
    const hand = c.skin;
    const shoe = c.legs;
    const arm = (d, w = 12) => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w + 4}" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${c.clothes}" stroke-width="${w}" stroke-linecap="round"/>`;
    const feet = `<ellipse cx="47" cy="164" rx="11" ry="6.5" fill="${shoe}" ${line()}/><ellipse cx="73" cy="164" rx="11" ry="6.5" fill="${shoe}" ${line()}/>`;
    const lower = c.outfit === "pants"
      ? `${feet}<path d="M42 118 L40 160 L56 160 L60 134 L64 160 L80 160 L78 118Z" fill="${c.pants}" ${line()}/>
        <path d="M44 88 Q60 80 76 88 L80 128 Q60 134 40 128Z" fill="${c.clothes}" ${line()}/>
        <path d="M42 108 Q60 114 78 108 M41 118 Q60 124 79 118" fill="none" stroke="${c.accent}" stroke-width="4"/>`
      : `${feet}<path d="M45 88 Q60 80 75 88 L92 155 Q60 167 28 155Z" fill="${c.clothes}" ${line()}/>
        <path d="M31 146 Q60 157 89 146" fill="none" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/>
        <path d="M41 112 Q60 119 79 112" fill="none" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/>`;
    const collar = c.look === "scarf"
      ? ""
      : `<path d="M46 87 Q60 100 74 87 Q60 80 46 87Z" fill="#fff" ${line(1.6)}/>`;
    const carry = basket
      ? `<g class="char-basket"><path d="M82 130 Q82 108 97 108 Q112 108 112 130" fill="none" stroke="${LINE}" stroke-width="6"/>
          <path d="M82 130 Q82 108 97 108 Q112 108 112 130" fill="none" stroke="${basket.rim}" stroke-width="3"/>
          <g ${mirror ? 'transform="translate(194 0) scale(-1 1)"' : ""}><text class="basket-peek" x="97" y="133" text-anchor="middle" font-size="19">${peek}</text></g>
          <path d="M78 128 H116 L111 149 Q97 154 83 149Z" fill="${basket.color}" ${line()}/>
          <path d="M80 136 H114 M82 143 H112" stroke="${basket.rim}" stroke-width="1.8" opacity=".6"/>
          <rect x="76" y="125" width="42" height="6" rx="3" fill="${basket.rim}" ${line(1.6)}/></g>
        <circle cx="96" cy="109" r="6" fill="${hand}" ${line()}/>`
      : `<circle cx="94" cy="122" r="6" fill="${hand}" ${line()}/>`;
    const armR = basket ? "M75 95 Q86 98 92 106" : "M75 95 Q88 102 92 116";
    return `<svg class="char-svg" viewBox="0 0 120 174" aria-hidden="true" focusable="false">
      <g ${mirror ? 'transform="translate(120 0) scale(-1 1)"' : ""}>
        ${charHairBack(c)}${lower}
        <circle cx="26" cy="122" r="6" fill="${hand}" ${line()}/>${arm("M45 95 Q32 102 28 116")}${arm(armR)}
        ${collar}${charFaceArt(c)}${charHairFront(c)}${carry}
      </g></svg>`;
  }

  function faceSvg(c) {
    const top = c.look === "bunny" ? -4 : 8;
    return `<svg viewBox="14 ${top} 92 92" aria-hidden="true" focusable="false">${charHairBack(c)}${charFaceArt(c)}${charHairFront(c)}</svg>`;
  }

  const box = (x, y, w, h, fill, r = 6) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${line(2.5)}/>`;

  function windowArt(x, curtain) {
    return `${box(x, 22, 120, 84, "#bfe6ff", 8)}<circle cx="${x + 92}" cy="46" r="11" fill="#ffe066"/>
      <path d="M${x + 60} 22 V106 M${x} 64 H${x + 120}" stroke="#fff" stroke-width="6"/>
      <path d="M${x - 14} 14 Q${x + 26} 50 ${x - 8} 114 H${x - 24} V14Z M${x + 134} 14 Q${x + 94} 50 ${x + 128} 114 H${x + 144} V14Z" fill="${curtain}" ${line(2.5)}/>
      <path d="M${x - 30} 14 H${x + 150}" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>`;
  }

  // Sekiz köşeli Selçuklu yıldızı
  function starArt(x, y, r, color) {
    return `${box(x - r - 12, y - r - 12, r * 2 + 24, r * 2 + 24, "#fffdf8", 8)}
      <g fill="${color}"><rect x="${x - r * 0.7}" y="${y - r * 0.7}" width="${r * 1.4}" height="${r * 1.4}"/>
      <rect x="${x - r * 0.7}" y="${y - r * 0.7}" width="${r * 1.4}" height="${r * 1.4}" transform="rotate(45 ${x} ${y})"/></g>
      <circle cx="${x}" cy="${y}" r="${r * 0.36}" fill="#fff"/>`;
  }

  function booksArt(x, y, n = 6) {
    const colors = ["#ff8fab", "#4dabf7", "#ffd43b", "#69db7c", "#b197fc", "#ffa94d"];
    return Array.from({ length: n }, (_, i) =>
      box(x + i * 15, y - 30 - (i % 3) * 5, 13, 30 + (i % 3) * 5, colors[i % colors.length], 2)
    ).join("");
  }

  const lampArt = (x) => `<path d="M${x} 70 V152 M${x - 18} 155 H${x + 18}" ${line(6)}/>
    <path d="M${x - 16} 26 H${x + 16} L${x + 30} 70 H${x - 30}Z" fill="#ffe066" ${line(2.5)}/>`;
  const cloudArt = (x, y) => `<path d="M${x} ${y} q-22 0 -20 -16 q4 -14 20 -10 q8 -20 28 -12 q20 -6 24 12 q18 0 16 14 q-2 12 -18 12Z" fill="#fff"/>`;
  const treeArt = (x) => `${box(x - 9, 92, 18, 66, "#a9714b", 4)}<circle cx="${x - 26}" cy="72" r="30" fill="#4caf6a" ${line(2.5)}/>
    <circle cx="${x + 26}" cy="72" r="30" fill="#4caf6a" ${line(2.5)}/><circle cx="${x}" cy="46" r="34" fill="#5fc27c" ${line(2.5)}/>
    <g fill="#ff6b6b"><circle cx="${x - 24}" cy="76" r="6"/><circle cx="${x + 28}" cy="66" r="6"/><circle cx="${x + 2}" cy="42" r="6"/></g>`;

  const SCENES = {
    bedroom: () => `${windowArt(400, "#ff9ebd")}${starArt(300, 60, 24, "#f783ac")}
      ${box(70, 20, 150, 136, "#ffd8a8")}<path d="M145 20 V156" ${line(2.5)}/><circle cx="134" cy="90" r="5" fill="${LINE}"/><circle cx="156" cy="90" r="5" fill="${LINE}"/>
      ${box(590, 108, 60, 48, "#e8b98a")}<path d="M620 108 V88" ${line(5)}/><path d="M606 58 H634 L644 88 H596Z" fill="#ffe066" ${line(2.5)}/>
      ${box(680, 44, 26, 112, "#c98a5b", 10)}${box(690, 104, 260, 44, "#fff")}${box(712, 84, 66, 32, "#fffdf8", 14)}
      <path d="M790 92 H930 Q950 92 950 112 V146 H790Z" fill="#ff9ebd" ${line(2.5)}/><g fill="#fff"><circle cx="820" cy="116" r="6"/><circle cx="860" cy="130" r="6"/><circle cx="900" cy="112" r="6"/></g>
      ${box(938, 78, 22, 78, "#c98a5b", 10)}`,
    playroom: () => `<path d="M0 8 Q250 46 500 8 T1000 8" fill="none" ${line(2)}/>
      ${[60, 150, 240, 330, 420, 580, 670, 760, 850, 940].map((x, i) => `<path d="M${x - 16} ${i < 5 ? 22 : 8} h32 l-16 26Z" fill="${["#ff8fab", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"][i % 5]}" ${line(2)}/>`).join("")}
      ${box(70, 60, 230, 96, "#fff3e0")}<path d="M70 108 H300 M146 60 V156 M222 60 V156" ${line(2.5)}/>
      ${box(82, 82, 52, 24, "#4dabf7")}${box(158, 82, 52, 24, "#ff8fab")}${booksArt(232, 106, 4)}${box(82, 128, 52, 26, "#ffd43b")}${box(158, 128, 52, 26, "#69db7c")}${box(234, 128, 52, 26, "#b197fc")}
      ${windowArt(430, "#8ce99a")}
      ${box(620, 122, 34, 34, "#ff6b6b")}${box(658, 122, 34, 34, "#4dabf7")}${box(639, 88, 34, 34, "#ffd43b")}
      <path d="M830 34 L930 156 H730Z" fill="#ffa94d" ${line(2.5)}/><path d="M830 34 L864 156 H796Z" fill="#fff3e0" ${line(2.5)}/><path d="M830 66 L856 156 H804Z" fill="#7a4b2a"/>`,
    living: () => `${windowArt(70, "#b197fc")}${lampArt(280)}
      <path d="M350 92 Q350 74 370 74 H590 Q610 74 610 92 V148 H350Z" fill="#b197fc" ${line(2.5)}/>${box(334, 100, 40, 52, "#c8b6ff", 14)}${box(586, 100, 40, 52, "#c8b6ff", 14)}
      ${box(374, 114, 212, 30, "#d0bfff", 10)}${box(390, 86, 44, 36, "#ffd43b", 10)}${box(526, 86, 44, 36, "#ff9ebd", 10)}${starArt(480, 34, 18, "#7048e8")}
      ${box(700, 16, 220, 140, "#c98a5b")}<path d="M700 62 H920 M700 108 H920" ${line(3)}/>${booksArt(712, 60, 6)}${booksArt(800, 106, 7)}
      <path d="M730 106 q-4 -30 14 -30 q18 0 14 30Z" fill="#69db7c" ${line(2)}/>${box(724, 92, 40, 14, "#e8590c", 3)}${box(716, 122, 80, 30, "#ffe8cc")}${box(820, 122, 80, 30, "#ffe8cc")}`,
    garden: () => `<circle cx="900" cy="44" r="28" fill="#ffd43b"/><circle cx="900" cy="44" r="38" fill="#ffd43b" opacity=".3"/>${cloudArt(300, 50)}${cloudArt(720, 40)}
      <path d="M0 130 Q180 84 380 124 T760 116 T1000 120 V160 H0Z" fill="#a5dba0"/>
      <g fill="#fff8e6" ${line(2)}><rect x="500" y="92" width="96" height="50"/><path d="M508 92 Q512 54 548 50 Q584 54 588 92Z" fill="#7bc8c0"/><path d="M548 50 V38"/>
      <rect x="610" y="50" width="14" height="92"/><path d="M607 50 L617 22 L627 50Z" fill="#7bc8c0"/><path d="M538 142 V120 Q548 106 558 120 V142Z" fill="#a9714b"/></g>
      <g fill="#ffe8cc" ${line(2)}>${Array.from({ length: 25 }, (_, i) => `<path d="M${i * 41 + 4} 160 V122 l11 -10 l11 10 V160Z"/>`).join("")}</g><path d="M0 140 H1000" stroke="#e8b98a" stroke-width="7"/>
      ${treeArt(120)}${treeArt(800)}`,
    kitchen: () => `${box(60, 14, 110, 142, "#d0ebff", 12)}<path d="M60 64 H170 M78 36 V52 M78 78 V108" ${line(4)}/>
      ${box(210, 14, 260, 40, "#ffc078")}<path d="M297 14 V54 M383 14 V54" ${line(2.5)}/>
      ${box(200, 92, 280, 64, "#ffe8cc")}${box(192, 84, 296, 12, "#c98a5b", 4)}${box(300, 102, 90, 50, "#868e96")}${box(312, 116, 66, 28, "#ffd43b")}
      <path d="M318 84 V66 H372 V84Z" fill="#ff6b6b" ${line(2.5)}/><path d="M314 66 H376 M345 66 V58" ${line(4)}/>
      ${windowArt(550, "#ffd43b")}
      <path d="M770 108 V156 M930 108 V156" ${line(9)}/>${box(748, 96, 204, 14, "#c98a5b", 6)}
      <path d="M810 78 H890 Q886 96 850 96 Q814 96 810 78Z" fill="#74c0fc" ${line(2.5)}/><g ${line(2)}><circle cx="832" cy="70" r="11" fill="#ff6b6b"/><circle cx="852" cy="66" r="11" fill="#69db7c"/><circle cx="870" cy="71" r="11" fill="#ffa94d"/></g>`,
    bath: () => `${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 100} 0 V160" stroke="#fff" stroke-width="3" opacity=".7"/>`).join("")}<path d="M0 40 H1000 M0 80 H1000 M0 120 H1000" stroke="#fff" stroke-width="3" opacity=".7"/>
      <path d="M100 84 H420 Q416 146 370 146 H150 Q104 146 100 84Z" fill="#fff" ${line(2.5)}/>${box(88, 76, 344, 14, "#e7f5ff", 7)}<path d="M150 146 V156 M370 146 V156" ${line(8)}/>
      <path d="M390 76 V44 Q390 30 374 30 H362" fill="none" ${line(7)}/><g fill="#fff" stroke="#74c0fc" stroke-width="2"><circle cx="160" cy="66" r="14"/><circle cx="188" cy="58" r="18"/><circle cx="222" cy="66" r="14"/><circle cx="254" cy="62" r="11"/></g>
      <path d="M500 34 H620" ${line(6)}/>${box(516, 34, 40, 74, "#ff9ebd", 4)}${box(566, 34, 40, 60, "#ffe066", 4)}
      <circle cx="780" cy="44" r="36" fill="#d0ebff" ${line(4)}/><path d="M762 52 L786 26 M780 58 L800 36" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      ${box(700, 110, 160, 46, "#8ce99a")}<path d="M780 110 V156" ${line(2.5)}/><path d="M716 92 H844 Q836 112 780 112 Q724 112 716 92Z" fill="#fff" ${line(2.5)}/>`,
    beach: () => `<circle cx="900" cy="38" r="26" fill="#ffd43b"/><circle cx="900" cy="38" r="36" fill="#ffd43b" opacity=".3"/>${cloudArt(420, 48)}${cloudArt(120, 40)}
      <rect y="78" width="1000" height="82" fill="#4dabf7"/><path d="M0 100 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#a5d8ff" stroke-width="5"/>
      <path d="M560 92 H660 L642 114 H578Z" fill="#c98a5b" ${line(2.5)}/><path d="M608 92 V22 L654 82 H608 M602 34 L570 82 H602Z" fill="#fff" ${line(2.5)}/>
      <path d="M0 142 Q250 122 500 142 T1000 140 V160 H0Z" fill="#ffe8a3"/>
      <path d="M240 54 V156" ${line(7)}/><path d="M130 72 Q150 14 240 12 Q330 14 350 72 Q322 58 295 72 Q268 58 240 72 Q212 58 185 72 Q158 58 130 72Z" fill="#ff8fab" ${line(2.5)}/><path d="M185 72 Q194 24 240 12 Q286 24 295 72 Q268 58 240 72 Q212 58 185 72Z" fill="#fff" ${line(2.5)}/>
      <g fill="#f4c95d" ${line(2.5)}><path d="M770 156 V112 h12 v8 h12 v-8 h12 v8 h12 v-8 h12 V156Z"/><path d="M830 156 V92 h12 v8 h12 v-8 h12 V156Z"/></g><path d="M848 92 V66" ${line(3)}/><path d="M848 66 l24 8 l-24 8Z" fill="#ff6b6b" ${line(2)}/>`,
    workshop: () => `${box(70, 14, 300, 66, "#ffe0b3")}<g fill="none" ${line(7)}><path d="M110 28 V64 M96 32 H124"/><path d="M170 26 V44"/><path d="M230 28 L250 62"/></g>
      <path d="M166 44 h8 v22 h-8Z" fill="#ff6b6b" ${line(2)}/><path d="M290 32 H346 L340 58 L296 46Z" fill="#ced4da" ${line(2.5)}/>
      <path d="M90 108 V156 M350 108 V156" ${line(10)}/>${box(62, 94, 316, 16, "#c98a5b", 5)}${box(110, 72, 44, 22, "#4dabf7", 3)}<circle cx="122" cy="94" r="7" fill="#ffd43b" ${line(2)}/><circle cx="144" cy="94" r="7" fill="#ffd43b" ${line(2)}/>
      ${windowArt(470, "#ffc078")}
      ${box(690, 104, 120, 52, "#ff6b6b")}<path d="M720 104 V88 H780 V104" fill="none" ${line(6)}/>${box(738, 118, 24, 14, "#ffe066", 3)}
      ${box(850, 22, 90, 134, "#ffe8cc")}<path d="M850 66 H940 M850 110 H940" ${line(2.5)}/>${box(862, 40, 28, 24, "#69db7c", 3)}${box(898, 34, 30, 30, "#b197fc", 3)}${box(864, 82, 62, 26, "#74c0fc", 3)}${box(862, 126, 66, 28, "#ffa94d", 3)}`,
  };

  function sceneHtml(theme) {
    return `<svg class="scene-svg" viewBox="0 0 1000 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${SCENES[theme]()}</svg>`;
  }

  const DOLL_HTML = `
    <div class="doll-frame"></div>
    <div class="doll-name"></div>
  `;

  const state = {
    screen: "home",
    pickStep: 1,
    pickKind: "character",
    players: { p1: null, p2: null },
    room: ROOMS[0],
    toys: [],
    cols: 8,
    rows: 6,
    ended: false,
    sound: localStorage.getItem("ot-sound") !== "off",
    completed: JSON.parse(localStorage.getItem("ot-done") || "[]"),
    vsBot: false,
    difficulty: localStorage.getItem("ot-diff") || "kolay",
    match: 0,
    turn: "p1",
    audio: null,
    run: { p1: null, p2: null },
    pickFrom: null,
    padSwipe: null,
    padSwiped: false,
    dress: {
      babyId: "elif",
      cat: "hair",
      wear: { ...EMPTY_WEAR },
    },
    user: null,
    authMode: "login",
    parent: {
      limit: 0,
      usedMs: 0,
      day: "",
      lastTick: Date.now(),
      verified: false,
    },
  };

  function emptyPlayer(id, startCol, startRow) {
    return {
      id,
      char: null,
      col: startCol,
      row: startRow,
      queue: [],
      running: false,
      collected: [],
      basket: null,
      isBot: false,
      stepIndex: -1,
    };
  }

  const $ = (id) => document.getElementById(id);
  const screens = {
    login: $("screen-login"),
    hub: $("screen-hub"),
    home: $("screen-home"),
    character: $("screen-character"),
    room: $("screen-room"),
    play: $("screen-play"),
    dress: $("screen-dress"),
    win: $("screen-win"),
  };

  const homePull = {
    wheel: 0,
    wheelIdle: 0,
    drag: null,
    reloading: false,
  };

  function resetHomePull() {
    homePull.wheel = 0;
    homePull.drag = null;
    window.clearTimeout(homePull.wheelIdle);
    const hint = $("pull-refresh");
    if (hint) {
      hint.classList.remove("show", "ready");
      hint.style.removeProperty("--pull-y");
    }
    [screens.hub, screens.home].forEach((el) => {
      if (!el) return;
      el.classList.remove("pulling");
      el.style.transform = "";
    });
  }

  function pullScreenEl() {
    if (state.screen === "hub") return screens.hub;
    if (state.screen === "home") return screens.home;
    return null;
  }

  function canHomePull() {
    return state.screen === "hub" || state.screen === "home";
  }

  // Ekran sığmayıp kayıyorsa kaydırma hareketi sayfayı yenilemesin.
  function pullScreenScrolls() {
    const el = pullScreenEl();
    return Boolean(el && el.scrollHeight > el.clientHeight + 2);
  }

  function showHomePull(amount, need) {
    const hint = $("pull-refresh");
    const text = $("pull-refresh-text");
    const home = pullScreenEl();
    if (!home) return;
    const t = Math.min(1, Math.max(0, amount / need));
    hint.classList.add("show");
    hint.classList.toggle("ready", t >= 1);
    hint.style.setProperty("--pull-y", `${6 + t * 16}px`);
    home.classList.add("pulling");
    home.style.transform = `translateY(${Math.round(t * 28)}px)`;
    text.textContent = t >= 1 ? "Yenileniyor" : "Yenile";
  }

  function reloadHome() {
    if (homePull.reloading) return;
    homePull.reloading = true;
    showHomePull(1, 1);
    location.reload();
  }

  function show(name) {
    state.screen = name;
    if (name !== "character") closeNameModal();
    Object.entries(screens).forEach(([key, el]) => {
      if (el) el.classList.toggle("active", key === name);
    });
    const app = document.getElementById("app");
    app.classList.toggle("playing", name === "play");
    const showBack = name !== "hub" && name !== "win" && name !== "login";
    $("btn-back").hidden = !showBack;
    app.classList.toggle("has-back", showBack);
    renderAccount();
    if (name === "login") closeAccountMenu();
    if (name === "home" || name === "login" || name === "hub") startSkyToys();
    else stopSkyToys();
    if (name !== "home" && name !== "hub") resetHomePull();
  }

  function skyToysOn() {
    return state.screen === "home" || state.screen === "login" || state.screen === "hub";
  }

  function stopSkyToys() {
    if (skyToyTimer) {
      clearInterval(skyToyTimer);
      skyToyTimer = 0;
    }
    const box = $("sky-toys");
    if (box) {
      box.hidden = true;
      box.replaceChildren();
    }
    skyToyCount = 0;
  }

  function startSkyToys() {
    const box = $("sky-toys");
    if (!box) return;
    box.hidden = false;
    while (skyToyCount < SKY_TOY_MAX) spawnSkyToy();
    if (!skyToyTimer) {
      skyToyTimer = window.setInterval(() => {
        if (skyToysOn() && skyToyCount < SKY_TOY_MAX) spawnSkyToy();
      }, 650);
    }
  }

  function spawnSkyToy() {
    const box = $("sky-toys");
    if (!box || !skyToysOn() || skyToyCount >= SKY_TOY_MAX) return;
    const el = document.createElement("span");
    el.className = "sky-toy";
    el.textContent = SKY_TOY_EMOJIS[Math.floor(Math.random() * SKY_TOY_EMOJIS.length)];
    const x = 6 + Math.random() * 88;
    const y = 8 + Math.random() * 78;
    el.style.setProperty("--x", `${x}%`);
    el.style.setProperty("--y", `${y}%`);
    el.style.setProperty("--size", `${1.5 + Math.random() * 1.7}rem`);
    el.style.setProperty("--dur", `${7 + Math.random() * 9}s`);
    el.style.setProperty("--dx", `${Math.random() * 28 - 14}vw`);
    el.style.setProperty("--dy", `${-(16 + Math.random() * 26)}vh`);
    el.style.setProperty("--spin", `${Math.random() * 28 - 14}deg`);
    box.appendChild(el);
    skyToyCount += 1;
    window.setTimeout(() => popSkyToy(el), 3200 + Math.random() * 7000);
  }

  function popSkyToy(el) {
    const box = $("sky-toys");
    if (!el?.isConnected || el.classList.contains("pop")) return;
    if (box && skyToysOn()) {
      const toy = el.getBoundingClientRect();
      const area = box.getBoundingClientRect();
      const burst = document.createElement("span");
      burst.className = "sky-pop";
      burst.style.left = `${((toy.left + toy.width / 2 - area.left) / area.width) * 100}%`;
      burst.style.top = `${((toy.top + toy.height / 2 - area.top) / area.height) * 100}%`;
      box.appendChild(burst);
      window.setTimeout(() => burst.remove(), 450);
    }
    el.classList.add("pop");
    window.setTimeout(() => {
      el.remove();
      skyToyCount = Math.max(0, skyToyCount - 1);
      if (skyToysOn() && skyToyCount < SKY_TOY_MAX) spawnSkyToy();
    }, 420);
  }

  function goBack() {
    playTapSound();
    if (state.screen === "dress" || state.screen === "home") {
      resetPicks();
      show("hub");
      return;
    }
    if (state.screen === "play") {
      stopRuns();
      renderRooms();
      show("room");
      return;
    }
    if (state.screen === "room") {
      state.pickStep = state.vsBot ? 1 : 2;
      state.pickKind = "basket";
      renderPicks();
      show("character");
      return;
    }
    if (state.screen !== "character") return;
    if (state.pickKind === "basket") {
      state.pickKind = "character";
      renderPicks();
      return;
    }
    if (state.pickFrom === "room") {
      state.pickFrom = null;
      renderRooms();
      show("room");
      return;
    }
    if (state.pickStep === 2) {
      state.pickStep = 1;
      state.pickKind = "basket";
      renderPicks();
      return;
    }
    resetPicks();
    show("home");
  }

  function audioCtx() {
    if (!state.audio) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      state.audio = new Ctx();
    }
    if (state.audio.state === "suspended") state.audio.resume();
    return state.audio;
  }

  function tone(freq, dur, type = "sine", gain = 0.12) {
    if (!state.sound) return;
    const ctx = audioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function playCollectSound() {
    tone(523, 0.12, "triangle", 0.1);
    setTimeout(() => tone(659, 0.12, "triangle", 0.1), 80);
    setTimeout(() => tone(784, 0.18, "triangle", 0.1), 160);
  }

  function playWinSound() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => tone(f, 0.22, "triangle", 0.12), i * 140);
    });
  }

  function playTapSound() {
    tone(440, 0.08, "square", 0.05);
  }

  function playBumpSound() {
    tone(180, 0.12, "square", 0.06);
  }

  function saveDone() {
    if (!state.completed.includes(state.room.id)) {
      state.completed.push(state.room.id);
      localStorage.setItem("ot-done", JSON.stringify(state.completed));
    }
  }

  function loadCustomNames() {
    try {
      return JSON.parse(localStorage.getItem("ot-names") || "{}");
    } catch (err) {
      return {};
    }
  }

  function displayName(char) {
    if (!char) return "";
    const custom = loadCustomNames()[char.id];
    return (custom && String(custom).trim()) || char.name;
  }

  function cloneChar(char) {
    return { ...char, name: displayName(char) };
  }

  function cleanName(raw, fallback) {
    const name = String(raw || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 12);
    return name || fallback;
  }

  function saveCustomName(id, name) {
    const names = loadCustomNames();
    const fallback = CHARACTERS.find((c) => c.id === id)?.name || "Oyuncu";
    const next = cleanName(name, fallback);
    if (next === fallback) delete names[id];
    else names[id] = next;
    localStorage.setItem("ot-names", JSON.stringify(names));
    ["p1", "p2"].forEach((pid) => {
      const player = state.players[pid];
      if (player?.char?.id === id) player.char.name = next;
    });
    return next;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openNameModal(charId) {
    const char = CHARACTERS.find((c) => c.id === charId);
    if (!char) return;
    state.renameId = charId;
    $("name-modal-title").textContent = `${displayName(char)} için yeni isim`;
    $("name-input").value = displayName(char);
    $("name-modal").hidden = false;
    requestAnimationFrame(() => {
      const input = $("name-input");
      input.focus();
      input.select();
    });
  }

  function closeNameModal() {
    state.renameId = null;
    $("name-modal").hidden = true;
  }

  function confirmNameModal() {
    if (!state.renameId) return;
    saveCustomName(state.renameId, $("name-input").value);
    closeNameModal();
    playTapSound();
    renderPicks();
  }

  function picksComplete() {
    const p1 = state.players.p1?.char && state.players.p1?.basket;
    if (!p1) return false;
    if (state.vsBot) return true;
    return Boolean(state.players.p2?.char && state.players.p2?.basket);
  }

  function editPick(playerId) {
    if (playerId === "p2" && state.vsBot) return;
    if (playerId === "p2" && !state.players.p1?.char) return;
    if (state.screen === "room") state.pickFrom = "room";
    state.pickStep = playerId === "p1" ? 1 : 2;
    state.pickKind = "character";
    playTapSound();
    renderPicks();
    show("character");
  }

  function pickSlotHtml(id, who, side, choosing) {
    const p = state.players[id];
    const locked = state.vsBot && id === "p2";
    const isOn =
      choosing &&
      ((state.pickStep === 1 && id === "p1") || (state.pickStep === 2 && id === "p2"));
    const editAttr = locked ? "" : `data-edit="${id}" role="button"`;
    if (!p?.char) {
      return `<div class="pick-slot ${id} empty ${isOn ? "on" : ""} ${locked ? "locked" : ""}" ${editAttr}>
        <span class="pick-slot-side">${side}</span>
        <span class="pick-ghost" aria-hidden="true"></span>
        <strong>${who}</strong>
        <small>${locked ? "Sürpriz" : "Seç"}</small>
      </div>`;
    }
    const basketNote = locked
      ? "<small>Rakibin</small>"
      : p.basket ? `<small>${escapeHtml(p.basket.name)}</small>` : "<small>Değiştir</small>";
    return `<div class="pick-slot ${id} filled ${isOn ? "on" : ""} ${locked ? "locked" : ""}" ${editAttr}>
      <span class="pick-slot-side">${side}</span>
      ${miniChar(p.char, p.basket, id === "p2" ? "right" : "left")}
      <strong>${escapeHtml(p.char.name)}</strong>
      ${basketNote}
    </div>`;
  }

  function pickedChips(choosing = true) {
    const leftWho = state.vsBot ? "Sen" : "1. oyuncu";
    const rightWho = state.vsBot ? "Bot" : "2. oyuncu";
    const html = `
      ${pickSlotHtml("p1", leftWho, "Sol", choosing)}
      <div class="pick-vs" aria-hidden="true">↔</div>
      ${pickSlotHtml("p2", rightWho, "Sağ", choosing)}
    `;
    document.querySelectorAll(".pick-stage").forEach((el) => {
      el.innerHTML = html;
    });
  }

  function miniChar(c, basket, side = "left") {
    return `<div class="character portrait">${charSvg(c, basket, side === "right")}</div>`;
  }

  function renderCharacters() {
    const other = state.pickStep === 1 ? state.players.p2 : state.players.p1;
    const taken = other?.char?.id || null;
    $("character-grid").classList.add("picks");
    $("character-grid").innerHTML = CHARACTERS.map((c) => {
      const takenClass = taken === c.id ? "taken" : "";
      return `
        <div class="pick-card cute ${takenClass}" data-character="${c.id}" style="--card:${c.color}" ${
          taken === c.id ? "" : 'role="button" tabindex="0"'
        }>
          ${miniChar(c)}
          <button type="button" class="char-name" data-rename="${c.id}">${escapeHtml(
            displayName(c)
          )}</button>
          <span class="sub">${c.sub}</span>
        </div>`;
    }).join("");

    $("char-title").textContent = state.vsBot
      ? "Sen kimsin?"
      : state.pickStep === 1
        ? "1. oyuncu kim?"
        : "2. oyuncu kim?";
    $("char-hint").textContent = state.vsBot
      ? "Bir arkadaş seç."
      : "Dokun ve seç. Değiştirmek için yukarıdaki resme dokun.";
    pickedChips();
  }

  function renderBaskets() {
    const player = state.pickStep === 1 ? state.players.p1 : state.players.p2;
    const other = state.pickStep === 1 ? state.players.p2 : state.players.p1;
    const taken = other?.basket?.id || null;
    $("character-grid").classList.add("picks");
    $("character-grid").innerHTML = BASKETS.map(
      (b) => `
        <button class="pick-card cute" type="button" data-basket="${b.id}" ${
          taken === b.id ? "disabled" : ""
        } style="--card:${b.color}">
          <div class="basket-preview" style="--basket:${b.color}; --basket-rim:${b.rim}">
            <i class="handle"></i>
            <i class="body"></i>
          </div>
          <strong>${b.name}</strong>
        </button>`
    ).join("");
    $("char-title").textContent = `${player.char.name} hangi sepeti alsın?`;
    $("char-hint").textContent = "Oyuncakları bu sepete koyacağız.";
    pickedChips();
  }

  function renderPicks() {
    if (state.pickKind === "basket") renderBaskets();
    else renderCharacters();
  }

  function renderRooms() {
    $("room-grid").innerHTML = ROOMS.map((r) => {
      const done = state.completed.includes(r.id);
      return `
        <button class="pick-card ${done ? "done" : ""}" type="button" data-room="${r.id}">
          <div class="room-thumb ${r.theme}">${sceneHtml(r.theme)}<span>${r.toys.slice(0, 3).join(" ")}</span></div>
          <strong>${r.name}</strong>
          <span class="sub">${r.toys.length} oyuncak${done ? " · ⭐" : ""}</span>
        </button>`;
    }).join("");
    pickedChips(false);
  }

  function placeActor(el, player) {
    el.style.left = `${((player.col + 0.5) / state.cols) * 100}%`;
    el.style.top = `${((player.row + 0.5) / state.rows) * 100}%`;
  }

  function randomToyCells(count) {
    const blocked = new Set([
      `0,${midRow()}`,
      `${state.cols - 1},${midRow()}`,
    ]);
    const free = [];
    for (let row = 0; row < state.rows; row += 1) {
      for (let col = 0; col < state.cols; col += 1) {
        const key = `${col},${row}`;
        if (!blocked.has(key)) free.push({ col, row });
      }
    }
    for (let i = free.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [free[i], free[j]] = [free[j], free[i]];
    }
    return free.slice(0, count);
  }

  function startRoom(room) {
    if (timeIsUp()) {
      lockPlayTime();
      return;
    }
    stopRuns();
    state.match += 1;
    const size = boardSize();
    state.cols = size.cols;
    state.rows = size.rows;
    state.room = room;
    state.ended = false;
    state.turn = "p1";
    state.players.p1 = {
      ...emptyPlayer("p1", 0, midRow()),
      char: state.players.p1.char,
      basket: state.players.p1.basket,
    };
    state.players.p2 = {
      ...emptyPlayer("p2", state.cols - 1, midRow()),
      char: state.players.p2.char,
      basket: state.players.p2.basket,
      isBot: state.players.p2.isBot,
    };

    const spots = randomToyCells(room.toys.length);
    state.toys = room.toys.map((emoji, index) => ({
      id: `${room.id}-${index}`,
      emoji,
      col: spots[index].col,
      row: spots[index].row,
    }));

    $("play-room-emoji").textContent = room.emoji;
    $("play-room-name").textContent = room.name;
    $("furniture").innerHTML = sceneHtml(room.theme);
    $("room-stage").className = `room-stage ${room.theme}`;

    renderBoard();
    renderDocks();
    updateScoreboard();
    show("play");
    cheer("Bismillah, başlayalım!", 1600);
  }

  function syncCellFit() {
    const stage = $("room-stage");
    const cell = $("board")?.querySelector(".cell");
    if (!stage) return;
    stage.style.setProperty("--cols", String(state.cols));
    stage.style.setProperty("--rows", String(state.rows));
    if (!cell) return;
    const { width, height } = cell.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(width / 72, height / 122, 1.25);
    stage.style.setProperty("--piece-scale", String(Math.max(0.3, scale)));
  }

  function actorHtml(player) {
    return `<div id="actor-${player.id}" class="character actor">
      <div class="char-fit">
        <div class="char-shadow"></div>
        <div class="char-figure">${charSvg(player.char, player.basket, player.id === "p2")}</div>
        <div class="char-label">${escapeHtml(player.char.name)}</div>
      </div>
    </div>`;
  }

  function renderBoard() {
    const board = $("board");
    board.style.setProperty("--cols", state.cols);
    board.style.setProperty("--rows", state.rows);
    $("room-stage").style.setProperty("--cols", state.cols);
    $("room-stage").style.setProperty("--rows", state.rows);
    const cells = [];
    for (let row = 0; row < state.rows; row += 1) {
      for (let col = 0; col < state.cols; col += 1) {
        const toy = state.toys.find((t) => t.col === col && t.row === row);
        cells.push(
          `<div class="cell" data-col="${col}" data-row="${row}">${
            toy ? `<span class="cell-toy">${toy.emoji}</span>` : ""
          }</div>`
        );
      }
    }
    board.innerHTML = cells.join("");
    $("actors").innerHTML = `
      ${actorHtml(state.players.p1)}
      ${actorHtml(state.players.p2)}`;
    placeActor($("actor-p1"), state.players.p1);
    placeActor($("actor-p2"), state.players.p2);
    requestAnimationFrame(syncCellFit);
  }

  function refreshToys() {
    document.querySelectorAll(".cell").forEach((cell) => {
      const col = Number(cell.dataset.col);
      const row = Number(cell.dataset.row);
      const toy = state.toys.find((t) => t.col === col && t.row === row);
      cell.innerHTML = toy ? `<span class="cell-toy">${toy.emoji}</span>` : "";
    });
  }

  function toyPile(items) {
    if (!items.length) {
      return `<p class="toy-pile empty">Henüz oyuncak yok</p>`;
    }
    return `<div class="toy-pile">${items
      .map((t) => `<span title="oyuncak">${t.emoji}</span>`)
      .join("")}</div>`;
  }

  function playerSummary(player, extraClass = "", showToys = true) {
    const vsBot = state.vsBot;
    const side = vsBot
      ? player.isBot
        ? `Bot · ${BOT[state.difficulty].label}`
        : "Sen"
      : player.id === "p1"
        ? "1. oyuncu"
        : "2. oyuncu";
    const count = player.collected.length;
    const badge = extraClass.includes("winner")
      ? `<span class="win-badge">Kazandı</span>`
      : "";
    return `
      <article class="player-card ${player.id} ${extraClass}">
        ${badge}
        <div class="player-card-top">
          <span class="player-face" style="background:${player.char.color}">${faceSvg(player.char)}</span>
          <div class="player-meta">
            <small>${side}</small>
            <strong>${escapeHtml(player.char.name)}</strong>
          </div>
          <div class="player-points">
            <b>${count}</b>
            <small>oyuncak</small>
          </div>
        </div>
        ${showToys ? toyPile(player.collected) : ""}
      </article>`;
  }

  function renderDock(playerId) {
    const player = state.players[playerId];
    const side = state.vsBot ? "Sen" : playerId === "p1" ? "1. oyuncu" : "2. oyuncu";
    const myTurn = state.turn === playerId && !player.running && !state.ended;
    const queue = Array.from({ length: MAX_CODE }, (_, i) => {
      const cmd = player.queue[i];
      if (!cmd) return `<span class="code-chip empty" aria-hidden="true"></span>`;
      return `<span class="code-chip dir-${cmd.id} ${player.stepIndex === i ? "current" : ""}">${DIR_MARK}</span>`;
    }).join("");
    const countLabel = `${player.queue.length}/${MAX_CODE}`;
    const dock = $(`dock-${playerId}`);
    dock.classList.toggle("waiting", !myTurn && !player.running);
    dock.classList.toggle("active-turn", myTurn || player.running);
    $(`actor-${playerId}`)?.classList.toggle("my-turn", myTurn || player.running);

    dock.innerHTML = player.isBot
      ? `
      <p class="dock-side">Bot · ${BOT[state.difficulty].label}</p>
      <div class="code-queue">${queue}</div>
      <p class="bot-note">${player.running ? "Bot topluyor" : myTurn ? "Sıra botta" : "Bekliyor"} · ${countLabel}</p>
      <div class="collected-well" style="--basket:${player.basket?.color || "#fff6ea"}; --basket-rim:${player.basket?.rim || "#d4a574"}">
        <p class="collected-label">Sepeti · ${player.collected.length}</p>
        ${
          player.collected.length
            ? `<div class="collected-toys">${player.collected
                .map((t) => `<span>${t.emoji}</span>`)
                .join("")}</div>`
            : `<p class="collected-empty">Sepet boş</p>`
        }
      </div>`
      : `
      <p class="dock-side">${side}${myTurn ? " · sıra sende" : player.running ? " · topluyor" : " · bekle"}</p>
      <div class="code-queue" data-player="${playerId}">${queue}</div>
      <div class="code-pad" data-player="${playerId}">
        <span class="pad-gap"></span>
        <button type="button" class="code-btn dir-up" data-move="up" aria-label="Yukarı" ${
          !myTurn || player.queue.length >= MAX_CODE ? "disabled" : ""
        }>${DIR_MARK}</button>
        <span class="pad-gap"></span>
        <button type="button" class="code-btn dir-left" data-move="left" aria-label="Sola" ${
          !myTurn || player.queue.length >= MAX_CODE ? "disabled" : ""
        }>${DIR_MARK}</button>
        <span class="pad-hub" aria-hidden="true"></span>
        <button type="button" class="code-btn dir-right" data-move="right" aria-label="Sağa" ${
          !myTurn || player.queue.length >= MAX_CODE ? "disabled" : ""
        }>${DIR_MARK}</button>
        <span class="pad-gap"></span>
        <button type="button" class="code-btn dir-down" data-move="down" aria-label="Aşağı" ${
          !myTurn || player.queue.length >= MAX_CODE ? "disabled" : ""
        }>${DIR_MARK}</button>
        <span class="pad-gap"></span>
      </div>
      <div class="dock-actions">
        <button type="button" class="run-btn ${myTurn && player.queue.length === MAX_CODE ? "ready" : ""}" data-run="${playerId}" ${
          !myTurn || player.queue.length !== MAX_CODE ? "disabled" : ""
        }>▶ Çalıştır <small>${countLabel}</small></button>
        <button type="button" class="erase-btn" data-erase="${playerId}" ${
          !myTurn || player.queue.length === 0 ? "disabled" : ""
        }><span aria-hidden="true">🧽</span> Sil</button>
      </div>
      <div class="collected-well" style="--basket:${player.basket?.color || "#fff6ea"}; --basket-rim:${player.basket?.rim || "#d4a574"}">
        <p class="collected-label">Sepetim · ${player.collected.length}</p>
        ${
          player.collected.length
            ? `<div class="collected-toys">${player.collected
                .map((t) => `<span>${t.emoji}</span>`)
                .join("")}</div>`
            : `<p class="collected-empty">Sepet boş</p>`
        }
      </div>
    `;
  }

  function renderDocks() {
    renderDock("p1");
    renderDock("p2");
  }

  function updateScoreboard() {
    const a = state.players.p1;
    const b = state.players.p2;
    const left = state.toys.length;
    const total = a.collected.length + b.collected.length + left;
    const p1w = total ? (a.collected.length / total) * 100 : 50;
    const p2w = total ? (b.collected.length / total) * 100 : 50;
    $("scoreboard").innerHTML = `
      ${playerSummary(a, "", false)}
      <div class="hud-mid">
        <div class="remain-chip">
          <span aria-hidden="true">🧸</span>
          <b>${left}</b>
          <small>kaldı</small>
        </div>
        <div class="vs-bar" aria-hidden="true">
          <i class="p1" style="width:${p1w}%"></i>
          <i class="left" style="width:${total ? (left / total) * 100 : 0}%"></i>
          <i class="p2" style="width:${p2w}%"></i>
        </div>
      </div>
      ${playerSummary(b, "", false)}
    `;
  }

  function addCommand(playerId, moveId) {
    const player = state.players[playerId];
    if (!player || player.running || player.isBot || state.ended) return;
    if (state.turn !== playerId) return;
    if (player.queue.length >= MAX_CODE) return;
    const move = MOVES.find((m) => m.id === moveId);
    if (!move) return;
    player.queue.push({ ...move });
    playTapSound();
    renderDock(playerId);
  }

  function eraseCommand(playerId) {
    const player = state.players[playerId];
    if (!player || player.running || player.isBot || state.ended) return;
    if (state.turn !== playerId) return;
    player.queue.pop();
    playTapSound();
    renderDock(playerId);
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function stopRuns() {
    ["p1", "p2"].forEach((id) => {
      if (state.run[id]) {
        state.run[id].cancelled = true;
        state.run[id] = null;
      }
      if (state.players[id]) state.players[id].running = false;
    });
  }

  function botPath(fromCol, fromRow, toCol, toRow) {
    const key = (c, r) => `${c},${r}`;
    const start = key(fromCol, fromRow);
    const goal = key(toCol, toRow);
    const prev = { [start]: null };
    const queue = [[fromCol, fromRow]];
    while (queue.length) {
      const [c, r] = queue.shift();
      if (key(c, r) === goal) break;
      MOVES.forEach((move) => {
        const nc = c + move.dx;
        const nr = r + move.dy;
        const k = key(nc, nr);
        if (nc < 0 || nr < 0 || nc >= state.cols || nr >= state.rows) return;
        if (k in prev) return;
        prev[k] = { c, r, move };
        queue.push([nc, nr]);
      });
    }
    if (!(goal in prev)) return [];
    const moves = [];
    let cur = { c: toCol, r: toRow };
    while (prev[key(cur.c, cur.r)]) {
      const step = prev[key(cur.c, cur.r)];
      moves.unshift(step.move);
      cur = { c: step.c, r: step.r };
    }
    return moves;
  }

  function validMove(col, row, move) {
    const nc = col + move.dx;
    const nr = row + move.dy;
    return nc >= 0 && nr >= 0 && nc < state.cols && nr < state.rows;
  }

  function randomStep(col, row) {
    const opts = MOVES.filter((m) => validMove(col, row, m));
    return { ...(opts[Math.floor(Math.random() * opts.length)] || MOVES[0]) };
  }

  function botPlan(cfg) {
    const bot = state.players.p2;
    if (!bot) return [];
    let col = bot.col;
    let row = bot.row;
    let remaining = [...state.toys];
    const path = [];
    while (path.length < MAX_CODE) {
      remaining.sort(
        (a, b) =>
          Math.abs(a.col - col) +
          Math.abs(a.row - row) -
          (Math.abs(b.col - col) + Math.abs(b.row - row))
      );
      let target = remaining[0];
      if (cfg.mistake && Math.random() < cfg.mistake && remaining.length > 1) {
        target = remaining[1];
      }
      if (!target) {
        const step = randomStep(col, row);
        path.push(step);
        if (validMove(col, row, step)) {
          col += step.dx;
          row += step.dy;
        }
        continue;
      }
      if (target.col === col && target.row === row) {
        remaining = remaining.filter((t) => t.id !== target.id);
        continue;
      }
      const toToy = botPath(col, row, target.col, target.row);
      let step = toToy[0] || randomStep(col, row);
      if (cfg.mistake && Math.random() < cfg.mistake) step = randomStep(col, row);
      path.push({ ...step });
      if (validMove(col, row, step)) {
        col += step.dx;
        row += step.dy;
      }
      if (remaining.some((t) => t.col === col && t.row === row && t.id === target.id)) {
        remaining = remaining.filter((t) => t.id !== target.id);
      }
    }
    return path.slice(0, MAX_CODE);
  }

  function canPlayTurn(playerId) {
    const player = state.players[playerId];
    return Boolean(
      player &&
        !player.running &&
        !state.ended &&
        state.screen === "play" &&
        state.turn === playerId &&
        $("time-lock").hidden
    );
  }

  async function playBotTurn() {
    if (!canPlayTurn("p2") || !state.players.p2.isBot) return;
    const match = state.match;
    const cfg = BOT[state.difficulty] || BOT.orta;
    renderDocks();
    await wait(cfg.delay);
    // Beklerken odadan çıkıldıysa, süre dolduysa ya da yeni tur başladıysa bot oynamaz.
    if (match !== state.match || !canPlayTurn("p2")) return;
    const plan = botPlan(cfg);
    while (plan.length < MAX_CODE) plan.push(randomStep(state.players.p2.col, state.players.p2.row));
    state.players.p2.queue = plan.slice(0, MAX_CODE);
    await runProgram("p2");
  }

  async function runProgram(playerId) {
    const player = state.players[playerId];
    if (!canPlayTurn(playerId) || player.queue.length !== MAX_CODE) return;

    const token = { cancelled: false };
    state.run[playerId] = token;
    player.running = true;
    const program = [...player.queue];
    renderDock(playerId);

    const stepMs = player.isBot
      ? (BOT[state.difficulty] || BOT.orta).stepMs
      : STEP_MS;
    const actor = $(`actor-${playerId}`);
    actor.classList.add("walking");

    for (let i = 0; i < program.length; i += 1) {
      if (token.cancelled || state.ended) break;
      player.stepIndex = i;
      renderDock(playerId);
      await stepMove(player, program[i]);
      if (token.cancelled || state.ended) break;
      maybeCollect(player);
      if (state.ended) break;
      await wait(stepMs);
    }

    actor.classList.remove("walking", "bump");
    player.queue = [];
    player.stepIndex = -1;
    player.running = false;
    // Yarıda kesilen tur sırayı değiştirmez; oda ya kapandı ya da kilit açılınca sürecek.
    if (token.cancelled) return;
    if (state.run[playerId] === token) state.run[playerId] = null;
    if (!state.ended) {
      state.turn = playerId === "p1" ? "p2" : "p1";
      renderDocks();
      if (!state.players[state.turn].isBot) {
        cheer(state.vsBot ? "Sıra sende!" : `Sıra sende ${state.players[state.turn].char.name}!`, 1100);
      }
      if (state.players[state.turn]?.isBot) playBotTurn();
    }
  }

  async function stepMove(player, move) {
    const nextCol = player.col + move.dx;
    const nextRow = player.row + move.dy;
    const actor = $(`actor-${player.id}`);
    if (nextCol < 0 || nextCol >= state.cols || nextRow < 0 || nextRow >= state.rows) {
      playBumpSound();
      actor.classList.add("bump");
      await wait(180);
      actor.classList.remove("bump");
      return;
    }
    player.col = nextCol;
    player.row = nextRow;
    placeActor(actor, player);
  }

  function maybeCollect(player) {
    const toyIndex = state.toys.findIndex(
      (t) => t.col === player.col && t.row === player.row
    );
    if (toyIndex < 0) return;

    const toy = state.toys[toyIndex];
    state.toys.splice(toyIndex, 1);
    player.collected.push(toy);

    const actor = $(`actor-${player.id}`);
    actor.classList.add("happy");
    const basket = actor.querySelector(".char-basket");
    const peek = actor.querySelector(".basket-peek");
    if (peek) peek.textContent = toy.emoji;
    if (basket) {
      basket.classList.add("catch");
      setTimeout(() => basket.classList.remove("catch"), 380);
    }
    setTimeout(() => actor.classList.remove("happy"), 400);
    playCollectSound();
    cheer(`${CHEERS[Math.floor(Math.random() * CHEERS.length)]} ${toy.emoji}`);
    if (navigator.vibrate) navigator.vibrate(30);
    refreshToys();
    updateScoreboard();
    renderDock(player.id);

    if (state.toys.length === 0) finishMatch();
  }

  function cheer(text, ms = 700) {
    const el = $("cheer");
    el.textContent = text;
    el.hidden = true;
    void el.offsetWidth;
    el.hidden = false;
    clearTimeout(cheer._t);
    cheer._t = setTimeout(() => {
      el.hidden = true;
    }, ms);
  }

  function finishMatch() {
    if (state.ended) return;
    state.ended = true;
    stopRuns();
    saveDone();

    const a = state.players.p1;
    const b = state.players.p2;
    const scoreA = a.collected.length;
    const scoreB = b.collected.length;
    const vsBot = state.vsBot;
    let outcome = "tie";
    if (scoreA > scoreB) outcome = "p1";
    else if (scoreB > scoreA) outcome = "p2";

    let result = "Berabere";
    let resultKind = "tie";
    let title;
    let text;
    let stars;
    let celebrate = false;

    if (vsBot) {
      if (outcome === "p1") {
        result = "Sen kazandın";
        resultKind = "you";
        title = "Elhamdülillah, oda tertemiz!";
        text = `Sen ${scoreA} oyuncak · Bot ${scoreB} oyuncak`;
        stars = "⭐ ⭐ ⭐";
        celebrate = true;
      } else if (outcome === "p2") {
        result = "Bot kazandı";
        resultKind = "bot";
        title = "Oda tertemiz oldu!";
        text = scoreA
          ? `Sen de ${scoreA} oyuncak topladın, aferin sana!`
          : "Bir daha deneyelim, inşallah sen de toplarsın!";
        stars = "⭐";
        celebrate = false;
      } else {
        result = "Berabere";
        resultKind = "tie";
        title = "Elhamdülillah, oda tertemiz!";
        text = `İkiniz de aynı sayıda topladınız. Sen ${scoreA} oyuncak · Bot ${scoreB} oyuncak`;
        stars = "⭐ ⭐";
      }
    } else if (outcome === "p1") {
      result = `${a.char.name} kazandı`;
      resultKind = "you";
      title = "Elhamdülillah, oda tertemiz!";
      text = `${a.char.name} ${scoreA} oyuncak · ${b.char.name} ${scoreB} oyuncak`;
      stars = "⭐ ⭐ ⭐";
      celebrate = true;
    } else if (outcome === "p2") {
      result = `${b.char.name} kazandı`;
      resultKind = "bot";
      title = "Elhamdülillah, oda tertemiz!";
      text = `${b.char.name} ${scoreB} oyuncak · ${a.char.name} ${scoreA} oyuncak`;
      stars = "⭐ ⭐ ⭐";
      celebrate = true;
    } else {
      result = "Berabere";
      resultKind = "tie";
      title = "Elhamdülillah, oda tertemiz!";
      text = `İkiniz de aynı sayıda topladınız. ${a.char.name} ${scoreA} oyuncak · ${b.char.name} ${scoreB} oyuncak`;
      stars = "⭐ ⭐";
    }

    const card = $("win-card");
    card.classList.remove("you-won", "bot-won", "tie-game");
    card.classList.add(outcome === "tie" ? "tie-game" : outcome === "p1" ? "you-won" : "bot-won");
    const resultEl = $("win-result");
    resultEl.textContent = result;
    resultEl.className = `win-result ${resultKind}`;
    $("win-title").textContent = title;
    $("win-text").textContent = text;
    $("win-stars").textContent = stars;
    const sum = Math.max(1, scoreA + scoreB);
    $("win-scores").innerHTML = `
      <div class="vs-bar big" aria-hidden="true">
        <i class="p1" style="width:${(scoreA / sum) * 100}%"></i>
        <i class="p2" style="width:${(scoreB / sum) * 100}%"></i>
      </div>
      ${playerSummary(a, outcome === "p1" ? "winner" : outcome === "p2" ? "loser" : "")}
      ${playerSummary(b, outcome === "p2" ? "winner" : outcome === "p1" ? "loser" : "")}
    `;
    if (celebrate) {
      playWinSound();
      burstConfetti();
    } else {
      $("confetti").innerHTML = "";
    }
    recordHistoryGame({
      t: Date.now(),
      vsBot: Boolean(vsBot),
      outcome: vsBot ? (outcome === "p1" ? "win" : outcome === "p2" ? "loss" : "tie") : outcome,
      scoreA,
      scoreB,
      room: state.room?.name || "",
      roomEmoji: state.room?.emoji || "",
      p1: a.char?.name || "1. oyuncu",
      p2: vsBot ? "Bot" : b.char?.name || "2. oyuncu",
    });
    const match = state.match;
    setTimeout(() => {
      if (match === state.match && state.screen === "play") show("win");
    }, 900);
  }

  function burstConfetti() {
    const box = $("confetti");
    box.innerHTML = "";
    const bits = ["🎈", "⭐", "🧸", "🌸", "🎉", "💜", "💛", "🩵"];
    for (let i = 0; i < 28; i += 1) {
      const span = document.createElement("span");
      span.textContent = bits[i % bits.length];
      span.style.left = `${Math.random() * 100}%`;
      span.style.animationDelay = `${Math.random() * 0.8}s`;
      span.style.animationDuration = `${2 + Math.random()}s`;
      box.appendChild(span);
    }
  }

  function nextRoom() {
    const index = ROOMS.findIndex((r) => r.id === state.room.id);
    startRoom(ROOMS[(index + 1) % ROOMS.length]);
  }

  function updateSoundButton() {
    ["sound-btn", "sound-btn-play"].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.textContent = state.sound ? "🔊" : "🔇";
      btn.classList.toggle("muted", !state.sound);
    });
  }

  function toggleSound() {
    state.sound = !state.sound;
    localStorage.setItem("ot-sound", state.sound ? "on" : "off");
    updateSoundButton();
    if (state.sound) playTapSound();
  }

  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function todayKey() {
    return dateKey(new Date());
  }

  function normalizeDayKey(raw) {
    const parts = String(raw || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some((n) => !n)) return String(raw || "");
    return `${parts[0]}-${String(parts[1]).padStart(2, "0")}-${String(parts[2]).padStart(2, "0")}`;
  }

  function sameDayKey(a, b) {
    return normalizeDayKey(a) === normalizeDayKey(b);
  }

  const HISTORY_DAYS = 31;

  function historyStorageKey() {
    return `ot-history-${state.user?.id || "guest"}`;
  }

  function readHistory() {
    try {
      return JSON.parse(localStorage.getItem(historyStorageKey()) || "{}");
    } catch (err) {
      return {};
    }
  }

  function cutoffDayKey() {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - (HISTORY_DAYS - 1));
    return dateKey(d);
  }

  function pruneHistory(data) {
    const cutoff = cutoffDayKey();
    const next = {};
    Object.keys(data || {}).forEach((key) => {
      const day = normalizeDayKey(key);
      if (day >= cutoff) next[day] = data[key];
    });
    return next;
  }

  function writeHistory(data) {
    if (!state.user) return;
    localStorage.setItem(historyStorageKey(), JSON.stringify(pruneHistory(data)));
  }

  function emptyDayRecord() {
    return { playMs: 0, games: [] };
  }

  function dayRecord(all, day) {
    const key = normalizeDayKey(day);
    const rec = all[key] || emptyDayRecord();
    if (!Array.isArray(rec.games)) rec.games = [];
    rec.playMs = Number(rec.playMs || 0);
    all[key] = rec;
    return rec;
  }

  function saveTodayPlayMs() {
    if (!state.user) return;
    const all = readHistory();
    const rec = dayRecord(all, todayKey());
    rec.playMs = Math.max(rec.playMs, Math.floor(state.parent.usedMs || 0));
    writeHistory(all);
  }

  function recordHistoryGame(entry) {
    if (!state.user) return;
    const all = readHistory();
    const rec = dayRecord(all, todayKey());
    rec.playMs = Math.max(rec.playMs, Math.floor(state.parent.usedMs || 0));
    rec.games.push(entry);
    writeHistory(all);
  }

  function lastDayKeys() {
    const keys = [];
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    for (let i = 0; i < HISTORY_DAYS; i += 1) {
      keys.push(dateKey(d));
      d.setDate(d.getDate() - 1);
    }
    return keys;
  }

  function formatPlayMs(ms) {
    const total = Math.max(0, Math.floor(Number(ms) || 0));
    const mins = Math.floor(total / 60000);
    if (mins < 1) return total < 10000 ? "0 dk" : "1 dk";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h) return m ? `${h} sa ${m} dk` : `${h} sa`;
    return `${m} dk`;
  }

  function formatDayTitle(key) {
    const today = todayKey();
    if (key === today) return "Bugün";
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - 1);
    if (key === dateKey(d)) return "Dün";
    const [y, mo, da] = key.split("-").map(Number);
    const date = new Date(y, mo - 1, da);
    const weekdays = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
    const months = [
      "Ocak",
      "Şubat",
      "Mart",
      "Nisan",
      "Mayıs",
      "Haziran",
      "Temmuz",
      "Ağustos",
      "Eylül",
      "Ekim",
      "Kasım",
      "Aralık",
    ];
    return `${da} ${months[mo - 1]} ${weekdays[date.getDay()]}`;
  }

  function gameResultLabel(game) {
    if (game.vsBot) {
      if (game.outcome === "win") return { text: "Kazandı", kind: "win" };
      if (game.outcome === "loss") return { text: "Kaybetti", kind: "loss" };
      return { text: "Berabere", kind: "tie" };
    }
    if (game.outcome === "p1") return { text: `${game.p1} kazandı`, kind: "win" };
    if (game.outcome === "p2") return { text: `${game.p2} kazandı`, kind: "win" };
    return { text: "Berabere", kind: "tie" };
  }

  function summarizeGames(games) {
    let win = 0;
    let loss = 0;
    let tie = 0;
    (games || []).forEach((game) => {
      if (game.vsBot) {
        if (game.outcome === "win") win += 1;
        else if (game.outcome === "loss") loss += 1;
        else tie += 1;
      } else if (game.outcome === "tie") tie += 1;
    });
    return { win, loss, tie, count: (games || []).length };
  }

  function renderStats() {
    const boxToday = $("stats-today");
    const boxDays = $("stats-days");
    if (!boxToday || !boxDays) return;
    const all = readHistory();
    const today = todayKey();
    const todayRec = dayRecord(all, today);
    todayRec.playMs = Math.max(todayRec.playMs, Math.floor(state.parent.usedMs || 0));
    const todaySum = summarizeGames(todayRec.games);
    boxToday.innerHTML = `
      <div class="stats-chip"><b>${escapeHtml(formatPlayMs(todayRec.playMs))}</b><span>bugün süre</span></div>
      <div class="stats-chip"><b>${todaySum.count}</b><span>bugün oyun</span></div>
      <div class="stats-chip"><b>${todaySum.win}</b><span>bugün kazandı</span></div>
    `;

    const keys = lastDayKeys().filter((key) => {
      if (key === today) return true;
      const rec = all[key];
      return rec && (Number(rec.playMs) > 0 || (rec.games && rec.games.length));
    });
    const hasAny = keys.some((key) => {
      const rec = all[key];
      return rec && (rec.playMs > 0 || (rec.games && rec.games.length));
    });
    if (!hasAny) {
      boxDays.innerHTML = `<p class="stats-empty">Henüz kayıt yok. Oyun bitince burada görünür.</p>`;
      return;
    }

    boxDays.innerHTML = keys
      .map((key) => {
        const rec = all[key] || emptyDayRecord();
        const games = [...(rec.games || [])].reverse();
        const sum = summarizeGames(games);
        const empty = !rec.playMs && !games.length;
        const meta = empty
          ? "Oyun yok"
          : [
              `${sum.count} oyun`,
              sum.win ? `${sum.win} kazandı` : "",
              sum.loss ? `${sum.loss} kaybetti` : "",
              sum.tie ? `${sum.tie} berabere` : "",
            ]
              .filter(Boolean)
              .join(" · ");
        const rows = games
          .map((game) => {
            const result = gameResultLabel(game);
            const mode = game.vsBot ? "Bota karşı" : "İki kişi";
            const score = `${game.scoreA}-${game.scoreB}`;
            const room = [game.roomEmoji, game.room].filter(Boolean).join(" ");
            return `<div class="stats-game">
              <span class="stats-result ${result.kind}">${escapeHtml(result.text)} · ${escapeHtml(score)}</span>
              <small>${escapeHtml(mode)}${room ? ` · ${escapeHtml(room)}` : ""} · ${escapeHtml(game.p1)} / ${escapeHtml(game.p2)}</small>
            </div>`;
          })
          .join("");
        return `<article class="stats-day${empty ? " empty" : ""}">
          <div class="stats-day-head">
            <strong>${escapeHtml(formatDayTitle(key))}</strong>
            <span>${escapeHtml(formatPlayMs(rec.playMs))}</span>
          </div>
          <p class="stats-day-meta">${escapeHtml(meta)}</p>
          ${rows}
        </article>`;
      })
      .join("");
  }

  function closeStatsModal() {
    const modal = $("stats-modal");
    if (modal) modal.hidden = true;
  }

  function openStatsModal() {
    if (!state.user) {
      show("login");
      return;
    }
    playTapSound();
    closeAccountMenu();
    closeParentModal();
    renderStats();
    $("stats-modal").hidden = false;
  }

  function parentStorageKey() {
    return `ot-parent-${state.user?.id || "guest"}`;
  }

  function saveParent() {
    if (!state.user) return;
    localStorage.setItem(
      parentStorageKey(),
      JSON.stringify({
        limit: state.parent.limit,
        usedMs: Math.floor(state.parent.usedMs),
        day: state.parent.day,
      })
    );
    saveTodayPlayMs();
  }

  function loadParentSettings() {
    const day = todayKey();
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(parentStorageKey()) || "{}");
    } catch (err) {
      saved = {};
    }
    if (!saved.limit && !saved.day && localStorage.getItem("ot-limit")) {
      saved = {
        limit: Number(localStorage.getItem("ot-limit") || 0),
        usedMs: Number(localStorage.getItem("ot-used") || 0),
        day: localStorage.getItem("ot-day") || day,
      };
    }
    state.parent.day = day;
    state.parent.limit = Number(saved.limit || 0);
    state.parent.usedMs = sameDayKey(saved.day, day) ? Number(saved.usedMs || 0) : 0;
    state.parent.lastTick = Date.now();
    saveParent();
  }

  function rollParentDay() {
    const day = todayKey();
    if (state.parent.day !== day) {
      state.parent.day = day;
      state.parent.usedMs = 0;
      saveParent();
    }
  }

  function parentLimitMs() {
    return state.parent.limit * 60 * 1000;
  }

  function timeIsUp() {
    if (!state.parent.limit) return false;
    rollParentDay();
    return state.parent.usedMs >= parentLimitMs();
  }

  function sessionCounts() {
    return Boolean(state.user) && state.screen !== "login";
  }

  function remainingMs() {
    if (!state.parent.limit || !state.user) return 0;
    rollParentDay();
    return Math.max(0, parentLimitMs() - state.parent.usedMs);
  }

  function formatRemaining(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function markAccountTimes() {
    document.querySelectorAll("#account-times [data-limit]").forEach((btn) => {
      btn.classList.toggle("on", Number(btn.dataset.limit) === state.parent.limit);
    });
  }

  function renderTimeLeft() {
    const show = Boolean(state.user && state.parent.limit && state.screen !== "login");
    const left = remainingMs();
    const text = formatRemaining(left);
    const low = show && left <= 2 * 60 * 1000;
    ["time-left", "play-time-left"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.hidden = !show;
      el.classList.toggle("low", low);
      const label = el.querySelector(".time-left-text");
      if (label) label.textContent = text;
    });
  }

  function lockPlayTime() {
    stopRuns();
    $("time-lock").hidden = false;
  }

  function unlockPlayTime() {
    const wasLocked = !$("time-lock").hidden;
    $("time-lock").hidden = true;
    if (!wasLocked || state.screen !== "play" || state.ended) return;
    renderDocks();
    if (state.players[state.turn]?.isBot) playBotTurn();
  }

  function tickParent() {
    rollParentDay();
    const now = Date.now();
    const last = state.parent.lastTick || now;
    const delta = now - last;
    state.parent.lastTick = now;
    const counting =
      !document.hidden &&
      $("time-lock").hidden &&
      $("parent-modal").hidden &&
      sessionCounts();
    if (counting) {
      state.parent.usedMs += delta;
      if (state.parent.limit && state.parent.usedMs >= parentLimitMs()) {
        state.parent.usedMs = parentLimitMs();
        saveParent();
        lockPlayTime();
      } else {
        saveParent();
      }
    }
    renderTimeLeft();
  }

  function setParentPinError(text) {
    const el = $("parent-pin-error");
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = text;
  }

  function renderParentModal() {
    const gated = timeIsUp() && !state.parent.verified;
    const google = state.user?.via === "google";
    $("parent-title").textContent = gated ? "Ebeveyn" : "Süre";
    $("parent-hint").textContent = gated
      ? google
        ? "Devam etmek için Gmail ile onayla."
        : "Devam etmek için aile şifresini yaz."
      : "Bugün ne kadar oynasın?";
    $("parent-user").textContent = state.user?.email || state.user?.name || "";
    $("parent-pin-form").hidden = !gated || google;
    $("parent-google").hidden = !gated || !google;
    $("parent-limits").hidden = gated;
    $("parent-actions").hidden = gated;
    document.querySelectorAll(".limit-btn").forEach((btn) => {
      btn.classList.toggle("on", Number(btn.dataset.limit) === state.parent.limit);
    });
    if (gated && !google) {
      $("parent-pin").value = "";
      setParentPinError("");
      setTimeout(() => $("parent-pin").focus(), 50);
    }
  }

  function openParentModal() {
    if (!state.user) {
      show("login");
      return;
    }
    playTapSound();
    closeAccountMenu();
    state.parent.verified = !timeIsUp();
    renderParentModal();
    $("parent-modal").hidden = false;
  }

  function confirmParentModal() {
    closeParentModal();
  }

  function setParentLimit(minutes) {
    const wasLocked = !$("time-lock").hidden;
    state.parent.limit = minutes;
    saveParent();
    document.querySelectorAll(".limit-btn").forEach((btn) => {
      btn.classList.toggle("on", Number(btn.dataset.limit) === minutes);
    });
    playTapSound();
    if (!timeIsUp()) {
      unlockPlayTime();
      if (wasLocked) closeParentModal();
    } else {
      lockPlayTime();
      if (!$("parent-modal").hidden) renderParentModal();
    }
    markAccountTimes();
    renderTimeLeft();
    closeAccountMenu();
  }

  function closeParentModal() {
    state.parent.verified = false;
    setParentPinError("");
    $("parent-modal").hidden = true;
    if (timeIsUp()) lockPlayTime();
  }

  async function checkLocalPass(name, pass) {
    const key = nameKey(name);
    const accounts = readAccounts();
    const found = accounts.find((a) => a.key === key);
    if (!found) return false;
    const hash = await hashSecret(pass, found.salt);
    return hash === found.hash;
  }

  async function verifyParentPassword(pass) {
    const user = state.user;
    if (!user) throw new Error("Önce giriş yap.");
    if (!pass) throw new Error("Şifre yaz.");
    if (await checkLocalPass(user.name, pass)) return;
    if (firebaseOn()) {
      const email = user.email || `${nameKey(user.name)}@oyuncak-toplama.web.app`;
      try {
        const current = firebase.auth().currentUser;
        if (current) {
          const cred = firebase.auth.EmailAuthProvider.credential(email, pass);
          await current.reauthenticateWithCredential(cred);
          return;
        }
        await firebase.auth().signInWithEmailAndPassword(email, pass);
        return;
      } catch (err) {
        if (err && !String(err.code || "").startsWith("auth/")) throw err;
      }
    }
    throw new Error("Şifre uyuşmadı.");
  }

  async function submitParentPin(event) {
    event.preventDefault();
    setParentPinError("");
    try {
      await verifyParentPassword($("parent-pin").value);
      state.parent.verified = true;
      $("parent-pin").value = "";
      playTapSound();
      renderParentModal();
    } catch (err) {
      setParentPinError(err.message || "Şifre uyuşmadı.");
    }
  }

  async function confirmParentGoogle() {
    setParentPinError("");
    $("parent-google").textContent = "Gmail açılıyor…";
    try {
      initFirebase();
      if (!firebaseOn()) throw new Error("Firebase yüklenemedi. Sayfayı yenile.");
      const provider = googleProvider();
      const current = firebase.auth().currentUser;
      if (current) {
        await current.reauthenticateWithPopup(provider);
      } else {
        const cred = await firebase.auth().signInWithPopup(provider);
        if (cred.user.uid !== state.user.id) throw new Error("Başka bir Gmail seçildi.");
      }
      state.parent.verified = true;
      playTapSound();
      renderParentModal();
    } catch (err) {
      setParentPinError(friendlyAuthError(err));
    } finally {
      $("parent-google").textContent = "Gmail ile onayla";
    }
  }

  function hexFromBuffer(buf) {
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  async function hashSecret(value, salt) {
    const data = new TextEncoder().encode(`${salt}:${value}`);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return hexFromBuffer(buf);
  }

  function nameKey(name) {
    return String(name || "")
      .trim()
      .toLocaleLowerCase("tr")
      .replace(/ı/g, "i")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]/g, "");
  }

  function readAccounts() {
    try {
      return JSON.parse(localStorage.getItem("ot-accounts") || "[]");
    } catch (err) {
      return [];
    }
  }

  function writeAccounts(list) {
    localStorage.setItem("ot-accounts", JSON.stringify(list));
  }

  function firebaseOn() {
    return Boolean(window.firebase && window.OT_FIREBASE?.apiKey);
  }

  function initFirebase() {
    if (!window.OT_FIREBASE?.apiKey || !window.firebase) return;
    if (firebase.apps && firebase.apps.length) return;
    firebase.initializeApp(window.OT_FIREBASE);
  }

  function setLoginError(text) {
    const el = $("login-error");
    if (!text) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = text;
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    const register = mode === "register";
    $("login-tagline").textContent = register ? "Aile hesabı oluştur." : "Aile hesabınla gir.";
    $("btn-login").textContent = register ? "Kayıt ol" : "Giriş yap";
    $("btn-auth-mode").textContent = register ? "Hesabın var mı? Giriş yap" : "Hesabın yok mu? Kayıt ol";
    $("login-pass2-wrap").hidden = !register;
    $("login-pass2").required = register;
    $("login-pass").autocomplete = "new-password";
    $("login-name").autocomplete = "off";
    setLoginError("");
  }

  function firstName(name) {
    return String(name || "Aile").trim().split(/\s+/)[0];
  }

  function closeAccountMenu() {
    const menu = $("account-menu");
    const btn = $("btn-account");
    if (!menu || !btn) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }

  function toggleAccountMenu() {
    const menu = $("account-menu");
    const btn = $("btn-account");
    const open = menu.hidden;
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      markAccountTimes();
      playTapSound();
    }
  }

  function renderAccount() {
    const wrap = $("account-wrap");
    const user = state.user;
    if (!wrap) return;
    if (!user || state.screen === "login") {
      wrap.hidden = true;
      closeAccountMenu();
      renderTimeLeft();
      return;
    }
    wrap.hidden = false;
    $("account-name").textContent = firstName(user.name);
    const photo = $("account-photo");
    const initial = $("account-initial");
    if (user.photo) {
      photo.src = user.photo;
      photo.hidden = false;
      initial.hidden = true;
    } else {
      photo.removeAttribute("src");
      photo.hidden = true;
      initial.hidden = false;
      initial.textContent = firstName(user.name).charAt(0).toUpperCase();
    }
    markAccountTimes();
    renderTimeLeft();
  }

  function enterApp(user) {
    state.user = user;
    localStorage.setItem("ot-session-user", JSON.stringify(user));
    loadParentSettings();
    if (timeIsUp()) lockPlayTime();
    else unlockPlayTime();
    renderAccount();
    show("hub");
  }

  function logoutUser() {
    saveParent();
    localStorage.removeItem("ot-session-user");
    state.user = null;
    closeStatsModal();
    closeParentModal();
    closeAccountMenu();
    unlockPlayTime();
    if (firebaseOn()) {
      firebase.auth().signOut().catch(() => {});
    }
    $("login-pass").value = "";
    $("login-pass2").value = "";
    setAuthMode("login");
    show("login");
    stripAutofill();
  }

  async function registerLocal(name, pass) {
    const key = nameKey(name);
    if (key.length < 2) throw new Error("İsim en az 2 harf olsun.");
    if (pass.length < 4) throw new Error("Şifre en az 4 karakter olsun.");
    const accounts = readAccounts();
    if (accounts.some((a) => a.key === key)) throw new Error("Bu isim alınmış. Giriş yap veya başka isim dene.");
    const salt = hexFromBuffer(crypto.getRandomValues(new Uint8Array(8)));
    const hash = await hashSecret(pass, salt);
    const user = { id: `local-${key}`, name: name.trim(), key, salt, hash, via: "password" };
    accounts.push(user);
    writeAccounts(accounts);
    return { id: user.id, name: user.name, via: "password" };
  }

  async function loginLocal(name, pass) {
    const key = nameKey(name);
    const accounts = readAccounts();
    const found = accounts.find((a) => a.key === key);
    if (!found) throw new Error("Bu isimle hesap yok. Kayıt ol.");
    if (!(await checkLocalPass(name, pass))) throw new Error("Şifre uyuşmadı.");
    return { id: found.id, name: found.name, via: "password" };
  }

  async function registerFirebase(name, pass) {
    const key = nameKey(name);
    const email = `${key}@oyuncak-toplama.web.app`;
    const cred = await firebase.auth().createUserWithEmailAndPassword(email, pass);
    await cred.user.updateProfile({ displayName: name.trim() });
    return { id: cred.user.uid, name: name.trim(), via: "password" };
  }

  async function loginFirebase(name, pass) {
    const key = nameKey(name);
    const email = `${key}@oyuncak-toplama.web.app`;
    const cred = await firebase.auth().signInWithEmailAndPassword(email, pass);
    return { id: cred.user.uid, name: cred.user.displayName || name.trim(), via: "password" };
  }

  async function submitAuth(event) {
    event.preventDefault();
    $("login-name").readOnly = false;
    $("login-pass").readOnly = false;
    $("login-pass2").readOnly = false;
    const name = $("login-name").value.trim();
    const pass = $("login-pass").value;
    const pass2 = $("login-pass2").value;
    setLoginError("");
    try {
      if (state.authMode === "register") {
        if (pass !== pass2) throw new Error("Şifreler aynı değil.");
        let user;
        if (firebaseOn()) {
          try {
            user = await registerFirebase(name, pass);
          } catch (err) {
            if (err.code === "auth/email-already-in-use") throw new Error("Bu isim alınmış. Giriş yap.");
            if (err.code === "auth/weak-password") throw new Error("Şifre en az 6 karakter olsun.");
            user = await registerLocal(name, pass);
          }
        } else {
          user = await registerLocal(name, pass);
        }
        playTapSound();
        enterApp(user);
        return;
      }
      let user;
      if (firebaseOn()) {
        try {
          user = await loginFirebase(name, pass);
        } catch (err) {
          user = await loginLocal(name, pass);
        }
      } else {
        user = await loginLocal(name, pass);
      }
      playTapSound();
      enterApp(user);
    } catch (err) {
      setLoginError(err.message || "Giriş olmadı.");
    }
  }

  function userFromFirebase(fbUser, via) {
    const google = fbUser.providerData?.find((p) => p.providerId === "google.com");
    return {
      id: fbUser.uid,
      name: fbUser.displayName || google?.displayName || fbUser.email || "Aile",
      email: fbUser.email || google?.email || "",
      photo: fbUser.photoURL || google?.photoURL || "",
      via: via || (google ? "google" : "password"),
    };
  }

  function friendlyAuthError(err) {
    const code = err && err.code;
    if (code === "auth/unauthorized-domain") {
      return "Bu adres Firebase'de yetkili değil. Authentication → Settings → Authorized domains içine salimoglu.github.io ekle.";
    }
    if (code === "auth/operation-not-allowed") {
      return "Google girişi kapalı. Firebase → Authentication → Sign-in method içinde Google'ı aç.";
    }
    if (code === "auth/popup-blocked" || code === "auth/popup-closed-by-user") {
      return "Google penceresi açılmadı. Tekrar dene.";
    }
    if (code === "auth/network-request-failed") {
      return "İnternet bağlantısı yok. Tekrar dene.";
    }
    if (code === "auth/internal-error" || code === "auth/configuration-not-found") {
      return "Google ayarı eksik. Firebase'de Google girişini açıp destek e-postasını kaydet.";
    }
    if (code === "auth/account-exists-with-different-credential") {
      return "Bu Gmail başka bir girişle kayıtlı. İsim ve şifre ile dene.";
    }
    return err?.message || "Gmail bağlantısı olmadı.";
  }

  function googleProvider() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    provider.addScope("email");
    provider.addScope("profile");
    return provider;
  }

  function waitForFirebaseUser(ms) {
    return new Promise((resolve) => {
      if (!firebaseOn()) {
        resolve(null);
        return;
      }
      if (firebase.auth().currentUser) {
        resolve(firebase.auth().currentUser);
        return;
      }
      let done = false;
      const finish = (user) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        unsub();
        resolve(user || null);
      };
      const unsub = firebase.auth().onAuthStateChanged((user) => {
        if (user) finish(user);
      });
      const timer = setTimeout(() => finish(firebase.auth().currentUser), ms);
    });
  }

  let autofillGuardBound = false;
  function stripAutofill() {
    const name = $("login-name");
    const pass = $("login-pass");
    const pass2 = $("login-pass2");
    [name, pass, pass2].forEach((el) => {
      el.value = "";
      el.readOnly = true;
    });
    const unlock = (el) => {
      el.readOnly = false;
    };
    if (!autofillGuardBound) {
      autofillGuardBound = true;
      [name, pass, pass2].forEach((el) => {
        el.addEventListener("focus", () => unlock(el));
        el.addEventListener("pointerdown", () => unlock(el));
      });
    }
    setTimeout(() => {
      if (document.activeElement !== name) name.value = "";
      if (document.activeElement !== pass) pass.value = "";
    }, 400);
  }

  async function loginWithGoogle() {
    setLoginError("");
    initFirebase();
    if (!firebaseOn()) {
      setLoginError("Firebase yüklenemedi. Sayfayı yenile veya isim ve şifre ile gir.");
      return;
    }
    $("btn-google").textContent = "Gmail açılıyor…";
    try {
      firebase.auth().languageCode = "tr";
      await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      const provider = googleProvider();
      try {
        const cred = await firebase.auth().signInWithPopup(provider);
        $("btn-google").textContent = "Gmail ile bağlan";
        playTapSound();
        enterApp(userFromFirebase(cred.user, "google"));
        return;
      } catch (err) {
        const needRedirect =
          err.code === "auth/popup-blocked" ||
          err.code === "auth/operation-not-supported-in-this-environment";
        if (!needRedirect) throw err;
      }
      sessionStorage.setItem("ot-google-pending", "1");
      await firebase.auth().signInWithRedirect(provider);
    } catch (err) {
      sessionStorage.removeItem("ot-google-pending");
      $("btn-google").textContent = "Gmail ile bağlan";
      setLoginError(friendlyAuthError(err));
    }
  }

  async function restoreSession() {
    initFirebase();
    if (firebaseOn()) {
      const pending = sessionStorage.getItem("ot-google-pending") === "1";
      $("login-tagline").textContent = pending ? "Gmail ile bağlanıyor…" : "Giriş kontrol ediliyor…";
      try {
        firebase.auth().languageCode = "tr";
        try {
          const result = await firebase.auth().getRedirectResult();
          if (result?.user) {
            sessionStorage.removeItem("ot-google-pending");
            enterApp(userFromFirebase(result.user, "google"));
            return true;
          }
        } catch (err) {
          sessionStorage.removeItem("ot-google-pending");
          setLoginError(friendlyAuthError(err));
        }
        firebase.auth().onAuthStateChanged((user) => {
          if (!user) return;
          sessionStorage.removeItem("ot-google-pending");
          const next = userFromFirebase(user);
          if (state.screen === "login" || !state.user || state.user.id !== next.id) {
            enterApp(next);
            return;
          }
          state.user = { ...state.user, ...next };
          localStorage.setItem("ot-session-user", JSON.stringify(state.user));
          renderAccount();
        });
        const fbUser = await waitForFirebaseUser(pending ? 5000 : 1800);
        if (fbUser) {
          sessionStorage.removeItem("ot-google-pending");
          enterApp(userFromFirebase(fbUser));
          return true;
        }
      } catch (err) {
        setLoginError(friendlyAuthError(err));
      }
    }
    try {
      const saved = JSON.parse(localStorage.getItem("ot-session-user") || "null");
      if (saved?.id && saved?.name) {
        enterApp(saved);
        return true;
      }
    } catch (err) {
      /* ignore */
    }
    setAuthMode("login");
    show("login");
    stripAutofill();
    return false;
  }

  function loadDressSave() {
    try {
      const saved = JSON.parse(localStorage.getItem("ot-dress") || "null");
      if (saved?.babyId && DOLLS.some((d) => d.id === saved.babyId)) {
        state.dress.babyId = saved.babyId;
      }
      if (saved?.wear && typeof saved.wear === "object") {
        state.dress.wear = { ...EMPTY_WEAR };
        Object.keys(EMPTY_WEAR).forEach((key) => {
          if (typeof saved.wear[key] === "string") state.dress.wear[key] = saved.wear[key];
        });
        if (!state.dress.wear.dress && saved.wear.top === "bindalli") {
          state.dress.wear.dress = "bindalli";
        }
      }
      if (saved?.cat && DRESS_ITEMS[saved.cat]) state.dress.cat = saved.cat;
    } catch (err) {
      /* ignore */
    }
  }

  function saveDress() {
    localStorage.setItem(
      "ot-dress",
      JSON.stringify({ babyId: state.dress.babyId, cat: state.dress.cat, wear: state.dress.wear })
    );
  }

  function dressItem(cat, id) {
    return (DRESS_ITEMS[cat] || []).find((item) => item.id === id) || (DRESS_ITEMS[cat] || [])[0];
  }

  function currentDoll() {
    return DOLLS.find((d) => d.id === state.dress.babyId) || DOLLS[0];
  }

  function dollName(doll) {
    return displayName({ id: doll.id, name: doll.name });
  }

  function svgWrap(viewBox, inner, cls = "") {
    return `<svg class="${cls}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" focusable="false">${inner}</svg>`;
  }

  function wornHair() {
    return state.dress.wear.hair || currentDoll().hairStyle;
  }

  function wornHairColor() {
    return state.dress.wear.hairColor || currentDoll().hair;
  }

  function wornEyes() {
    return state.dress.wear.eyes || "#5c3317";
  }

  const KID_HEAD = { x: 100, y: 54 };

  function shadeHex(hex, amt) {
    const n = String(hex || "#888888").replace("#", "");
    if (n.length !== 6) return hex;
    const ch = (i) => Math.max(0, Math.min(255, Math.round(parseInt(n.slice(i, i + 2), 16) * amt)));
    return `#${ch(0).toString(16).padStart(2, "0")}${ch(2).toString(16).padStart(2, "0")}${ch(4).toString(16).padStart(2, "0")}`;
  }

  function outfitPalette() {
    const dress = state.dress.wear.dress || "";
    const shirt = currentDoll().onesie;
    const map = {
      "": { main: shirt, dark: shadeHex(shirt, 0.72), light: "#fff8f0", extra: "#ffe066" },
      princess: { main: "#ff5d8f", dark: "#c2255c", light: "#ffc2d4", extra: "#ffe066" },
      bindalli: { main: "#c2255c", dark: "#862e9c", light: "#ffd43b", extra: "#fff" },
      sailor: { main: "#1c7ed6", dark: "#1864ab", light: "#fff", extra: "#c92a2a" },
      sun: { main: "#fab005", dark: "#e67700", light: "#ffe066", extra: "#ff8fab" },
      mint: { main: "#51cf66", dark: "#2f9e44", light: "#d3f9d8", extra: "#fff" },
      starry: { main: "#7048e8", dark: "#5f3dc4", light: "#b197fc", extra: "#ffe066" },
    };
    return map[dress] || map[""];
  }

  let artSeq = 0;
  let P = null;

  function tintHex(hex, amt) {
    const n = String(hex || "#888888").replace("#", "");
    if (n.length !== 6) return hex;
    const ch = (i) => {
      const v = parseInt(n.slice(i, i + 2), 16);
      return Math.max(0, Math.min(255, Math.round(v + (255 - v) * amt))).toString(16).padStart(2, "0");
    };
    return `#${ch(0)}${ch(2)}${ch(4)}`;
  }

  function beginPaint(skin, hair, shirt, eye) {
    artSeq += 1;
    const id = `ot${artSeq}`;
    const pal = outfitPalette();
    P = {
      id,
      pal,
      skin,
      hair,
      shirt,
      eye,
      g(name) {
        return `url(#${id}-${name})`;
      },
      defs: `<defs>
        <radialGradient id="${id}-skin" cx=".36" cy=".3" r=".75">
          <stop offset="0" stop-color="${tintHex(skin, 0.22)}"/>
          <stop offset=".62" stop-color="${skin}"/>
          <stop offset="1" stop-color="${shadeHex(skin, 0.86)}"/>
        </radialGradient>
        <linearGradient id="${id}-limb" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="${shadeHex(skin, 0.82)}"/>
          <stop offset=".42" stop-color="${tintHex(skin, 0.14)}"/>
          <stop offset="1" stop-color="${shadeHex(skin, 0.78)}"/>
        </linearGradient>
        <linearGradient id="${id}-hair" x1=".15" y1="0" x2=".9" y2="1">
          <stop offset="0" stop-color="${tintHex(hair, 0.34)}"/>
          <stop offset=".42" stop-color="${hair}"/>
          <stop offset="1" stop-color="${shadeHex(hair, 0.56)}"/>
        </linearGradient>
        <linearGradient id="${id}-hair2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${tintHex(hair, 0.22)}"/>
          <stop offset="1" stop-color="${shadeHex(hair, 0.68)}"/>
        </linearGradient>
        <linearGradient id="${id}-shirt" x1=".15" y1="0" x2=".2" y2="1">
          <stop offset="0" stop-color="${tintHex(shirt, 0.3)}"/>
          <stop offset=".5" stop-color="${shirt}"/>
          <stop offset="1" stop-color="${shadeHex(shirt, 0.7)}"/>
        </linearGradient>
        <linearGradient id="${id}-shorts" x1="0" y1="0" x2=".15" y2="1">
          <stop offset="0" stop-color="${tintHex(shirt, 0.08)}"/>
          <stop offset="1" stop-color="${shadeHex(shirt, 0.6)}"/>
        </linearGradient>
        <linearGradient id="${id}-cloth" x1=".2" y1="0" x2=".85" y2="1">
          <stop offset="0" stop-color="${tintHex(pal.main, 0.32)}"/>
          <stop offset=".46" stop-color="${pal.main}"/>
          <stop offset="1" stop-color="${shadeHex(pal.main, 0.66)}"/>
        </linearGradient>
        <linearGradient id="${id}-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${tintHex(pal.light, 0.25)}"/>
          <stop offset="1" stop-color="${pal.light}"/>
        </linearGradient>
        <linearGradient id="${id}-dark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${tintHex(pal.dark, 0.2)}"/>
          <stop offset="1" stop-color="${shadeHex(pal.dark, 0.72)}"/>
        </linearGradient>
        <radialGradient id="${id}-iris" cx=".35" cy=".3" r=".72">
          <stop offset="0" stop-color="${tintHex(eye, 0.5)}"/>
          <stop offset=".52" stop-color="${eye}"/>
          <stop offset="1" stop-color="${shadeHex(eye, 0.42)}"/>
        </radialGradient>
        <linearGradient id="${id}-shoe" x1="0" y1="0" x2=".2" y2="1">
          <stop offset="0" stop-color="${tintHex(pal.main, 0.36)}"/>
          <stop offset="1" stop-color="${shadeHex(pal.main, 0.68)}"/>
        </linearGradient>
        <linearGradient id="${id}-bag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${tintHex(pal.main, 0.34)}"/>
          <stop offset=".5" stop-color="${pal.main}"/>
          <stop offset="1" stop-color="${shadeHex(pal.main, 0.62)}"/>
        </linearGradient>
        <radialGradient id="${id}-nazar" cx=".38" cy=".32" r=".7">
          <stop offset="0" stop-color="#74c0fc"/>
          <stop offset=".5" stop-color="#1c7ed6"/>
          <stop offset="1" stop-color="#1864ab"/>
        </radialGradient>
        <linearGradient id="${id}-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe066"/>
          <stop offset="1" stop-color="#f08c00"/>
        </linearGradient>
        <linearGradient id="${id}-leather" x1=".1" y1="0" x2=".4" y2="1">
          <stop offset="0" stop-color="#b07a3a"/>
          <stop offset="1" stop-color="#4a2e12"/>
        </linearGradient>
        <linearGradient id="${id}-rain" x1=".15" y1="0" x2=".4" y2="1">
          <stop offset="0" stop-color="#ffe066"/>
          <stop offset="1" stop-color="#e67700"/>
        </linearGradient>
      </defs>`,
    };
    return P;
  }

  function ink(w = 1.55) {
    return `stroke="#4a3428" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  }

  function kidOutlineD() {
    const start = [93, 86];
    const segs = [
      [86, 90, 78, 96, 72, 104],
      [60, 114, 54, 128, 54, 140],
      [54, 150, 50, 158, 48, 166],
      [42, 166, 38, 174, 42, 184],
      [48, 192, 56, 192, 60, 184],
      [62, 176, 58, 166, 54, 164],
      [58, 156, 62, 146, 68, 134],
      [76, 122, 82, 114, 86, 110],
      [84, 128, 82, 148, 81, 162],
      [80, 174, 80, 184, 80, 194],
      [76, 214, 74, 232, 74, 246],
      [70, 256, 62, 264, 58, 270],
      [56, 274, 64, 278, 76, 278],
      [88, 276, 94, 270, 94, 262],
      [92, 254, 90, 248, 90, 232],
      [92, 214, 94, 196, 100, 190],
    ];
    let d = `M${start[0]} ${start[1]}`;
    let prev = start;
    const hist = [];
    segs.forEach((s) => {
      d += `C${s[0]} ${s[1]} ${s[2]} ${s[3]} ${s[4]} ${s[5]}`;
      hist.push({ prev, s });
      prev = [s[4], s[5]];
    });
    const mx = (n) => 200 - n;
    for (let i = hist.length - 1; i >= 0; i -= 1) {
      const { prev: p, s } = hist[i];
      d += `C${mx(s[2])} ${s[3]} ${mx(s[0])} ${s[1]} ${mx(p[0])} ${p[1]}`;
    }
    return `${d}Z`;
  }

  function kidFigure() {
    return `<path d="${kidOutlineD()}" fill="${P.g("limb")}" ${ink(1.7)}/>
      <ellipse cx="90" cy="128" rx="12" ry="18" fill="#fff" opacity=".16"/>`;
  }

  function hairShine(cx, cy) {
    return `<ellipse cx="${cx - 9}" cy="${cy - 26}" rx="7.5" ry="3.2" fill="#fff" opacity=".28" transform="rotate(-30 ${cx - 9} ${cy - 26})"/>`;
  }

  function hairStrands(cx, cy) {
    const s = shadeHex(P.hair, 0.45);
    return `<g fill="none" stroke="${s}" stroke-width="1.1" opacity=".38" stroke-linecap="round">
      <path d="M${cx - 16} ${cy - 27} Q${cx - 20} ${cy - 14} ${cx - 9} ${cy - 10}"/>
      <path d="M${cx - 4} ${cy - 32} Q${cx - 6} ${cy - 18} ${cx} ${cy - 11}"/>
      <path d="M${cx + 8} ${cy - 30} Q${cx + 14} ${cy - 16} ${cx + 7} ${cy - 10}"/>
      <path d="M${cx + 18} ${cy - 24} Q${cx + 22} ${cy - 12} ${cx + 14} ${cy - 8}"/>
    </g>${hairShine(cx, cy)}`;
  }

  function hairBow(x, y) {
    return `<path d="M${x - 11} ${y} Q${x - 11} ${y - 7} ${x - 3} ${y - 2} Q${x - 11} ${y + 7} ${x - 11} ${y}Z" fill="${P.g("cloth")}" ${ink(1.35)}/>
      <path d="M${x + 11} ${y} Q${x + 11} ${y - 7} ${x + 3} ${y - 2} Q${x + 11} ${y + 7} ${x + 11} ${y}Z" fill="${P.g("cloth")}" ${ink(1.35)}/>
      <circle cx="${x}" cy="${y}" r="2.7" fill="${P.g("dark")}" ${ink(1.2)}/>
      <circle cx="${x - 0.7}" cy="${y - 0.8}" r="0.8" fill="#fff" opacity=".5"/>`;
  }

  function braidRope(x, y0, dir) {
    let out = "";
    for (let i = 0; i < 8; i += 1) {
      const y = y0 + i * 8.4;
      const ox = dir * (i % 2 === 0 ? 2.6 : -2.6);
      out += `<ellipse cx="${x + ox}" cy="${y}" rx="6.5" ry="5.9" fill="${i % 2 ? P.g("hair2") : P.g("hair")}" ${ink(1.2)}/>`;
    }
    out += `<circle cx="${x}" cy="${y0 + 70}" r="4.8" fill="${P.g("cloth")}" ${ink(1.25)}/>
      <circle cx="${x - 0.8}" cy="${y0 + 68.6}" r="1.5" fill="#fff" opacity=".45"/>`;
    return out;
  }

  function hairCrown(cx, cy) {
    const L = cx - 30;
    const R = cx + 30;
    const earY = cy + 8;
    return `M${L} ${earY} C${L - 3} ${cy - 8} ${cx - 16} ${cy - 36} ${cx} ${cy - 35} C${cx + 16} ${cy - 36} ${R + 3} ${cy - 8} ${R} ${earY}`;
  }

  function hairHelmet(cx, cy, kind) {
    const L = cx - 30;
    const R = cx + 30;
    const earY = cy + 8;
    const crown = hairCrown(cx, cy);
    let line = "";
    if (kind === "high") {
      line = `C${cx + 24} ${cy - 6} ${cx + 12} ${cy - 18} ${cx} ${cy - 19} C${cx - 12} ${cy - 18} ${cx - 24} ${cy - 6} ${L} ${earY}`;
    } else if (kind === "part") {
      line = `L${cx + 24} ${cy - 11} Q${cx + 11} ${cy - 17} ${cx} ${cy - 21} Q${cx - 11} ${cy - 17} ${cx - 24} ${cy - 11} L${L} ${earY}`;
    } else if (kind === "bangs") {
      line = `Q${cx + 26} ${cy - 8} ${cx + 20} ${cy - 12} Q${cx + 14} ${cy - 6} ${cx + 8} ${cy - 12} Q${cx} ${cy - 5} ${cx - 8} ${cy - 12} Q${cx - 14} ${cy - 6} ${cx - 20} ${cy - 12} Q${cx - 26} ${cy - 8} ${L} ${earY}`;
    } else if (kind === "short") {
      line = `Q${cx + 26} ${cy - 10} ${cx + 18} ${cy - 15} Q${cx + 12} ${cy - 9} ${cx + 6} ${cy - 15} Q${cx} ${cy - 9} ${cx - 6} ${cy - 15} Q${cx - 12} ${cy - 9} ${cx - 18} ${cy - 15} Q${cx - 26} ${cy - 10} ${L} ${earY}`;
    } else if (kind === "sweep") {
      line = `L${cx + 24} ${cy - 16} Q${cx + 6} ${cy - 9} ${cx - 8} ${cy - 13} Q${cx - 18} ${cy - 14} ${cx - 24} ${cy - 12} L${L} ${earY}`;
    } else if (kind === "wave") {
      line = `Q${cx + 20} ${cy - 7} ${cx + 12} ${cy - 13} Q${cx + 4} ${cy - 7} ${cx - 4} ${cy - 13} Q${cx - 14} ${cy - 7} ${L} ${earY}`;
    } else {
      line = `C${cx + 24} ${cy - 6} ${cx + 12} ${cy - 16} ${cx} ${cy - 17} C${cx - 12} ${cy - 16} ${cx - 24} ${cy - 6} ${L} ${earY}`;
    }
    return `<path d="${crown} ${line}Z" fill="${P.g("hair")}" ${ink()}/>${hairStrands(cx, cy)}`;
  }

  function babyHairs(cx, cy) {
    return `<g stroke="#4a3428" stroke-width="1.15" fill="none" stroke-linecap="round" opacity=".8">
      <path d="M${cx - 7} ${cy - 19} L${cx - 10} ${cy - 14}"/>
      <path d="M${cx + 2} ${cy - 19} L${cx + 5} ${cy - 14}"/>
      <path d="M${cx + 10} ${cy - 18} L${cx + 13} ${cy - 13}"/>
    </g>`;
  }

  function lockShape(d, fill) {
    return `<path d="${d}" fill="${fill || P.g("hair")}" ${ink(1.4)}/>`;
  }

  function hairBack(style, color, cx, cy) {
    if (style === "pig") {
      return `${lockShape(`M${cx - 22} ${cy - 2} C${cx - 44} ${cy + 6} ${cx - 48} ${cy + 36} ${cx - 36} ${cy + 64} Q${cx - 28} ${cy + 48} ${cx - 30} ${cy + 22} C${cx - 30} ${cy + 8} ${cx - 18} ${cy + 2} ${cx - 22} ${cy - 2}Z`)}
        ${lockShape(`M${cx - 18} ${cy + 6} C${cx - 34} ${cy + 14} ${cx - 36} ${cy + 38} ${cx - 28} ${cy + 58} Q${cx - 22} ${cy + 40} ${cx - 24} ${cy + 18} C${cx - 24} ${cy + 10} ${cx - 16} ${cy + 6} ${cx - 18} ${cy + 6}Z`, P.g("hair2"))}
        ${lockShape(`M${cx + 22} ${cy - 2} C${cx + 44} ${cy + 6} ${cx + 48} ${cy + 36} ${cx + 36} ${cy + 64} Q${cx + 28} ${cy + 48} ${cx + 30} ${cy + 22} C${cx + 30} ${cy + 8} ${cx + 18} ${cy + 2} ${cx + 22} ${cy - 2}Z`)}
        ${lockShape(`M${cx + 18} ${cy + 6} C${cx + 34} ${cy + 14} ${cx + 36} ${cy + 38} ${cx + 28} ${cy + 58} Q${cx + 22} ${cy + 40} ${cx + 24} ${cy + 18} C${cx + 24} ${cy + 10} ${cx + 16} ${cy + 6} ${cx + 18} ${cy + 6}Z`, P.g("hair2"))}
        ${hairBow(cx - 24, cy - 4)}${hairBow(cx + 24, cy - 4)}`;
    }
    if (style === "short") {
      return `${lockShape(`M${cx - 10} ${cy - 33} Q${cx - 6} ${cy - 44} ${cx + 2} ${cy - 34}Z`)}
        ${lockShape(`M${cx + 6} ${cy - 32} Q${cx + 16} ${cy - 43} ${cx + 17} ${cy - 31}Z`)}`;
    }
    if (style === "long") {
      return `${lockShape(`M${cx - 34} ${cy + 86} C${cx - 46} ${cy + 42} ${cx - 40} ${cy + 4} ${cx - 28} ${cy - 8} L${cx - 30} ${cy + 8} C${cx - 36} ${cy + 36} ${cx - 24} ${cy + 70} ${cx - 20} ${cy + 88}Z`, P.g("hair2"))}
        ${lockShape(`M${cx - 26} ${cy + 10} C${cx - 38} ${cy + 40} ${cx - 30} ${cy + 68} ${cx - 18} ${cy + 84} Q${cx - 16} ${cy + 50} ${cx - 22} ${cy + 22}Z`)}
        ${lockShape(`M${cx + 34} ${cy + 86} C${cx + 46} ${cy + 42} ${cx + 40} ${cy + 4} ${cx + 28} ${cy - 8} L${cx + 30} ${cy + 8} C${cx + 36} ${cy + 36} ${cx + 24} ${cy + 70} ${cx + 20} ${cy + 88}Z`)}
        ${lockShape(`M${cx + 26} ${cy + 10} C${cx + 38} ${cy + 40} ${cx + 30} ${cy + 68} ${cx + 18} ${cy + 84} Q${cx + 16} ${cy + 50} ${cx + 22} ${cy + 22}Z`, P.g("hair2"))}`;
    }
    if (style === "braid") {
      return `${braidRope(cx - 28, cy + 10, -1)}${braidRope(cx + 28, cy + 10, 1)}`;
    }
    if (style === "bun") {
      return `<ellipse cx="${cx}" cy="${cy - 38}" rx="14.8" ry="12.8" fill="${P.g("hair")}" ${ink()}/>
        <ellipse cx="${cx - 2}" cy="${cy - 40}" rx="8" ry="6" fill="${P.g("hair2")}"/>
        <ellipse cx="${cx - 4}" cy="${cy - 42}" rx="4" ry="2.4" fill="#fff" opacity=".28"/>
        <circle cx="${cx + 11}" cy="${cy - 30}" r="3.4" fill="${P.g("cloth")}" ${ink(1.2)}/>`;
    }
    if (style === "pony") {
      return `${lockShape(`M${cx + 8} ${cy - 26} C${cx + 34} ${cy - 34} ${cx + 50} ${cy + 8} ${cx + 40} ${cy + 66} Q${cx + 32} ${cy + 36} ${cx + 26} ${cy + 6} C${cx + 22} ${cy - 14} ${cx + 10} ${cy - 22} ${cx + 8} ${cy - 26}Z`)}
        ${lockShape(`M${cx + 16} ${cy - 10} C${cx + 36} ${cy + 4} ${cx + 38} ${cy + 34} ${cx + 32} ${cy + 58} Q${cx + 24} ${cy + 28} ${cx + 20} ${cy + 4}Z`, P.g("hair2"))}
        <circle cx="${cx + 14}" cy="${cy - 26}" r="4.4" fill="${P.g("cloth")}" ${ink(1.25)}/>
        <circle cx="${cx + 13.2}" cy="${cy - 27.2}" r="1.4" fill="#fff" opacity=".5"/>`;
    }
    if (style === "curl") {
      return `        ${lockShape(`M${cx - 36} ${cy + 46} C${cx - 50} ${cy + 22} ${cx - 42} ${cy} ${cx - 30} ${cy - 6} C${cx - 44} ${cy + 18} ${cx - 30} ${cy + 34} ${cx - 22} ${cy + 50}Z`, P.g("hair2"))}
        ${lockShape(`M${cx + 36} ${cy + 46} C${cx + 50} ${cy + 22} ${cx + 42} ${cy} ${cx + 30} ${cy - 6} C${cx + 44} ${cy + 18} ${cx + 30} ${cy + 34} ${cx + 22} ${cy + 50}Z`)}`;
    }
    return `${lockShape(`M${cx - 32} ${cy + 28} C${cx - 38} ${cy + 8} ${cx - 30} ${cy - 8} ${cx - 26} ${cy - 6} C${cx - 34} ${cy + 10} ${cx - 24} ${cy + 24} ${cx - 16} ${cy + 34}Z`, P.g("hair2"))}
      ${lockShape(`M${cx + 32} ${cy + 28} C${cx + 38} ${cy + 8} ${cx + 30} ${cy - 8} ${cx + 26} ${cy - 6} C${cx + 34} ${cy + 10} ${cx + 24} ${cy + 24} ${cx + 16} ${cy + 34}Z`)}`;
  }

  function hairFront(style, color, cx, cy) {
    if (style === "short") {
      return `${hairHelmet(cx, cy, "short")}
        <path d="M${cx - 27} ${cy + 2} Q${cx - 29} ${cy + 13} ${cx - 23} ${cy + 17}" fill="none" stroke="${P.hair}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M${cx + 27} ${cy + 2} Q${cx + 29} ${cy + 13} ${cx + 23} ${cy + 17}" fill="none" stroke="${P.hair}" stroke-width="4.4" stroke-linecap="round"/>`;
    }
    if (style === "bangs") return hairHelmet(cx, cy, "bangs");
    if (style === "bun" || style === "pony") return `${hairHelmet(cx, cy, "high")}${babyHairs(cx, cy)}`;
    if (style === "long") {
      return `${hairHelmet(cx, cy, "sweep")}
        ${lockShape(`M${cx - 26} ${cy - 2} C${cx - 32} ${cy + 16} ${cx - 28} ${cy + 32} ${cx - 18} ${cy + 40} Q${cx - 20} ${cy + 18} ${cx - 24} ${cy}Z`)}`;
    }
    if (style === "curl") return hairHelmet(cx, cy, "wave");
    return hairHelmet(cx, cy, "part");
  }

  function eyeOne(x, y, side) {
    const clip = `${P.id}-e${side}`;
    return `<defs><clipPath id="${clip}"><ellipse cx="${x}" cy="${y}" rx="6.4" ry="7.3"/></clipPath></defs>
      <ellipse cx="${x}" cy="${y}" rx="6.6" ry="7.5" fill="#fff" ${ink(1.35)}/>
      <g clip-path="url(#${clip})">
        <ellipse cx="${x}" cy="${y + 1.6}" rx="4.5" ry="4.9" fill="${P.g("iris")}"/>
        <circle cx="${x}" cy="${y + 2}" r="2.2" fill="#1a120c"/>
        <circle cx="${x - 1.6}" cy="${y - 0.4}" r="1.55" fill="#fff"/>
        <circle cx="${x + 1.4}" cy="${y + 1.2}" r="0.65" fill="#fff" opacity=".75"/>
      </g>
      <path d="M${x - 6.7} ${y - 1.8} Q${x} ${y - 8.6} ${x + 6.7} ${y - 1.8} Q${x} ${y - 5.2} ${x - 6.7} ${y - 1.8}Z" fill="${P.skin}"/>
      <path d="M${x - 6.6} ${y - 2.4} Q${x} ${y - 8.4} ${x + 6.6} ${y - 2.4}" fill="none" ${ink(1.4)}/>
      <path d="M${x - 5.2} ${y - 6.4} L${x - 6.4} ${y - 9}" fill="none" ${ink(1.15)}/>
      <path d="M${x} ${y - 8} L${x} ${y - 10.4}" fill="none" ${ink(1.15)}/>
      <path d="M${x + 5.2} ${y - 6.4} L${x + 6.4} ${y - 9}" fill="none" ${ink(1.15)}/>`;
  }

  function headSvg(skin, eye, cx, cy) {
    return `<ellipse cx="${cx - 26}" cy="${cy + 2}" rx="6.3" ry="8.3" fill="${P.g("limb")}" ${ink(1.35)}/>
      <ellipse cx="${cx + 26}" cy="${cy + 2}" rx="6.3" ry="8.3" fill="${P.g("limb")}" ${ink(1.35)}/>
      <ellipse cx="${cx - 26}" cy="${cy + 1}" rx="2.3" ry="3.1" fill="${shadeHex(skin, 0.84)}" opacity=".5"/>
      <ellipse cx="${cx + 26}" cy="${cy + 1}" rx="2.3" ry="3.1" fill="${shadeHex(skin, 0.84)}" opacity=".5"/>
      <ellipse cx="${cx}" cy="${cy + 2}" rx="28" ry="31" fill="${P.g("skin")}" ${ink()}/>
      <ellipse cx="${cx - 8}" cy="${cy - 6}" rx="11" ry="8" fill="#fff" opacity=".16"/>
      <ellipse cx="${cx - 12}" cy="${cy + 12}" rx="6.4" ry="3.5" fill="#ff8fab" opacity=".4"/>
      <ellipse cx="${cx + 12}" cy="${cy + 12}" rx="6.4" ry="3.5" fill="#ff8fab" opacity=".4"/>
      <path d="M${cx - 16.5} ${cy - 12.2} Q${cx - 10} ${cy - 15.6} ${cx - 4} ${cy - 12.4}" fill="none" stroke="${shadeHex(P.hair, 0.62)}" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M${cx + 4} ${cy - 12.4} Q${cx + 10} ${cy - 15.6} ${cx + 16.5} ${cy - 12.2}" fill="none" stroke="${shadeHex(P.hair, 0.62)}" stroke-width="1.7" stroke-linecap="round"/>
      ${eyeOne(cx - 9, cy - 1, "L")}${eyeOne(cx + 9, cy - 1, "R")}
      <ellipse cx="${cx}" cy="${cy + 8.8}" rx="3.4" ry="2.5" fill="${shadeHex(skin, 0.8)}" opacity=".58"/>
      <ellipse cx="${cx}" cy="${cy + 7.7}" rx="1.5" ry="0.9" fill="#fff" opacity=".3"/>
      <path d="M${cx - 6.6} ${cy + 16.4} Q${cx} ${cy + 22} ${cx + 6.6} ${cy + 16.4} Q${cx} ${cy + 19.2} ${cx - 6.6} ${cy + 16.4}Z" fill="#e85a7a" opacity=".28"/>
      <path d="M${cx - 6.2} ${cy + 16.2} Q${cx} ${cy + 21} ${cx + 6.2} ${cy + 16.2}" fill="none" stroke="#c73462" stroke-width="1.7" stroke-linecap="round"/>`;
  }

  function sideX(side, x) {
    return side === "L" ? x : 200 - x;
  }

  function handsSvg() {
    return `${handSvg("L")}${handSvg("R")}`;
  }

  function handSvg(side) {
    const x = (n) => sideX(side, n);
    return `<path d="M${x(48)} 166 C${x(42)} 166 ${x(38)} 174 ${x(42)} 184 C${x(48)} 192 ${x(56)} 192 ${x(60)} 184 C${x(62)} 176 ${x(58)} 166 ${x(48)} 166Z" fill="${P.g("limb")}" ${ink(1.7)}/>
      <ellipse cx="${x(46)}" cy="176" rx="3.2" ry="2.2" fill="#fff" opacity=".3"/>`;
  }

  function footD(side) {
    const x = (n) => sideX(side, n);
    return `M${x(74)} 246 C${x(70)} 256 ${x(62)} 264 ${x(58)} 270 C${x(56)} 274 ${x(64)} 278 ${x(76)} 278 C${x(88)} 276 ${x(94)} 270 ${x(94)} 262 C${x(92)} 254 ${x(90)} 248 ${x(90)} 246 C${x(84)} 250 ${x(78)} 250 ${x(74)} 246Z`;
  }

  function topSilhouette(hemY, fill) {
    return `<path d="M91 88 C74 90 58 100 52 116 C48 128 50 136 56 142 L70 136 L76 ${hemY} Q100 ${hemY + 12} 124 ${hemY} L130 136 L144 142 C150 136 152 128 148 116 C142 100 126 90 109 88 C104 100 96 100 91 88Z" fill="${fill}" ${ink()}/>`;
  }

  function dressBodice(fill) {
    return topSilhouette(150, fill);
  }

  function kidBody(shirt, skin, dressed) {
    const base = kidFigure();
    if (dressed) return base;
    return `${base}
      <path d="M86 114 C80 116 78 126 78 136 L77 158 Q100 166 123 158 L122 136 C122 126 120 116 114 114 Q100 128 86 114Z" fill="${P.g("shirt")}" ${ink()}/>
      <path d="M90 120 L110 120 L108 136 L92 136Z" fill="#fff" opacity=".22"/>
      <circle cx="100" cy="144" r="2.3" fill="#fff" ${ink(1.1)}/>
      <path d="M78 172 C76 184 77 196 80 202 Q100 196 120 202 C123 196 124 184 122 172 Q100 178 78 172Z" fill="${P.g("shorts")}" ${ink()}/>
      <path d="M100 176 L104 200" fill="none" ${ink(1.2)}/>`;
  }

  function ruffleSkirt() {
    return `<path d="M74 146 L126 146 L164 262 Q148 278 132 264 Q116 278 100 264 Q84 278 68 264 Q52 278 36 262Z" fill="${P.g("cloth")}" ${ink()}/>
      <path d="M126 150 L152 254 Q100 268 100 260 Q114 200 126 150Z" fill="#000" opacity=".1"/>
      <path d="M74 150 L48 254 Q100 268 100 260 Q86 200 74 150Z" fill="#fff" opacity=".12"/>`;
  }

  function dressSvg(id) {
    if (!id) return "";
    if (id === "princess") {
      return `<ellipse cx="50" cy="128" rx="16" ry="18" fill="${P.g("light")}" ${ink()}/>
        <ellipse cx="150" cy="128" rx="16" ry="18" fill="${P.g("light")}" ${ink()}/>
        ${dressBodice(P.g("light"))}
        ${ruffleSkirt()}
        <path d="M76 146 L124 146 L128 158 L72 158Z" fill="${P.g("gold")}" ${ink(1.25)}/>
        <circle cx="100" cy="118" r="5.5" fill="#fff" ${ink(1.2)}/>
        <circle cx="99" cy="116.4" r="1.7" fill="#ffe066"/>`;
    }
    if (id === "bindalli") {
      return `${dressBodice(P.g("dark"))}
        ${ruffleSkirt()}
        <rect x="76" y="142" width="48" height="7" rx="2" fill="${P.g("gold")}" ${ink(1.15)}/>
        <circle cx="88" cy="178" r="3.5" fill="${P.g("gold")}" ${ink(1.05)}/>
        <circle cx="112" cy="198" r="3.5" fill="${P.g("gold")}" ${ink(1.05)}/>
        <circle cx="96" cy="220" r="2.9" fill="${P.g("gold")}" ${ink(1.05)}/>
        <circle cx="118" cy="236" r="2.9" fill="${P.g("gold")}" ${ink(1.05)}/>`;
    }
    if (id === "sailor") {
      return `${dressBodice(P.g("cloth"))}
        <path d="M74 148 L126 148 L152 248 Q100 266 48 248Z" fill="${P.g("cloth")}" ${ink()}/>
        <path d="M80 90 L120 90 L116 128 L84 128Z" fill="#fff" ${ink(1.3)}/>
        <path d="M90 90 L110 90 L108 116 L92 116Z" fill="${P.g("dark")}"/>
        <rect x="94" y="130" width="12" height="10" rx="5" fill="#c92a2a" ${ink(1.15)}/>
        <rect x="72" y="188" width="56" height="7" rx="2" fill="#fff" ${ink(1.15)}/>`;
    }
    if (id === "sun") {
      return `${dressBodice(P.g("light"))}
        ${ruffleSkirt()}
        <circle cx="90" cy="186" r="6.4" fill="#ff8fab" ${ink(1.15)}/>
        <circle cx="88.6" cy="184.2" r="2" fill="#fff" opacity=".5"/>
        <circle cx="114" cy="210" r="5.3" fill="#fff" ${ink(1.1)}/>
        <circle cx="98" cy="230" r="4.3" fill="#ff8fab" ${ink(1.1)}/>`;
    }
    if (id === "mint") {
      return `${dressBodice(P.g("light"))}
        ${ruffleSkirt()}
        <path d="M64 226 Q100 244 136 226" stroke="#fff" stroke-width="5" fill="none" opacity=".5"/>`;
    }
    if (id === "starry") {
      return `${dressBodice(P.g("light"))}
        ${ruffleSkirt()}
        <polygon points="88,184 91,193 101,193 93,199 96,208 88,202 80,208 83,199 75,193 85,193" fill="${P.g("gold")}" ${ink(1.1)}/>
        <circle cx="116" cy="214" r="3.6" fill="#fff" ${ink(1.05)}/>
        <circle cx="102" cy="234" r="2.8" fill="${P.g("gold")}" ${ink(1.05)}/>`;
    }
    return "";
  }

  function flowerAt(x, y, petal, center) {
    return `<circle cx="${x - 4.7}" cy="${y}" r="4.2" fill="${petal}" ${ink(1.1)}/>
      <circle cx="${x + 4.7}" cy="${y}" r="4.2" fill="${petal}" ${ink(1.1)}/>
      <circle cx="${x}" cy="${y - 4.7}" r="4.2" fill="${petal}" ${ink(1.1)}/>
      <circle cx="${x}" cy="${y + 4.7}" r="4.2" fill="${petal}" ${ink(1.1)}/>
      <circle cx="${x}" cy="${y}" r="3.2" fill="${center}" ${ink(1.1)}/>
      <circle cx="${x - 0.8}" cy="${y - 1}" r="1.1" fill="#fff" opacity=".45"/>`;
  }

  function hatSvg(id, cx, cy) {
    const pal = P.pal;
    if (!id) return "";
    if (id === "bow") {
      return `<path d="M${cx - 18} ${cy - 32} Q${cx - 18} ${cy - 42} ${cx - 4} ${cy - 34} Q${cx - 18} ${cy - 22} ${cx - 18} ${cy - 32}Z" fill="${P.g("cloth")}" ${ink()}/>
        <path d="M${cx + 18} ${cy - 32} Q${cx + 18} ${cy - 42} ${cx + 4} ${cy - 34} Q${cx + 18} ${cy - 22} ${cx + 18} ${cy - 32}Z" fill="${P.g("cloth")}" ${ink()}/>
        <circle cx="${cx}" cy="${cy - 32}" r="4.4" fill="${P.g("dark")}" ${ink(1.25)}/>`;
    }
    if (id === "fes") {
      return `<rect x="${cx - 16}" y="${cy - 46}" width="32" height="16" rx="3" fill="#c92a2a" ${ink()}/>
        <rect x="${cx - 14}" y="${cy - 44}" width="9" height="11" rx="2" fill="#fff" opacity=".18"/>
        <rect x="${cx - 18}" y="${cy - 50}" width="36" height="5" rx="2" fill="#e03131" ${ink(1.2)}/>
        <circle cx="${cx + 18}" cy="${cy - 48}" r="3.4" fill="#222" ${ink(1.1)}/>
        <path d="M${cx + 20} ${cy - 46} Q${cx + 28} ${cy - 40} ${cx + 26} ${cy - 32}" fill="none" stroke="#222" stroke-width="2"/>`;
    }
    if (id === "yemeni") {
      return `<path d="M${cx - 34} ${cy - 6} Q${cx} ${cy - 48} ${cx + 34} ${cy - 6} Q${cx} ${cy - 18} ${cx - 34} ${cy - 6}Z" fill="#fff" ${ink()}/>
        <path d="M${cx - 34} ${cy - 6} Q${cx - 16} ${cy - 36} ${cx} ${cy - 32}" stroke="#e03131" stroke-width="8" fill="none"/>
        <path d="M${cx + 34} ${cy - 6} Q${cx + 16} ${cy - 36} ${cx} ${cy - 32}" stroke="#e03131" stroke-width="8" fill="none"/>`;
    }
    if (id === "flowers") {
      return `${flowerAt(cx - 16, cy - 30, pal.main, "#fff")}${flowerAt(cx, cy - 36, pal.extra, "#f08c00")}${flowerAt(cx + 16, cy - 30, pal.light, pal.dark)}`;
    }
    if (id === "beanie") {
      return `<path d="M${cx - 30} ${cy - 12} Q${cx} ${cy - 48} ${cx + 30} ${cy - 12}Z" fill="${P.g("cloth")}" ${ink()}/>
        <path d="M${cx - 18} ${cy - 28} Q${cx - 8} ${cy - 40} ${cx} ${cy - 36}" stroke="#fff" stroke-width="3" fill="none" opacity=".28"/>
        <rect x="${cx - 30}" y="${cy - 16}" width="60" height="7" rx="3" fill="${P.g("light")}" ${ink(1.2)}/>
        <circle cx="${cx}" cy="${cy - 46}" r="6.3" fill="${P.g("gold")}" ${ink(1.2)}/>`;
    }
    if (id === "glasses") {
      return `<rect x="${cx - 24}" y="${cy - 8}" width="18" height="12" rx="3" fill="#74c0fc" fill-opacity=".2" ${ink(2.2)}/>
        <rect x="${cx + 6}" y="${cy - 8}" width="18" height="12" rx="3" fill="#74c0fc" fill-opacity=".2" ${ink(2.2)}/>
        <line x1="${cx - 6}" y1="${cy - 2}" x2="${cx + 6}" y2="${cy - 2}" stroke="#4a3428" stroke-width="2.3"/>
        <path d="M${cx - 21} ${cy - 6} L${cx - 12} ${cy - 5}" stroke="#fff" stroke-width="1.3" opacity=".55"/>`;
    }
    return "";
  }

  function shoeOne(kind, side) {
    const pal = P.pal;
    const k = kind === "slipper" ? "sandal" : kind;
    const x = (n) => sideX(side, n);
    const foot = `<path d="${footD(side)}" fill="${P.g("shoe")}" ${ink(1.7)}/>`;
    const sole = `<ellipse cx="${x(68)}" cy="280" rx="16" ry="4.2" fill="#2b2118"/>`;
    const shaft = `<path d="M${x(76)} 228 C${x(70)} 232 ${x(68)} 248 ${x(70)} 256 L${x(92)} 256 C${x(94)} 244 ${x(92)} 230 ${x(86)} 226Z" fill="${P.g("leather")}" ${ink(1.5)}/>`;
    if (k === "sneakers") {
      return `${sole}${foot}
        <path d="M${x(52)} 270 C${x(50)} 274 ${x(54)} 278 ${x(62)} 278 C${x(58)} 272 ${x(54)} 270 ${x(52)} 270Z" fill="#fff" ${ink(1.2)}/>
        <circle cx="${x(72)}" cy="262" r="1.6" fill="#fff" ${ink(0.9)}/>
        <circle cx="${x(64)}" cy="266" r="1.6" fill="#fff" ${ink(0.9)}/>`;
    }
    if (k === "boots") {
      return `${sole}${shaft}<path d="${footD(side)}" fill="${P.g("leather")}" ${ink(1.7)}/>
        <rect x="${x(87) - 11}" y="248" width="22" height="4" rx="1" fill="#5c3d1a" ${ink(1.1)}/>`;
    }
    if (k === "maryjane") {
      return `${sole}${foot}
        <path d="M${x(62)} 258 Q${x(78)} 252 ${x(90)} 258" fill="none" stroke="${pal.light}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="${x(66)}" cy="258" r="1.8" fill="${P.g("gold")}" ${ink(1)}/>`;
    }
    if (k === "sandal") {
      return `${sole}
        <path d="M${x(88)} 256 Q${x(64)} 262 ${x(54)} 270" fill="none" stroke="${pal.main}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M${x(80)} 268 L${x(58)} 274" stroke="${pal.main}" stroke-width="2.5" stroke-linecap="round"/>`;
    }
    if (k === "rain") {
      return `${sole}<path d="M${x(76)} 228 C${x(70)} 232 ${x(68)} 248 ${x(70)} 256 L${x(92)} 256 C${x(94)} 244 ${x(92)} 230 ${x(86)} 226Z" fill="${P.g("rain")}" ${ink(1.5)}/>
        <path d="${footD(side)}" fill="${P.g("rain")}" ${ink(1.7)}/>
        <rect x="${x(87) - 11}" y="248" width="22" height="4" rx="1" fill="#fff" opacity=".55" ${ink(1.05)}/>`;
    }
    if (k === "yemeni") {
      return `${sole}<path d="${footD(side)}" fill="#d9480f" ${ink(1.7)}/>
        <path d="M${x(78)} 256 Q${x(62)} 264 ${x(56)} 272" stroke="${P.g("gold")}" stroke-width="1.7" fill="none"/>`;
    }
    return `<path d="${footD(side)}" fill="#fff" ${ink(1.7)}/>`;
  }

  function shoesSvg(kind) {
    if (!kind) return "";
    return `${shoeOne(kind, "L")}${shoeOne(kind, "R")}`;
  }

  function bagSvg(id) {
    const pal = P.pal;
    if (!id || id === "nazar") return "";
    if (id === "backpack") {
      return `<path d="M62 108 Q58 118 58 148" fill="none" stroke="#4a3428" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M86 108 Q90 118 90 148" fill="none" stroke="#4a3428" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="60" y="120" width="6" height="36" rx="2" fill="${P.g("dark")}" ${ink(1.2)}/>
        <rect x="56" y="118" width="32" height="40" rx="7" fill="${P.g("bag")}" ${ink()}/>
        <rect x="62" y="126" width="20" height="12" rx="3" fill="${P.g("light")}" ${ink(1.2)}/>
        <path d="M64 122 L80 122" stroke="#fff" stroke-width="1.6" opacity=".4"/>
        <circle cx="72" cy="148" r="3.3" fill="${P.g("gold")}" ${ink(1.1)}/>`;
    }
    if (id === "purse") {
      return `<path d="M128 108 Q162 108 158 188" fill="none" stroke="#4a3428" stroke-width="2.8" stroke-linecap="round"/>
        <rect x="138" y="176" width="28" height="22" rx="6" fill="${P.g("bag")}" ${ink()}/>
        <path d="M140 176 Q152 164 164 176" fill="${P.g("dark")}" ${ink(1.2)}/>
        <circle cx="152" cy="186" r="2.5" fill="${P.g("gold")}" ${ink(1.05)}/>`;
    }
    if (id === "tote") {
      return `<path d="M140 176 Q146 162 152 176" fill="none" stroke="#4a3428" stroke-width="3.3" stroke-linecap="round"/>
        <path d="M156 176 Q162 162 168 176" fill="none" stroke="#4a3428" stroke-width="3.3" stroke-linecap="round"/>
        <path d="M136 176 L172 176 L168 210 L140 210Z" fill="${P.g("light")}" ${ink()}/>
        <rect x="146" y="186" width="16" height="10" rx="2" fill="${P.g("bag")}" ${ink(1.2)}/>`;
    }
    if (id === "kilim") {
      return `<path d="M128 112 Q160 120 156 188" fill="none" stroke="#4a3428" stroke-width="2.8" stroke-linecap="round"/>
        <rect x="140" y="174" width="28" height="26" rx="3" fill="#c92a2a" ${ink()}/>
        <rect x="140" y="174" width="7" height="26" fill="${P.g("gold")}"/>
        <rect x="154" y="174" width="7" height="26" fill="#2f9e44"/>
        <rect x="161" y="174" width="7" height="26" fill="#1c7ed6"/>`;
    }
    if (id === "sport") {
      return `<path d="M126 168 Q150 158 174 176" fill="none" stroke="#4a3428" stroke-width="3" stroke-linecap="round"/>
        <rect x="128" y="174" width="44" height="20" rx="10" fill="${P.g("bag")}" ${ink()}/>
        <ellipse cx="130" cy="184" rx="5" ry="9" fill="${P.g("dark")}" ${ink(1.15)}/>
        <ellipse cx="170" cy="184" rx="5" ry="9" fill="${P.g("dark")}" ${ink(1.15)}/>
        <rect x="142" y="178" width="16" height="6" rx="3" fill="${P.g("light")}" ${ink(1.1)}/>`;
    }
    return "";
  }

  function nazarSvg() {
    return `<circle cx="100" cy="128" r="8.8" fill="${P.g("nazar")}" ${ink()}/>
      <circle cx="100" cy="128" r="5.5" fill="#fff"/>
      <circle cx="100" cy="128" r="3.3" fill="${P.g("nazar")}"/>
      <circle cx="100" cy="128" r="1.5" fill="#222"/>
      <circle cx="97.5" cy="125.5" r="1.5" fill="#fff" opacity=".55"/>`;
  }

  function dollArtSvg() {
    const doll = currentDoll();
    const skin = doll.skin;
    const shirt = doll.onesie;
    const hair = wornHairColor();
    const eyes = wornEyes();
    const style = wornHair();
    const wear = state.dress.wear;
    const cx = KID_HEAD.x;
    const cy = KID_HEAD.y;
    const dressed = Boolean(wear.dress);
    const bag = wear.bag;
    beginPaint(skin, hair, shirt, eyes);
    return svgWrap(
      "0 0 200 300",
      `${P.defs}<ellipse cx="100" cy="286" rx="48" ry="8" fill="#5a3228" opacity=".18"/>
      ${hairBack(style, hair, cx, cy)}
      ${bag === "backpack" ? bagSvg("backpack") : ""}
      ${kidBody(shirt, skin, dressed, true)}
      ${dressSvg(wear.dress)}
      ${handsSvg()}
      ${shoesSvg(wear.shoes)}
      ${headSvg(skin, eyes, cx, cy)}
      ${hairFront(style, hair, cx, cy)}
      ${hatSvg(wear.hat, cx, cy)}
      ${bag && bag !== "backpack" && bag !== "nazar" ? bagSvg(bag) : ""}
      ${bag === "nazar" ? nazarSvg() : ""}`,
      "doll-svg"
    );
  }

  function miniFaceSvg(doll) {
    const hx = KID_HEAD.x;
    const hy = KID_HEAD.y;
    beginPaint(doll.skin, doll.hair, doll.onesie, "#5c3317");
    return svgWrap(
      "52 8 96 92",
      `${P.defs}${hairBack(doll.hairStyle, doll.hair, hx, hy)}${headSvg(doll.skin, "#5c3317", hx, hy)}${hairFront(doll.hairStyle, doll.hair, hx, hy)}`,
      "mini-svg"
    );
  }

  function noneMark() {
    return `<circle cx="32" cy="32" r="18" fill="#fff6ea" stroke="#e9ecef" stroke-width="3"/>
      <path d="M22 22 L42 42" stroke="#faa2c1" stroke-width="4" stroke-linecap="round"/>`;
  }

  function itemPreviewHtml(cat, item) {
    const id = item.id || "none";
    const doll = currentDoll();
    const hair = wornHairColor();
    const eyes = wornEyes();
    const hx = KID_HEAD.x;
    const hy = KID_HEAD.y;
    beginPaint(doll.skin, hair, doll.onesie, eyes);
    const defs = P.defs;
    if (cat === "hair") {
      return `<span class="pv-svg-wrap">${svgWrap("32 0 136 150", `${defs}${hairBack(id, hair, hx, hy)}${headSvg(doll.skin, eyes, hx, hy)}${hairFront(id, hair, hx, hy)}`)}</span>`;
    }
    if (cat === "dress") {
      const inner =
        id === "none"
          ? `${kidBody(doll.onesie, doll.skin, false)}${handsSvg()}`
          : `${kidBody(doll.onesie, doll.skin, true)}${dressSvg(id)}${handsSvg()}`;
      return `<span class="pv-svg-wrap">${svgWrap("28 86 144 210", `${defs}${inner}`)}</span>`;
    }
    if (cat === "hat") {
      if (id === "none") return `<span class="pv-svg-wrap">${svgWrap("0 0 64 64", noneMark())}</span>`;
      return `<span class="pv-svg-wrap">${svgWrap("48 0 104 86", `${defs}${hairBack(wornHair(), hair, hx, hy)}${headSvg(doll.skin, eyes, hx, hy)}${hairFront(wornHair(), hair, hx, hy)}${hatSvg(id, hx, hy)}`)}</span>`;
    }
    if (cat === "shoes") {
      const kind = id === "none" ? "" : id;
      return `<span class="pv-svg-wrap">${svgWrap("40 230 120 60", `${defs}${kidFigure()}${shoesSvg(kind)}`)}</span>`;
    }
    if (cat === "bag") {
      if (id === "none") return `<span class="pv-svg-wrap">${svgWrap("0 0 64 64", noneMark())}</span>`;
      if (id === "nazar") return `<span class="pv-svg-wrap">${svgWrap("86 114 28 28", `${defs}${nazarSvg()}`)}</span>`;
      if (id === "backpack") return `<span class="pv-svg-wrap">${svgWrap("50 104 42 60", `${defs}${bagSvg(id)}`)}</span>`;
      if (id === "sport") return `<span class="pv-svg-wrap">${svgWrap("120 154 56 46", `${defs}${bagSvg(id)}`)}</span>`;
      return `<span class="pv-svg-wrap">${svgWrap("126 158 50 58", `${defs}${bagSvg(id)}`)}</span>`;
    }
    return "";
  }

  function dollHtml(doll, extraClass = "") {
    return `<div class="doll ${extraClass}" data-id="${doll.id}">
      ${DOLL_HTML}
    </div>`;
  }

  function renderDressBaby() {
    const doll = currentDoll();
    const box = $("dress-baby");
    if (!box) return;
    box.innerHTML = dollHtml(doll, "stage");
    const frame = box.querySelector(".doll-frame");
    if (frame) frame.innerHTML = dollArtSvg();
    const label = box.querySelector(".doll-name");
    if (label) label.textContent = dollName(doll);
  }

  function renderDressBabies() {
    $("dress-babies").innerHTML = DOLLS.map((d) => {
      const on = d.id === state.dress.babyId ? "on" : "";
      return `<button type="button" class="dress-face ${on}" data-baby="${d.id}" aria-label="${escapeHtml(
        dollName(d)
      )}">${miniFaceSvg(d)}</button>`;
    }).join("");
  }

  function renderDressCats() {
    $("dress-cats").innerHTML = DRESS_CATS.map((cat) => {
      const on = cat.id === state.dress.cat ? "on" : "";
      return `<button type="button" class="dress-tab ${on}" data-cat="${cat.id}" role="tab" aria-selected="${
        cat.id === state.dress.cat
      }"><span aria-hidden="true">${cat.emoji}</span>${cat.label}</button>`;
    }).join("");
  }

  function renderDressItems() {
    const cat = state.dress.cat;
    const current = cat === "hair" ? wornHair() : state.dress.wear[cat] || "";
    $("dress-items").innerHTML = DRESS_ITEMS[cat]
      .map((item) => {
        const on = item.id === current ? "on" : "";
        return `<button type="button" class="dress-item ${on}" data-item="${item.id}">
          ${itemPreviewHtml(cat, item)}
          <strong>${item.name}</strong>
        </button>`;
      })
      .join("");
  }

  function renderDressSwatches() {
    const row = $("dress-swatches");
    if (!row) return;
    if (state.dress.cat !== "hair") {
      row.hidden = true;
      row.innerHTML = "";
      return;
    }
    row.hidden = false;
    const hairOn = wornHairColor();
    const eyeOn = wornEyes();
    row.innerHTML = `<span class="swatch-label">Saç</span>${HAIR_COLORS.map(
      (c) =>
        `<button type="button" class="swatch ${c.id === hairOn ? "on" : ""}" data-kind="hairColor" data-swatch="${c.id}" aria-label="${c.name}" style="background:${c.id}"></button>`
    ).join("")}<span class="swatch-label">Göz</span>${EYE_COLORS.map(
      (c) =>
        `<button type="button" class="swatch ${c.id === eyeOn ? "on" : ""}" data-kind="eyes" data-swatch="${c.id}" aria-label="${c.name}" style="background:${c.id}"></button>`
    ).join("")}`;
  }

  function renderDress() {
    renderDressBaby();
    renderDressBabies();
    renderDressCats();
    renderDressSwatches();
    renderDressItems();
  }

  function showDressCheer() {
    const cheer = $("dress-cheer");
    if (!cheer) return;
    cheer.textContent = DRESS_CHEERS[Math.floor(Math.random() * DRESS_CHEERS.length)];
    cheer.hidden = false;
    window.clearTimeout(showDressCheer.timer);
    showDressCheer.timer = window.setTimeout(() => {
      cheer.hidden = true;
    }, 1400);
  }

  function wearItem(id) {
    const cat = state.dress.cat;
    const item = dressItem(cat, id);
    if (!item) return;
    if (cat === "hair") {
      state.dress.wear.hair = item.id;
    } else if (state.dress.wear[cat] === item.id) {
      state.dress.wear[cat] = "";
    } else {
      state.dress.wear[cat] = item.id;
    }
    saveDress();
    renderDressBaby();
    renderDressItems();
    if (cat === "hair" || state.dress.wear[cat]) showDressCheer();
  }

  function randomOutfit() {
    const pick = (cat) => {
      const items = DRESS_ITEMS[cat].filter((entry) => entry.id);
      return items[Math.floor(Math.random() * items.length)].id;
    };
    state.dress.wear = {
      hair: pick("hair"),
      hairColor: HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)].id,
      eyes: EYE_COLORS[Math.floor(Math.random() * EYE_COLORS.length)].id,
      dress: pick("dress"),
      hat: pick("hat"),
      shoes: pick("shoes"),
      bag: pick("bag"),
    };
    saveDress();
    renderDress();
    showDressCheer();
    playWinSound();
  }

  function startDressUp() {
    if (timeIsUp()) {
      lockPlayTime();
      return;
    }
    loadDressSave();
    renderDress();
    show("dress");
  }

  function resetPicks() {
    state.pickStep = 1;
    state.pickKind = "character";
    state.pickFrom = null;
    state.players = { p1: null, p2: null };
  }

  function assignBot() {
    const chars = CHARACTERS.filter((c) => c.id !== state.players.p1.char.id);
    const baskets = BASKETS.filter((b) => b.id !== state.players.p1.basket.id);
    const bot = emptyPlayer("p2", boardSize().cols - 1, midRow());
    bot.char = cloneChar(chars[Math.floor(Math.random() * chars.length)]);
    bot.basket = baskets[Math.floor(Math.random() * baskets.length)];
    bot.isBot = true;
    state.players.p2 = bot;
  }

  function beginPlay(vsBot) {
    if (!state.user) {
      show("login");
      return;
    }
    if (timeIsUp()) {
      lockPlayTime();
      return;
    }
    playTapSound();
    resetPicks();
    state.vsBot = vsBot;
    renderPicks();
    show("character");
  }

  function updateDiffButtons() {
    document.querySelectorAll(".diff-btn").forEach((btn) => {
      btn.classList.toggle("on", btn.dataset.diff === state.difficulty);
    });
  }

  function bind() {
    $("hub-game-toys").addEventListener("click", () => {
      if (timeIsUp()) {
        lockPlayTime();
        return;
      }
      playTapSound();
      show("home");
    });
    $("hub-game-dress").addEventListener("click", () => {
      playTapSound();
      startDressUp();
    });
    $("dress-babies").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-baby]");
      if (!btn) return;
      playTapSound();
      state.dress.babyId = btn.dataset.baby;
      saveDress();
      renderDress();
    });
    $("dress-cats").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      playTapSound();
      state.dress.cat = btn.dataset.cat;
      saveDress();
      renderDressCats();
      renderDressSwatches();
      renderDressItems();
    });
    $("dress-swatches").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-swatch]");
      if (!btn) return;
      playTapSound();
      state.dress.wear[btn.dataset.kind] = btn.dataset.swatch;
      saveDress();
      renderDressBaby();
      renderDressSwatches();
      renderDressItems();
    });
    $("dress-items").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-item]");
      if (!btn) return;
      playTapSound();
      wearItem(btn.dataset.item);
    });
    $("dress-random").addEventListener("click", () => {
      playTapSound();
      randomOutfit();
    });
    $("btn-play").addEventListener("click", () => beginPlay(false));
    $("btn-play-bot").addEventListener("click", () => beginPlay(true));
    $("btn-parent-play").addEventListener("click", openParentModal);
    $("btn-parent-lock").addEventListener("click", openParentModal);
    $("parent-ok").addEventListener("click", confirmParentModal);
    $("parent-pin-form").addEventListener("submit", submitParentPin);
    $("parent-google").addEventListener("click", confirmParentGoogle);
    $("btn-account-history").addEventListener("click", (e) => {
      e.stopPropagation();
      openStatsModal();
    });
    $("btn-parent-history").addEventListener("click", openStatsModal);
    $("stats-ok").addEventListener("click", closeStatsModal);
    $("stats-modal").addEventListener("click", (e) => {
      if (e.target.id === "stats-modal") closeStatsModal();
    });
    $("btn-account").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleAccountMenu();
    });
    $("account-times").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-limit]");
      if (!btn) return;
      e.stopPropagation();
      setParentLimit(Number(btn.dataset.limit));
    });
    $("btn-account-logout").addEventListener("click", logoutUser);
    $("account-photo").addEventListener("error", () => {
      $("account-photo").hidden = true;
      $("account-initial").hidden = false;
      $("account-initial").textContent = firstName(state.user?.name).charAt(0).toUpperCase();
    });
    document.addEventListener("click", (e) => {
      if (!$("account-wrap")?.contains(e.target)) closeAccountMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("stats-modal")?.hidden) {
        closeStatsModal();
        return;
      }
      if (!$("parent-modal")?.hidden) {
        closeParentModal();
        return;
      }
      closeAccountMenu();
    });
    $("parent-modal").addEventListener("click", (e) => {
      if (e.target.id === "parent-modal") closeParentModal();
    });
    $("parent-limits").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-limit]");
      if (!btn) return;
      setParentLimit(Number(btn.dataset.limit));
    });
    $("login-form").addEventListener("submit", (e) => {
      submitAuth(e);
    });
    $("btn-auth-mode").addEventListener("click", () => {
      setAuthMode(state.authMode === "login" ? "register" : "login");
    });
    $("btn-google").addEventListener("click", loginWithGoogle);

    document.getElementById("diff-row").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-diff]");
      if (!btn) return;
      state.difficulty = btn.dataset.diff;
      localStorage.setItem("ot-diff", state.difficulty);
      updateDiffButtons();
      playTapSound();
    });

    $("btn-back").addEventListener("click", goBack);

    const onSlot = (e) => {
      const slot = e.target.closest("[data-edit]");
      if (!slot) return;
      e.preventDefault();
      editPick(slot.dataset.edit);
    };
    $("picked-row").addEventListener("click", onSlot);
    $("room-picked").addEventListener("click", onSlot);

    $("character-grid").addEventListener("click", (e) => {
      const rename = e.target.closest("[data-rename]");
      if (rename) {
        e.preventDefault();
        e.stopPropagation();
        playTapSound();
        openNameModal(rename.dataset.rename);
        return;
      }

      const basketBtn = e.target.closest("[data-basket]");
      if (basketBtn && !basketBtn.disabled) {
        const basket = BASKETS.find((b) => b.id === basketBtn.dataset.basket);
        playTapSound();
        if (state.pickStep === 1) {
          state.players.p1.basket = basket;
          if (state.vsBot) {
            assignBot();
            state.pickFrom = null;
            renderRooms();
            show("room");
          } else if (picksComplete()) {
            state.pickFrom = null;
            renderRooms();
            show("room");
          } else {
            state.pickStep = 2;
            state.pickKind = "character";
            renderPicks();
          }
        } else {
          state.players.p2.basket = basket;
          state.pickFrom = null;
          renderRooms();
          show("room");
        }
        return;
      }

      const btn = e.target.closest("[data-character]");
      if (!btn || btn.classList.contains("taken")) return;
      const char = CHARACTERS.find((c) => c.id === btn.dataset.character);
      playTapSound();
      if (state.pickStep === 1) {
        const keepP2 = state.players.p2;
        state.players.p1 = emptyPlayer("p1", 0, midRow());
        state.players.p1.char = cloneChar(char);
        if (keepP2) state.players.p2 = keepP2;
      } else {
        const keepBot = Boolean(state.players.p2?.isBot);
        state.players.p2 = emptyPlayer("p2", boardSize().cols - 1, midRow());
        state.players.p2.char = cloneChar(char);
        state.players.p2.isBot = keepBot;
      }
      state.pickKind = "basket";
      renderPicks();
    });

    $("name-save").addEventListener("click", confirmNameModal);
    $("name-cancel").addEventListener("click", () => {
      closeNameModal();
    });
    $("name-modal").addEventListener("click", (e) => {
      if (e.target.id === "name-modal") closeNameModal();
    });
    $("name-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        confirmNameModal();
      } else if (e.key === "Escape") {
        closeNameModal();
      }
    });

    $("room-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-room]");
      if (!btn) return;
      playTapSound();
      startRoom(ROOMS.find((r) => r.id === btn.dataset.room));
    });

    document.addEventListener("click", (e) => {
      if (state.padSwiped) {
        state.padSwiped = false;
        return;
      }
      const moveBtn = e.target.closest("[data-move]");
      if (moveBtn) {
        addCommand(moveBtn.closest("[data-player]").dataset.player, moveBtn.dataset.move);
        return;
      }
      const runBtn = e.target.closest("[data-run]");
      if (runBtn) {
        runProgram(runBtn.dataset.run);
        return;
      }
      const eraseBtn = e.target.closest("[data-erase]");
      if (eraseBtn) eraseCommand(eraseBtn.dataset.erase);
    });

    $("btn-next-room").addEventListener("click", () => {
      playTapSound();
      nextRoom();
    });

    $("btn-replay").addEventListener("click", () => {
      playTapSound();
      startRoom(state.room);
    });

    $("btn-home").addEventListener("click", () => {
      resetPicks();
      state.vsBot = false;
      show("home");
    });

    $("sound-btn").addEventListener("click", toggleSound);
    $("sound-btn-play").addEventListener("click", toggleSound);

    document.addEventListener("pointerdown", (e) => {
      const pad = e.target.closest(".code-pad");
      if (!pad || state.screen !== "play") return;
      state.padSwipe = { x: e.clientX, y: e.clientY, player: pad.dataset.player };
      state.padSwiped = false;
    });
    document.addEventListener("pointerup", (e) => {
      const start = state.padSwipe;
      state.padSwipe = null;
      if (!start || state.screen !== "play") return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) < 28) return;
      const move = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
      state.padSwiped = true;
      addCommand(start.player, move);
    });
    document.addEventListener("pointercancel", () => {
      state.padSwipe = null;
    });

    document.addEventListener("keydown", (e) => {
      if (state.screen !== "play" || state.ended) return;
      if (!$("time-lock")?.hidden || document.querySelector(".name-modal:not([hidden])")) return;
      if (e.target.closest("input, textarea, [contenteditable]")) return;
      const moves = {
        ArrowUp: "up",
        ArrowLeft: "left",
        ArrowDown: "down",
        ArrowRight: "right",
      };
      const actor = state.turn;
      if (moves[e.code]) {
        e.preventDefault();
        addCommand(actor, moves[e.code]);
      } else if (e.code === "Enter") {
        e.preventDefault();
        runProgram(actor);
      } else if (e.code === "Backspace" || e.code === "Delete") {
        e.preventDefault();
        eraseCommand(actor);
      }
    });

    document.addEventListener(
      "touchmove",
      (e) => {
        if (state.screen !== "play") return;
        if (!$("time-lock")?.hidden || document.querySelector(".name-modal:not([hidden])")) return;
        if (e.target.closest("input, textarea, [contenteditable]")) return;
        e.preventDefault();
      },
      { passive: false }
    );

    const stage = $("room-stage");
    if (window.ResizeObserver && stage) {
      new ResizeObserver(() => syncCellFit()).observe(stage);
    }
    window.addEventListener("resize", syncCellFit);
    document.addEventListener("visibilitychange", () => {
      tickParent();
      saveParent();
    });
    setInterval(tickParent, 1000);

    const WHEEL_NEED = 280;
    const DRAG_NEED = 90;
    window.addEventListener(
      "wheel",
      (e) => {
        if (!canHomePull() || homePull.reloading || pullScreenScrolls()) return;
        if (e.target.closest(".account-menu") || document.querySelector(".name-modal:not([hidden])")) return;
        const dy =
          e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
        if (dy <= 0) {
          if (homePull.wheel > 0) {
            homePull.wheel = Math.max(0, homePull.wheel + dy);
            if (homePull.wheel === 0) resetHomePull();
            else showHomePull(homePull.wheel, WHEEL_NEED);
          }
          return;
        }
        e.preventDefault();
        homePull.wheel += dy;
        showHomePull(homePull.wheel, WHEEL_NEED);
        window.clearTimeout(homePull.wheelIdle);
        homePull.wheelIdle = window.setTimeout(() => {
          if (homePull.wheel >= WHEEL_NEED) reloadHome();
          else resetHomePull();
        }, 280);
        if (homePull.wheel >= WHEEL_NEED) reloadHome();
      },
      { passive: false }
    );
    document.addEventListener("pointerdown", (e) => {
      if (!canHomePull() || homePull.reloading || pullScreenScrolls()) return;
      if (document.querySelector(".name-modal:not([hidden])")) return;
      if (e.target.closest("button, a, input, .account-menu, .diff-row")) return;
      homePull.drag = { y: e.clientY, id: e.pointerId };
    });
    document.addEventListener(
      "pointermove",
      (e) => {
        if (!homePull.drag || e.pointerId !== homePull.drag.id) return;
        const dy = e.clientY - homePull.drag.y;
        if (dy <= 8) return;
        e.preventDefault();
        showHomePull(dy, DRAG_NEED);
      },
      { passive: false }
    );
    document.addEventListener("pointerup", (e) => {
      if (!homePull.drag || e.pointerId !== homePull.drag.id) return;
      const dy = e.clientY - homePull.drag.y;
      homePull.drag = null;
      if (dy >= DRAG_NEED) reloadHome();
      else resetHomePull();
    });
    document.addEventListener("pointercancel", () => {
      if (!homePull.drag) return;
      homePull.drag = null;
      resetHomePull();
    });
  }

  $("version-badge").textContent = `v${GAME_VERSION}`;
  $("hub-toys-char").innerHTML = charSvg(CHARACTERS[0], BASKETS[0]);
  updateDiffButtons();
  renderPicks();
  renderRooms();
  updateSoundButton();
  bind();
  restoreSession();
})();
