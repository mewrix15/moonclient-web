(() => {
  const API = "https://moon-friends.moonmcnetwork895.workers.dev/partners";
  const https = u => typeof u === "string" && /^https:\/\/\S+$/i.test(u) ? u : "";
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const before = document.getElementById("install");
  if (!before) return;
  const style = el("style", "", `
  #partners{text-align:center}
  #partners .list{display:flex;flex-wrap:wrap;gap:18px;justify-content:center}
  #partners .list>*{display:flex;flex-direction:column;align-items:center;gap:10px;width:220px;padding:26px 18px;border-radius:20px;text-decoration:none;color:#fff;
    border:1px solid transparent;background:linear-gradient(#100d22,#100d22) padding-box,linear-gradient(135deg,#8b5cf6,#38bdf8 60%,#f59e0b) border-box;transition:transform .2s,box-shadow .2s}
  #partners .list>a:hover{transform:translateY(-6px);box-shadow:0 14px 40px #7c3aed66}
  #partners img{width:84px;height:84px;border-radius:18px;object-fit:contain;background:#ffffff0a}
  #partners small{color:var(--s);border:1px solid var(--line);border-radius:99px;padding:3px 12px}
  @media(prefers-reduced-motion:reduce){#partners a{transition:none}}`);
  document.head.append(style);
  const section = el("section"); section.id = "partners"; section.hidden = true;
  const grid = el("div", "list");
  section.append(el("h2", "", "Official Partners"), grid);
  before.before(section);
  const show = (items) => {
    grid.replaceChildren(...items.map(p => {
      const link = https(p.link), a = el(link ? "a" : "div");
      if (link) { a.href = link; a.target = "_blank"; a.rel = "noopener noreferrer"; }
      if (https(p.image)) { const img = el("img"); img.src = p.image; img.alt = ""; img.loading = "lazy"; a.append(img); }
      a.append(el("b", "", p.name), el("small", "", p.tag || "Partner"));
      return a;
    }));
    section.hidden = !items.length;
  };
  // Shown until partners are added from the launcher (News > Partners)
  const fallback = [{ name: "Aurora Cloud\u2122", tag: "Official Partner" }];
  show(fallback);
  fetch(API).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => {
    const items = (d.items || []).filter(p => p && p.name && https(p.link));
    if (items.length) show(items);
  }).catch(() => {});
})();
