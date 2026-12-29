(() => {
  const API = "https://moon-friends.moonmcnetwork895.workers.dev/partners";
  const https = u => typeof u === "string" && /^https:\/\/\S+$/i.test(u) ? u : "";
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const before = document.getElementById("install");
  if (!before) return;
  const style = el("style", "", `
  #partners{text-align:center}
  #partners .sub{max-width:560px;margin:8px auto 30px;opacity:.72;line-height:1.6}
  #partners .list{display:flex;flex-wrap:wrap;gap:22px;justify-content:center;align-items:stretch}
  #partners article{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:12px;flex:1 1 320px;min-width:min(320px,100%);max-width:380px;padding:24px 24px 22px;border-radius:24px;color:#fff;
    border:1px solid transparent;background:linear-gradient(160deg,rgba(32,24,66,.82),rgba(14,12,30,.82)) padding-box,linear-gradient(135deg,rgba(139,92,246,.45),rgba(255,255,255,.08) 50%,rgba(245,158,11,.35)) border-box;
    -webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 12px 36px #0006;transition:transform .25s,box-shadow .25s,background .25s}
  @media(hover:hover){#partners article:hover{transform:translateY(-8px);box-shadow:0 20px 50px #7c3aed55,0 0 30px #f59e0b22;background:linear-gradient(160deg,rgba(42,30,84,.9),rgba(18,14,38,.9)) padding-box,linear-gradient(135deg,#8b5cf6,#c084fc 45%,#f59e0b) border-box}}
  #partners .top{font-size:10.5px;font-weight:700;letter-spacing:.18em;color:#fcd34d}
  #partners .ring{width:72px;height:72px;border-radius:22px;padding:2px;background:linear-gradient(135deg,#8b5cf6,#f59e0b);box-shadow:0 0 26px #8b5cf666}
  #partners .ring>*{width:100%;height:100%;border-radius:20px;object-fit:cover;background:#100d22;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800}
  #partners h3{margin:4px 0 0;font-size:20px}
  #partners .pill{font-size:12px;font-weight:600;color:#ddd6fe;background:#8b5cf626;border:1px solid #a78bfa66;border-radius:99px;padding:4px 14px;box-shadow:0 0 14px #8b5cf640}
  #partners button.pill{font-family:inherit;cursor:pointer}
  #partners p{margin:0;font-size:13.5px;line-height:1.55;opacity:.78}
  #partners .go{margin-top:auto;align-self:stretch;padding:11px 16px;border-radius:14px;font-weight:700;text-decoration:none;color:#1a1036;background:linear-gradient(135deg,#fde68a,#f59e0b)}
  #partners .go:hover{filter:brightness(1.08)}
  @media(prefers-reduced-motion:reduce){#partners article{transition:none}@media(hover:hover){#partners article:hover{transform:none}}}`);
  document.head.append(style);
  const section = el("section"); section.id = "partners";
  const grid = el("div", "list");
  section.append(el("h2", "", "Official Partners"), el("p", "sub", "Trusted infrastructure and community partners powering the MoonMC ecosystem."), grid);
  before.before(section);
  const about = { "404 store": "Fast, low-ping VPN services & digital solutions for gamers." };
  const key = n => String(n).replace(/\u2122/g, "").trim().toLowerCase();
  const card = p => {
    const c = el("article"), ring = el("div", "ring"), letter = el("span", "", p.name.charAt(0));
    if (https(p.image) || p.image === auroraLogo) {
      const img = el("img"); img.src = p.image; img.alt = p.name + " logo"; img.loading = "lazy";
      img.onerror = () => img.replaceWith(letter); ring.append(img);
    } else ring.append(letter);
    c.append(el("span", "top", "\u2726 OFFICIAL PARTNER"), ring, el("h3", "", p.name));
    if (p.tag && key(p.tag) !== "official partner") c.append(el("span", "pill", p.tag));
    c.append(el("p", "", p.description || about[key(p.name)] || "An official partner of Moon Client and the MoonMC community."));
    if (/aurora/i.test(p.name)) c.append(el("span", "pill", "30% OFF \u00b7 Code: Moon2026"));
    if (/404/.test(p.name)) {
      const code = el("button", "pill copycode", "15% OFF \u00b7 Code: MoonMc404 \u{1F4CB}"); code.type = "button";
      code.onclick = async () => {
        try { await navigator.clipboard.writeText("MoonMc404"); code.textContent = "\u2713 Code copied!"; } catch { code.textContent = "Code: MoonMc404"; return; }
        setTimeout(() => { code.textContent = "15% OFF \u00b7 Code: MoonMc404 \u{1F4CB}"; }, 2000);
      };
      c.append(el("p", "", "Founder: KEVIN $$"), code);
    }
    const link = /404/.test(p.name) ? "https://discord.gg/vyQhcgBbHm" : https(p.link);
    if (link) {
      const a = el("a", "go", /discord\.(gg|com)|\/\/discord\./i.test(link) ? "Join Discord \u2197" : "Visit Website \u2197");
      a.href = link; a.target = "_blank"; a.rel = "noopener noreferrer"; c.append(a);
    }
    return c;
  };
  const show = items => grid.replaceChildren(...items.map(card));
  const auroraLogo = "aurora-logo.png";
  const fixed = [{ name: "Aurora Cloud\u2122", tag: "Cloud & Game Hosting", description: "High-performance cloud & Minecraft server hosting powering MoonMC Network.", image: auroraLogo, link: "https://discord.gg/fKkbkdU8kx" }, { name: "404 Store", tag: "VPN & Digital Store", link: "https://discord.gg/vyQhcgBbHm" }];
  show(fixed);
  fetch(API).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => {
    const items = (d.items || []).filter(p => p && p.name);
    const have = new Set(items.map(p => key(p.name)));
    show([...fixed.filter(p => !have.has(key(p.name))), ...items]);
  }).catch(() => {});
})();
