// Release info, server status, v1.1.4 features (shown only once released), showcases.
(() => {
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const card = (title, text) => { const c = el("article", "card"); c.append(el("h3", "", title), el("p", "", text)); return c; };
  document.head.append(el("style", "", `
  #motd{color:var(--dim);white-space:pre-wrap;margin-top:6px}#stat.on{color:#4ade80}#stat.off{color:#f87171}
  .duo{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:16px}
  .fps label{display:flex;justify-content:space-between;gap:10px;margin-top:10px}.fps input{width:90px;background:#0006;border:1px solid var(--line);border-radius:8px;color:#fff;padding:6px 10px;font:inherit}
  .meter{height:12px;border-radius:99px;background:#ffffff12;margin-top:8px;overflow:hidden}.meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7c3aed,#38bdf8);transition:width .4s}
  .hud{position:relative;height:170px;border-radius:12px;background:linear-gradient(#1d3b6e,#0f2a1d);margin-top:12px}
  .hud span{position:absolute;background:#000a;border-radius:6px;padding:3px 9px;font-size:12px}
  .hud-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.hud-btns button{background:#ffffff0d;border:1px solid var(--line);border-radius:99px;padding:5px 14px}.hud-btns [aria-pressed=true]{background:var(--vio)}
  .packs{list-style:none}.packs li{display:flex;align-items:center;gap:10px;margin-top:10px}.packs img{width:36px;height:36px;border-radius:8px}
  .soon{color:var(--dim)}.fps input[type=range]{width:100%;margin-top:6px;accent-color:#8b5cf6}
  #notes ul{padding-left:20px;color:var(--dim)}`));

  /* preview tabs: FPS comparison (visitor's own numbers) and HUD illustration */
  const pane = (name) => $('[data-p="' + name + '"]');
  const fps = el("div", "fps");
  fps.append(el("p", "", "Press F3 in both games, then type your own FPS."));
  const inputs = [["Vanilla MC", 60], ["Moon Client", 185]].map(([name, example]) => {
    const label = el("label", "", name), input = el("input"), meter = el("div", "meter");
    input.type = "number"; input.min = "1"; input.max = "9999"; input.placeholder = String(example);
    meter.append(el("i")); label.append(input); fps.append(label, meter);
    return { input, example, bar: meter.firstChild };
  });
  const result = el("p", "", "");
  fps.append(result);
  const compare = () => {
    const untouched = inputs.every((x) => !x.input.value);
    const [a, b] = inputs.map((x) => (untouched ? x.example : Math.max(0, Number(x.input.value) || 0))), top = Math.max(a, b, 1);
    inputs[0].bar.style.width = (a / top) * 100 + "%"; inputs[1].bar.style.width = (b / top) * 100 + "%";
    const gain = a && b && b >= a ? "+" + Math.round((b / a - 1) * 100) + "%" : "";
    result.textContent = !gain ? "Enter your in-game FPS to compare" : untouched ? "Example only: " + gain + " FPS boost (not a measured result)" : gain + " on your PC";
  };
  inputs.forEach((x) => (x.input.oninput = compare));
  compare();
  pane("FPS Boost").append(fps);
  const screen = el("div", "hud"), buttons = el("div", "hud-btns");
  [["FPS", "FPS: your live rate", "left:10px;top:10px"], ["Keystrokes", "W  A  S  D", "left:10px;bottom:10px"], ["CPS", "CPS counter", "right:10px;top:10px"]].forEach(([name, text, pos]) => {
    const tag = el("span", "", text), b = el("button", "", name);
    tag.style.cssText = pos; b.type = "button"; b.setAttribute("aria-pressed", "true");
    b.onclick = () => { tag.hidden = !tag.hidden; b.setAttribute("aria-pressed", String(!tag.hidden)); };
    screen.append(tag); buttons.append(b);
  });
  pane("HUD Studio").append(el("h3", "", "HUD Studio"), el("p", "", "Choose what shows on your screen. (Illustration)"), screen, buttons);
  const ul = el("ul", "packs");
  pane("Modpacks").append(ul);
  let packsLoaded = false;
  document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => {
    if (packsLoaded || b.textContent !== "Modpacks") return;
    packsLoaded = true;
    fetch('https://api.modrinth.com/v2/search?limit=4&index=downloads&facets=[["project_type:modpack"]]').then((r) => r.json()).then((d) => (d.hits || []).forEach((h) => {
      const li = el("li");
      if (/^https:\/\//.test(h.icon_url || "")) { const img = el("img"); img.src = h.icon_url; img.alt = ""; li.append(img); }
      li.append(el("span", "", h.title)); ul.append(li);
    })).catch(() => { packsLoaded = false; });
  }));

  /* 1.1.4 features are listed now, tagged until the release is out */
  const soon = [["Modpack Browser", "Find Modrinth modpacks and install them in one click."],
    ["Shared Base Files (Data-Saver)", "Loader installs reuse the game files you already have."],
    ["Crash Helper & Auto-Repair", "Repair damaged game files and get help after a crash."],
    ["\u0DC3\u0DD2\u0D82\u0DC4\u0DBD / English UI", "Use the launcher in the language you like."]].map(([title, text]) => {
      const c = card(title, text); c.append(el("small", "soon", "Coming in v1.1.4")); $("#features .bento").append(c); return c;
    });

  /* server status */
  const stat = $("#stat"), motd = el("p"); motd.id = "motd"; stat.after(motd);
  const status = () => {
    fetch("https://api.mcsrvstat.us/3/mc.moonmc.lk", { cache: "no-store", signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => {
      $("#dot")?.remove();
      stat.className = d.online ? "on" : "off";
      stat.textContent = d.online ? "\u{1F7E2} Online" + (d.players ? " \u2022 " + d.players.online + " / " + d.players.max + " Players Online" : "") : "\u{1F534} Offline";
      motd.textContent = d.online && d.motd ? (d.motd.clean || []).map((l) => l.trim()).join("\n") : "";
    }).catch(() => { $("#dot")?.remove(); stat.className = ""; stat.textContent = "Status unavailable right now"; motd.textContent = ""; });
  };
  status(); setInterval(() => { if (!document.hidden) status(); }, 60000);

  /* releases: version, size, downloads; 1.1.4 content appears when 1.1.4 is really out */
  const newer = (tag) => { const [a, b, c] = tag.replace(/^v/, "").split(".").map(Number); return a > 1 || (a === 1 && (b > 1 || (b === 1 && c >= 4))); };
  let revealed = false;
  function reveal() {
    if (revealed) return; revealed = true;
    soon.forEach((c) => c.querySelector(".soon").remove());
    const notes = el("section"); notes.id = "notes";
    const box = el("div", "card"), list = el("ul");
    ["Modpack browser with exact download size and Cancel", "Shared base files for loader installs", "Repair game files and crash helper",
      "Download progress with time estimate", "Bug report with a preview before sending", "Better Sinhala / English support"].forEach((t) => list.append(el("li", "", t)));
    box.append(list); notes.append(el("h2", "", "Latest Patch Notes (v1.1.4)"), box);
    $("#features").after(notes);
    pane("Modpacks").querySelector("p").textContent = "One-click Modrinth modpacks. Popular right now:";
  }

  /* 1.1.5 notes: shown only once that release is public */
  let shown115 = false;
  function reveal115(tag) {
    const [a, b, c] = tag.replace(/^v/, "").split(".").map(Number);
    if (shown115 || !(a > 1 || (a === 1 && (b > 1 || (b === 1 && c >= 5))))) return;
    shown115 = true;
    pane("Modpacks").querySelector("p").textContent = "One-click Modrinth modpacks, ready in v1.1.5. Popular right now:";
    const notes = el("section"), box = el("div", "card"), list = el("ul");
    ["Friend chat, game invites and Share Server", "Events, giveaways and feature voting", "Safe Mode, RAM presets and game file repair", "Player profiles and music player", "Play offline after one online launch"].forEach((t) => list.append(el("li", "", t)));
    box.append(list); notes.append(el("h2", "", "Latest Patch Notes (v1.1.5)"), box);
    $("#features").after(notes);
    highlight115();
  }

  /* 1.1.5 highlight card + 4-page showcase; called by reveal115 */
  function highlight115() {
    const pages = [
      ["\u26A1 Performance & Care", ["RAM presets, Safe Mode and Repair game files", "Disk cleanup and space check", "Battery saver and FPS history"]],
      ["\u{1F9E9} Mods & Library", ["One-click Modrinth modpacks", "Datapack and schematic managers, resource pack ordering", "Mod conflict badges, favorites and pack share codes", "All releases from 1.8 in the Library"]],
      ["\u{1F91D} Social & Community", ["Friend chat, game invites and Share Server", "Events, giveaways and feature voting", "Player profiles, news author cards and per-account friends", "Do Not Disturb and offline banner"]],
      ["\u{1F3A8} Look & Sound", ["Music player", "Accent color, compact mode and UI scale", "Playtime per setup", "Play offline after one online launch"]]];
    document.head.append(el("style", "", `
    .hl115{display:block;width:min(100% - 32px,900px);margin:24px auto;padding:26px;border-radius:22px;border:1px solid #a78bfa;background:linear-gradient(135deg,#2e1065,#0c1e3a);color:#fff;font:inherit;text-align:center;cursor:pointer;box-shadow:0 0 34px #8b5cf666}
    .hl115 b{display:block;font-size:24px;margin:6px 0}.hl115:hover,.hl115:focus-visible{box-shadow:0 0 48px #8b5cf6aa}
    #dlg115{margin:auto;width:min(92vw,520px);padding:24px;border-radius:20px;border:1px solid #a78bfa;background:#110d24;color:#fff}
    #dlg115::backdrop{background:#000b}#dlg115 ul{padding-left:20px;line-height:1.8;min-height:200px}
    #dlg115 .nav{display:flex;justify-content:space-between;align-items:center;gap:8px}
    #dlg115 button{background:#ffffff12;border:1px solid #a78bfa66;border-radius:99px;padding:7px 16px;color:#fff;font:inherit;cursor:pointer}#dlg115 button:disabled{opacity:.35;cursor:default}`));
    const open = el("button", "hl115"), dlg = el("dialog"), title = el("h3"), list = el("ul"), nav = el("div", "nav"), count = el("span");
    open.type = "button"; dlg.id = "dlg115"; dlg.setAttribute("aria-label", "What's new in v1.1.5");
    open.append(el("span", "", "\u2728 NEW"), el("b", "", "What\u2019s New in Moon Client v1.1.5"), el("span", "", "Everything added since v1.1.4. Click to explore \u2192"));
    let page = 0;
    const btn = (text, fn) => { const b = el("button", "", text); b.type = "button"; b.onclick = fn; return b; };
    const draw = () => {
      title.textContent = pages[page][0];
      list.replaceChildren(...pages[page][1].map((t) => el("li", "", t)));
      count.textContent = page + 1 + " / " + pages.length;
      prev.disabled = page === 0; next.disabled = page === pages.length - 1;
    };
    const go = (step) => { page = Math.min(pages.length - 1, Math.max(0, page + step)); draw(); };
    const prev = btn("\u2190 Back", () => go(-1)), next = btn("Next \u2192", () => go(1));
    nav.append(prev, count, next, btn("Close", () => dlg.close()));
    dlg.append(title, list, nav);
    dlg.onkeydown = (e) => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); };
    dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
    open.onclick = () => { page = 0; draw(); dlg.showModal(); };
    $("#features").before(open);
    document.body.append(dlg);
  }

  const tags = $(".row.tags"), trust = el("button", "sha");
  trust.type = "button"; trust.hidden = true; tags.after(trust);
  let hash = "", timer = 0;
  const label = () => { trust.classList.remove("ok"); trust.textContent = "\u2713 Official Build \u00B7 SHA-256: " + hash.slice(0, 8) + "..." + hash.slice(-8) + " \u{1F4CB}"; };
  trust.onclick = async () => {
    clearTimeout(timer);
    try { await navigator.clipboard.writeText(hash); } catch { trust.textContent = hash; return; }
    trust.classList.add("ok"); trust.textContent = "\u2713 SHA-256 Copied!"; timer = setTimeout(label, 2000);
  };
  function show(info) {
    const spans = tags.querySelectorAll("span");
    spans[0].textContent = info.tag;
    document.querySelectorAll('script[type="application/ld+json"]').forEach((n) => {
      try { const d = JSON.parse(n.textContent); if (d["@type"] === "SoftwareApplication") { d.softwareVersion = info.tag.replace(/^v/, ""); n.textContent = JSON.stringify(d); } } catch {}
    });
    spans[2].textContent = info.mb + " MB";
    if (info.total) { const s = tags.querySelector(".dl") || tags.appendChild(el("span", "dl")); s.textContent = info.total.toLocaleString("en-US") + " downloads"; }
    hash = /^[a-f0-9]{64}$/i.test(info.sha || "") ? info.sha : ""; trust.hidden = !hash; if (hash) { clearTimeout(timer); trust.title = hash; label(); }
    if (newer(info.tag)) reveal();
  }
  show({ tag: "v1.1.5", mb: 137, total: 35, sha: "" });
  const KEY = "moon-release-2";
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old) show(old); } catch {}
  fetch("https://api.github.com/repos/mewrix15/moon-news/releases?per_page=100").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((all) => {
    const live = all.filter((r) => !r.draft && !r.prerelease);
    const exe = (r) => r.assets.find((a) => a.name === "MoonClient-Setup.exe");
    const last = live.find((r) => exe(r));
    if (!last) return;
    const a = exe(last);
    reveal115(last.tag_name);
    const info = { tag: last.tag_name, mb: Math.round(a.size / 1048576), total: 35 + Math.max(0, live.reduce((n, r) => n + (exe(r) ? exe(r).download_count : 0), 0) - 215), sha: (a.digest || "").replace("sha256:", "") };
    show(info);
    try { localStorage.setItem(KEY, JSON.stringify(info)); } catch {}
  }).catch(() => {});
})();
