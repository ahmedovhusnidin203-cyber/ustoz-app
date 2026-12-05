{
const CFG = window.USTOZ_CONFIG || {};
const NAMES = {p:"Tamoyil va asos", a:"Vaziyatni koʻrish", m:"Hamdardlik"};
const LONG = {p:"propozitsiyaviy bilim", a:"amaliy-vaziyatiy bilim", m:"motivatsion bilim"};
const TIPS = {
  p:"Har bir qarorda «buning asosi qaysi tamoyil?» deb oʻzingizdan soʻrang. Mutafakkirlar gʻoyalarini vaziyatlarga qoʻllab koʻring.",
  a:"Qaror qabul qilishdan oldin kimlarga taʼsir qilishini va uzoq oqibatlarini sanab chiqing. Mashinaning javobini doim tekshiring.",
  m:"Vaziyatni jabrlanuvchining koʻzi bilan koʻrishga harakat qiling: u nimani his qilyapti, sizdan nimani kutyapti?"
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const $ = s => document.querySelector(s);
const app = $("#app");

// ---- mahalliy saqlash ----
let S = {name:"", group:"", res:{}, pending:[]};
try { const x = JSON.parse(localStorage.getItem("ustoz2") || "null"); if (x && x.res) S = Object.assign(S, x); } catch (e) {}
const save = () => { try { localStorage.setItem("ustoz2", JSON.stringify(S)); } catch (e) {} };

// ---- server ----
const online = !!(window.FB && FB.init(CFG.firebase));
function syncLabel(t) { $("#sync").textContent = t; }
async function flush() {
  if (!online || !S.pending.length) { syncLabel(online ? "" : "oflayn"); return; }
  syncLabel("yuborilmoqda…");
  const rest = [];
  for (const r of S.pending) { try { await FB.saveResult(r); } catch (e) { rest.push(r); } }
  S.pending = rest; save();
  syncLabel(rest.length ? "kutilmoqda: " + rest.length : "saqlandi");
}

// ---- hisob ----
const pctOf = r => Math.round(100 * (r.p + r.a + r.m) / (MAX[0] + MAX[1] + MAX[2]));
const level = p => p >= 80 ? "Yetuk" : p >= 55 ? "Rivojlanayotgan" : "Boshlangʻich";
function avg() {
  const v = Object.values(S.res); if (!v.length) return null;
  const s = v.reduce((a, r) => (a.p += r.p, a.a += r.a, a.m += r.m, a), {p:0, a:0, m:0});
  return {n:v.length, p:Math.round(100*s.p/(MAX[0]*v.length)), a:Math.round(100*s.a/(MAX[1]*v.length)), m:Math.round(100*s.m/(MAX[2]*v.length)), t:Math.round(v.reduce((x, r) => x + pctOf(r), 0) / v.length)};
}
const nextSit = () => SIT.find(s => !S.res[s.id]) || SIT[Math.floor(Math.random() * SIT.length)];

// ---- marshrut ----
function go(h) { if (location.hash === h) render(); else location.hash = h; }
window.addEventListener("hashchange", render);
$("#back").onclick = () => history.length > 1 ? history.back() : go("#home");
function top(title, back) { $("#ttl").textContent = title; $("#back").style.display = back ? "" : "none"; window.scrollTo(0, 0); }

function render() {
  const h = location.hash.slice(1) || "home";
  if (h.startsWith("mavzu-")) return theme(+h.slice(6));
  if (h.startsWith("v-")) return play(h.slice(2));
  if (h === "admin") return admin();
  home();
}

// ---- bosh sahifa ----
function bars(o) {
  return ["p","a","m"].map(k => `<div class="cb"><span>${NAMES[k]}</span><i><b style="width:${o[k]}%"></b></i><span>${o[k]}%</span></div>`).join("");
}
function home() {
  top("Ustoz", false);
  if (!S.name) {
    app.innerHTML = `<div class="card"><h1>Xush kelibsiz!</h1><p class="muted">Ustoz — sunʼiy intellekt davrida axloqiy fikrlashni mashq qildiruvchi ilova. 100 ta hayotiy vaziyat, har birida 10 ta savol.</p>
      <label for="nm">Ismingiz</label><input id="nm" autocomplete="name">
      <label for="gr">Guruh yoki sinf</label><input id="gr" placeholder="masalan, FL-21">
      <button class="btn" id="ok" disabled>Boshlash</button></div>`;
    const chk = () => $("#ok").disabled = !$("#nm").value.trim();
    $("#nm").oninput = chk;
    $("#ok").onclick = () => { S.name = $("#nm").value.trim(); S.group = $("#gr").value.trim(); save(); home(); };
    return;
  }
  const a = avg(), n = nextSit(), done = Object.keys(S.res).length;
  app.innerHTML = `
  <div class="card"><h2>Salom, ${esc(S.name)}!</h2>
    <p class="muted">Keyingi vaziyat: <b>${esc(n.t)}</b> · ${esc(n.mavzu)}</p>
    <button class="btn" id="nx">${done ? "Davom etish" : "Birinchi mashqni boshlash"}</button></div>
  ${a ? `<div class="card"><div class="stats"><div><b>${done}</b><span>/100 vaziyat</span></div><div><b>${a.t}%</b><span>oʻrtacha</span></div><div><b class="lv">${esc(level(a.t))}</b><span>daraja</span></div></div>${bars(a)}</div>` : ""}
  <h3 style="margin:18px 4px 10px">Mavzular</h3>
  <div class="grid">${THEMES.map((t, i) => { const c = SIT.filter(s => s.m === i && S.res[s.id]).length; return `<button class="theme" data-i="${i}"><b>${esc(t)}</b><div><span class="muted">${c}/10</span><div class="mini"><i style="width:${c*10}%"></i></div></div></button>`; }).join("")}</div>
  <p style="text-align:center;margin-top:18px"><button class="link" id="adm">Oʻqituvchi paneli</button></p>
  <p class="muted" style="text-align:center">${esc(S.name)}${S.group ? " · " + esc(S.group) : ""} · <button class="link" id="chg">oʻzgartirish</button></p>`;
  $("#nx").onclick = () => go("#v-" + n.id);
  app.querySelectorAll(".theme").forEach(b => b.onclick = () => go("#mavzu-" + b.dataset.i));
  $("#adm").onclick = () => go("#admin");
  $("#chg").onclick = () => { S.name = ""; save(); home(); };
}

function theme(i) {
  top(THEMES[i] || "Mavzu", true);
  const list = SIT.filter(s => s.m === i);
  app.innerHTML = `<div class="list">${list.map((s, k) => { const r = S.res[s.id]; return `<button data-id="${s.id}"><span class="n ${r ? "ok" : ""}">${k + 1}</span><span class="tx">${esc(s.t)}<small>${r ? esc(level(pctOf(r))) : "10 ta savol"}</small></span>${r ? `<span class="pct">${pctOf(r)}%</span>` : ""}</button>`; }).join("")}</div>`;
  app.querySelectorAll(".list button").forEach(b => b.onclick = () => go("#v-" + b.dataset.id));
}

// ---- mashq ----
function play(id) {
  const s = SIT.find(x => x.id === id); if (!s) return go("#home");
  const qs = questions(s);
  const st = {i:0, sc:{p:0, a:0, m:0}, ans:[]};
  top(s.mavzu, true);
  const step = () => {
    const q = qs[st.i];
    app.innerHTML = `<div class="prog">${qs.map((_, k) => `<i class="${k < st.i ? "on" : k === st.i ? "cur" : ""}"></i>`).join("")}</div>
      ${st.i === 0 ? `<div class="sit"><h2>${esc(s.t)}</h2>${esc(s.d)}</div>` : `<details class="sit"><summary>${esc(s.t)}</summary>${esc(s.d)}</details>`}
      <div class="qk">${st.i + 1}/10 · ${esc(q.k)}</div><p class="q">${esc(q.q)}</p>
      <div id="opts">${q.opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o.t)}</button>`).join("")}</div><div id="after"></div>`;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => choose(+b.dataset.k));
  };
  const choose = k => {
    const q = qs[st.i], o = q.opts[k];
    if (app.querySelector(".opt.pick")) return;
    st.sc.p += o.sc[0]; st.sc.a += o.sc[1]; st.sc.m += o.sc[2]; st.ans.push(o.best ? 1 : 0);
    app.querySelectorAll(".opt").forEach((b, j) => { const oo = q.opts[j]; b.classList.add(oo.best ? "best" : j === k ? "pick" : "dim"); b.disabled = true; });
    $("#after").innerHTML = `<div class="why"><b>${o.best ? "Toʻgʻri." : "Eng toʻliq javob yashil bilan belgilangan."}</b> ${esc(q.why)}</div>
      <button class="btn" id="nxt">${st.i < 9 ? "Keyingi savol" : "Natijani koʻrish"}</button>`;
    $("#nxt").onclick = () => { st.i++; st.i < 10 ? step() : finish(); };
    $("#nxt").scrollIntoView({behavior:"smooth", block:"nearest"});
  };
  const finish = () => {
    const r = {p:st.sc.p, a:st.sc.a, m:st.sc.m, ts:Date.now()};
    S.res[s.id] = r;
    S.pending.push({name:S.name, group:S.group, sid:s.id, title:s.t, theme:s.mavzu, p:r.p, a:r.a, m:r.m, pct:pctOf(r), right:st.ans.reduce((x, y) => x + y, 0), answers:st.ans.join("")});
    save(); flush();
    result(s, r);
  };
  step();
}

function result(s, r) {
  top("Natija", true);
  const P = pctOf(r), o = {p:Math.round(100*r.p/MAX[0]), a:Math.round(100*r.a/MAX[1]), m:Math.round(100*r.m/MAX[2])};
  const ks = ["p","a","m"].sort((x, y) => o[y] - o[x]), hi = ks[0], lo = ks[2];
  const C = 2 * Math.PI * 64, n = nextSit();
  app.innerHTML = `<div class="card">
    <div class="ring"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="64" fill="none" stroke="var(--tint)" stroke-width="14"/><circle cx="80" cy="80" r="64" fill="none" stroke="var(--acc)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - P / 100)}" transform="rotate(-90 80 80)"/></svg><b>${P}%</b></div>
    <div class="lvl">${esc(level(P))}</div><p class="muted" style="text-align:center">«${esc(s.t)}» vaziyati</p>
    ${bars(o)}
    <div class="tip"><b>Kuchli tomoningiz:</b> ${esc(NAMES[hi])} (${esc(LONG[hi])}).</div>
    ${o[lo] < 100 ? `<div class="tip"><b>Rivojlantiring — ${esc(NAMES[lo])}:</b> ${esc(TIPS[lo])}</div>` : ""}
  </div>
  <button class="btn" id="nx">Keyingi vaziyat: ${esc(n.t)}</button>
  <p style="text-align:center"><button class="link" id="hm">Bosh sahifa</button></p>`;
  $("#nx").onclick = () => go("#v-" + n.id);
  $("#hm").onclick = () => go("#home");
}

// ---- oʻqituvchi paneli ----
async function admin() {
  top("Oʻqituvchi paneli", true);
  if (!online) { app.innerHTML = `<div class="card"><h2>Server ulanmagan</h2><p class="muted">Bu nusxada server sozlamalari kiritilmagan. Natijalar faqat shu telefonda saqlanmoqda.</p></div>`; return; }
  if (!FB.currentEmail()) {
    app.innerHTML = `<div class="card"><h2>Kirish</h2><label for="em">Email</label><input id="em" type="email" autocomplete="username" value="${esc(CFG.adminEmail || "")}"><label for="pw">Parol</label><input id="pw" type="password" autocomplete="current-password"><div class="err" id="er"></div><button class="btn" id="li">Kirish</button></div>`;
    $("#li").onclick = async () => { $("#er").textContent = ""; $("#li").disabled = true;
      try { await FB.adminLogin($("#em").value.trim(), $("#pw").value); admin(); }
      catch (e) { $("#er").textContent = "Kirib boʻlmadi: email yoki parol notoʻgʻri."; $("#li").disabled = false; } };
    return;
  }
  app.innerHTML = `<div class="card"><p class="muted">Yuklanmoqda…</p></div>`;
  let rows;
  try { rows = await FB.loadResults(); }
  catch (e) { app.innerHTML = `<div class="card"><h2>Ruxsat yoʻq</h2><p class="muted">Bu hisob admin emas yoki server qoidalari oʻrnatilmagan.</p><button class="btn sec" id="lo">Chiqish</button></div>`; $("#lo").onclick = async () => { await FB.adminLogout(); admin(); }; return; }
  const groups = [...new Set(rows.map(r => r.group || "—"))].sort();
  const draw = g => {
    const R = g ? rows.filter(r => (r.group || "—") === g) : rows;
    const by = {};
    R.forEach(r => { const k = r.uid + "|" + r.name; (by[k] = by[k] || {name:r.name, group:r.group || "—", n:0, p:0, a:0, m:0, pct:0, last:0, seen:{}});
      const b = by[k]; if (b.seen[r.sid]) return; b.seen[r.sid] = 1; b.n++; b.p += r.p; b.a += r.a; b.m += r.m; b.pct += r.pct; b.last = Math.max(b.last, r.ts); });
    const st = Object.values(by).sort((x, y) => y.n - x.n);
    const tot = R.length ? {p:Math.round(100*R.reduce((s, r) => s + r.p, 0)/(MAX[0]*R.length)), a:Math.round(100*R.reduce((s, r) => s + r.a, 0)/(MAX[1]*R.length)), m:Math.round(100*R.reduce((s, r) => s + r.m, 0)/(MAX[2]*R.length))} : {p:0, a:0, m:0};
    const sit = {}; R.forEach(r => { (sit[r.sid] = sit[r.sid] || {t:r.title, n:0, s:0}); sit[r.sid].n++; sit[r.sid].s += r.pct; });
    const hard = Object.values(sit).filter(x => x.n >= 2).sort((x, y) => x.s / x.n - y.s / y.n).slice(0, 8);
    const d = t => { if (!t) return "—"; const x = new Date(t); return x.getDate() + "." + (x.getMonth() + 1) + "." + x.getFullYear(); };
    $("#body").innerHTML = `
      <div class="card"><div class="stats"><div><b>${st.length}</b><span>talaba</span></div><div><b>${R.length}</b><span>urinish</span></div><div><b>${R.length ? Math.round(R.reduce((s, r) => s + r.pct, 0) / R.length) : 0}%</b><span>oʻrtacha</span></div></div>${bars(tot)}</div>
      <div class="card adm"><h3>Talabalar</h3><div class="scroll"><table><thead><tr><th>Ism</th><th>Guruh</th><th class="r">Vaz.</th><th class="r">Oʻrt.</th><th class="r">T</th><th class="r">V</th><th class="r">H</th><th class="r">Oxirgi</th></tr></thead><tbody>
      ${st.map(b => `<tr><td>${esc(b.name)}</td><td>${esc(b.group)}</td><td class="r">${b.n}</td><td class="r">${Math.round(b.pct / b.n)}%</td><td class="r">${Math.round(100*b.p/(MAX[0]*b.n))}</td><td class="r">${Math.round(100*b.a/(MAX[1]*b.n))}</td><td class="r">${Math.round(100*b.m/(MAX[2]*b.n))}</td><td class="r">${d(b.last)}</td></tr>`).join("") || `<tr><td colspan="8" class="muted">Hali natija yoʻq.</td></tr>`}
      </tbody></table></div><p class="muted">T — tamoyil va asos, V — vaziyatni koʻrish, H — hamdardlik (%).</p></div>
      ${hard.length ? `<div class="card"><h3>Eng qiyin vaziyatlar</h3>${hard.map(x => `<div class="cb"><span>${esc(x.t)}</span><i><b style="width:${Math.round(x.s / x.n)}%"></b></i><span>${Math.round(x.s / x.n)}%</span></div>`).join("")}</div>` : ""}`;
  };
  app.innerHTML = `<div class="card"><label for="gf">Guruh</label><select id="gf"><option value="">Barcha guruhlar</option>${groups.map(g => `<option>${esc(g)}</option>`).join("")}</select>
    <div class="chips"><button class="btn sec" id="csv" style="width:auto">CSV nusxalash</button><button class="btn sec" id="rf" style="width:auto">Yangilash</button><button class="btn sec" id="lo" style="width:auto">Chiqish</button></div><div class="muted" id="msg"></div></div><div id="body"></div>`;
  $("#gf").onchange = e => draw(e.target.value);
  $("#rf").onclick = () => admin();
  $("#lo").onclick = async () => { await FB.adminLogout(); admin(); };
  $("#csv").onclick = async () => {
    const q = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
    const csv = ["ism,guruh,vaziyat,mavzu,foiz,tamoyil,vaziyatni_korish,hamdardlik,togri_javoblar,sana"].concat(rows.map(r => [r.name, r.group, r.title, r.theme, r.pct, r.p, r.a, r.m, r.right, r.ts ? new Date(r.ts).toLocaleString() : ""].map(q).join(","))).join("\n");
    try { await navigator.clipboard.writeText(csv); $("#msg").textContent = "Nusxalandi: " + rows.length + " qator. Excel'ga joylashtiring."; }
    catch (e) { $("#msg").textContent = "Nusxalab boʻlmadi."; }
  };
  draw("");
}

flush();
render();
}
