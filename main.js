(() => {
  const cfg = window.TOMORI_CONFIG || {};
  const $ = (s) => document.querySelector(s), $$ = (s) => document.querySelectorAll(s);
  const https = (v) => { try { const u = new URL(v); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };

  // 計測（測定IDがあるときだけ動く）
  const ga = /^G-[A-Z0-9]+$/.test(cfg.ga4MeasurementId || "") ? cfg.ga4MeasurementId : "";
  const track = (name, p) => { if (ga) window.gtag("event", name, p); };
  if (ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga);
    document.head.append(s);
    gtag("js", new Date()); gtag("config", ga);
  }

  // ヘッダーとメニュー
  const hd = $("#hd"), menu = $("#menu"), burger = $(".burger"), dlg = $("#dlg"), bar = $("#bar");
  const setMenu = (open) => {
    menu.hidden = !open;
    hd.classList.toggle("open", open);
    document.documentElement.classList.toggle("lock", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
  };
  burger.addEventListener("click", () => setMenu(menu.hidden));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });
  matchMedia("(min-width:1000px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  // LINE導線：URL未設定のあいだは準備中の案内を出し、クリックを成果として記録しない
  const line = https(cfg.lineUrl);
  $$("[data-line]").forEach((b) => {
    if (!line) { b.addEventListener("click", () => { setMenu(false); dlg.showModal(); }); return; }
    const a = document.createElement("a");
    a.className = b.className; a.href = line; a.textContent = b.textContent; a.dataset.line = b.dataset.line;
    a.addEventListener("click", () => track("line_cta_click", { cta_location: a.dataset.line, transport_type: "beacon" }));
    b.replaceWith(a);
  });
  if (line) $$("[data-line-note]").forEach((n) => { n.textContent = "公式LINEでイベント情報を受け取れます。"; });
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  $$('a[href="#event"]').forEach((a) => a.addEventListener("click", () => track("event_view_click")));
  $$(".faq details").forEach((d) => d.addEventListener("toggle", () => { if (d.open) track("faq_open", { question: d.querySelector("summary").textContent }); }));

  // 動画とSNS：承認済みURLが入ったときだけ表示する
  const video = https(cfg.messageVideoUrl);
  if (video) {
    const v = document.createElement("video");
    v.controls = true; v.preload = "metadata"; v.src = video; v.setAttribute("aria-label", "大橋社長からのメッセージ動画");
    $("#video").replaceChildren(v);
  }
  for (const [key, id, label] of [["instagramUrl", "#ig", "公式Instagram"], ["tiktokUrl", "#tt", "公式TikTok"]]) {
    const u = https(cfg[key]); if (!u) continue;
    const a = document.createElement("a"); a.href = u; a.textContent = label; a.target = "_blank"; a.rel = "noopener noreferrer";
    $(id).replaceChildren(a);
  }

  // ヘッダーの色と、スマホの固定ボタンの出し入れ
  let away = false, near = false; // away: 最初のLINEボタンが画面の外にある
  const sync = () => { bar.classList.toggle("on", away && !near); bar.inert = !(away && !near); };
  new IntersectionObserver(([e]) => { hd.classList.toggle("solid", !e.isIntersecting); }, { rootMargin: "-72px 0px 0px" }).observe($(".hero-pic"));
  new IntersectionObserver(([e]) => { away = e.intersectionRatio < .95; sync(); }, { threshold: [0, .95] }).observe($('[data-line="hero"]'));
  const seen = new Set();
  const end = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); near = seen.size > 0; sync(); });
  end.observe($(".fin-t")); end.observe($(".ft"));
  $$('main [data-line]:not([data-line="hero"])').forEach((b) => end.observe(b)); // 区間内のLINEボタンと並べない

  // 出現アニメーション（動きを減らす設定では使わない）
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
    // 位置の計測はObserverに任せ、読み込み時の再レイアウトを避ける
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) { e.target.classList.add("rv"); return; }
      e.target.classList.add("in");
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -12%" });
    $$(".turn h2,.acts-h h2,.about h2,.edu h2,.words,.fnd h2,.pur h2,.msg h2,.steps,.fin h2,.stamp,.tl").forEach((el) => io.observe(el));
  }
})();
