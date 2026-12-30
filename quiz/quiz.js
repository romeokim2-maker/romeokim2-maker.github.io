/* 퀴즈 화면 코드. 문제는 questions.js 에서 고치세요. */
(() => {
  const $ = s => document.querySelector(s), view = $("#view"), paper = $("#paper");
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NAME = { ox: "OX 퀴즈", sa: "단답형" };

  /* 기록은 시트에 쌓이고, 이 기기에도 학생별로 한 벌 둡니다. best: 최고 점수, wrong: 틀린 문제 번호 */
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
  const ME = "semicon-quiz-me", QUEUE = "semicon-quiz-queue";
  let teacher = false;
  try { teacher = sessionStorage.getItem("semicon-quiz-teacher") === "1"; } catch { }
  let me = teacher ? null : store.get(ME), rec = {};
  const recKey = () => `semicon-quiz-2:${me.sid}|${me.name}`;
  if (me) rec = store.get(recKey()) || {};
  const save = () => { if (me) store.set(recKey(), rec); };
  const get = (u, m) => rec[u.id + m] || { best: null, wrong: [] };

  /* 단원을 끝내는 기준: OX와 단답형을 각각 PASS점 이상으로 한 번씩 끝까지 풀기 (0이면 점수와 상관없이 다 풀면 통과) */
  const PASS = 0;
  const no = u => UNITS.indexOf(u) + 1;
  const passed = u => ["ox", "sa"].every(m => { const b = get(u, m).best; return b != null && b >= PASS; });
  const isOpen = u => teacher || UNITS.slice(0, no(u) - 1).every(passed);

  /* 못 보낸 점수는 모아 두었다가 다시 보냅니다. */
  let sending = null;
  const queue = () => store.get(QUEUE) || [];
  const flush = () => sending ||= (async () => {
    for (let q; (q = queue())[0];) {
      try { await quizCall(q[0]); } catch (e) { if (e.net) return false; }
      store.set(QUEUE, queue().filter(x => x.id !== q[0].id));
    }
    return true;
  })().finally(() => { sending = null; });
  const merge = prog => {
    for (const [k, v] of Object.entries(prog)) {
      const old = rec[k];
      rec[k] = { best: Math.max(v.best, old?.best ?? 0), wrong: old ? old.wrong : v.wrong };
    }
    save();
  };

  /* 단답형 채점: 띄어쓰기, 대소문자, 붙임표, 괄호 속 풀이는 달라도 맞게 처리 */
  const norm = s => s.normalize("NFC").toLowerCase().replace(/[\s\-–—_·.,'’‘"“”\/()[\]]/g, "").replace(/₂/g, "2").replace(/₃/g, "3");
  const variants = s => {
    const inside = [...s.matchAll(/[(\[]([^)\]]*)[)\]]/g)].map(m => m[1]);
    const base = [s, s.replace(/[(\[][^)\]]*[)\]]/g, ""), ...inside].map(norm).filter(Boolean);
    return base.flatMap(v => [v, v.replace(/(입니다|이다|이에요|예요)$/, "")]).flatMap(v => [v, v.length > 3 ? v.replace(/(공정|방식|현상|기술|업체)$/, "") : v]).filter(Boolean);
  };
  const isRight = (q, text) => { const ok = new Set(q.a.flatMap(variants)); return variants(text).some(v => ok.has(v)); };

  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const hint = a => [...a].map(c => {
    const n = c.charCodeAt(0) - 0xAC00;
    return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : /[a-z0-9]/i.test(c) ? "○" : c;
  }).join("").replace(/^○/, () => a[0]);

  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const show = html => { view.innerHTML = html; scrollTo(0, 0); };

  function login(warn, sid = "", name = "") {
    show(`<div class="wrap narrow"><h1>반도체 단원별 퀴즈</h1>
      <p class="lead">학번과 이름을 쓰고 시작하세요. 점수와 어디까지 공부했는지가 선생님께 전달돼요. 다른 기기에서도 이어서 풀 수 있어요.</p>
      <form class="login"><label>학번<input id="sid" inputmode="numeric" autocomplete="off" placeholder="예: 3101" value="${esc(sid)}"></label>
      <label>이름<input id="name" autocomplete="off" placeholder="홍길동" value="${esc(name)}"></label><button class="btn main">${warn?.other ? "이 이름이 맞아요" : "시작하기"}</button></form>
      <p class="warn" role="alert">${esc(warn?.text)}</p>${bookLink}</div>`);
    $(".login").onsubmit = async e => {
      e.preventDefault();
      const s = $("#sid").value.trim(), n = $("#name").value.replace(/\s+/g, ""), b = $(".login button"), w = $(".warn");
      if (!/^\d{4,5}$/.test(s)) return w.textContent = "학번은 숫자 4~5자리로 써 주세요.";
      if (!/^[가-힣a-zA-Z]{2,20}$/.test(n)) return w.textContent = "이름을 정확히 써 주세요.";
      b.disabled = true; w.textContent = "내 기록을 불러오는 중이에요.";
      try {
        await flush();
        const r = await quizCall({ act: "login", sid: s, name: n });
        if (r.other && !(warn?.other && sid === s && name === n)) return login({ other: true, text: "이 학번으로 다른 이름의 기록이 있어요. 학번과 이름을 다시 확인해 주세요." }, s, n);
        me = { sid: s, name: n }; store.set(ME, me); rec = store.get(recKey()) || {}; merge(r.prog); route();
      } catch (e) { b.disabled = false; w.textContent = e.message; }
    };
  }
  /* 교과서 받기: 파일은 암호화해 두었고, 여는 열쇠는 비밀번호가 맞을 때만 서버가 보내 줍니다. */
  const BOOKS = [{ file: "books/1.bin", name: "반도체 기초", mb: 47 }, { file: "books/2.bin", name: "반도체 공정 기초", mb: 39 }];
  const bookLink = `<a class="booklink" href="#books"><strong>교과서 받기</strong><span>교과서가 없으면 여기서 PDF로 받아 공부하세요. 선생님이 알려 준 비밀번호가 필요해요.</span></a>`;
  let bookKey = null;
  function books(msg = "") {
    show(`<div class="wrap narrow"><a class="back" href="#">← 퀴즈로</a><h1>교과서 받기</h1>
      <p class="lead">방과후 수업을 듣는 학생만 쓰는 파일이에요. 다른 사람에게 보내거나 인터넷에 올리지 마세요.</p>
      ${bookKey ? BOOKS.map((b, i) => `<div class="bookrow"><div><strong>${b.name}</strong><span class="muted">PDF, 약 ${b.mb}MB</span></div><button class="btn main" data-b="${i}">받기</button></div>`).join("") + `<p class="muted">용량이 커서 와이파이에서 받는 것이 좋아요. 카카오톡 안에서 받아지지 않으면 크롬이나 사파리에서 이 주소를 열어 주세요.</p>`
        : `<form class="login"><label>비밀번호<input id="bookpw" type="password" autocomplete="off"></label><button class="btn main">확인</button></form>`}
      <p class="warn" role="alert">${esc(msg)}</p></div>`);
    const w = $(".warn");
    if (!bookKey) $(".login").onsubmit = async e => {
      e.preventDefault();
      const code = $("#bookpw").value.trim(), b = $(".login button"); if (!code) return;
      b.disabled = true; w.textContent = "확인하는 중이에요.";
      try {
        const { key } = await quizCall({ act: "book", code });
        bookKey = await crypto.subtle.importKey("raw", Uint8Array.from(atob(key), c => c.charCodeAt(0)), "AES-GCM", false, ["decrypt"]);
        if (location.hash === "#books") books();
      } catch (e) { b.disabled = false; w.textContent = e.message; }
    };
    view.querySelectorAll("[data-b]").forEach(btn => btn.onclick = async () => {
      const b = BOOKS[btn.dataset.b]; btn.disabled = true; w.textContent = "";
      try {
        const res = await fetch(b.file); if (!res.ok) throw 0;
        const total = +res.headers.get("content-length") || b.mb * 1048576, rd = res.body.getReader(), parts = [];
        for (let n = 0, x; !(x = await rd.read()).done;) { parts.push(x.value); n += x.value.length; btn.textContent = `받는 중 ${Math.min(99, Math.floor(n / total * 100))}%`; }
        const buf = await new Blob(parts).arrayBuffer();
        const pdf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(buf, 0, 12) }, bookKey, new Uint8Array(buf, 12));
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" })); a.download = b.name + ".pdf"; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000); btn.textContent = "다시 받기";
      } catch { btn.textContent = "받기"; w.textContent = "파일을 받지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요."; }
      btn.disabled = false;
    });
  }
  const bar = () => teacher
    ? `<div class="mebar"><span>선생님 보기: 모든 단원이 열려 있고 점수는 저장되지 않아요.</span><a class="btn text" href="teacher/">진도 현황</a><button class="btn text" id="out">학생 화면으로</button></div>`
    : `<div class="mebar"><span><b>${esc(me.name)}</b> (${esc(me.sid)})</span><button class="btn text" id="out">다른 학생으로 바꾸기</button></div>`;
  const bindBar = () => $("#out").onclick = () => {
    if (teacher) { teacher = false; try { sessionStorage.removeItem("semicon-quiz-teacher"); } catch { } me = store.get(ME); rec = me ? store.get(recKey()) || {} : {}; }
    else { me = null; rec = {}; store.set(ME, null); }
    location.hash ? location.hash = "" : route();
  };

  function home() {
    const books = [...new Set(UNITS.map(u => u.book))];
    const sc = (u, m) => { const b = get(u, m).best, n = u[m].length; return `<span>${m === "ox" ? "OX" : "단답"} <b class="${b === n ? "full" : ""}">${b ?? "–"}</b>/${n}</span>`; };
    const n = UNITS.filter(passed).length, now = UNITS.find(u => !passed(u));
    const card = u => {
      const head = `<h3>${no(u)}. ${esc(u.title)}</h3><span class="pg">교과서 ${u.from}~${u.to}쪽</span>`;
      return isOpen(u)
        ? `<a class="unit${!teacher && u === now ? " now" : ""}" href="#${u.id}">${head}<div class="score">${sc(u, "ox")}${sc(u, "sa")}${!teacher && passed(u) ? `<b class="full">끝냄</b>` : ""}</div></a>`
        : `<div class="unit lock">${head}<div class="score">🔒 ${no(u) - 1}단원을 끝내면 열려요</div></div>`;
    };
    show(`<div class="wrap">${bar()}<h1>반도체 단원별 퀴즈</h1>
      <p class="lead">${teacher ? "단원을 열어 문제를 풀어 보거나 문제지와 정답지를 인쇄하세요." : "1단원부터 차례대로 풀어요. 한 단원의 OX와 단답형을 모두 끝내면 다음 단원이 열려요."}</p>
      ${teacher ? "" : `<div class="prog"><span>${n} / ${UNITS.length}단원 끝냄</span><div class="bar"><i style="width:${n / UNITS.length * 100}%"></i></div></div>
        ${now ? `<a class="btn main" href="#${now.id}">${no(now)}단원 ${esc(now.title)} ${["ox", "sa"].some(m => get(now, m).best != null) ? "이어서 풀기" : "시작하기"}</a>` : `<p class="lead"><b>모든 단원을 끝냈어요. 수고했어요!</b></p>`}`}
      ${bookLink}
      ${books.map(b => { const us = UNITS.filter(u => u.book === b);
        return `<section class="book"><h2>${esc(b)}</h2>${[...new Set(us.map(u => u.part))].map(p => `<h3 class="part">${esc(p)}</h3><div class="units">
          ${us.filter(u => u.part === p).map(card).join("")}</div>`).join("")}</section>`; }).join("")}
    </div>`);
    bindBar();
  }

  function unit(u) {
    const btn = m => { const r = get(u, m); return `<button class="mode" data-m="${m}"><strong>${NAME[m]}</strong><span>${u[m].length}문제${r.best != null ? `, 최고 ${r.best}점` : teacher ? "" : ", 아직 안 풀었어요"}</span></button>`; };
    const wr = ["ox", "sa"].filter(m => get(u, m).wrong.length);
    show(`<div class="wrap narrow"><a class="back" href="#">← 단원 고르기</a>
      <h1>${no(u)}. ${esc(u.title)}</h1><p class="lead">${esc(u.book)} ${esc(u.part)}, 교과서 ${u.from}~${u.to}쪽</p>
      <div class="modes">${btn("ox")}${btn("sa")}</div>
      ${wr.length ? `<div class="row">${wr.map(m => `<button class="btn" data-w="${m}">틀린 ${m === "ox" ? "OX" : "단답형"} ${get(u, m).wrong.length}문제 다시 풀기</button>`).join("")}</div>` : ""}
      <div class="row"><button class="btn text" data-p="q">문제지 인쇄</button>${teacher ? `<button class="btn text" data-p="k">정답지 인쇄</button>` : ""}</div></div>`);
    view.querySelectorAll("[data-m]").forEach(b => b.onclick = () => play(u, b.dataset.m, u[b.dataset.m].map((_, i) => i), true));
    view.querySelectorAll("[data-w]").forEach(b => b.onclick = () => play(u, b.dataset.w, get(u, b.dataset.w).wrong, false));
    view.querySelectorAll("[data-p]").forEach(b => b.onclick = () => print_(u, b.dataset.p === "k"));
  }

  /* full: 단원 전체를 푸는 중이면 최고 점수에 반영 */
  function play(u, m, ids, full) {
    const order = shuffle(ids), res = [];
    let k = 0;
    const step = () => {
      const q = u[m][order[k]];
      show(`<div class="wrap narrow"><button class="btn text" id="quit">← 그만두기</button>
        <div class="prog"><span>${k + 1} / ${order.length}</span><div class="bar"><i style="width:${k / order.length * 100}%"></i></div><span>맞음 ${res.filter(r => r.ok).length}</span></div>
        <p class="q">${esc(q.q)}</p>
        ${m === "ox" ? `<div class="oxs"><button class="ox o" data-v="1" aria-label="맞다 O">O</button><button class="ox x" data-v="0" aria-label="틀리다 X">X</button></div>`
          : `<form class="ans"><input aria-label="답" placeholder="답을 쓰세요" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn main">확인</button></form>
             <div class="row" style="margin-top:8px" id="help"><button class="btn text" id="hint">초성 힌트</button><button class="btn text" id="skip">모르겠어요</button></div><p class="hint" id="h" hidden></p>`}
        <div id="fb" aria-live="polite"></div></div>`);
      $("#quit").onclick = () => unit(u);
      if (m === "ox") view.querySelectorAll(".ox").forEach(b => b.onclick = () => {
        const v = b.dataset.v === "1";
        view.querySelectorAll(".ox").forEach(x => { x.disabled = true; if ((x.dataset.v === "1") === q.a) x.classList.add("right"); });
        if (v !== q.a) b.classList.add("wrong");
        done(q, v === q.a, v ? "O" : "X");
      });
      else {
        const inp = $(".ans input"); inp.focus();
        const end = (ok, t) => { inp.disabled = true; $(".ans button").disabled = true; $("#help").remove(); done(q, ok, t); };
        $(".ans").onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t && !inp.disabled) end(isRight(q, t), t); };
        $("#hint").onclick = () => { $("#h").hidden = false; $("#h").textContent = hint(q.a[0]); inp.focus(); };
        $("#skip").onclick = () => end(false, "");
      }
    };
    const done = (q, ok, mine) => {
      const r = { i: order[k], ok, mine }; res.push(r);
      const last = k + 1 === order.length;
      const draw = () => {
        $("#fb").innerHTML = `<div class="fb ${r.ok ? "ok" : "no"}"><h3>${r.ok ? "맞았어요" : m === "ox" ? `정답은 ${q.a ? "O" : "X"}예요` : `정답: ${esc(q.a[0])}`}</h3>
          ${r.ok && m === "sa" ? `<p>대표 정답: ${esc(q.a[0])}</p>` : ""}${q.e ? `<p>${esc(q.e)}</p>` : ""}<p class="pg">교과서 ${q.p}쪽</p></div>
          <div class="row"><button class="btn main" id="next">${last ? "결과 보기" : "다음 문제"}</button>${!r.ok && m === "sa" && mine ? `<button class="btn text" id="mine">같은 뜻으로 썼어요 (맞음 처리)</button>` : ""}</div>`;
        $("#next").onclick = () => { k++; last ? result() : step(); };
        if ($("#mine")) $("#mine").onclick = () => { r.ok = r.self = true; draw(); };
        $("#next").focus({ preventScroll: true }); $("#next").scrollIntoView({ block: "nearest" });
      };
      draw();
    };
    const result = () => {
      const n = res.filter(r => r.ok).length, bad = res.filter(r => !r.ok), old = get(u, m);
      const wrong = full ? bad.map(r => r.i) : old.wrong.filter(i => !res.some(r => r.i === i && r.ok));
      const before = passed(u);
      rec[u.id + m] = { best: full ? Math.max(old.best ?? 0, n) : old.best, wrong }; save();
      if (me && full) store.set(QUEUE, [...queue(), { act: "save", id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), ...me, unit: u.id, no: no(u), title: u.title, mode: m, score: n, total: res.length,
        wrong: bad.map(r => r.i + 1).sort((a, b) => a - b), self: res.filter(r => r.self).map(r => [r.i + 1, r.mine]) }]);
      const other = m === "ox" ? "sa" : "ox", nx = UNITS[no(u)], go = nx && isOpen(nx);
      show(`<div class="wrap narrow"><h1>${esc(u.title)} ${NAME[m]}</h1><p class="big">${n}<small> / ${res.length}</small></p>
        ${me && full ? `<p class="sent" id="sent" aria-live="polite">선생님께 점수를 보내는 중이에요.</p>` : ""}
        ${!teacher && passed(u) && !before ? `<p class="fb ok"><b>${no(u)}단원을 끝냈어요!${nx ? ` ${no(nx)}단원이 열렸어요.` : ""}</b></p>` : !teacher && nx && !go ? `<p class="lead"><b>${NAME[other]}까지 풀면 ${no(nx)}단원이 열려요.</b></p>` : ""}
        <p class="lead">${bad.length ? "틀린 문제의 쪽수를 교과서에서 다시 찾아보세요." : "모두 맞았어요!"}</p>
        <div class="row">${bad.length ? `<button class="btn main" id="again">틀린 ${bad.length}문제 다시 풀기</button>` : ""}<button class="btn" id="other">${NAME[other]} 풀기</button>
          ${go ? `<a class="btn" href="#${nx.id}">다음 단원: ${esc(nx.title)}</a>` : ""}<a class="btn text" href="#">단원 고르기</a></div>
        ${bad.length ? `<ul class="wrongs">${bad.map(r => { const q = u[m][r.i]; return `<li><strong>${esc(q.q)}</strong><p>정답: ${m === "ox" ? (q.a ? "O" : "X") : esc(q.a[0])}${r.mine ? ` <span class="muted">(내 답: ${esc(r.mine)})</span>` : ""}</p>${q.e ? `<p class="muted">${esc(q.e)}</p>` : ""}<p class="muted">교과서 ${q.p}쪽</p></li>`; }).join("")}</ul>` : ""}</div>`);
      if ($("#sent")) flush().then(ok => { const s = $("#sent"); if (s) s.textContent = ok ? "선생님께 점수를 보냈어요." : "인터넷이 불안정해 아직 점수를 보내지 못했어요. 연결되면 자동으로 다시 보내요."; });
      if ($("#again")) $("#again").onclick = () => play(u, m, bad.map(r => r.i), false);
      $("#other").onclick = () => play(u, other, u[other].map((_, i) => i), true);
    };
    step();
  }

  function print_(u, key) {
    const li = (q, m) => key
      ? `<li><b>${m === "ox" ? (q.a ? "O" : "X") : esc(q.a[0])}</b> <small>${q.e ? esc(q.e) + " " : ""}(${q.p}쪽)</small></li>`
      : `<li><div class="l"><span>${esc(q.q)}</span><span>${m === "ox" ? "(　　)" : "(　　　　　　　　　　)"}</span></div></li>`;
    paper.className = key ? "key" : "";
    paper.innerHTML = `<h1>${esc(u.title)}${key ? " 정답" : ""}</h1><div class="who"><span>${esc(u.book)} ${esc(u.part)} (${u.from}~${u.to}쪽)</span>${key ? "" : "<span>학번 __________ 이름 ____________</span>"}</div>
      <h2>1. OX 문제${key ? "" : " (맞으면 O, 틀리면 X)"}</h2><ol>${u.ox.map(q => li(q, "ox")).join("")}</ol>
      <h2>2. 단답형${key ? "" : " (알맞은 용어를 쓰세요)"}</h2><ol>${u.sa.map(q => li(q, "sa")).join("")}</ol>`;
    print();
  }

  /* 키보드: OX 문제에서 O, X 키 */
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const v = { KeyO: "1", KeyX: "0" }[e.code], b = v && view.querySelector(`.ox[data-v="${v}"]:enabled`);
    if (b) b.click();
  });
  const route = () => { if (location.hash === "#books") return books(); const u = UNITS.find(x => "#" + x.id === location.hash); if (!me && !teacher) return login(); u && isOpen(u) ? unit(u) : home(); };
  addEventListener("hashchange", route); route();
  /* 다른 기기에서 푼 기록 합치기, 못 보낸 점수 다시 보내기 */
  if (me) { const who = me; flush().then(() => quizCall({ act: "login", ...who })).then(r => { if (me !== who) return; merge(r.prog); if ($(".units")) home(); }).catch(() => { }); }
  addEventListener("online", flush); setInterval(() => queue().length && flush(), 30000);
})();
