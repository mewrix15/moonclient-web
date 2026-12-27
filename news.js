(() => {
  const API = "https://moon-friends.moonmcnetwork895.workers.dev/news";
  const KEY = "moon-news-v1";
  const CATS = ["All", "Updates", "Events", "MoonMC"];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const https = u => typeof u === "string" && /^https:\/\//i.test(u) ? u : "";
  const category = i => CATS.slice(1).includes(i.category) ? i.category
    : /event|giveaway|tournament/i.test(i.title) ? "Events"
    : /moonmc|server|smp/i.test(i.title) ? "MoonMC" : "Updates";
  const date = i => i.createdAt ? new Date(i.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

  const style = el("style", "", `
  #news .pills{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:0 0 20px}
  #news .pills button{background:#ffffff0d;border:1px solid var(--line);color:var(--dim);border-radius:99px;padding:8px 16px;cursor:pointer;font:inherit}
  #news .pills button[aria-pressed=true]{background:var(--vio);color:#fff}
  #news .grid-news{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))}
  #news .item{display:flex;flex-direction:column;gap:8px;text-align:left;padding:0 0 14px;overflow:hidden;background:#ffffff0a;border:1px solid var(--line);border-radius:16px;color:inherit;font:inherit;cursor:pointer;transition:transform .2s}
  #news .item:hover{transform:translateY(-4px)}
  #news img{width:100%;aspect-ratio:16/9;object-fit:cover}
  #news .item b,#news .item span{padding:0 14px}
  #news small,#news .item span{color:var(--dim)}
  #news-modal{position:fixed;inset:0;margin:auto;height:fit-content;width:min(640px,92vw);max-height:85vh;padding:0;border:1px solid var(--line);border-radius:20px;background:#12101fd9;backdrop-filter:blur(18px);color:#fff}
  #news-modal::backdrop{background:#000a;backdrop-filter:blur(4px)}
  #news-modal img{width:100%;max-height:42vh;object-fit:contain;display:block}
  #news-modal .actions{flex-direction:row;justify-content:flex-end;gap:10px;padding:0}
  #news-modal .btn{padding:8px 18px;font-size:13px}
  #news-modal div{padding:20px;display:flex;flex-direction:column;gap:12px}
  #news-modal p{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}`);
  document.head.append(style);

  const section = el("section"); section.id = "news";
  const pills = el("div", "pills"), grid = el("div", "grid-news"), modal = el("dialog"); modal.id = "news-modal";
  section.append(el("h2", "", "Latest News & Patch Notes"), pills, grid);
  const before = document.getElementById("server");
  if (!before) return;
  before.before(section);
  document.body.append(modal);
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });

  let items = [], active = "All";
  const cover = i => { if (!https(i.image)) return null; const img = el("img"); img.src = i.image; img.alt = ""; img.loading = "lazy"; return img; };

  function open(i) {
    const body = el("div");
    body.append(el("small", "", `${category(i)} • ${date(i)}`), el("h3", "", i.title), el("p", "", i.description));
    const actions = el("div", "actions");
    if (https(i.link)) { const a = el("a", "btn", "Open link"); a.href = i.link; a.target = "_blank"; a.rel = "noopener noreferrer"; actions.append(a); }
    const close = el("button", "btn", "Close"); close.onclick = () => modal.close(); actions.append(close); body.append(actions);
    modal.replaceChildren(...[cover(i), body].filter(Boolean));
    modal.showModal();
  }

  function render() {
    pills.replaceChildren(...CATS.map(c => { const b = el("button", "", c); b.type = "button"; b.setAttribute("aria-pressed", c === active); b.onclick = () => { active = c; render(); }; return b; }));
    const list = items.filter(i => active === "All" || category(i) === active);
    grid.replaceChildren(...list.map(i => {
      const card = el("button", "item"); card.type = "button"; card.onclick = () => open(i);
      card.append(...[cover(i), el("b", "", i.title), el("span", "", `${category(i)} • ${date(i)}`)].filter(Boolean));
      return card;
    }));
    if (!list.length) grid.append(el("p", "", "No news yet."));
  }

  function use(list) {
    items = list.filter(i => i && i.published !== false && typeof i.title === "string")
      .sort((a, b) => (b.pinned === true) - (a.pinned === true) || (b.createdAt || 0) - (a.createdAt || 0));
    render();
  }

  try { use(JSON.parse(localStorage.getItem(KEY)) || []); } catch { render(); }
  fetch(API).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => {
    if (!Array.isArray(d.items)) return;
    use(d.items);
    try { localStorage.setItem(KEY, JSON.stringify(d.items)); } catch {}
  }).catch(() => {});
})();
