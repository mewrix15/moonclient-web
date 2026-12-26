// Release info, server status, v1.1.4 features (shown only once released), showcases.
(() => {
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const card = (title, text) => { const c = el("article", "card"); c.append(el("h3", "", title), el("p", "", text)); return c; };
  document.head.append(el("style", "", `
  .trust{margin-top:12px;font-size:12px;color:var(--dim);overflow-wrap:anywhere}.trust b{color:#4ade80}
  #motd{color:var(--dim);white-space:pre-wrap;margin-top:6px}#stat.on{color:#4ade80}#stat.off{color:#f87171}
  .duo{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:16px}
  .fps label{display:flex;justify-content:space-between;gap:10px;margin-top:10px}.fps input{width:90px;background:#0006;border:1px solid var(--line);border-radius:8px;color:#fff;padding:6px 10px;font:inherit}
  .meter{height:12px;border-radius:99px;background:#ffffff12;margin-top:8px;overflow:hidden}.meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7c3aed,#38bdf8);transition:width .4s}
  .hud{position:relative;height:170px;border-radius:12px;background:linear-gradient(#1d3b6e,#0f2a1d);margin-top:12px}
  .hud span{position:absolute;background:#000a;border-radius:6px;padding:3px 9px;font-size:12px}
  .hud-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.hud-btns button{background:#ffffff0d;border:1px solid var(--line);border-radius:99px;padding:5px 14px}.hud-btns [aria-pressed=true]{background:var(--vio)}
  .packs{list-style:none}.packs li{display:flex;align-items:center;gap:10px;margin-top:10px}.packs img{width:36px;height:36px;border-radius:8px}
  #notes ul{padding-left:20px;color:var(--dim)}`));

  /* showcases */
  const duo = el("div", "duo");
  const fps = card("Vanilla vs Moon Client", "Press F3 in both, type your FPS and compare on your own PC.");
  fps.classList.add("fps");
  const inputs = ["Vanilla FPS", "Moon Client FPS"].map((name) => {
    const label = el("label", "", name), input = el("input"), meter = el("div", "meter");
    input.type = "number"; input.min = "1"; input.max = "9999"; meter.append(el("i"));
    label.append(input); fps.append(label, meter);
    return { input, bar: meter.firstChild };
  });
  const result = el("p", "", "");
  fps.append(result);
  inputs.forEach((x) => (x.input.oninput = () => {
    const [a, b] = inputs.map((y) => Math.max(0, Number(y.input.value) || 0)), top = Math.max(a, b, 1);
    inputs[0].bar.style.width = (a / top) * 100 + "%"; inputs[1].bar.style.width = (b / top) * 100 + "%";
    result.textContent = a && b ? (b >= a ? "+" : "") + Math.round((b / a - 1) * 100) + "% on your PC" : "";
  }));
  const hud = card("HUD Studio", "Choose what shows on your screen. (Illustration)");
  const screen = el("div", "hud"), buttons = el("div", "hud-btns");
  [["FPS", "FPS: your live rate", "left:10px;top:10px"], ["Keystrokes", "W  A  S  D", "left:10px;bottom:10px"], ["CPS", "CPS counter", "right:10px;top:10px"]].forEach(([name, text, pos]) => {
    const tag = el("span", "", text), b = el("button", "", name);
    tag.style.cssText = pos; b.type = "button"; b.setAttribute("aria-pressed", "true");
    b.onclick = () => { tag.hidden = !tag.hidden; b.setAttribute("aria-pressed", String(!tag.hidden)); };
    screen.append(tag); buttons.append(b);
  });
  hud.append(screen, buttons);
  duo.append(fps, hud);
  $("#preview").append(duo);

  /* server status */
  const stat = $("#stat"), motd = el("p"); motd.id = "motd"; stat.after(motd);
  const status = () => {
    if (document.hidden) return;
    fetch("https://api.mcsrvstat.us/3/mc.moonmc.lk", { cache: "no-store" }).then((r) => r.json()).then((d) => {
      stat.className = d.online ? "on" : "off";
      stat.textContent = d.online ? "🟢 Online" + (d.players ? " · " + d.players.online + " / " + d.players.max + " Players Online" : "") : "🔴 Offline";
      motd.textContent = d.online && d.motd ? (d.motd.clean || []).map((l) => l.trim()).join("\n") : "";
    }).catch(() => { stat.textContent = "Status unavailable"; });
  };
  status(); setInterval(status, 60000);

  /* releases: version, size, downloads; 1.1.4 content appears when 1.1.4 is really out */
  const newer = (tag) => { const [a, b, c] = tag.replace(/^v/, "").split(".").map(Number); return a > 1 || (a === 1 && (b > 1 || (b === 1 && c >= 4))); };
  let revealed = false;
  function reveal() {
    if (revealed) return; revealed = true;
    const bento = $("#features .bento");
    bento.append(
      card("Built-in Modpack Browser", "Find Modrinth modpacks and install them in one click."),
      card("Shared Base Files", "Loader installs reuse the game files you already have, saving data."),
      card("Repair & Crash Helper", "Repair damaged game files and get help after a crash."),
      card("සිංහල / English", "Use the launcher in the language you like."));
    const notes = el("section"); notes.id = "notes";
    const box = el("div", "card"), list = el("ul");
    ["Modpack browser with exact download size and Cancel", "Shared base files for loader installs", "Repair game files and crash helper",
      "Download progress with time estimate", "Bug report with a preview before sending", "Better Sinhala / English support"].forEach((t) => list.append(el("li", "", t)));
    box.append(list); notes.append(el("h2", "", "Latest Patch Notes (v1.1.4)"), box);
    $("#features").after(notes);
    const packs = card("Modpacks Browser", "Popular modpacks on Modrinth right now:"), ul = el("ul", "packs");
    packs.append(ul); duo.append(packs);
    fetch('https://api.modrinth.com/v2/search?limit=4&index=downloads&facets=[["project_type:modpack"]]').then((r) => r.json()).then((d) => (d.hits || []).forEach((h) => {
      const li = el("li");
      if (/^https:\/\//.test(h.icon_url || "")) { const img = el("img"); img.src = h.icon_url; img.alt = ""; li.append(img); }
      li.append(el("span", "", h.title)); ul.append(li);
    })).catch(() => packs.remove());
  }

  const tags = $(".row.tags"), trust = el("p", "trust");
  tags.after(trust);
  function show(info) {
    const spans = tags.querySelectorAll("span");
    spans[0].textContent = info.tag;
    spans[2].textContent = info.mb + " MB";
    if (info.total) { const s = tags.querySelector(".dl") || tags.appendChild(el("span", "dl")); s.textContent = info.total.toLocaleString("en-US") + " downloads"; }
    trust.replaceChildren(el("b", "", "✔ Official download"), document.createTextNode(info.sha ? " · SHA-256: " + info.sha : ""));
    if (newer(info.tag)) reveal();
  }
  show({ tag: "v1.1.3", mb: 136, total: 0, sha: "" });
  const KEY = "moon-release";
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old) show(old); } catch {}
  fetch("https://api.github.com/repos/mewrix15/moon-news/releases?per_page=100").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((all) => {
    const live = all.filter((r) => !r.draft && !r.prerelease);
    const exe = (r) => r.assets.find((a) => a.name === "MoonClient-Setup.exe");
    const last = live.find((r) => exe(r));
    if (!last) return;
    const a = exe(last);
    const info = { tag: last.tag_name, mb: Math.round(a.size / 1048576), total: live.reduce((n, r) => n + (exe(r) ? exe(r).download_count : 0), 0), sha: (a.digest || "").replace("sha256:", "") };
    show(info);
    try { localStorage.setItem(KEY, JSON.stringify(info)); } catch {}
  }).catch(() => {});
})();
