(() => {
  const POW_KEY = "cork7-community-pow";
  const DAILY_KEY = "cork7-community-daily";
  const OWNED_KEY = "cork7-community-owned";
  const SELECTED_KEY = "cork7-community-selected";
  const DAILY_REWARD = 50;
  const cosmetics = [
    { id: "snowline-fade", name: "Snowline Fade", type: "Jacket", price: 600, colors: ["#dff6ff", "#72d4ff", "#234a78"] },
    { id: "citrus-comet", name: "Citrus Comet", type: "Goggles", price: 400, colors: ["#fff06a", "#ff9f43", "#5d2f91"] },
    { id: "night-shift", name: "Night Shift", type: "Helmet", price: 800, colors: ["#17192b", "#6674ff", "#b3ffdf"] },
    { id: "glacier-drift", name: "Glacier Drift", type: "Skis", price: 1000, colors: ["#e8fbff", "#78e5d5", "#2d5b78"] },
  ];

  function readJSON(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  let pow = Number(localStorage.getItem(POW_KEY));
  if (!Number.isFinite(pow) || pow < 0) pow = 0;
  let owned = readJSON(OWNED_KEY, []);
  if (!Array.isArray(owned)) owned = [];

  if (localStorage.getItem(DAILY_KEY) !== today()) {
    localStorage.setItem(DAILY_KEY, today());
    pow += DAILY_REWARD;
    localStorage.setItem(POW_KEY, String(pow));
  }

  const styles = document.createElement("style");
  styles.textContent = `
    .c7-community-launch{position:fixed;right:14px;bottom:14px;z-index:9000;height:38px;border:1px solid #ffffff29;border-radius:19px;padding:0 12px;background:#17191df2;color:#f7f8fb;font:800 11px var(--pk-font);box-shadow:0 8px 24px #0007;cursor:pointer}
    .c7-community-modal{position:fixed;right:14px;bottom:60px;z-index:9001;width:min(390px,calc(100vw - 28px));max-height:min(620px,calc(100dvh - 90px));overflow-y:auto;border:1px solid #ffffff29;border-radius:16px;padding:14px;background:#17191df9;color:#f6f7fb;font-family:var(--pk-font);box-shadow:0 18px 50px #000b;backdrop-filter:blur(14px);box-sizing:border-box}
    .c7-community-modal[hidden]{display:none!important}
    .c7-community-modal header{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .c7-community-modal h2{margin:0;font-size:17px}
    .c7-community-close{width:32px;height:32px;border:0;border-radius:50%;background:#2b2d33;color:#fff;font-size:18px;cursor:pointer}
    .c7-community-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
    .c7-cosmetic{display:flex;flex-direction:column;gap:7px;border:1px solid #ffffff16;border-radius:11px;padding:8px;background:#22252b;min-width:0}
    .c7-cosmetic-preview{height:64px;border-radius:8px;background:var(--c7-preview)}
    .c7-cosmetic b{font-size:12px}.c7-cosmetic small{color:#bfc5d2;font-size:10px}
    .c7-cosmetic button{height:32px;border:0;border-radius:7px;background:#ffb05f;color:#171311;font:800 10px var(--pk-font);cursor:pointer}
    .c7-cosmetic button[aria-pressed="true"]{background:#72dfb2}
    .c7-community-notice{margin:10px 0 0;color:#bfc5d2;font-size:10px}
  `;
  document.head.appendChild(styles);

  const launch = document.createElement("button");
  launch.type = "button";
  launch.className = "c7-community-launch";
  launch.textContent = `CORK7 Originals · ${pow} POW`;

  const modal = document.createElement("section");
  modal.className = "c7-community-modal";
  modal.hidden = true;
  modal.setAttribute("aria-label", "CORK7 original cosmetics");
  modal.innerHTML = `<header><h2>CORK7 Originals</h2><button class="c7-community-close" type="button" aria-label="Close cosmetics">×</button></header><div class="c7-community-grid"></div><p class="c7-community-notice">${DAILY_REWARD} POW is added once per UTC day. Cosmetics are saved on this device.</p>`;

  launch.addEventListener("click", () => {
    modal.hidden = !modal.hidden;
    launch.setAttribute("aria-expanded", String(!modal.hidden));
  });
  modal.querySelector(".c7-community-close").addEventListener("click", () => {
    modal.hidden = true;
    launch.setAttribute("aria-expanded", "false");
  });
  launch.setAttribute("aria-expanded", "false");

  const grid = modal.querySelector(".c7-community-grid");
  for (const item of cosmetics) {
    const card = document.createElement("article");
    card.className = "c7-cosmetic";
    card.dataset.id = item.id;
    card.style.setProperty("--c7-preview", `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]} 55%, ${item.colors[2]})`);
    const isOwned = owned.includes(item.id);
    const selected = localStorage.getItem(SELECTED_KEY) === item.id;
    card.innerHTML = `<div class="c7-cosmetic-preview"></div><b>${item.name}</b><small>${item.type}${isOwned ? " · Owned" : ` · ${item.price} POW`}</small><button type="button">${selected ? "Equipped" : isOwned ? "Equip" : "Buy"}</button>`;
    const button = card.querySelector("button");
    button.setAttribute("aria-pressed", String(selected));
    button.addEventListener("click", () => {
      if (!owned.includes(item.id)) {
        if (pow < item.price) {
          button.textContent = `${item.price - pow} more POW`;
          return;
        }
        pow -= item.price;
        owned.push(item.id);
        localStorage.setItem(POW_KEY, String(pow));
        localStorage.setItem(OWNED_KEY, JSON.stringify(owned));
        card.querySelector("small").textContent = `${item.type} · Owned`;
      }
      localStorage.setItem(SELECTED_KEY, item.id);
      for (const other of grid.querySelectorAll(".c7-cosmetic")) {
        const otherButton = other.querySelector("button");
        const otherId = other.dataset.id;
        otherButton.setAttribute("aria-pressed", "false");
        otherButton.textContent = owned.includes(otherId) ? "Equip" : "Buy";
      }
      button.setAttribute("aria-pressed", "true");
      button.textContent = "Equipped";
      launch.textContent = `CORK7 Originals · ${pow} POW`;
    });
    grid.appendChild(card);
  }

  document.body.append(launch, modal);

  document.addEventListener("error", (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.c7Fallback) return;
    image.dataset.c7Fallback = "true";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="12" fill="#25282f"/><circle cx="32" cy="32" r="15" fill="#6674ff"/><path d="M32 21l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/></svg>`;
    image.src = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }, true);
})();
