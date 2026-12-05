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
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn("Could not save Cork7 community progress.", error);
    }
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  let pow = Number(localStorage.getItem(POW_KEY));
  if (!Number.isFinite(pow) || pow < 0) pow = 0;
  let owned = readJSON(OWNED_KEY, []);
  if (!Array.isArray(owned)) owned = [];

  function awardDaily() {
    const day = today();
    if (localStorage.getItem(DAILY_KEY) === day) return false;
    localStorage.setItem(DAILY_KEY, day);
    pow += DAILY_REWARD;
    localStorage.setItem(POW_KEY, String(pow));
    return true;
  }

  const styles = document.createElement("style");
  styles.textContent = `
    .c7-community-daily{position:fixed;right:14px;bottom:14px;z-index:9000;display:flex;align-items:center;gap:9px;border:1px solid #ffffff29;border-radius:12px;padding:9px 11px;background:#17191de8;color:#f7f8fb;font:700 12px/1.2 var(--pk-font);box-shadow:0 10px 30px #0007;backdrop-filter:blur(10px)}
    .c7-community-daily button{border:0;border-radius:8px;padding:7px 9px;background:#ffb05f;color:#171311;font:800 11px var(--pk-font);cursor:pointer}
    .c7-community-section{margin:18px 0 8px;padding:16px;border:1px solid #ffffff20;border-radius:16px;background:#17191d;color:#f6f7fb;font-family:var(--pk-font)}
    .c7-community-section header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
    .c7-community-section h2{margin:0;font-size:18px}
    .c7-community-section header span{color:#bfc5d2;font-size:12px}
    .c7-community-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
    .c7-cosmetic{display:flex;flex-direction:column;gap:8px;min-width:0;border:1px solid #ffffff16;border-radius:12px;padding:10px;background:#22252b}
    .c7-cosmetic-preview{height:74px;border-radius:8px;background:var(--c7-preview);box-shadow:inset 0 -18px 24px #0003}
    .c7-cosmetic b{font-size:13px}.c7-cosmetic small{color:#bfc5d2}
    .c7-cosmetic button{height:34px;border:0;border-radius:8px;background:#ffb05f;color:#171311;font:800 11px var(--pk-font);cursor:pointer}
    .c7-cosmetic button[aria-pressed="true"]{background:#72dfb2}
    .c7-community-notice{margin:10px 0 0;color:#bfc5d2;font-size:11px}
  `;
  document.head.appendChild(styles);

  const awarded = awardDaily();
  if (awarded) {
    const notice = document.createElement("div");
    notice.className = "c7-community-daily";
    notice.innerHTML = `<span>Daily reward: <b>+${DAILY_REWARD} POW</b></span><button type="button">Nice!</button>`;
    notice.querySelector("button").addEventListener("click", () => notice.remove());
    document.body.appendChild(notice);
  }

  function findShopPane() {
    const shopTab = [...document.querySelectorAll("button")].find((button) =>
      button.textContent.trim() === "Shop" &&
      (button.getAttribute("aria-current") === "page" || button.getAttribute("aria-current") === "true")
    );
    if (!shopTab) return null;
    return document.querySelector(".bc-tab-shop") || document.querySelector(".bc-lobby-content");
  }

  function renderSection() {
    const pane = findShopPane();
    if (!pane || document.querySelector(".c7-community-section")) return;

    const section = document.createElement("section");
    section.className = "c7-community-section";
    section.setAttribute("aria-label", "CORK7 original cosmetics");
    section.innerHTML = `<header><h2>CORK7 Originals</h2><span><b class="c7-pow-balance">${pow}</b> POW</span></header><div class="c7-community-grid"></div><p class="c7-community-notice">Four limited-style cosmetics made for Cork7. ${DAILY_REWARD} POW is added once per UTC day when you play.</p>`;
    const grid = section.querySelector(".c7-community-grid");

    for (const item of cosmetics) {
      const card = document.createElement("article");
      card.className = "c7-cosmetic";
      const gradient = `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]} 55%, ${item.colors[2]})`;
      card.style.setProperty("--c7-preview", gradient);
      const selected = localStorage.getItem(SELECTED_KEY) === item.id;
      const isOwned = owned.includes(item.id);
      card.innerHTML = `<div class="c7-cosmetic-preview"></div><b>${item.name}</b><small>${item.type}${isOwned ? " · Owned" : ` · ${item.price} POW`}</small><button type="button">${selected ? "Equipped" : isOwned ? "Equip" : "Buy"}</button>`;
      const button = card.querySelector("button");
      button.setAttribute("aria-pressed", String(selected));
      button.addEventListener("click", () => {
        if (!owned.includes(item.id)) {
          if (pow < item.price) {
            button.textContent = `${item.price - pow} more POW needed`;
            return;
          }
          pow -= item.price;
          owned.push(item.id);
          localStorage.setItem(POW_KEY, String(pow));
          writeJSON(OWNED_KEY, owned);
          card.querySelector("small").textContent = `${item.type} · Owned`;
        }
        localStorage.setItem(SELECTED_KEY, item.id);
        document.querySelectorAll(".c7-cosmetic button").forEach((candidate) => {
          candidate.setAttribute("aria-pressed", "false");
          if (owned.includes(candidate.closest(".c7-cosmetic").dataset.id)) candidate.textContent = "Equip";
        });
        button.setAttribute("aria-pressed", "true");
        button.textContent = "Equipped";
        section.querySelector(".c7-pow-balance").textContent = pow;
      });
      card.dataset.id = item.id;
      grid.appendChild(card);
    }

    pane.prepend(section);
  }

  new MutationObserver(() => {
    if (document.querySelector(".c7-community-section")) return;
    renderSection();
  }).observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener("load", renderSection);
  renderSection();
})();
