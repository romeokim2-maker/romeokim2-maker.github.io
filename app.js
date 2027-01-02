/* 화면을 그리는 코드입니다. 내용은 content.js 에서 고치세요. */
{
  const S = typeof SITE !== "undefined" ? SITE : {};
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hasLink = l => l && l !== "#";
  const view = document.getElementById("view");

  const AREAS = {
    lessons: { name: "수업", k: "k-a", desc: "반·과목별 수업 자료, 활동지, 평가 안내", data: S.lessons || [] },
    research: { name: "연구부 업무", k: "k-b", desc: "교육과정, 평가·성적, 기초학력, 연수·장학, 사업·예산", data: S.research || [] },
    projects: { name: "개인 프로젝트", k: "k-c", desc: "게임 제작과 수업 도구 만들기 기록", data: [{ group: "", items: S.projects || [] }] }
  };

  const allItems = () => Object.entries(AREAS).flatMap(([key, a]) =>
    a.data.flatMap(g => (g.items || []).map(it => ({ ...it, area: key, group: g.group || a.name }))));
  const count = key => AREAS[key].data.reduce((n, g) => n + (g.items || []).length, 0);

  const card = (it, area) => {
    const k = AREAS[area || it.area]?.k || "";
    const isProj = (area || it.area) === "projects";
    const sec = it.secret;
    const tag = sec ? "button" : hasLink(it.link) ? "a" : "div";
    const href = sec ? ` type="button" data-salt="${esc(sec.salt)}" data-iv="${esc(sec.iv)}" data-ct="${esc(sec.data)}" data-title="${esc(it.title)}"`
      : hasLink(it.link) ? ` href="${esc(it.link)}" target="_blank" rel="noopener"` : "";
    const badge = isProj ? `<span class="status">${esc(it.status)}</span>` : `<span class="badge">${esc(it.type || "자료")}</span>`;
    const prog = isProj && it.progress != null
      ? `<div class="bar" role="img" aria-label="진행률 ${esc(it.progress)}%"><i style="width:${Math.max(0, Math.min(100, Number(it.progress) || 0))}%"></i></div>` : "";
    const tags = (it.tags || []).map(t => `<span>#${esc(t)}</span>`).join("");
    return `<${tag} class="item ${k}${tag === "div" ? " nolink" : ""}"${href}>
      <div class="meta">${badge}${it.group && !area ? `<span>${esc(it.group)}</span>` : ""}${sec ? `<span class="lock">비밀번호</span>` : ""}<time>${esc(it.date)}</time></div>
      <h3>${esc(it.title)}</h3>
      ${it.desc ? `<p class="d">${esc(it.desc)}</p>` : ""}
      ${prog}
      ${tags ? `<div class="meta">${tags}</div>` : ""}
    </${tag}>`;
  };

  /* Grizzly 캐릭터: 흰 가운에 물리 공식을 단 물리 선생님 회색곰 */
  const bear = (body) => {
    const F = "#8b5a36", D = "#6a4126", L = "#c9935f", M = "#e2b88c";
    const head = `
      <circle cx="58" cy="44" r="24" fill="${F}"/><circle cx="58" cy="44" r="12" fill="${L}"/>
      <circle cx="162" cy="44" r="24" fill="${F}"/><circle cx="162" cy="44" r="12" fill="${L}"/>
      <path d="M40 96 C34 52 70 24 110 24 C150 24 186 52 180 96 C178 132 148 152 110 152 C72 152 42 132 40 96Z" fill="${F}"/>
      <path d="M44 108 l-10 6 l12 2 l-6 8 l12 -2" fill="${F}"/><path d="M176 108 l10 6 l-12 2 l6 8 l-12 -2" fill="${F}"/>
      <path d="M92 26 l6 -10 l6 9 l6 -11 l6 11 l6 -9 l6 10" fill="${F}"/>
      <path d="M76 80 q9 -6 18 0" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M126 80 q9 -6 18 0" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="85" cy="92" r="7" fill="#1b1b1f"/><circle cx="135" cy="92" r="7" fill="#1b1b1f"/>
      <circle cx="87.5" cy="89.5" r="2.4" fill="#fff"/><circle cx="137.5" cy="89.5" r="2.4" fill="#fff"/>
      <ellipse cx="110" cy="118" rx="34" ry="25" fill="${M}"/>
      <path d="M98 104 Q110 98 122 104 Q122 114 110 118 Q98 114 98 104Z" fill="#2a1b12"/>
      <path d="M110 118 v6 M98 126 q12 12 24 0" stroke="#2a1b12" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="68" cy="116" rx="9" ry="5" fill="#ff8f7a" opacity=".55"/><ellipse cx="152" cy="116" rx="9" ry="5" fill="#ff8f7a" opacity=".55"/>`;
    if (!body) return head;
    return `
      <ellipse cx="110" cy="138" rx="52" ry="20" fill="${D}"/>
      <path d="M2 250 C2 188 16 150 62 140 L158 140 C204 150 218 188 218 250Z" fill="#f6f6f3" stroke="#d6d6cf" stroke-width="2"/>
      <path d="M88 140 L110 214 L132 140Z" fill="${F}"/>
      <path d="M84 140 L66 196 L96 188 L110 218Z" fill="#e9e9e3" stroke="#d6d6cf" stroke-width="1.5"/>
      <path d="M136 140 L154 196 L124 188 L110 218Z" fill="#e9e9e3" stroke="#d6d6cf" stroke-width="1.5"/>
      <path d="M60 142 C40 152 28 172 24 196" stroke="#d6d6cf" stroke-width="2" fill="none"/>
      <rect x="30" y="206" width="52" height="34" rx="4" fill="none" stroke="#d6d6cf" stroke-width="2"/>
      <rect x="66" y="196" width="5" height="18" rx="2" fill="var(--b)"/><rect x="73" y="198" width="5" height="16" rx="2" fill="var(--a)"/>
      <text x="56" y="230" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="15" font-weight="700" fill="var(--a)">F=ma</text>
      <text x="150" y="238" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" font-weight="700" fill="var(--b)">E=mc²</text>
      <path d="M190 200 C204 186 210 170 211 152" stroke="#f6f6f3" stroke-width="32" stroke-linecap="round" fill="none"/>
      <path d="M176 214 C186 206 194 196 198 186" stroke="#d6d6cf" stroke-width="2" fill="none"/>
      <ellipse cx="212" cy="132" rx="22" ry="24" fill="${F}"/>
      <ellipse cx="212" cy="138" rx="10" ry="9" fill="${L}"/>
      <circle cx="200" cy="120" r="4.5" fill="${L}"/><circle cx="212" cy="114" r="4.5" fill="${L}"/><circle cx="224" cy="120" r="4.5" fill="${L}"/>
      <path d="M236 110 q8 8 4 20 M242 100 q12 12 6 32" stroke="var(--c)" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g transform="translate(0 -18)">${head}</g>`;
  };

  const notebook = () => {
    const tabs = [["lessons", "var(--a)", "수업"], ["research", "var(--b)", "연구부"], ["projects", "var(--c)", "개인"]];
    const lines = Array.from({ length: 9 }, (_, i) => `<line x1="96" x2="430" y1="${140 + i * 30}" y2="${140 + i * 30}" stroke="var(--line)" stroke-width="2"/>`).join("");
    const rings = Array.from({ length: 7 }, (_, i) => `<circle cx="70" cy="${130 + i * 40}" r="9" fill="var(--bg)" stroke="var(--mut)" stroke-width="3"/>`).join("");
    const tabSvg = tabs.map(([key, col, label], i) => {
      const y = 70 + i * 92;
      return `<a href="#${key}"><g><rect x="420" y="${y}" width="80" height="78" rx="12" fill="${col}"/>
        <text x="470" y="${y + 34}" text-anchor="middle" font-size="15" font-weight="700" fill="${key === "projects" ? "#2a2000" : "#fff"}">${label}</text>
        <text x="470" y="${y + 60}" text-anchor="middle" font-size="20" font-weight="800" fill="${key === "projects" ? "#2a2000" : "#fff"}">${count(key)}</text></g></a>`;
    }).join("");
    return `<svg viewBox="0 0 600 440" role="img" aria-label="색인 탭이 달린 수첩 옆에서 F=ma, E=mc² 가 적힌 흰 가운을 입고 손을 흔드는 회색곰 Grizzly" font-family="Gothic A1, sans-serif">
      <g transform="translate(70 0)">
      <rect x="54" y="40" width="390" height="360" rx="22" fill="var(--ink)" opacity=".12" transform="translate(10 12)"/>
      ${tabSvg}
      <rect x="44" y="30" width="390" height="360" rx="22" fill="var(--paper)" stroke="var(--line)" stroke-width="2"/>
      <rect x="44" y="30" width="390" height="70" rx="22" fill="var(--a)"/>
      <rect x="44" y="78" width="390" height="22" fill="var(--a)"/>
      <text x="110" y="74" font-size="22" font-weight="800" fill="#fff">${esc(S.title || "")}</text>
      ${lines}${rings}
      <rect x="190" y="152" width="150" height="12" rx="6" fill="var(--b)" opacity=".85"/>
      <rect x="190" y="212" width="200" height="12" rx="6" fill="var(--a)" opacity=".6"/>
      <rect x="250" y="272" width="110" height="12" rx="6" fill="var(--c)"/>
      </g>
      <ellipse cx="132" cy="432" rx="130" ry="8" fill="var(--ink)" opacity=".12"/>
      <image href="grizzly.webp" x="4" y="118" width="340" height="319" preserveAspectRatio="xMidYMax meet"/>
    </svg>`;
  };

  const home = () => {
    const recent = allItems().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6);
    return `<section class="band"><div class="wrap hero">
        <div><h1>${esc(S.title || "교무수첩")}</h1>
          <p class="lead">${esc(S.intro || "")}</p>
          <div class="chips">${(S.quickLinks || []).map(q => `<a class="chip" href="${esc(q.link)}" target="_blank" rel="noopener">${esc(q.title)}</a>`).join("")}</div></div>
        <div class="fig">${notebook()}</div>
      </div></section>
      <section class="band" style="padding-top:12px"><div class="wrap areas">
        ${Object.entries(AREAS).map(([key, a]) => `<a class="area ${a.k}" href="#${key}"><h2>${a.name}</h2><p>${a.desc}</p><div class="num">${count(key)}<span class="muted" style="font-size:16px;font-weight:500"> 개</span></div></a>`).join("")}
      </div></section>
      <section class="band"><div class="wrap two">
        <div class="box"><h2>새 소식</h2><ul class="news">${(S.news || []).map(n => `<li><time>${esc(n.date)}</time><span>${esc(n.text)}</span></li>`).join("") || `<li class="muted">아직 소식이 없습니다.</li>`}</ul></div>
        <div class="box"><h2>최근 올린 자료</h2><div class="list">${recent.map(it => card(it)).join("")}</div></div>
      </div></section>`;
  };

  const areaPage = key => {
    const a = AREAS[key];
    const full = a.data.filter(g => (g.items || []).length);
    const groups = !full.length ? `<p class="empty">자료를 준비하고 있습니다.</p>` : full.map(g => `<div class="group">
        ${g.group ? `<div class="group-h"><h2>${esc(g.group)}</h2>${g.slides ? `<a class="slide-link" href="${esc(g.slides)}" target="_blank" rel="noopener" title="수업 슬라이드 열기" aria-label="수업 슬라이드 열기"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 16v4M8 20h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M10 7.5v5l4-2.5z" fill="currentColor"/></svg><span>슬라이드</span></a>` : ""}${g.note ? `<span class="muted">${esc(g.note)}</span>` : ""}</div>` : ""}
        <div class="list">${(g.items || []).map(it => card({ ...it, group: g.group }, key)).join("") || `<p class="empty">아직 자료가 없습니다.</p>`}</div>
      </div>`).join("");
    return `<section class="band ${a.k}"><div class="wrap">
      <div class="page-head"><div><h1>${a.name}</h1><p>${a.desc}</p></div><span class="muted">${count(key)}개</span></div>
      ${groups}</div></section>`;
  };

  let q = "", areaF = "all";
  const library = () => `<section class="band"><div class="wrap">
      <div class="page-head"><div><h1>자료실</h1><p>모든 자료를 검색하고 영역별로 골라 봅니다.</p></div></div>
      <form class="filters" id="lf" role="search">
        <input id="lq" type="search" placeholder="제목, 설명, 태그로 검색" value="${esc(q)}" aria-label="자료 검색">
        <select id="la" aria-label="영역 선택"><option value="all">전체 영역</option>
          ${Object.entries(AREAS).map(([k, a]) => `<option value="${k}"${areaF === k ? " selected" : ""}>${a.name}</option>`).join("")}</select>
      </form>
      <p class="muted" id="lc"></p><div class="list" id="ll"></div></div></section>`;

  const drawLib = () => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hits = allItems().filter(it => (areaF === "all" || it.area === areaF) &&
      words.every(w => [it.title, it.desc, it.group, it.type, ...(it.tags || [])].join(" ").toLowerCase().includes(w)))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    document.getElementById("ll").innerHTML = hits.map(it => card(it)).join("") || `<p class="empty">찾는 자료가 없습니다. 다른 낱말로 검색해 보세요.</p>`;
    document.getElementById("lc").textContent = `${hits.length}개 자료`;
  };

  /* 비밀번호 잠금: 링크는 비밀번호로 암호화되어 있어, 맞는 비밀번호로만 풀립니다 */
  const b64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const decrypt = async (pw, d) => {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(d.salt), iterations: 300000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(d.iv) }, key, b64(d.ct)));
  };
  const dlg = document.createElement("div");
  dlg.className = "dlg"; dlg.hidden = true;
  dlg.innerHTML = `<form class="dlg-box" role="dialog" aria-modal="true" aria-labelledby="dlgT">
      <h3 id="dlgT"></h3><p class="muted">비밀번호를 입력하면 열 수 있습니다.</p>
      <input id="dlgPw" type="password" inputmode="numeric" autocomplete="off" aria-label="비밀번호">
      <p id="dlgMsg" class="dlg-msg" aria-live="polite"></p>
      <div class="dlg-row"><button type="button" id="dlgX" class="btn ghost">닫기</button><button class="btn" id="dlgOk">확인</button></div>
    </form>`;
  document.body.appendChild(dlg);
  let cur = null;
  const close = () => { dlg.hidden = true; cur = null; };
  document.getElementById("dlgX").addEventListener("click", close);
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !dlg.hidden) close(); });
  dlg.querySelector("form").addEventListener("submit", async e => {
    e.preventDefault();
    if (!cur) return;
    const msg = document.getElementById("dlgMsg");
    msg.textContent = "확인하는 중…";
    try {
      const url = await decrypt(document.getElementById("dlgPw").value.trim(), cur);
      if (!/^https?:\/\//.test(url)) throw 0;
      msg.textContent = "";
      const a = document.createElement("a");
      a.className = "btn"; a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "열기";
      const row = dlg.querySelector(".dlg-row");
      row.replaceChild(a, document.getElementById("dlgOk") || row.querySelector("a.btn"));
    } catch { msg.textContent = "비밀번호가 맞지 않습니다."; }
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("button.item[data-ct]");
    if (!b) return;
    cur = { salt: b.dataset.salt, iv: b.dataset.iv, ct: b.dataset.ct };
    document.getElementById("dlgT").textContent = b.dataset.title;
    document.getElementById("dlgMsg").textContent = "";
    const row = dlg.querySelector(".dlg-row"), old = row.querySelector("a.btn");
    if (old) { const ok = document.createElement("button"); ok.className = "btn"; ok.id = "dlgOk"; ok.textContent = "확인"; row.replaceChild(ok, old); }
    const pw = document.getElementById("dlgPw"); pw.value = "";
    dlg.hidden = false; pw.focus();
  });

  const route = () => {
    if (typeof close === "function") close();
    const v = (location.hash || "#home").slice(1);
    const name = ["lessons", "research", "projects", "library"].includes(v) ? v : "home";
    view.innerHTML = name === "home" ? home() : name === "library" ? library() : areaPage(name);
    document.querySelectorAll("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.v === name));
    if (name === "library") {
      drawLib();
      document.getElementById("lf").addEventListener("submit", e => e.preventDefault());
      document.getElementById("lq").addEventListener("input", e => { q = e.target.value; drawLib(); });
      document.getElementById("la").addEventListener("change", e => { areaF = e.target.value; drawLib(); });
    }
    window.scrollTo(0, 0);
  };

  document.querySelector(".brand .dot").outerHTML = `<img class="logo" src="grizzly-head.png" alt="" width="36" height="30">`;
  document.getElementById("brandName").textContent = S.title || "교무수첩";
  document.getElementById("footText").textContent = S.footer || "";
  document.title = S.title || document.title;
  window.addEventListener("hashchange", route);
  route();
}
