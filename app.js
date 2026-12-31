(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all2) => {
    for (var name in all2)
      __defProp(target, name, { get: all2[name], enumerable: true });
  };

  // src/core/voice.js
  var V = { g: "f" };
  var W = Object.fromEntries(`أضيفي أضيف|ابدي ابدأ|إنتِ إنت|اختاري اختار|ارجعي ارجع|ارسمي ارسم|ارفعي ارفع|استعملي استعمل|اسحبي اسحب|اضغطي اضغط|اطبعي اطبع|اطبعيه اطبعه|افتحي افتح|افحصي افحص|اكتبي اكتب|اكتبيها اكتبها|المسي المس|المسيها المسها|انشري انشر|بدّلي بدّل|بدّليها بدّلها|تجمعين تجمع|تحذفين تحذف|تحذفينها تحذفها|تختارين تختار|تراجعي تراجع|تريدين تريد|تريدينها تريدها|تستعملينها تستعملها|تسحبين تسحب|تسوين تسوي|تضيفين تضيف|تطبعين تطبع|تطلعين تطلع|تعدلينها تعدلها|تعدّلينه تعدّله|تقصدين تقصد|تكتبيها تكتبها|تكدرين تكدر|تلصقين تلصق|تلكينها تلكاها|توصلين توصل|جرّبي جرّب|حطي حط|حطيها حطها|حوّليها حوّلها|خلّي خلّ|دوّري دوّر|رتّبي رتّب|رجّعيها رجّعها|زيدي زيد|سدي سد|شاركي شارك|شوفي شوف|شيلي شيل|صدّري صدّر|صغّري صغّر|صلّحي صلّح|طلبتِ طلبت|قسّميه قسّمه|قصي قص|قصّريه قصّره|قلّلي قلّل|قيسي قيس|كبّري كبّر|كمّلي كمّل|مسحتي مسحت|نزّلي نزّل|نشرتي نشرت|احذفي احذف|الصقي الصق|عدّليها عدّلها|فنانتك فنانك|غيّري غيّر|صلّحيها صلّحها|اطلبي اطلب|حدديها حددها|حددي حدد|صفّري صفّر|تفتحين تفتح|تشاركين تشارك|تختارينه تختاره|تدوسين تدوس|تسدين تسد|ترسلين ترسل|أنتِ أنت|خلّيه خلّه|صلّحيه صلّحه|الصقيه الصقه|انسخيه انسخه|تأكدي تأكد|أرفقيه أرفقه|أرفقي أرفق|نزّليه نزّله|أرسلي أرسل|راسلي راسل`.split("|").map((p2) => p2.split(" ")));
  var LABEL = { "حفلة مغنيتي": "حفلة أحلامي", صديقاتي: "أصدقائي", "صديقات وذكريات": "أصدقاء وذكريات", "يوم البنات": "يوم الشباب" };
  var OWN = { "صاحبة المشروع": "صاحب المشروع", "عروس 2027": "عريس 2027", "صديقات العمر": "أصدقاء العمر", "مهندسة قريباً": "مهندس قريباً", "أنام مرتاحة": "أنام مرتاح", "ممتنّة على كل شي": "ممتنّ على كل شي", "bride to be": "groom to be", "حفلة بنات": "حفلة شباب", "ويه البنات": "ويه الشباب", "يوم البنات": "يوم الشباب", "ارتاحي، سويتي اللي تگدرين عليه": "ارتاح، سويت اللي تگدر عليه", "فخورة بيك، وصلتي أبعد، كمّلي": "فخور بيك، وصلت أبعد، كمّل", "أول سيارة، وين نروح؟، أغاني الطريق، مفتاحي بجنطتي": "أول سيارة، وين نروح؟، أغاني الطريق، مفتاحي بجيبي", "الفستان، القاعة، المصورة، المسكة، الدعوات، شهر العسل": "البدلة، القاعة، المصور، المحابس، الدعوات، شهر العسل", "اسم المشروع، أول منتج، صور المنتجات، صفحة البيع، أول زبونة": "اسم المشروع، أول منتج، صور المنتجات، صفحة البيع، أول زبون", "قطع أقل، ألوان أهدأ، جنطة حلمي، كعب واحد مريح": "قطع أقل، ألوان أهدأ، ساعة حلمي، حذاء واحد مريح" };
  var word = (w) => W[w] || (w[0] === "و" && W[w.slice(1)] ? "و" + W[w.slice(1)] : w);
  var ui = (s) => V.g !== "m" || typeof s !== "string" ? s : LABEL[s] || s.replace(/[\u0621-\u0652\u0670]+/g, word);
  var own = (s) => V.g !== "m" ? s : OWN[s] || s;

  // src/ui/dom.js
  var L = { lang: "ar" };
  var t = (ar, en) => L.lang === "ar" ? ui(ar) : en;
  var h = (tag2, props2, ...kids) => {
    const e = document.createElement(tag2);
    for (const [k2, v] of Object.entries(props2 || {})) {
      if (v == null || v === false) continue;
      if (k2.startsWith("on")) e.addEventListener(k2.slice(2), v);
      else if (k2 === "class") e.className = v;
      else if (k2 === "html") e.innerHTML = v;
      else if (k2 === "style" && typeof v === "object") for (const [a, b2] of Object.entries(v)) a.startsWith("--") ? e.style.setProperty(a, b2) : e.style[a] = b2;
      else if (k2 in e && !/^(list|form|role)$/.test(k2) && typeof v !== "string") e[k2] = v;
      else e.setAttribute(k2, v === true ? "" : v);
    }
    e.append(...kids.flat(5).filter((x) => x != null && x !== false));
    return e;
  };
  var I = {
    undo: "M8 5L3 10l5 5M3 10h10a6 6 0 0 1 0 12H9",
    redo: "M16 5l5 5-5 5M21 10H11a6 6 0 0 0 0 12h4",
    home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
    export: "M12 15V3M7 8l5-5 5 5M4 14v6h16v-6",
    print: "M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z",
    sticker: "M20 12V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7zM13 20c0-5 2-8 7-8M8.5 9.5v.5M14 9.5v.5M8.5 13.5c1 1.2 2.4 1.5 3.6 1.2",
    image: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01",
    text: "M5 7V4h14v3M12 4v16M9 20h6",
    paper: "M5 3h10l4 4v14H5zM15 3v4h4",
    magic: "M5 19L16 8M14 4l.8 2.2L17 7l-2.200.8L14 10l-.8-2.200L11 7l2.200-.8zM20 11l.5 1.500L22 13l-1.500.5L20 15l-.5-1.500L18 13l1.500-.5z",
    layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
    target: "M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 12h.01",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
    copy: "M9 9h11v12H9zM15 9V3H4v12h5",
    lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
    unlock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.500-2",
    flip: "M12 3v18M9 7L3 17h6zM15 7l6 10h-6z",
    up: "M12 20V5M6 11l6-6 6 6",
    down: "M12 4v15M6 13l6 6 6-6",
    group: "M4 4h9v9H4zM11 11h9v9h-9z",
    crop: "M7 2v15h15M2 7h15v15",
    cut: "M6.500 15.500a3 3 0 1 0 .01 0M6.500 8.500a3 3 0 1 1 .01 0M9 14L20 5M9 10l11 9",
    check: "M4 12l6 6L20 6",
    close: "M5 5l14 14M19 5L5 19",
    plus: "M12 4v16M4 12h16",
    minus: "M4 12h16",
    rotate: "M20 12a8 8 0 1 1-3-6.200M20 3v5h-5",
    star: "M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z",
    search: "M11 4a7 7 0 1 0 .01 0M16 16l5 5",
    camera: "M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 .01 0",
    edit: "M4 20l1-5L16 4l4 4L9 19z",
    eye: "M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 9a3 3 0 1 0 .01 0",
    eyeoff: "M3 3l18 18M6 7c-2 1.300-3 3-4 5 5 8 13 7 16 5M10 5c5-.6 9 2 12 7l-2 3",
    share: "M18 4a2.500 2.500 0 1 0 .01 0M6 9.500a2.500 2.500 0 1 0 .01 0M18 15a2.500 2.500 0 1 0 .01 0M8 11l8-4M8 13l8 4",
    folder: "M3 5h6l2 3h10v11H3z",
    size: "M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    fit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
    grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
    top: "M5 4h14M12 20V9M7 14l5-5 5 5",
    bottom: "M5 20h14M12 4v11M7 10l5 5 5-5",
    under: "M4 8l8-4 8 4-8 4zM4 13l8 4 8-4M12 17v4M9.500 19l2.500 2 2.500-2",
    "align-l": "M4 3v18M8 7h12M8 16h7",
    "align-c": "M12 3v18M5 7h14M8 16h8",
    "align-r": "M20 3v18M4 7h12M9 16h7",
    "align-t": "M3 4h18M8 8v12M16 8v7",
    "align-m": "M3 12h18M8 5v14M16 8v8",
    "align-b": "M3 20h18M8 4v12M16 9v7",
    grow: "M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5",
    select: "M4 4h3M10 4h4M17 4h3v3M20 10v4M20 17v3h-3M14 20h-4M7 20H4v-3M4 14v-4M4 7V4"
  };
  var icon = (n, s = 22) => {
    const e = h("span", { class: "ic", "aria-hidden": "true" });
    e.innerHTML = `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${I[n]}"/></svg>`;
    return e;
  };
  var btn = (ic, label, onclick, o = {}) => h("button", { type: "button", class: "b " + (o.class || ""), "aria-label": label, title: label, onclick, disabled: !!o.disabled, "aria-pressed": o.pressed == null ? null : String(!!o.pressed), "data-act": o.act }, ic && icon(ic), o.show === false ? null : h("span", { class: "lb" }, label));
  var slider = (label, v, min, max, step, on, done, fmt = (x) => x) => {
    const out = h("output", {}, String(fmt(v))), i = h("input", { type: "range", min: String(min), max: String(max), step: String(step), "aria-label": label, oninput: () => {
      out.textContent = fmt(+i.value);
      on(+i.value);
    }, onchange: () => done?.(+i.value) });
    i.value = v;
    return h("label", { class: "sl" }, h("span", {}, label), i, out);
  };
  var chips = (label, list, cur, on) => h("div", { class: "chips", role: "group", "aria-label": label }, list.map(([id, name, x]) => h("button", { type: "button", class: "chip", "aria-pressed": String(id === cur), onclick: () => on(id) }, x || null, name)));
  var SW = ["#1d2238", "#fffdf8", "#e8432b", "#f59ab8", "#fbd3de", "#c23a66", "#f4b62c", "#ffe08a", "#3f9062", "#a5dcc4", "#2e62bd", "#93cbec", "#6b3a6e", "#c3b1ec", "#7b4a2c", "#c99c69", "#d9a441", "#98a2b6"];
  var colors = (label, cur, on) => {
    const pick = h("input", { type: "color", "aria-label": t("لون مخصص", "Custom colour"), oninput: () => on(pick.value, true), onchange: () => on(pick.value) });
    pick.value = cur;
    return h("div", { class: "fld" }, h("span", { class: "fl" }, label), h("div", { class: "sw", role: "group", "aria-label": label }, SW.map((c2) => h("button", { type: "button", class: "swb", style: { background: c2 }, "aria-label": c2, "aria-pressed": String(c2 === cur), onclick: () => on(c2) })), h("span", { class: "swp" }, pick)));
  };
  var live;
  function toast(msg, act) {
    live ||= document.body.appendChild(h("div", { class: "toasts", role: "status", "aria-live": "polite" }));
    const e = h("div", { class: "toast" }, h("span", {}, msg), act && h("button", { type: "button", onclick: () => {
      act[1]();
      e.remove();
    } }, act[0]));
    live.append(e);
    while (live.children.length > 1) live.firstChild.remove();
    setTimeout(() => e.remove(), act ? 7e3 : 3600);
  }
  function dialog(title, body, { wide = false, full = false, foot = [], onclose, cls = "" } = {}) {
    live?.replaceChildren();
    const prev = document.activeElement;
    let close;
    const x = btn("close", t("إغلاق", "Close"), () => close(null), { show: false }), box = h("div", { class: `dlg ${wide ? "wide" : ""} ${full ? "full" : ""} ${cls}`, role: "dialog", "aria-modal": "true", "aria-label": title, tabindex: "-1" }, h("header", {}, h("h2", {}, title), x), h("div", { class: "body" }, body), foot.length ? h("footer", {}, foot) : null), veil = h("div", { class: "veil", onpointerdown: (e) => e.target === veil && !full && close(null) }, box);
    const p2 = new Promise((ok) => {
      close = (v) => {
        if (!veil.isConnected) return;
        veil.remove();
        onclose?.(v);
        removeEventListener("keydown", esc);
        prev?.isConnected && prev.focus({ preventScroll: true });
        const top = [...document.querySelectorAll(".veil .dlg")].at(-1);
        if (top && !top.contains(document.activeElement)) top.focus({ preventScroll: true });
        ok(v);
      };
    });
    const esc = (e) => {
      if (e.key === "Escape" && document.activeElement === document.body && [...document.querySelectorAll(".veil")].at(-1) === veil) close(null);
    };
    addEventListener("keydown", esc);
    veil.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close(null);
      }
      if (e.key === "Tab") {
        const f3 = [...box.querySelectorAll('button:not(:disabled),input,select,textarea,a[href],[tabindex="0"]')].filter((q) => q.offsetParent);
        if (!f3.length) return;
        const a = f3[0], z = f3[f3.length - 1];
        if (e.shiftKey && (document.activeElement === a || document.activeElement === box)) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    });
    document.body.append(veil);
    box.focus({ preventScroll: true });
    return { close, box, done: p2 };
  }
  var ask = (title, msg, yes, danger) => {
    const d = dialog(title, h("p", {}, msg), { foot: [h("button", { type: "button", class: "btn " + (danger ? "bad" : "pri"), onclick: () => d.close(true) }, yes), h("button", { type: "button", class: "btn", onclick: () => d.close(false) }, t("إلغاء", "Cancel"))] });
    return d.done;
  };
  var prompt = (title, value = "", hint = "", extra = "") => {
    const i = h("input", { type: "text", maxlength: "60", dir: "auto", "data-act": "prompt", "aria-label": title, onkeydown: (e) => e.key === "Enter" && d.close(i.value) }), d = dialog(title, [i, hint ? h("p", { class: "hint" }, hint) : ""], { foot: [h("button", { type: "button", class: "btn pri", "data-act": "prompt-ok", onclick: () => d.close(i.value) }, t("حفظ", "Save")), extra ? h("button", { type: "button", class: "btn bad", onclick: () => d.close(false) }, extra) : null, h("button", { type: "button", class: "btn", onclick: () => d.close(null) }, t("إلغاء", "Cancel"))] });
    i.value = value;
    i.focus();
    i.select();
    return d.done;
  };
  var host;
  var dl = async () => host !== void 0 ? host : host = self.claude?.use ? await Promise.race([self.claude.use("downloads").catch(() => null), new Promise((r) => setTimeout(() => r(null), 5e3))]) : null;
  var warmDownloads = () => {
    if (self.claude?.use) dl();
  };
  async function saveFile(name, blob) {
    const d = await dl();
    if (d) {
      try {
        await d.save({ filename: name, data: blob });
        return true;
      } catch (e) {
        if (e?.name === "AbortError" || /declin|cancel|denied/i.test(String(e?.code || e?.message))) return false;
        throw e;
      }
    }
    const u = URL.createObjectURL(blob), a = h("a", { href: u, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 6e4);
    return true;
  }
  var canShare = (f3) => {
    try {
      return !!navigator.canShare?.({ files: [f3] }) && !self.claude?.use;
    } catch {
      return false;
    }
  };

  // src/render/canvas.js
  var mk = (w, h2) => {
    const c2 = document.createElement("canvas");
    c2.width = Math.max(1, Math.round(w));
    c2.height = Math.max(1, Math.round(h2));
    return c2;
  };
  var free = (c2) => {
    if (c2?.getContext) c2.width = c2.height = 1;
  };
  var rng = (s) => () => {
    s |= 0;
    s = s + 1831565813 | 0;
    let t3 = Math.imul(s ^ s >>> 15, 1 | s);
    t3 = t3 + Math.imul(t3 ^ t3 >>> 7, 61 | t3) ^ t3;
    return ((t3 ^ t3 >>> 14) >>> 0) / 4294967296;
  };
  function alphaBox(c2, thr = 8) {
    const { width: w, height: h2 } = c2, d = c2.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h2).data;
    let x0 = w, y0 = h2, x1 = -1, y1 = -1;
    for (let y = 0; y < h2; y++) {
      const r = y * w * 4 + 3;
      let a = 0;
      while (a < w && d[r + a * 4] <= thr) a++;
      if (a === w) continue;
      let b2 = w - 1;
      while (d[r + b2 * 4] <= thr) b2--;
      if (a < x0) x0 = a;
      if (b2 > x1) x1 = b2;
      if (y < y0) y0 = y;
      y1 = y;
    }
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  var grain;
  var grainTile = () => {
    if (grain) return grain;
    grain = mk(256, 256);
    const x = grain.getContext("2d"), d = x.createImageData(256, 256), r = rng(7);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 255 - r() ** 2 * 28;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return grain;
  };
  function texture(c2, paint, op = "multiply", alpha = 1) {
    const t3 = mk(c2.width, c2.height), x = t3.getContext("2d");
    x.save();
    paint(x, t3.width, t3.height);
    x.restore();
    x.globalCompositeOperation = "destination-in";
    x.drawImage(c2, 0, 0);
    const y = c2.getContext("2d");
    y.save();
    y.setTransform(1, 0, 0, 1, 0, 0);
    y.globalAlpha = alpha;
    y.globalCompositeOperation = op;
    y.drawImage(t3, 0, 0);
    y.restore();
    free(t3);
  }
  function dilate(c2, r, color, pad = Math.ceil(r)) {
    const o = mk(c2.width + pad * 2, c2.height + pad * 2), x = o.getContext("2d"), n = Math.min(64, Math.max(16, Math.round(r * 2.2)));
    x.drawImage(c2, pad, pad);
    x.drawImage(c2, pad, pad);
    for (let k2 = 1; k2 <= Math.max(1, Math.ceil(r / 14)); k2++) {
      const q = r * k2 / Math.max(1, Math.ceil(r / 14));
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        x.drawImage(c2, pad + Math.cos(a) * q, pad + Math.sin(a) * q);
      }
    }
    if (color) {
      x.globalCompositeOperation = "source-in";
      x.fillStyle = color;
      x.fillRect(0, 0, o.width, o.height);
      x.globalCompositeOperation = "source-over";
    }
    return o;
  }

  // src/render/text.js
  var DEF = '"IBM Plex Sans Arabic",sans-serif';
  var RTL = /[\u0590-\u08ff\ufb1d-\ufefc]/;
  var LTR = /[A-Za-z\u00c0-\u024f]/;
  var dirOf = (s) => {
    for (const c2 of s) {
      if (RTL.test(c2)) return "rtl";
      if (LTR.test(c2)) return "ltr";
    }
    return "rtl";
  };
  var digits = (s, m) => m === "latin" ? s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)) : m === "arabic" ? s.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : s;
  var BOLD = /* @__PURE__ */ new Set(["IBM Plex Sans Arabic", "Amiri", "Aref Ruqaa", "Marhey", "Reem Kufi", "Playfair Display"]);
  var SEMI = /* @__PURE__ */ new Set(["El Messiri", "Readex Pro", "Lemonada", "Mirza", "Dancing Script", "Caveat", "Cormorant Garamond"]);
  var css = (font, px) => `${BOLD.has(font) ? 700 : SEMI.has(font) ? 600 : 400} ${px}px "${font}",${DEF}`;
  var mc;
  var M = () => mc ||= mk(4, 4).getContext("2d");
  var PAPERS = [["#e8432b", "#fffdf8"], ["#ffe08a", "#1d2238"], ["#1d2238", "#fffdf8"], ["#2e62bd", "#fffdf8"], ["#fffdf8", "#e8432b"], ["#f59ab8", "#1d2238"], ["#fffdf8", "#1d2238"], ["#a5dcc4", "#1d2238"], ["#f4b62c", "#1d2238"], ["#c3b1ec", "#1d2238"]];
  var MF = { rtl: ["Lalezar", "Rakkas", "Aref Ruqaa", "IBM Plex Sans Arabic", "Marhey"], ltr: ["Anton", "Abril Fatface", "Special Elite", "Pacifico", "Anton"] };
  var PAD = { plain: [0.12, 0.1], torn: [0.62, 0.42], strip: [0.42, 0.14], marker: [0.3, 0.06], kraft: [0.95, 0.42], label: [0.85, 0.48], ticket: [0.95, 0.5], stamp: [0.5, 0.3], sticky: [0.55, 0.6], bubble: [0.65, 0.42], dymo: [0.4, 0.16] };
  var pieces = (s, ls) => {
    if (!ls) return null;
    const ar = RTL.test(s), la = /[A-Za-z0-9\u00c0-\u024f]/.test(s);
    if (ar && la) return null;
    const p2 = ar ? s.split(" ").filter(Boolean) : [...s];
    return p2.length > 1 ? { p: p2, ar } : null;
  };
  var lineWidth = (x, s, ls, px) => {
    const q = pieces(s, ls);
    if (!q) {
      const m = x.measureText(s);
      return Math.max(m.width, (m.actualBoundingBoxRight || 0) + (m.actualBoundingBoxLeft || 0));
    }
    const gap = ls * px, sp2 = q.ar ? x.measureText(" ").width : 0;
    return q.p.reduce((a, w) => a + x.measureText(w).width, 0) + (q.p.length - 1) * (gap * (q.ar ? 2 : 1) + sp2);
  };
  function layout(i) {
    const s = digits(i.text || " ", i.digits), dir = dirOf(s), x = M(), px = 100, wrap2 = i.wrap ? i.wrap / i.size * px : 0;
    if (i.treat === "magazine") return magazine(i, s, dir, wrap2);
    x.font = css(i.font, px);
    x.direction = dir;
    const lines = [];
    for (const para of s.split("\n")) {
      let cur = "";
      for (const w2 of para.split(" ")) {
        const t3 = cur ? cur + " " + w2 : w2;
        if (wrap2 && cur && lineWidth(x, t3, i.ls, px) > wrap2) {
          lines.push(cur);
          cur = w2;
        } else cur = t3;
      }
      lines.push(cur);
    }
    let asc = 0.8, desc = 0.3;
    for (const l of lines) {
      const m = x.measureText(l || " ");
      asc = Math.max(asc, (m.actualBoundingBoxAscent || 80) / px + 0.04);
      desc = Math.max(desc, (m.actualBoundingBoxDescent || 25) / px + 0.04);
    }
    const ws = lines.map((l) => lineWidth(x, l, i.ls, px) / px), tw = Math.max(0.4, ...ws), ex = (i.sw || 0) + ({ soft: 0.16, hard: 0.1, glow: 0.3, echo: 0.2 }[i.fx] || 0), pad = PAD[i.treat] || PAD.plain, ph = pad[0] + ex, pv = pad[1] + ex, tail = i.treat === "bubble" ? 0.55 : 0;
    const strip = i.treat === "strip" || i.treat === "marker" || i.treat === "dymo", lh = strip ? Math.max(i.lh, asc + desc + 0.3) : Math.max(i.lh, (asc + desc) * 0.86);
    const th = asc + desc + (lines.length - 1) * lh;
    let w = tw + ph * 2, h2 = th + pv * 2 + tail;
    if (i.treat === "sticky") h2 = Math.max(h2, w * 0.82);
    const flat2 = { dir, lines, ws, asc, desc, lh, tw, th, w, h: h2, ph, pv, tail };
    if (!i.cv || i.treat !== "plain") return flat2;
    const th2 = Math.max(0.12, Math.abs(i.cv) / 100 * Math.PI * 1.15), up = i.cv > 0, r = Math.max(w / th2, h2 * 0.75), a = w / r / 2, o = r + h2 / 2, n = r - h2 / 2, wide = a >= Math.PI / 2 ? 2 * o : 2 * o * Math.sin(a), low = Math.cos(a) > 0 ? n * Math.cos(a) : o * Math.cos(a);
    return { ...flat2, w: wide, h: o - low, arc: { r, a, o, up, sw: w, sh: h2 } };
  }
  function magazine(i, s, dir, wrap2) {
    const x = M(), r = rng(i.seed * 97 + 13), toks = [];
    for (const para of s.split("\n")) {
      const a = [];
      for (const w2 of para.split(" ").filter(Boolean)) {
        const d = RTL.test(w2) ? "rtl" : LTR.test(w2) ? "ltr" : dir, l = a[a.length - 1];
        if (l && d !== dir && l.d === d) l.t += " " + w2;
        else a.push({ t: w2, d });
      }
      toks.push(a);
    }
    const single = toks.flat().length === 1 && dir === "ltr" && !/\s/.test(s) && s.length < 12;
    if (single) toks[0] = [...toks[0][0].t].map((t3) => ({ t: t3, d: "ltr" }));
    const rows = [];
    let k2 = Math.floor(r() * 10);
    for (const a of toks) {
      let row = [], rw = 0;
      for (const t3 of a) {
        const f3 = i.font && r() < 0.45 && t3.d === "rtl" === RTL.test(s) ? i.font : MF[t3.d][Math.floor(r() * 5)], sz = 0.88 + r() * 0.34;
        x.font = css(f3, 100);
        x.direction = t3.d;
        const m = x.measureText(t3.t), as = Math.max(0.62, (m.actualBoundingBoxAscent || 70) / 100), ds = Math.max(0.12, (m.actualBoundingBoxDescent || 10) / 100), w2 = Math.max(m.width / 100, 0.3) * sz + 0.34, h3 = (as + ds) * sz + 0.3;
        k2 = (k2 + 1 + Math.floor(r() * 3)) % PAPERS.length;
        const chip = { ...t3, f: f3, sz, as, ds, w: w2, h: h3, tw: m.width / 100 * sz, c: PAPERS[k2], a: (r() - 0.5) * 9, dy: (r() - 0.5) * 0.12, seed: Math.floor(r() * 1e5), pat: r() };
        if (wrap2 && row.length && (rw + w2) * 100 > wrap2) {
          rows.push([row, rw]);
          row = [];
          rw = 0;
        }
        row.push(chip);
        rw += w2 + 0.03;
      }
      if (row.length) rows.push([row, rw]);
    }
    if (!rows.length) return layout({ ...i, treat: "plain", text: " " });
    const hs = rows.map(([row]) => Math.max(...row.map((c2) => c2.h))), w = Math.max(...rows.map((q) => q[1])) + 0.3, h2 = hs.reduce((a, b2) => a + b2 * 0.93, 0) + 0.34;
    return { dir, rows, hs, w, h: h2, magazine: true };
  }
  var jag = (x, x0, y0, w, h2, r, amp, st, sides = "trbl") => {
    const e = (a, b2, c2, d, q) => {
      const l = Math.hypot(c2 - a, d - b2), n = q ? Math.max(2, Math.round(l / st)) : 1;
      for (let i = 0; i < n; i++) {
        const t3 = i / n, j = q && i ? (r() - 0.5) * 2 * amp : 0;
        x.lineTo(a + (c2 - a) * t3 - (d - b2) / l * j, b2 + (d - b2) * t3 + (c2 - a) / l * j);
      }
    };
    x.beginPath();
    e(x0, y0, x0 + w, y0, sides.includes("t"));
    e(x0 + w, y0, x0 + w, y0 + h2, sides.includes("r"));
    e(x0 + w, y0 + h2, x0, y0 + h2, sides.includes("b"));
    e(x0, y0 + h2, x0, y0, sides.includes("l"));
    x.closePath();
  };
  var shadow = (x, e, on = true) => {
    x.shadowColor = on ? "rgba(20,13,43,.30)" : "transparent";
    x.shadowBlur = on ? e * 0.09 : 0;
    x.shadowOffsetX = on ? e * 0.02 : 0;
    x.shadowOffsetY = on ? e * 0.045 : 0;
  };
  function drawText(i, e) {
    const l0 = layout(i);
    if (l0.arc) return bend(drawText({ ...i, cv: 0 }, e), l0, e);
    const l = l0, c2 = mk(l.w * e, l.h * e), x = c2.getContext("2d"), r = rng(i.seed * 31 + 5), W3 = c2.width, H = c2.height;
    x.textBaseline = "alphabetic";
    x.lineJoin = "round";
    if (l.magazine) {
      let y = 0.17;
      l.rows.forEach(([row, rw], ri) => {
        const free0 = l.w - 0.3 - rw, off = i.align === "center" ? free0 / 2 : i.align === "start" === (l.dir === "ltr") ? 0 : free0;
        let cx = l.dir === "rtl" ? l.w - 0.15 - (free0 - off) : 0.15 + off;
        for (const q of row) {
          const bx = l.dir === "rtl" ? cx - q.w : cx, by = y + (l.hs[ri] - q.h) / 2 + q.dy;
          x.save();
          x.translate((bx + q.w / 2) * e, (by + q.h / 2) * e);
          x.rotate(q.a * Math.PI / 180);
          const qr = rng(q.seed), w = q.w * e, h2 = q.h * e;
          shadow(x, e);
          jag(x, -w / 2, -h2 / 2, w, h2, qr, e * 0.018, e * 0.09, q.pat > 0.5 ? "trbl" : "");
          x.fillStyle = q.c[0];
          x.fill();
          shadow(x, e, false);
          x.save();
          x.clip();
          x.globalAlpha = 0.16;
          x.fillStyle = q.c[1];
          if (q.pat < 0.22) for (let a = -w; a < w; a += e * 0.12) for (let b2 = -h2; b2 < h2; b2 += e * 0.12) {
            x.beginPath();
            x.arc(a + b2 / e * 3, b2, e * 0.022, 0, 7);
            x.fill();
          }
          else if (q.pat > 0.82) for (let a = -w; a < w; a += e * 0.13) x.fillRect(a, -h2, e * 0.045, h2 * 2);
          x.restore();
          x.font = css(q.f, q.sz * e);
          x.direction = q.d;
          x.textAlign = "center";
          x.fillStyle = q.c[1];
          x.fillText(q.t, 0, (q.as - q.ds) / 2 * q.sz * e);
          x.restore();
          cx += l.dir === "rtl" ? -(q.w + 0.03) : q.w + 0.03;
        }
        y += l.hs[ri] * 0.93;
      });
      return c2;
    }
    const m = 0.06 * e, P3 = i.paper, box = () => {
      x.beginPath();
      x.rect(m, m, W3 - 2 * m, H - 2 * m);
    };
    const lineX = (n) => {
      const a = i.align === "center" ? 0.5 : i.align === "start" === (l.dir === "ltr") ? 0 : 1;
      return (l.ph + (l.tw - l.ws[n]) * a + l.ws[n] / 2) * e;
    }, y0 = i.treat === "sticky" ? (l.h - l.th) / 2 + 0.05 : l.pv;
    switch (i.treat) {
      case "torn":
        shadow(x, e);
        jag(x, m, m, W3 - 2 * m, H - 2 * m, r, e * 0.045, e * 0.13);
        x.fillStyle = "#fff";
        x.fill();
        shadow(x, e, false);
        jag(x, m + e * 0.05, m + e * 0.04, W3 - 2 * m - e * 0.1, H - 2 * m - e * 0.08, r, e * 0.04, e * 0.13);
        x.fillStyle = P3;
        x.fill();
        break;
      case "strip":
        l.lines.forEach((t3, n) => {
          const w = l.ws[n] * e + l.ph * 2 * e * 0.8, cy = (y0 + l.asc + n * l.lh + (l.desc - l.asc) / 2) * e, h2 = (l.asc + l.desc + 0.2) * e;
          x.save();
          x.translate(lineX(n), cy);
          x.rotate((r() - 0.5) * 2.4 * Math.PI / 180);
          shadow(x, e);
          jag(x, -w / 2, -h2 / 2, w, h2, r, e * 0.03, e * 0.12, "rl");
          x.fillStyle = P3;
          x.fill();
          x.restore();
        });
        break;
      case "marker":
        x.globalAlpha = 0.92;
        l.lines.forEach((t3, n) => {
          const w = l.ws[n] * e + l.ph * 1.7 * e, cx = lineX(n), cy = (y0 + l.asc + n * l.lh - 0.18) * e, h2 = 0.62 * e;
          x.beginPath();
          const N3 = 5;
          x.moveTo(cx - w / 2, cy - h2 / 2 + r() * h2 * 0.2);
          x.lineTo(cx + w / 2 - r() * h2 * 0.2, cy - h2 / 2 - h2 * 0.08);
          for (let k2 = 1; k2 <= N3; k2++) x.lineTo(cx + w / 2 - (k2 % 2 ? 0 : h2 * 0.18), cy - h2 / 2 + h2 * k2 / N3);
          x.lineTo(cx - w / 2 + h2 * 0.15, cy + h2 / 2 + h2 * 0.06);
          for (let k2 = N3 - 1; k2 > 0; k2--) x.lineTo(cx - w / 2 + (k2 % 2 ? 0 : h2 * 0.18), cy - h2 / 2 + h2 * k2 / N3);
          x.closePath();
          x.fillStyle = P3;
          x.fill();
        });
        x.globalAlpha = 1;
        break;
      case "dymo":
        l.lines.forEach((t3, n) => {
          const w = l.ws[n] * e + l.ph * 2 * e * 0.86, cy = (y0 + l.asc + n * l.lh + (l.desc - l.asc) / 2) * e, h2 = (l.asc + l.desc + 0.18) * e, cx = lineX(n);
          shadow(x, e);
          x.fillStyle = P3;
          x.beginPath();
          x.rect(cx - w / 2, cy - h2 / 2, w, h2);
          x.fill();
          shadow(x, e, false);
          x.fillStyle = "rgba(255,255,255,.22)";
          x.fillRect(cx - w / 2, cy - h2 / 2, w, h2 * 0.09);
          x.fillStyle = "rgba(0,0,0,.18)";
          x.fillRect(cx - w / 2, cy + h2 / 2 - h2 * 0.07, w, h2 * 0.07);
        });
        break;
      case "kraft": {
        shadow(x, e);
        const k2 = Math.min(H * 0.32, e * 0.8);
        x.beginPath();
        x.moveTo(m, m + k2);
        x.lineTo(m + k2, m);
        x.lineTo(W3 - m, m);
        x.lineTo(W3 - m, H - m);
        x.lineTo(m + k2, H - m);
        x.lineTo(m, H - m - k2);
        x.closePath();
        x.fillStyle = P3;
        x.fill();
        shadow(x, e, false);
        x.setLineDash([e * 0.12, e * 0.09]);
        x.lineWidth = e * 0.03;
        x.strokeStyle = i.ink;
        x.globalAlpha = 0.5;
        x.stroke(new Path2D());
        x.strokeRect(m + k2 * 1, m + e * 0.12, W3 - 2 * m - k2 - e * 0.12, H - 2 * m - e * 0.24);
        x.globalAlpha = 1;
        x.setLineDash([]);
        x.beginPath();
        x.arc(m + k2 * 0.62, H / 2, e * 0.16, 0, 7);
        x.fillStyle = "#fff3dc";
        x.fill();
        x.beginPath();
        x.arc(m + k2 * 0.62, H / 2, e * 0.075, 0, 7);
        x.fillStyle = "rgba(40,20,5,.75)";
        x.fill();
        break;
      }
      case "label": {
        shadow(x, e);
        const k2 = e * 0.3;
        const q = (o) => {
          x.beginPath();
          x.moveTo(m + o + k2, m + o);
          x.lineTo(W3 - m - o - k2, m + o);
          x.arc(W3 - m - o, m + o, k2, Math.PI, Math.PI / 2, true);
          x.lineTo(W3 - m - o, H - m - o - k2);
          x.arc(W3 - m - o, H - m - o, k2, -Math.PI / 2, Math.PI, true);
          x.lineTo(m + o + k2, H - m - o);
          x.arc(m + o, H - m - o, k2, 0, -Math.PI / 2, true);
          x.lineTo(m + o, m + o + k2);
          x.arc(m + o, m + o, k2, Math.PI / 2, 0, true);
          x.closePath();
        };
        q(0);
        x.fillStyle = P3;
        x.fill();
        shadow(x, e, false);
        q(e * 0.12);
        x.strokeStyle = i.ink;
        x.lineWidth = e * 0.045;
        x.stroke();
        q(e * 0.2);
        x.lineWidth = e * 0.018;
        x.stroke();
        break;
      }
      case "ticket": {
        shadow(x, e);
        const k2 = Math.min(e * 0.3, H * 0.18);
        x.beginPath();
        x.moveTo(m, m);
        x.lineTo(W3 - m, m);
        x.lineTo(W3 - m, H / 2 - k2);
        x.arc(W3 - m, H / 2, k2, -Math.PI / 2, Math.PI / 2, true);
        x.lineTo(W3 - m, H - m);
        x.lineTo(m, H - m);
        x.lineTo(m, H / 2 + k2);
        x.arc(m, H / 2, k2, Math.PI / 2, -Math.PI / 2, true);
        x.closePath();
        x.fillStyle = P3;
        x.fill();
        shadow(x, e, false);
        x.strokeStyle = i.ink;
        x.globalAlpha = 0.75;
        x.lineWidth = e * 0.03;
        for (const yy of [m + e * 0.13, H - m - e * 0.13]) {
          x.beginPath();
          x.moveTo(m + e * 0.14, yy);
          x.lineTo(W3 - m - e * 0.14, yy);
          x.stroke();
        }
        x.setLineDash([e * 0.09, e * 0.09]);
        for (const xx of [m + e * 0.55, W3 - m - e * 0.55]) {
          x.beginPath();
          x.moveTo(xx, m + e * 0.13);
          x.lineTo(xx, H - m - e * 0.13);
          x.stroke();
        }
        x.setLineDash([]);
        x.globalAlpha = 1;
        break;
      }
      case "stamp": {
        x.strokeStyle = i.ink;
        const q = (o, w) => {
          x.lineWidth = w;
          x.beginPath();
          x.roundRect ? x.roundRect(m + o, m + o, W3 - 2 * m - 2 * o, H - 2 * m - 2 * o, e * 0.16) : x.rect(m + o, m + o, W3 - 2 * m - 2 * o, H - 2 * m - 2 * o);
          x.stroke();
        };
        q(e * 0.05, e * 0.1);
        q(e * 0.17, e * 0.03);
        break;
      }
      case "sticky": {
        shadow(x, e);
        const k2 = Math.min(W3, H) * 0.16;
        x.beginPath();
        x.moveTo(m, m);
        x.lineTo(W3 - m, m);
        x.lineTo(W3 - m, H - m - k2);
        x.lineTo(W3 - m - k2, H - m);
        x.lineTo(m, H - m);
        x.closePath();
        x.fillStyle = P3;
        x.fill();
        shadow(x, e, false);
        x.fillStyle = "rgba(0,0,0,.05)";
        x.fillRect(m, m, W3 - 2 * m, H * 0.13);
        x.beginPath();
        x.moveTo(W3 - m, H - m - k2);
        x.quadraticCurveTo(W3 - m - k2 * 0.75, H - m - k2 * 0.85, W3 - m - k2, H - m);
        x.closePath();
        x.fillStyle = "rgba(0,0,0,.18)";
        x.fill();
        break;
      }
      case "bubble": {
        shadow(x, e);
        const b2 = H - m - l.tail * e, k2 = Math.min(e * 0.5, b2 * 0.4);
        x.beginPath();
        x.moveTo(m + k2, m);
        x.arcTo(W3 - m, m, W3 - m, b2, k2);
        x.arcTo(W3 - m, b2, m, b2, k2);
        x.lineTo(W3 * 0.42, b2);
        x.lineTo(W3 * 0.27, H - m);
        x.lineTo(W3 * 0.26, b2);
        x.arcTo(m, b2, m, m, k2);
        x.arcTo(m, m, W3, m, k2);
        x.closePath();
        x.fillStyle = P3;
        x.fill();
        shadow(x, e, false);
        x.strokeStyle = "rgba(0,0,0,.12)";
        x.lineWidth = e * 0.02;
        x.stroke();
        break;
      }
    }
    x.font = css(i.font, e);
    x.direction = l.dir;
    x.textAlign = "center";
    x.fillStyle = i.ink;
    if (i.treat === "dymo") {
      x.shadowColor = "rgba(0,0,0,.35)";
      x.shadowOffsetY = e * 0.025;
      x.shadowBlur = e * 0.01;
    }
    const put3 = (how, dx = 0, dy = 0) => l.lines.forEach((t3, n) => run(x, how, t3, lineX(n) + dx * e, (y0 + l.asc + n * l.lh + dy) * e, i.ls, l.ws[n] * e, e));
    if (i.fx === "echo") {
      x.strokeStyle = i.fc;
      x.lineWidth = e * 0.028;
      for (const k2 of [3, 2, 1]) put3("strokeText", 0.05 * k2, 0.05 * k2);
    } else if (i.fx === "hard") {
      x.fillStyle = x.strokeStyle = i.fc;
      if (i.sw) {
        x.lineWidth = i.sw * 2 * e;
        put3("strokeText", 0.07, 0.07);
      }
      put3("fillText", 0.07, 0.07);
      x.fillStyle = i.ink;
    } else if (i.fx === "soft" || i.fx === "glow") {
      x.shadowColor = i.fc;
      x.shadowBlur = e * (i.fx === "glow" ? 0.26 : 0.1);
      x.shadowOffsetY = i.fx === "glow" ? 0 : e * 0.05;
    }
    if (i.sw) {
      x.strokeStyle = i.sc;
      x.lineWidth = i.sw * 2 * e;
      put3("strokeText");
      if (i.fx === "soft" || i.fx === "glow") shadow(x, e, false);
    }
    put3("fillText");
    if (i.fx === "glow" && !i.sw) put3("fillText");
    shadow(x, e, false);
    if (i.treat === "stamp") {
      x.globalCompositeOperation = "destination-out";
      const q = rng(i.seed + 3), N3 = Math.min(900, Math.round(l.w * l.h * 42));
      for (let k2 = 0; k2 < N3; k2++) {
        x.globalAlpha = 0.35 + q() * 0.5;
        x.beginPath();
        x.arc(q() * W3, q() * H, e * (6e-3 + q() * 0.022), 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = "source-over";
    }
    return c2;
  }
  function run(x, how, s, cx, y, ls, w, e) {
    const q = pieces(s, ls);
    if (!q) return x[how](s, cx, y);
    const al = x.textAlign;
    x.textAlign = "left";
    const gap = ls * e * (q.ar ? 2 : 1) + (q.ar ? x.measureText(" ").width : 0);
    let p2 = q.ar ? cx + w / 2 : cx - w / 2;
    for (const t3 of q.p) {
      const m = x.measureText(t3).width;
      if (q.ar) {
        p2 -= m;
        x[how](t3, p2, y);
        p2 -= gap;
      } else {
        x[how](t3, p2, y);
        p2 += m + gap;
      }
    }
    x.textAlign = al;
  }
  function bend(s, l, e) {
    const { r, a, o, up, sw } = l.arc, c2 = mk(l.w * e, l.h * e), x = c2.getContext("2d"), W3 = s.width, st = Math.max(1, Math.min(3, Math.round(e / 60))), cx = c2.width / 2, cy = up ? o * e : c2.height - o * e;
    x.imageSmoothingQuality = "high";
    for (let u = 0; u < W3; u += st) {
      const t3 = ((u + st / 2) / W3 - 0.5) * 2 * a, k2 = Math.min(st, W3 - u);
      x.save();
      x.translate(cx, cy);
      x.rotate(up ? t3 : -t3);
      const lift = up ? -(r * e) - s.height / 2 : r * e - s.height / 2, grow = l.arc.o / r * k2 + 0.8;
      x.drawImage(s, u, 0, k2, s.height, -grow / 2, lift, grow, s.height);
      x.restore();
    }
    return c2;
  }

  // src/render/cards.js
  var CARD_AR = { ticket: 2.5, playlist: 0.82, cover: 0.74, day: 0.86, saving: 1.7, boarding: 2.35, note: 2.9, list: 0.76, invite: 0.72, booth: 0.36, postcard: 1.5, pin: 1.9, sign: 1.5, scarf: 4.2 };
  var CARD_FIELDS = { ticket: [["a", "العنوان", "Title"], ["b", "السطر الثاني", "Second line"], ["c", "التاريخ والمكان", "Date and place"]], playlist: [["a", "اسم القائمة", "List name"], ["b", "الوصف", "Description"], ["c", "الأغاني، بين كل وحدة فارزة", "Songs, separated by commas"]], cover: [["a", "اسم المجلة", "Magazine name"], ["b", "العنوان الكبير", "Headline"], ["c", "عناوين صغيرة بفارزة", "Small lines, separated by commas"]], day: [["a", "الشهر", "Month"], ["b", "اليوم", "Day"], ["c", "شنو بيه؟", "What happens?"]], saving: [["a", "شنو تجمعين إله؟", "Saving for"], ["b", "المبلغ أو الهدف", "Amount or goal"], ["n", "وين وصلت؟", "Progress"]], boarding: [["a", "من", "From"], ["b", "إلى", "To"], ["c", "التفاصيل", "Details"]], note: [["a", "العنوان", "Title"], ["b", "النص", "Text"], ["c", "الوقت", "Time"]], list: [["a", "العنوان", "Title"], ["c", "الخطوات بين كل وحدة فارزة", "Steps, separated by commas"], ["n", "نسبة الإنجاز", "Done"]], invite: [["a", "العنوان", "Title"], ["b", "الأسماء", "Names"], ["c", "التاريخ", "Date"]], booth: [["a", "كتابة تحت", "Caption"]], postcard: [["a", "العنوان", "Title"], ["b", "الرسالة", "Message"], ["c", "من وين", "From"]], pin: [["a", "المكان", "Place"], ["b", "الوصف", "Description"]], sign: [["a", "الاسم", "Name"], ["b", "السطر الصغير", "Small line"]], scarf: [["a", "الاسم", "Name"], ["b", "الطرفين", "Ends"]] };
  var split = (s) => String(s || "").split(/[،,;\n]/).map((q) => q.trim()).filter(Boolean);
  function drawCard(i, W3, H, art = null) {
    const c2 = mk(W3, H), x = c2.getContext("2d"), u = c2.width / 100, P3 = i.paper, K3 = i.ink, A7 = i.acc, w = c2.width, h2 = c2.height, r = rng((i.a || "").length * 17 + 5);
    x.textBaseline = "middle";
    x.lineCap = "round";
    const T6 = (s, px, py, size, font, col, mw = 100, al2 = 0.5, side = 0) => {
      s = String(s || "");
      if (!s) return 0;
      x.direction = dirOf(s);
      x.fillStyle = col;
      x.font = css(font, size * u);
      const m = x.measureText(s).width;
      const k2 = Math.min(1, mw * u / m);
      if (k2 < 1) x.font = css(font, size * u * k2);
      x.textAlign = al2 === 0.5 ? "center" : side ? "right" : "left";
      x.fillText(s, px * u, py * u);
      return Math.min(m, mw * u) / u;
    };
    const box = (a, b2, cc, d, rad = 0) => {
      x.beginPath();
      rad ? x.roundRect(a * u, b2 * u, cc * u, d * u, rad * u) : x.rect(a * u, b2 * u, cc * u, d * u);
    }, fill = (col) => {
      x.fillStyle = col;
      x.fill();
    }, line2 = (a, b2, cc, d, col, lw = 0.4, dash) => {
      x.save();
      if (dash) x.setLineDash(dash.map((q) => q * u));
      x.beginPath();
      x.moveTo(a * u, b2 * u);
      x.lineTo(cc * u, d * u);
      x.strokeStyle = col;
      x.lineWidth = lw * u;
      x.stroke();
      x.restore();
    }, rtl = dirOf(i.a + i.b + i.c) === "rtl", hh = h2 / u, HF = rtl ? "El Messiri" : "Playfair Display", BF = rtl ? "Readex Pro" : "IBM Plex Sans Arabic", S7 = (m) => rtl ? 100 - m : m, al = 0, sd = rtl ? 1 : 0;
    const code = (a, b2, cc, d) => {
      x.fillStyle = K3;
      let q = a;
      while (q < a + cc) {
        const t3 = 0.35 + r() * 0.9;
        x.fillRect(q * u, b2 * u, Math.min(t3, a + cc - q) * u, d * u);
        q += t3 + 0.35 + r() * 0.6;
      }
    }, heart2 = (a, b2, s, col) => {
      x.beginPath();
      x.moveTo(a * u, (b2 + s * 0.9) * u);
      x.bezierCurveTo((a - s * 1.5) * u, (b2 - s * 0.05) * u, (a - s * 0.85) * u, (b2 - s * 1.15) * u, a * u, (b2 - s * 0.4) * u);
      x.bezierCurveTo((a + s * 0.85) * u, (b2 - s * 1.15) * u, (a + s * 1.5) * u, (b2 - s * 0.05) * u, a * u, (b2 + s * 0.9) * u);
      fill(col);
    };
    const scenery = (a, b2, cc, d, k2 = 0) => {
      if (art) {
        x.save();
        box(a, b2, cc, d);
        x.clip();
        fill(A7);
        x.globalAlpha = 0.16;
        x.beginPath();
        x.arc((a + cc / 2) * u, (b2 + d / 2) * u, Math.min(cc, d) * 0.47 * u, 0, 7);
        fill(P3);
        x.globalAlpha = 1;
        const aw = art.naturalWidth || art.width, ah = art.naturalHeight || art.height, q = Math.min(cc * 0.78 / aw, d * 0.82 / ah), e = Math.max(0.6, 1.1);
        x.shadowColor = "rgba(20,10,20,.35)";
        x.shadowBlur = 1.2 * u;
        x.shadowOffsetY = 0.6 * u;
        x.drawImage(art, (a + cc / 2 - aw * q / 2) * u, (b2 + d / 2 - ah * q / 2) * u, aw * q * u, ah * q * u);
        x.restore();
        return;
      }
      x.save();
      box(a, b2, cc, d);
      x.clip();
      fill(A7);
      x.beginPath();
      x.arc((a + cc * (0.32 + 0.36 * (k2 % 2))) * u, (b2 + d * 0.42) * u, Math.min(cc, d) * 0.24 * u, 0, 7);
      fill(P3);
      x.globalAlpha = 0.85;
      x.beginPath();
      x.moveTo(a * u, (b2 + d) * u);
      x.lineTo(a * u, (b2 + d * 0.72) * u);
      x.quadraticCurveTo((a + cc * 0.3) * u, (b2 + d * (0.5 + 0.1 * (k2 % 3))) * u, (a + cc * 0.6) * u, (b2 + d * 0.74) * u);
      x.quadraticCurveTo((a + cc * 0.8) * u, (b2 + d * 0.86) * u, (a + cc) * u, (b2 + d * 0.6) * u);
      x.lineTo((a + cc) * u, (b2 + d) * u);
      fill(K3);
      x.restore();
    };
    switch (i.tpl) {
      case "ticket": {
        const n = 3.2;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(70 * u - n * u, 0);
        x.arc(70 * u, 0, n * u, Math.PI, 0, true);
        x.lineTo(w, 0);
        x.lineTo(w, h2);
        x.lineTo((70 + n) * u, h2);
        x.arc(70 * u, h2, n * u, 0, Math.PI, true);
        x.lineTo(0, h2);
        x.closePath();
        fill(P3);
        line2(70, 5, 70, hh - 5, K3, 0.35, [1.2, 1.4]);
        box(2.2, 2.2, 65.6, hh - 4.4);
        x.strokeStyle = A7;
        x.lineWidth = 0.35 * u;
        x.stroke();
        T6(i.a, 35, hh * 0.38, 11.5, HF, K3, 58);
        T6(i.b, 35, hh * 0.64, 5, BF, A7, 56);
        T6(i.c, 35, hh * 0.82, 3.6, BF, K3, 56);
        x.save();
        x.translate(80 * u, h2 / 2);
        x.rotate(-Math.PI / 2);
        x.translate(-hh * 0.5 * u, 0);
        code(4, -4, hh - 8, 8);
        x.restore();
        x.save();
        x.translate(92.5 * u, h2 / 2);
        x.rotate(-Math.PI / 2);
        T6("2027", 0, 0, 7, "Bebas Neue", A7, hh - 6);
        x.restore();
        break;
      }
      case "playlist": {
        box(0, 0, 100, hh, 5);
        fill(P3);
        scenery(9, 9, 82, 52);
        T6(i.a, S7(9), 71, 9, HF, K3, 80, al, sd);
        T6(i.b, S7(9), 80, 4.6, BF, A7, 80, al, sd);
        const L3 = split(i.c).slice(0, 4), y0 = 90, st = (hh - y0 - 3) / Math.max(1, L3.length);
        L3.forEach((q, n) => {
          const y = y0 + st * (n + 0.35);
          T6(String(n + 1), S7(11), y, 4.6, "Bebas Neue", A7, 6, al, sd);
          T6(q, S7(18), y, 4.8, BF, K3, 60, al, sd);
          x.fillStyle = K3;
          for (const k2 of [0, 1, 2]) x.fillRect((rtl ? 10 + k2 * 1.8 : 86 + k2 * 1.8) * u, (y - 1 - (k2 + n) % 3 * 0.9) * u, 0.9 * u, (2 + (k2 + n) % 3 * 1.8) * u);
        });
        break;
      }
      case "cover": {
        fill(P3);
        box(0, 0, 100, hh);
        fill(P3);
        scenery(0, 26, 100, hh * 0.66 - 26, 1);
        x.globalAlpha = 1;
        T6(i.a, 50, 15, 21, HF, A7, 86);
        const L3 = split(i.c).slice(0, 4);
        box(0, hh * 0.66, 100, hh * 0.34);
        fill(P3);
        T6(i.b, 50, hh * 0.735, 11, HF, K3, 88);
        L3.forEach((q, n) => T6(q, n % 2 === (rtl ? 0 : 1) ? 74 : 26, hh * (0.83 + 0.07 * Math.floor(n / 2)), 4.6, BF, n % 3 ? K3 : A7, 42));
        code(rtl ? 6 : 78, hh * 0.945, 16, 4);
        T6("2027", rtl ? 90 : 10, hh * 0.967, 5, "Bebas Neue", A7, 20);
        break;
      }
      case "day": {
        box(0, 3, 100, hh - 3, 5);
        fill(P3);
        x.save();
        box(0, 3, 100, hh - 3, 5);
        x.clip();
        x.fillStyle = A7;
        x.fillRect(0, 0, w, 27 * u);
        x.restore();
        for (const q of [24, 76]) {
          box(q - 2, 0, 4, 11, 2);
          fill(K3);
        }
        T6(i.a, 50, 18, 11, BF, P3, 80);
        T6(i.b, 50, 60, 50, "Abril Fatface", K3, 80);
        line2(16, 88, 84, 88, A7, 0.6);
        T6(i.c, 50, hh - 13, 9, HF, A7, 84);
        break;
      }
      case "saving": {
        box(0, 0, 100, hh, 5);
        fill(P3);
        T6(i.a, S7(7), 12, 9, HF, K3, 62, al, sd);
        T6(i.b, S7(7), 24, 5.4, BF, A7, 62, al, sd);
        T6(Math.round(i.n) + "%", rtl ? 7 : 93, 17, 15, "Bebas Neue", A7, 28, 0, rtl ? 0 : 1);
        const N3 = 10, cw = 86 / N3, on = Math.round(i.n / 100 * N3);
        for (let k2 = 0; k2 < N3; k2++) {
          const cx = rtl ? 93 - cw * (k2 + 0.5) : 7 + cw * (k2 + 0.5);
          x.beginPath();
          x.arc(cx * u, 41 * u, 3.4 * u, 0, 7);
          x.lineWidth = 0.5 * u;
          x.strokeStyle = A7;
          if (k2 < on) fill(A7);
          x.stroke();
          if (k2 < on) heart2(cx, 41, 1.5, P3);
        }
        line2(7, 50, 93, 50, K3, 0.25, [1, 1.4]);
        break;
      }
      case "boarding": {
        box(0, 0, 100, hh, 3);
        fill(P3);
        x.save();
        box(0, 0, 100, hh, 3);
        x.clip();
        x.fillStyle = A7;
        x.fillRect(0, 0, w, 9 * u);
        x.restore();
        T6(rtl ? "بطاقة صعود" : "BOARDING PASS", S7(5), 4.8, 3.8, BF, P3, 50, al, sd);
        T6(i.a, rtl ? 60 : 17, 21, 10, HF, K3, 24);
        T6(i.b, rtl ? 17 : 60, 21, 10, HF, K3, 28);
        const d = rtl ? -1 : 1, mx = 38.5;
        line2(mx - 7 * d, 21, mx + 6 * d, 21, A7, 0.6, [1.4, 1.4]);
        x.beginPath();
        x.moveTo((mx + 8 * d) * u, 21 * u);
        x.lineTo((mx + 4 * d) * u, 18.6 * u);
        x.lineTo((mx + 4 * d) * u, 23.4 * u);
        fill(A7);
        T6(i.c, 38.5, 34.5, 4, BF, K3, 66);
        line2(76, 11, 76, hh - 2, K3, 0.35, [1.2, 1.4]);
        code(80, 13, 15, 18);
        T6("2027", 87.5, 37, 5.4, "Bebas Neue", A7, 15);
        break;
      }
      case "note": {
        box(0, 0, 100, hh, 6);
        fill(P3);
        box(rtl ? 82 : 4, hh / 2 - 7, 14, 14, 4);
        fill(A7);
        heart2(rtl ? 89 : 11, hh / 2 - 0.2, 3.4, P3);
        T6(i.a, rtl ? 78 : 22, hh * 0.36, 6, HF, K3, 56, 0, sd);
        T6(i.b, rtl ? 78 : 22, hh * 0.67, 4.6, BF, K3, 70, 0, sd);
        T6(i.c, rtl ? 5 : 95, hh * 0.34, 3.6, BF, A7, 16, 0, rtl ? 0 : 1);
        break;
      }
      case "list": {
        box(0, 0, 100, hh, 2);
        fill(P3);
        T6(i.a, 50, 15, 11, HF, A7, 84);
        line2(12, 24, 88, 24, K3, 0.4);
        const L3 = split(i.c).slice(0, 7), st = Math.min(16, (hh - 34) / Math.max(1, L3.length)), on = Math.round(i.n / 100 * L3.length);
        L3.forEach((q, n) => {
          const y = 34 + st * n, bx = rtl ? 82 : 11;
          box(bx, y - 3.4, 7, 7, 1.2);
          x.strokeStyle = A7;
          x.lineWidth = 0.7 * u;
          x.stroke();
          if (n < on) {
            x.beginPath();
            x.moveTo((bx + 1.4) * u, (y + 0.2) * u);
            x.lineTo((bx + 3.2) * u, (y + 2.2) * u);
            x.lineTo((bx + 6.8) * u, (y - 3.4) * u);
            x.lineWidth = 1.1 * u;
            x.stroke();
          }
          T6(q, rtl ? 77 : 23, y, 6.4, rtl ? "Playpen Sans Arabic" : "Caveat", K3, 66, 0, sd);
          line2(rtl ? 11 : 23, y + 5.4, rtl ? 77 : 89, y + 5.4, K3 + "55", 0.25);
        });
        break;
      }
      case "invite": {
        box(0, 0, 100, hh);
        fill(P3);
        x.beginPath();
        x.moveTo(12 * u, (hh - 9) * u);
        x.lineTo(12 * u, 50 * u);
        x.arc(50 * u, 50 * u, 38 * u, Math.PI, 0);
        x.lineTo(88 * u, (hh - 9) * u);
        x.closePath();
        x.strokeStyle = A7;
        x.lineWidth = 0.6 * u;
        x.stroke();
        for (let k2 = 0; k2 < 11; k2++) {
          const a = Math.PI + Math.PI * k2 / 10, s = 2 + k2 % 3;
          x.save();
          x.translate((50 + 38 * Math.cos(a)) * u, (50 + 38 * Math.sin(a)) * u);
          x.rotate(a);
          x.beginPath();
          x.ellipse(0, 0, s * 1.6 * u, s * 0.7 * u, k2, 0, 7);
          x.globalAlpha = 0.75;
          fill(k2 % 2 ? A7 : K3);
          x.restore();
        }
        x.globalAlpha = 1;
        T6(i.a, 50, 48, 7, BF, K3, 60);
        T6(i.b, 50, 73, 14, rtl ? "Aref Ruqaa" : "Dancing Script", A7, 68);
        if (art) {
          const aw = art.naturalWidth || art.width, ah = art.naturalHeight || art.height, q = Math.min(30 / aw, 26 / ah);
          x.drawImage(art, (50 - aw * q / 2) * u, (99 - ah * q / 2) * u, aw * q * u, ah * q * u);
        } else heart2(50, 92, 2.4, A7);
        T6(i.c, 50, art ? 121 : 108, 6, BF, K3, 62);
        break;
      }
      case "booth": {
        box(0, 0, 100, hh);
        fill(P3);
        const n = 4, gh = (hh - 40) / n;
        for (let k2 = 0; k2 < n; k2++) scenery(8, 8 + k2 * gh, 84, gh - 6, k2);
        T6(i.a, 50, hh - 17, 15, rtl ? "Playpen Sans Arabic" : "Caveat", K3, 86);
        break;
      }
      case "postcard": {
        box(0, 0, 100, hh);
        fill(P3);
        scenery(4, 4, 50, hh - 8, 2);
        T6(i.a, 77, 17, 8.5, HF, A7, 38);
        line2(60, 25, 94, 25, K3, 0.25);
        const L3 = split(i.b).slice(0, 3);
        L3.forEach((q, n) => T6(q, 77, 33 + n * 8, 5, rtl ? "Playpen Sans Arabic" : "Caveat", K3, 38));
        T6(i.c, 77, hh - 7, 4, BF, A7, 38);
        break;
      }
      case "pin": {
        box(0, 0, 100, hh, 5);
        fill(P3);
        x.save();
        box(0, 0, 100, hh, 5);
        x.clip();
        x.strokeStyle = K3;
        x.globalAlpha = 0.16;
        x.lineWidth = 2.4 * u;
        for (const [a, b2, cc, d] of [[-5, 12, 105, 30], [30, -5, 18, 60], [62, -5, 74, 60], [-5, 44, 105, 40]]) {
          x.beginPath();
          x.moveTo(a * u, b2 * u);
          x.lineTo(cc * u, d * u);
          x.stroke();
        }
        x.restore();
        const px = rtl ? 82 : 18;
        x.beginPath();
        x.arc(px * u, 19 * u, 9 * u, Math.PI * 0.85, Math.PI * 0.15);
        x.lineTo(px * u, 40 * u);
        x.closePath();
        fill(A7);
        heart2(px, 18.4, 3.6, P3);
        T6(i.a, rtl ? 68 : 32, 19, 11, HF, K3, 60, 0, sd);
        T6(i.b, rtl ? 68 : 32, 33, 5.4, BF, A7, 60, 0, sd);
        break;
      }
      case "sign": {
        const X0 = 2, Y0 = 2, W0 = 96, H0 = hh - 4;
        box(X0, Y0, W0, H0, 7);
        fill(P3);
        box(X0 + 6.5, Y0 + 6.5, W0 - 13, H0 - 13, 3);
        x.strokeStyle = A7;
        x.lineWidth = 0.6 * u;
        x.stroke();
        const n = 15, m = Math.round(n * (H0 - 7) / (W0 - 7)), dot = (a, b2) => {
          x.beginPath();
          x.arc(a * u, b2 * u, 1.35 * u, 0, 7);
          fill(A7);
        };
        for (let k2 = 0; k2 <= n; k2++) {
          const a = X0 + 3.5 + (W0 - 7) * k2 / n;
          dot(a, Y0 + 3.4);
          dot(a, Y0 + H0 - 3.4);
        }
        for (let k2 = 1; k2 < m; k2++) {
          const b2 = Y0 + 3.5 + (H0 - 7) * k2 / m;
          dot(X0 + 3.4, b2);
          dot(X0 + W0 - 3.4, b2);
        }
        const L3 = String(i.a || "").trim().split(/\s+/), two = L3.length > 1 && String(i.a).length > 8, h22 = Math.ceil(L3.length / 2), F2 = rtl ? "Lalezar" : "Bebas Neue", y = hh * 0.44;
        if (two) {
          T6(L3.slice(0, h22).join(" "), 50, y - 7.5, 16, F2, K3, 74);
          T6(L3.slice(h22).join(" "), 50, y + 8.5, 16, F2, K3, 74);
        } else T6(i.a, 50, y, 25, F2, K3, 74);
        T6(i.b, 50, hh - 13.5, 5.2, BF, A7, 70);
        break;
      }
      case "scarf": {
        box(5, 0, 90, hh);
        fill(P3);
        for (const e of [0, 1]) {
          const S22 = (a, w2) => {
            x.fillStyle = A7;
            x.fillRect((e ? 100 - a - w2 : a) * u, 0, w2 * u, h2);
          };
          S22(9, 2.2);
          S22(12.6, 1);
          S22(24, 1);
          x.fillStyle = P3;
          for (let k2 = 0; k2 < 13; k2++) x.fillRect((e ? 95 : 0.6 + k2 % 2) * u, (k2 + 0.18) * hh * u / 13, (4.4 - k2 % 2) * u, hh * u * 0.62 / 13);
          x.save();
          x.translate((e ? 81 : 19) * u, h2 / 2);
          x.rotate(e ? Math.PI / 2 : -Math.PI / 2);
          T6(i.b, 0, 0, 6.4, rtl && dirOf(i.b) === "rtl" ? "Lalezar" : "Bebas Neue", A7, hh - 4);
          x.restore();
        }
        T6(i.a, 50, hh * 0.5, 13.5, rtl ? "Lalezar" : "Bebas Neue", K3, 46);
        break;
      }
    }
    return c2;
  }

  // src/library/glyphs.js
  var glyphs_default = { "A": { "A": [485, "M15 0 98 -859H389L471 0H308L296 -139H192L182 0ZM205 -276H283L245 -713H237Z"], "B": [479, "M38 0V-859H271Q365 -859 407 -814Q450 -768 450 -663V-625Q450 -565 428 -527Q407 -490 362 -478Q420 -463 440 -409Q460 -355 460 -278Q460 -194 444 -132Q429 -69 388 -35Q347 0 271 0ZM206 -536H241Q265 -536 272 -554Q279 -573 279 -599V-685Q279 -727 242 -727H206ZM223 -151Q290 -151 290 -215V-322Q290 -359 279 -380Q268 -401 238 -401H206V-152Q217 -151 223 -151Z"], "C": [474, "M238 8Q145 8 88 -50Q31 -108 31 -213V-609Q31 -734 81 -801Q130 -867 242 -867Q303 -867 351 -845Q398 -822 426 -778Q453 -733 453 -665V-517H282V-644Q282 -682 272 -696Q263 -709 242 -709Q218 -709 210 -692Q202 -674 202 -646V-215Q202 -180 212 -165Q223 -150 242 -150Q264 -150 273 -168Q282 -187 282 -215V-370H455V-208Q455 -94 398 -43Q341 8 238 8Z"], "D": [493, "M38 0V-859H274Q367 -859 414 -808Q461 -756 461 -657V-255Q461 -133 418 -66Q375 0 269 0ZM211 -152H241Q288 -152 288 -198V-641Q288 -684 277 -697Q265 -709 230 -709H211Z"], "E": [412, "M38 0V-859H382V-693H213V-526H375V-364H213V-167H393V0Z"], "F": [399, "M38 0V-859H382V-692H211V-555H373V-390H211V0Z"], "G": [485, "M215 8Q31 8 31 -256V-626Q31 -867 242 -867Q329 -867 375 -832Q422 -797 439 -730Q457 -664 457 -567H289V-644Q289 -671 281 -690Q274 -709 250 -709Q220 -709 211 -689Q201 -669 201 -645V-229Q201 -194 210 -172Q219 -150 246 -150Q273 -150 282 -172Q291 -194 291 -229V-352H245V-500H455V0H386L357 -72Q312 8 215 8Z"], "H": [499, "M38 0V-859H209V-552H290V-859H461V0H290V-390H209V0Z"], "I": [227, "M30 0V-859H196V0Z"], "J": [466, "M229 8Q170 8 123 -15Q75 -37 47 -81Q19 -125 19 -190V-405H188V-200Q188 -178 198 -164Q207 -150 227 -150Q265 -150 265 -198V-859H438V-215Q438 -146 412 -96Q385 -46 337 -19Q290 8 229 8Z"], "K": [472, "M38 0V-859H208V-515L288 -859H461L365 -466L481 0H303L209 -416V0Z"], "L": [397, "M38 0V-859H210V-146H387V0Z"], "M": [746, "M38 0V-859H300L372 -335L444 -859H708V0H551V-619L452 0H298L193 -619V0Z"], "N": [498, "M38 0V-859H215L294 -448V-859H460V0H292L206 -430V0Z"], "O": [486, "M243 8Q140 8 86 -54Q31 -117 31 -234V-643Q31 -753 85 -810Q139 -867 243 -867Q347 -867 401 -810Q455 -753 455 -643V-234Q455 -117 401 -54Q346 8 243 8ZM245 -150Q284 -150 284 -226V-646Q284 -709 246 -709Q203 -709 203 -644V-225Q203 -185 212 -168Q222 -150 245 -150Z"], "P": [472, "M38 0V-859H265Q336 -859 378 -828Q420 -796 438 -737Q456 -679 456 -598Q456 -520 441 -462Q426 -404 387 -372Q348 -340 277 -340H207V0ZM207 -495H217Q265 -495 275 -521Q286 -548 286 -601Q286 -649 276 -676Q265 -703 226 -703H207Z"], "Q": [494, "M418 91 281 1Q258 8 233 8Q132 8 79 -52Q26 -111 26 -226V-641Q26 -752 81 -810Q135 -867 238 -867Q341 -867 396 -810Q450 -752 450 -641V-226Q450 -119 402 -58L476 -11ZM238 -150Q257 -150 265 -164Q273 -178 275 -198Q277 -218 277 -236V-638Q277 -666 270 -687Q262 -709 237 -709Q212 -709 204 -688Q196 -667 196 -639V-233Q196 -216 198 -197Q201 -177 209 -164Q218 -150 238 -150Z"], "R": [477, "M38 0V-859H302Q368 -859 401 -829Q435 -799 447 -745Q458 -691 458 -619Q458 -548 440 -506Q422 -464 373 -448Q414 -440 430 -408Q446 -376 446 -325V0H277V-336Q277 -374 261 -383Q246 -392 212 -392V0ZM213 -541H254Q290 -541 290 -619Q290 -669 282 -685Q274 -700 253 -700H213Z"], "S": [461, "M242 8Q125 8 73 -51Q21 -109 21 -237V-321H190V-214Q190 -184 199 -167Q208 -150 231 -150Q254 -150 263 -164Q272 -178 272 -209Q272 -249 265 -275Q257 -302 238 -326Q218 -350 184 -382L107 -456Q21 -537 21 -642Q21 -752 72 -810Q123 -867 219 -867Q337 -867 387 -804Q437 -741 437 -613H262V-672Q262 -689 252 -699Q242 -709 225 -709Q204 -709 195 -698Q185 -686 185 -668Q185 -650 195 -629Q205 -608 233 -581L333 -485Q362 -457 387 -426Q412 -394 427 -352Q442 -311 442 -250Q442 -129 398 -61Q353 8 242 8Z"], "T": [396, "M112 0V-694H10V-859H386V-694H284V0Z"], "U": [474, "M237 8Q129 8 79 -52Q28 -113 28 -230V-859H195V-237Q195 -215 197 -196Q200 -176 208 -163Q217 -150 237 -150Q257 -150 266 -163Q274 -175 277 -195Q279 -215 279 -237V-859H446V-230Q446 -113 395 -52Q344 8 237 8Z"], "V": [469, "M117 0 11 -860H175L238 -275L294 -860H458L352 0Z"], "W": [712, "M105 0 13 -859H181L229 -317L277 -859H437L483 -317L529 -859H699L605 0H399L356 -414L315 0Z"], "X": [484, "M13 0 105 -456 32 -860H200L245 -564L284 -860H453L379 -456L471 0H297L243 -336L188 0Z"], "Y": [446, "M142 0V-283L5 -859H175L223 -568L271 -859H441L304 -283V0Z"], "Z": [410, "M16 0V-156L212 -701H35V-859H394V-709L193 -158H385V0Z"], "0": [494, "M247 8Q138 8 79 -53Q20 -114 20 -229V-617Q20 -738 76 -802Q132 -867 247 -867Q362 -867 418 -802Q475 -738 475 -617V-229Q475 -114 416 -53Q356 8 247 8ZM247 -150Q267 -150 278 -168Q290 -187 290 -209V-633Q290 -664 283 -686Q276 -709 247 -709Q218 -709 211 -686Q205 -664 205 -633V-209Q205 -187 216 -168Q228 -150 247 -150Z"], "1": [331, "M119 0V-662Q101 -641 70 -628Q40 -615 12 -615V-752Q38 -756 68 -769Q98 -782 123 -805Q149 -828 163 -860H301V0Z"], "2": [494, "M30 0V-41Q30 -105 50 -156Q70 -207 101 -251Q132 -294 167 -336Q201 -377 231 -421Q262 -464 281 -514Q300 -565 300 -628Q300 -658 291 -680Q282 -702 254 -702Q211 -702 211 -625V-520H30Q30 -531 29 -545Q28 -560 28 -573Q28 -666 48 -730Q67 -795 117 -829Q167 -863 256 -863Q363 -863 423 -803Q482 -743 482 -631Q482 -556 462 -499Q443 -442 411 -395Q378 -349 340 -302Q312 -270 287 -235Q261 -201 242 -162H476V0Z"], "3": [494, "M236 10Q123 10 71 -50Q19 -110 19 -231V-321H195V-231Q195 -197 204 -173Q212 -149 242 -149Q272 -149 281 -175Q289 -201 289 -259V-280Q289 -325 274 -358Q259 -391 216 -391Q210 -391 206 -391Q202 -391 199 -390V-544Q244 -544 267 -564Q291 -584 291 -630Q291 -703 249 -703Q221 -703 212 -682Q202 -661 202 -628V-602H24Q24 -608 24 -616Q23 -625 23 -632Q23 -750 79 -806Q134 -861 248 -861Q467 -861 467 -632Q467 -569 450 -528Q433 -486 387 -470Q423 -452 441 -425Q458 -397 464 -357Q469 -316 469 -259Q469 -130 415 -60Q361 10 236 10Z"], "4": [494, "M264 0V-136H9V-270L171 -860H439V-279H485V-136H439V0ZM162 -279H264V-712Z"], "5": [494, "M247 12Q148 12 85 -37Q22 -86 22 -188V-315H201V-242Q201 -219 204 -197Q207 -176 216 -162Q226 -148 247 -148Q275 -148 284 -167Q292 -186 292 -215V-384Q292 -405 290 -426Q287 -446 278 -460Q269 -474 248 -474Q199 -474 199 -403H42V-860H451V-699H205V-578Q217 -593 239 -605Q261 -617 290 -617Q349 -617 385 -595Q422 -572 442 -532Q462 -492 469 -439Q477 -387 477 -326Q477 -249 469 -186Q461 -124 437 -80Q414 -35 368 -11Q322 12 247 12Z"], "6": [494, "M258 8Q169 8 118 -23Q68 -53 47 -115Q26 -176 26 -268V-500Q26 -590 34 -658Q42 -727 65 -773Q89 -819 137 -843Q184 -867 263 -867Q317 -867 364 -848Q411 -830 440 -792Q469 -755 469 -699V-606H303V-624Q303 -645 301 -667Q299 -688 290 -702Q281 -716 260 -716Q231 -716 220 -700Q209 -685 209 -655V-482Q221 -505 246 -519Q270 -533 305 -533Q376 -533 415 -505Q453 -476 468 -419Q482 -363 482 -278Q482 -192 461 -128Q440 -63 391 -28Q342 8 258 8ZM252 -150Q282 -150 288 -176Q294 -202 294 -242V-311Q294 -381 254 -381Q209 -381 209 -320V-214Q209 -150 252 -150Z"], "7": [494, "M71 0Q79 -121 104 -225Q130 -330 164 -420Q198 -510 229 -585L277 -701H34V-860H468V-766Q468 -714 451 -662Q434 -609 406 -545Q345 -408 309 -271Q273 -135 265 0Z"], "8": [494, "M247 9Q126 9 74 -60Q22 -129 22 -256V-313Q22 -379 38 -419Q54 -460 96 -481Q56 -498 40 -535Q23 -573 23 -629V-652Q23 -766 80 -818Q138 -870 247 -870Q359 -870 415 -817Q471 -763 471 -645Q471 -583 456 -541Q441 -499 398 -480Q444 -457 458 -418Q472 -379 472 -313V-256Q472 -129 420 -60Q368 9 247 9ZM247 -554Q292 -554 292 -636Q292 -663 283 -688Q273 -712 247 -712Q221 -712 211 -688Q202 -663 202 -636Q202 -554 247 -554ZM247 -161Q294 -161 294 -236V-315Q294 -354 283 -376Q273 -398 247 -398Q220 -398 210 -376Q201 -354 201 -315V-236Q201 -161 247 -161Z"], "9": [494, "M246 8Q191 8 145 -11Q98 -30 69 -67Q40 -105 40 -161V-253H206V-236Q206 -214 208 -193Q210 -171 219 -157Q228 -143 249 -143Q277 -143 289 -159Q300 -175 300 -205V-377Q288 -354 263 -340Q239 -326 204 -326Q133 -326 94 -355Q56 -383 41 -440Q26 -497 26 -582Q26 -667 47 -732Q68 -796 117 -832Q167 -867 250 -867Q340 -867 391 -837Q441 -806 462 -745Q482 -684 482 -591V-359Q482 -270 475 -201Q467 -133 443 -86Q419 -40 372 -16Q325 8 246 8ZM254 -478Q300 -478 300 -539V-646Q300 -709 257 -709Q227 -709 221 -683Q215 -658 215 -618V-548Q215 -478 254 -478Z"], "/": [405, "M14 0 214 -863H392L191 0Z"], ".": [229, "M27 0V-146H202V0Z"], "-": [311, "M29 -249V-362H281V-249Z"], "!": [229, "M61 -234 27 -859H202L167 -234ZM27 0V-146H202V0Z"], "%": [1057, "M322 0 586 -863H744L480 0ZM211 -258Q121 -258 71 -314Q21 -370 21 -463V-640Q21 -739 68 -792Q115 -844 211 -844Q308 -844 355 -792Q403 -739 403 -640V-463Q403 -370 353 -314Q303 -258 211 -258ZM211 -386Q230 -386 244 -400Q257 -414 257 -434V-671Q257 -700 249 -717Q240 -733 211 -733Q183 -733 175 -717Q166 -700 166 -671V-434Q166 -414 179 -400Q192 -386 211 -386ZM845 9Q754 9 704 -47Q654 -103 654 -196V-374Q654 -472 701 -525Q749 -578 845 -578Q941 -578 989 -525Q1036 -472 1036 -374V-196Q1036 -103 986 -47Q936 9 845 9ZM845 -119Q864 -119 877 -133Q890 -147 890 -167V-405Q890 -434 882 -450Q874 -467 845 -467Q816 -467 808 -450Q799 -433 799 -405V-167Q799 -147 812 -133Q826 -119 845 -119Z"] }, "F": { "A": [694, "M432 -19 359 -235H161L84 -19H159V0H6V-19H53L308 -706H390L642 -19H688V0H361V-19ZM264 -519 170 -257H351Z"], "B": [659, "M21 -700H320Q459 -700 528 -662Q598 -625 598 -536Q598 -399 433 -372V-370Q633 -345 633 -196Q633 -87 551 -44Q469 0 315 0H21V-19H86V-681H21ZM281 -354V-19H328Q383 -19 405 -57Q427 -95 427 -169V-222Q427 -288 400 -321Q373 -354 304 -354ZM281 -681V-373H307Q359 -373 380 -404Q400 -436 400 -501V-548Q400 -622 382 -652Q364 -681 313 -681Z"], "C": [690, "M400 -691Q245 -691 245 -392V-313Q245 -171 286 -90Q327 -10 407 -10Q517 -10 609 -224H627L620 -1H609Q603 -12 598 -16Q593 -21 584 -21Q574 -21 511 -6Q448 10 383 10Q220 10 130 -78Q41 -166 41 -342Q41 -519 134 -615Q228 -711 386 -711Q447 -711 506 -696Q564 -680 574 -680Q584 -680 589 -684Q594 -689 600 -700H611L619 -483H601Q556 -584 508 -638Q461 -691 400 -691Z"], "D": [755, "M714 -362Q714 -156 598 -75Q491 0 304 0H21V-19H87V-681H21V-700H330Q522 -700 618 -622Q714 -543 714 -362ZM282 -19H320Q421 -19 464 -90Q508 -162 508 -330V-388Q508 -613 422 -659Q381 -681 306 -681H282Z"], "E": [624, "M21 -700H541L551 -502H533Q491 -603 445 -640Q399 -678 310 -678H275V-369H309Q356 -369 388 -404Q420 -440 433 -500H448V-204H431Q413 -279 382 -311Q352 -343 299 -343H275V-22H313Q405 -22 470 -77Q534 -132 558 -218H578L570 0H21V-22H80V-678H21Z"], "F": [592, "M21 -700H541L551 -492H533Q496 -600 448 -639Q399 -678 303 -678H275V-353H320Q368 -353 400 -388Q432 -423 444 -484H459V-188H442Q426 -263 398 -295Q369 -327 320 -327H275V-22H399V0H21V-22H80V-678H21Z"], "G": [723, "M390 -10Q439 -10 452 -28Q466 -46 466 -89V-283H402V-305H690V-283H651V-1H636Q618 -26 585 -26Q571 -26 502 -8Q432 10 383 10Q220 10 130 -78Q41 -166 41 -342Q41 -519 134 -615Q228 -711 386 -711Q447 -711 508 -696Q570 -680 580 -680Q590 -680 595 -684Q600 -689 606 -700H617L625 -483H607Q558 -580 508 -636Q459 -691 398 -691Q245 -691 245 -392V-313Q245 -163 282 -86Q320 -10 390 -10Z"], "H": [749, "M21 -700H333V-681H275V-371H474V-681H415V-700H728V-681H669V-19H728V0H415V-19H474V-345H275V-19H333V0H21V-19H80V-681H21Z"], "I": [355, "M25 -700H330V-681H275V-19H330V0H25V-19H80V-681H25Z"], "J": [517, "M176 -700H501V-681H446V-249Q446 -114 385 -52Q324 9 202 9Q121 9 74 -22Q26 -53 26 -109Q26 -152 50 -176Q74 -201 116 -201Q157 -201 178 -180Q198 -159 198 -130Q198 -100 187 -70H148Q139 -55 139 -42Q139 -28 152 -18Q166 -9 188 -9Q228 -9 240 -40Q251 -72 251 -177V-681H176Z"], "K": [734, "M25 -700H330V-681H275V-365L283 -367L565 -681H486V-700H661V-681H601L429 -489L669 -19H723V0H402V-19H449L284 -338L275 -336V-19H330V0H25V-19H80V-681H25Z"], "L": [596, "M21 -700H381V-678H275V-22H311Q396 -22 446 -74Q497 -126 549 -234H570L551 0H21V-22H80V-678H21Z"], "M": [840, "M548 -700H815V-681H760V-19H815V0H510V-19H565V-644H561L411 0H286L110 -647H106V-19H161V0H25V-19H80V-681H25V-700H295L428 -185Z"], "N": [670, "M590 -681V0H450L107 -647V-19H162V0H25V-19H80V-681H25V-700H301L563 -198V-681H508V-700H645V-681Z"], "O": [748, "M501 -309V-383Q501 -566 483 -614Q463 -669 426 -682Q405 -690 375 -690Q345 -690 324 -682Q302 -674 288 -654Q274 -634 266 -612Q257 -590 252 -550Q246 -492 246 -379V-307Q246 -185 256 -134Q265 -82 279 -60Q310 -11 375 -11Q454 -11 478 -78Q501 -144 501 -309ZM373 10Q206 10 124 -80Q41 -171 41 -342Q41 -514 130 -612Q218 -711 380 -711Q542 -711 624 -618Q707 -524 707 -352Q707 -180 624 -85Q540 10 373 10Z"], "P": [634, "M15 -700H309Q460 -700 534 -656Q608 -613 608 -501Q608 -377 518 -330Q434 -287 283 -287H275V-19H400V0H15V-19H80V-681H15ZM275 -681V-306H296Q356 -306 379 -347Q402 -388 402 -480V-528Q402 -613 380 -647Q359 -681 302 -681Z"], "Q": [748, "M41 -339Q41 -514 130 -612Q218 -711 380 -711Q542 -711 624 -618Q707 -524 707 -352Q707 -25 423 1V8Q480 14 508 39Q535 64 549 106Q563 147 574 162Q585 177 607 177Q645 177 652 97L674 99Q672 165 633 200Q594 235 524 235Q455 235 417 200Q379 166 359 99Q346 58 337 46Q328 34 314 34Q286 34 240 75L226 59Q266 19 317 10V4Q181 -10 111 -99Q41 -188 41 -339ZM501 -309V-383Q501 -566 483 -614Q463 -669 426 -682Q405 -690 375 -690Q345 -690 324 -682Q302 -674 288 -654Q274 -634 266 -612Q257 -590 252 -550Q246 -492 246 -379V-307Q246 -185 256 -134Q265 -82 279 -60Q310 -11 375 -11Q454 -11 478 -78Q501 -144 501 -309Z"], "R": [716, "M328 -354H275V-19H340V0H15V-19H80V-681H15V-700H317Q447 -700 502 -686Q556 -673 578 -654Q626 -615 626 -530Q626 -445 584 -408Q542 -372 456 -365V-362Q537 -351 569 -314Q601 -277 601 -190V-137Q601 -85 606 -67Q612 -49 630 -49Q648 -49 658 -66Q669 -82 678 -135L695 -133Q684 -48 656 -19Q629 10 547 10Q465 10 430 -28Q396 -67 396 -173V-246Q396 -302 382 -328Q367 -354 328 -354ZM275 -681V-373H307Q364 -373 392 -408Q419 -443 419 -522V-551Q419 -630 392 -656Q366 -681 308 -681Z"], "S": [600, "M325 -11Q375 -11 414 -38Q452 -65 452 -120Q452 -174 410 -203Q369 -232 292 -254Q216 -275 182 -291Q147 -307 116 -333Q54 -385 54 -494Q54 -583 118 -647Q181 -711 291 -711Q344 -711 402 -696Q459 -680 473 -680Q487 -680 498 -700H509L516 -498H500Q452 -585 400 -638Q347 -690 286 -690Q224 -690 190 -662Q156 -633 156 -586Q156 -538 196 -512Q237 -487 296 -471Q355 -455 374 -449Q392 -443 420 -432Q447 -422 464 -410Q482 -399 502 -382Q521 -364 532 -343Q559 -295 559 -229Q559 -121 492 -56Q424 10 314 10Q257 10 184 -5Q110 -20 102 -20Q88 -20 75 10H61L51 -228H68Q112 -141 180 -76Q249 -11 325 -11Z"], "T": [683, "M636 -700 646 -449H627Q583 -582 549 -630Q515 -679 451 -679H439V-21H524V0H159V-21H244V-679H231Q167 -679 132 -628Q97 -578 55 -449H36L46 -700Z"], "U": [683, "M586 -229V-681H521V-700H667V-681H612V-236Q612 -112 557 -51Q502 10 362 10Q223 10 150 -48Q76 -106 76 -247V-681H21V-700H336V-681H271V-213Q271 -121 302 -72Q334 -23 416 -23Q498 -23 542 -74Q586 -125 586 -229Z"], "V": [685, "M430 -181 604 -681H526V-700H679V-681H632L391 10H307L52 -681H6V-700H333V-681H262Z"], "W": [1015, "M424 -202 507 -490 447 -681H390V-700H700V-681H641L790 -208L910 -681H809V-700H1009V-681H943L759 10H670L522 -442L392 10H305L53 -681H6V-700H331V-681H261Z"], "X": [711, "M700 0H358V-19H424L275 -283L116 -19H222V0H15V-19H82L257 -313L48 -680H-6V-700H331V-680H263L398 -438L549 -680H445V-700H650V-680H584L415 -410L642 -19H700Z"], "Y": [641, "M397 -371 539 -684H438V-700H635V-684H569L418 -350V-19H479V0H162V-19H223V-331L53 -684H6V-700H326V-684H261Z"], "Z": [612, "M559 -700V-678L263 -23H297Q387 -23 456 -80Q524 -138 554 -244H572L560 0H48V-19L347 -678H306Q217 -678 171 -639Q125 -600 67 -479H49L64 -700Z"], "a": [549, "M250 -235H279V-312Q279 -407 268 -440Q258 -472 228 -472Q210 -472 196 -462Q181 -453 181 -436Q181 -420 187 -403H212Q220 -382 220 -352Q220 -323 195 -302Q170 -280 132 -280Q46 -280 46 -363Q46 -486 255 -486Q374 -486 420 -446Q465 -405 465 -297V-94Q465 -42 494 -42Q528 -42 534 -145L549 -144Q545 -56 516 -23Q487 10 421 10Q301 10 283 -64Q270 -26 244 -8Q218 10 168 10Q20 10 20 -111Q20 -182 76 -208Q133 -235 250 -235ZM279 -126V-219H272Q210 -219 210 -128V-112Q210 -60 216 -45Q221 -30 236 -30Q252 -30 266 -56Q279 -81 279 -126Z"], "b": [588, "M251 -308V-122Q251 -79 268 -49Q286 -19 318 -19Q351 -19 363 -63Q375 -107 375 -217V-269Q375 -372 365 -408Q355 -443 326 -443Q297 -443 274 -407Q251 -371 251 -308ZM251 -750V-400Q289 -486 381 -486Q568 -486 568 -237Q568 -110 516 -50Q465 10 362 10Q310 10 282 -6Q255 -22 245 -59L238 0H10V-18H65V-732H10V-750Z"], "c": [483, "M290 -468Q246 -468 227 -420Q208 -372 208 -261V-209Q208 -110 230 -67Q252 -24 311 -24Q370 -24 405 -64Q440 -104 450 -155L468 -153Q449 -67 398 -29Q346 10 255 10Q139 10 77 -52Q15 -115 15 -236Q15 -356 86 -421Q156 -486 282 -486Q371 -486 418 -452Q465 -417 465 -365Q465 -313 442 -289Q420 -265 380 -265Q341 -265 317 -286Q293 -307 293 -348Q293 -366 298 -384H331Q338 -404 338 -420Q338 -468 290 -468Z"], "d": [588, "M337 -136V-354Q337 -397 320 -427Q303 -457 270 -457Q237 -457 225 -413Q213 -369 213 -259V-207Q213 -102 224 -68Q235 -33 264 -33Q294 -33 316 -59Q337 -85 337 -136ZM350 0 339 -70Q305 10 201 10Q115 10 68 -52Q20 -114 20 -237Q20 -486 218 -486Q306 -486 334 -437V-732H273V-750H523V-18H572V0Z"], "e": [516, "M272 -486Q499 -486 490 -258H208V-219Q208 -121 233 -71Q258 -21 320 -21Q436 -21 472 -145L490 -142Q471 -70 422 -30Q372 10 273 10Q144 10 80 -56Q15 -123 15 -242Q15 -360 88 -423Q160 -486 272 -486ZM209 -278H312V-327Q312 -408 302 -438Q293 -467 264 -467Q236 -467 222 -436Q209 -404 209 -327Z"], "f": [383, "M313 -756Q275 -756 263 -728Q251 -699 251 -636V-476H383V-458H251V-18H373V0H10V-18H65V-458H7V-476H65V-480Q65 -624 120 -698Q175 -773 304 -773Q389 -773 426 -740Q463 -706 463 -662Q463 -618 440 -596Q417 -574 379 -574Q341 -574 320 -594Q300 -613 300 -638Q300 -664 306 -688H344Q364 -756 313 -756Z"], "g": [522, "M411 -528 439 -545Q445 -576 415 -576Q372 -576 372 -510Q372 -484 379 -450Q455 -399 455 -320Q455 -240 400 -196Q345 -152 251 -152Q212 -152 170 -160Q126 -132 126 -118Q126 -104 190 -104H292Q519 -104 519 59Q519 147 450 198Q382 250 237 250Q-10 250 -10 143Q-10 85 67 63L127 90Q119 119 119 145Q119 231 247 231Q325 231 367 202Q409 173 409 130Q409 87 384 72Q358 58 282 58H185Q104 58 69 31Q34 4 34 -36Q34 -75 59 -102Q84 -128 148 -167Q32 -200 32 -319Q32 -394 86 -440Q140 -486 248 -486Q313 -486 359 -461Q353 -488 353 -510Q353 -566 383 -591Q413 -616 450 -616Q487 -616 510 -596Q532 -577 532 -543Q532 -509 514 -492Q496 -476 470 -476Q445 -476 428 -490Q412 -503 411 -528ZM199 -341V-287Q199 -220 210 -196Q222 -172 246 -172Q269 -172 280 -196Q290 -219 290 -292V-341Q290 -419 280 -444Q270 -468 246 -468Q223 -468 211 -442Q199 -417 199 -341Z"], "h": [616, "M10 -750H251V-384Q267 -430 300 -458Q333 -486 400 -486Q555 -486 555 -319V-18H611V0H328V-18H369V-343Q369 -403 361 -420Q353 -438 332 -438Q300 -438 276 -396Q251 -354 251 -294V-18H294V0H10V-18H65V-732H10Z"], "i": [317, "M157 -545Q104 -545 82 -572Q59 -599 59 -639Q59 -679 84 -705Q108 -731 158 -731Q208 -731 234 -708Q260 -684 260 -640Q260 -597 235 -571Q210 -545 157 -545ZM6 -476H251V-18H307V0H10V-18H65V-458H6Z"], "j": [311, "M251 -476V-86Q251 78 194 164Q138 250 10 250Q-73 250 -112 217Q-150 184 -150 140Q-150 96 -124 72Q-98 49 -59 49Q-20 49 0 70Q19 92 19 118Q19 144 13 168H-25Q-41 195 -30 214Q-18 233 12 233Q43 233 54 198Q65 164 65 56V-458H0V-476ZM156 -545Q103 -545 80 -572Q58 -599 58 -639Q58 -679 82 -705Q107 -731 157 -731Q207 -731 233 -708Q259 -684 259 -640Q259 -597 234 -571Q209 -545 156 -545Z"], "k": [620, "M337 0V-18H383L270 -250L251 -245V-18H297V0H10V-18H65V-732H6V-750H251V-265L267 -271L492 -458H398V-476H595V-458H525L406 -357L579 -18H615V0Z"], "l": [316, "M6 -750H251V-18H307V0H10V-18H65V-732H6Z"], "m": [888, "M10 -476H251V-384Q284 -486 396 -486Q509 -486 533 -378Q568 -486 680 -486Q827 -486 827 -319V-18H883V0H606V-18H641V-343Q641 -419 628 -432Q622 -438 612 -438Q583 -438 561 -399Q539 -360 539 -300V-18H575V0H318V-18H353V-343Q353 -419 340 -432Q334 -438 324 -438Q296 -438 274 -396Q251 -353 251 -294V-18H287V0H10V-18H65V-458H10Z"], "n": [616, "M12 -476H253V-384Q269 -430 302 -458Q335 -486 402 -486Q557 -486 557 -319V-18H613V0H330V-18H371V-343Q371 -403 363 -420Q355 -438 334 -438Q302 -438 278 -396Q253 -354 253 -294V-18H296V0H12V-18H67V-458H12Z"], "o": [543, "M333 -197V-282Q333 -379 322 -424Q312 -468 274 -468Q252 -468 238 -456Q225 -443 219 -414Q210 -369 210 -277V-199Q210 -90 216 -68Q223 -46 230 -32Q241 -8 273 -8Q312 -8 324 -53Q333 -85 333 -197ZM525 -245Q525 10 271 10Q146 10 82 -54Q18 -118 18 -238Q18 -357 86 -422Q155 -486 279 -486Q403 -486 464 -426Q525 -367 525 -245Z"], "p": [588, "M251 -305V-122Q251 -79 268 -49Q285 -19 318 -19Q351 -19 363 -63Q375 -107 375 -217V-269Q375 -372 365 -408Q355 -443 326 -443Q297 -443 274 -406Q251 -368 251 -305ZM249 -476V-397Q288 -486 387 -486Q473 -486 520 -424Q568 -362 568 -236Q568 -110 516 -50Q465 10 362 10Q314 10 290 -2Q266 -14 251 -39V220H380V238H10V220H65V-458H12V-476Z"], "q": [588, "M337 -168V-354Q337 -397 320 -427Q302 -457 271 -457Q236 -457 224 -412Q213 -368 213 -259V-207Q213 -104 223 -68Q233 -33 262 -33Q291 -33 314 -69Q337 -105 337 -168ZM337 220V-76Q299 10 207 10Q20 10 20 -239Q20 -366 72 -426Q123 -486 226 -486Q309 -486 343 -423L350 -476H578V-458H523V220H572V238H235V220Z"], "r": [495, "M344 -448Q307 -448 279 -400Q251 -352 251 -286V-18H322V0H10V-18H65V-458H10V-476H251V-380Q264 -431 301 -458Q338 -486 385 -486Q432 -486 462 -460Q491 -433 491 -384Q491 -336 469 -310Q447 -284 402 -284Q356 -284 334 -314Q313 -344 329 -397H365Q390 -448 344 -448Z"], "s": [434, "M33 10V-169H45Q71 -82 115 -47Q159 -12 225 -12Q327 -12 327 -77Q327 -105 302 -119Q263 -141 202 -153Q134 -171 88 -201Q33 -237 33 -315Q33 -393 81 -440Q129 -486 209 -486Q258 -486 310 -463Q329 -455 339 -455Q349 -455 356 -462Q363 -469 373 -488H384V-335H372Q321 -465 214 -465Q167 -465 144 -448Q121 -432 121 -407Q121 -392 128 -384Q135 -375 139 -371Q143 -367 152 -362Q161 -358 167 -356Q173 -353 186 -349Q198 -345 204 -344Q272 -327 302 -314Q332 -302 359 -284Q414 -246 414 -162Q414 -77 364 -34Q314 10 227 10Q165 10 107 -19Q95 -27 88 -27Q66 -27 45 10Z"], "t": [394, "M60 -143V-458H5V-476H60V-605L246 -651V-476H376V-458H246V-121Q246 -74 256 -52Q265 -30 295 -30Q325 -30 348 -60Q370 -90 377 -142L394 -140Q386 -71 350 -30Q314 10 231 10Q148 10 104 -23Q60 -56 60 -143Z"], "u": [605, "M595 0H367L356 -73Q340 -33 308 -12Q277 10 215 10Q60 10 60 -157V-458H4V-476H246V-133Q246 -73 254 -54Q263 -35 288 -35Q314 -35 334 -66Q354 -97 354 -152V-458H308V-476H540V-18H595Z"], "v": [532, "M0 -458V-476H299V-458H236L356 -126L464 -458H397V-476H532V-458H488L340 0H226L41 -458Z"], "w": [834, "M352 -458V-476H610V-458H569L659 -121L748 -458H679V-476H814V-458H772L652 0H515L428 -307L334 0H200L52 -458H7V-476H310V-458H250L342 -118L414 -352L389 -458Z"], "x": [595, "M367 -295 485 -458H413V-476H562V-458H510L380 -274L543 -18H595V0H261V-18H332L222 -198L108 -18H174V0H17V-18H83L210 -218L58 -458H0V-476H338V-458H268Z"], "y": [532, "M5 -458V-476H295V-458H241L350 -126L466 -458H399V-476H540V-458H490L303 81Q270 175 229 212Q188 250 129 250Q70 250 36 223Q2 196 2 154Q2 112 24 90Q46 68 82 68Q165 68 165 137Q165 152 159 173H124Q116 196 122 211Q128 226 149 226Q190 226 222 186Q254 145 283 62L305 0H217L46 -458Z"], "z": [520, "M475 -476V-458L238 -18H251Q335 -18 383 -62Q431 -106 458 -205H472L456 0H36V-15L277 -458H266Q165 -458 126 -425Q86 -392 55 -284H42L55 -476Z"], "0": [664, "M326 10Q181 10 106 -88Q30 -186 30 -362Q30 -538 111 -624Q192 -711 332 -711Q473 -711 554 -625Q634 -539 634 -351Q634 -163 553 -76Q472 10 326 10ZM235 -388V-299Q235 -202 236 -162Q238 -122 247 -79Q256 -36 276 -24Q296 -11 323 -11Q350 -11 364 -14Q377 -17 388 -26Q398 -36 405 -46Q412 -55 416 -75Q421 -95 424 -112Q427 -129 428 -162Q430 -226 430 -291V-379Q430 -575 416 -632Q401 -690 333 -690Q265 -690 250 -631Q235 -572 235 -388Z"], "1": [425, "M127 -674 17 -660 15 -680 241 -711H322V-19H400V0H22V-19H127Z"], "2": [552, "M508 -539Q508 -511 503 -488Q498 -466 480 -442Q463 -417 446 -398Q430 -379 390 -348Q330 -300 264 -252Q198 -205 187 -197L126 -153H366Q435 -153 464 -183Q493 -213 505 -277H522L512 0H42V-116L143 -209Q246 -303 289 -376Q332 -450 332 -538Q332 -627 313 -660Q294 -692 249 -692Q204 -692 186 -669Q168 -646 168 -625Q168 -604 174 -588H204Q212 -567 212 -538Q212 -508 187 -486Q162 -465 121 -465Q80 -465 58 -492Q35 -518 35 -558Q35 -625 93 -668Q151 -711 267 -711Q383 -711 446 -668Q508 -625 508 -539Z"], "3": [573, "M280 -711Q508 -711 508 -552Q508 -487 454 -444Q401 -402 301 -385V-383Q425 -374 484 -325Q543 -276 543 -198Q543 -102 466 -46Q388 10 250 10Q196 10 150 -2Q103 -14 66 -50Q30 -85 30 -134Q30 -183 54 -210Q77 -237 118 -237Q159 -237 183 -216Q207 -194 207 -164Q207 -135 199 -114H168Q162 -98 162 -81Q162 -10 246 -10Q305 -10 326 -55Q348 -100 348 -185Q348 -270 328 -308Q307 -347 267 -367Q231 -359 180 -354L177 -376Q265 -385 292 -418Q320 -451 320 -536Q320 -620 304 -656Q287 -693 248 -693Q209 -693 192 -670Q176 -646 176 -625Q176 -604 182 -588H211Q219 -567 219 -538Q219 -508 194 -486Q169 -465 128 -465Q87 -465 64 -492Q42 -518 42 -558Q42 -624 102 -668Q162 -711 280 -711Z"], "4": [603, "M182 0V-19H276V-179H5V-198L287 -700H460V-203H559V-290H578V-105H559V-179H460V-19H529V0ZM37 -203H276V-624Z"], "5": [540, "M90 -362 73 -370V-689L89 -701Q150 -692 274 -680Q398 -667 418 -667Q437 -667 446 -676Q454 -686 460 -709L475 -707Q460 -554 436 -525Q423 -510 403 -510Q383 -510 319 -527L101 -584L96 -390Q169 -429 247 -429Q325 -429 377 -412Q429 -394 457 -363Q510 -304 510 -220Q510 -113 434 -52Q357 10 223 10Q151 10 90 -20Q57 -37 36 -68Q16 -100 16 -142Q16 -183 40 -210Q63 -237 104 -237Q146 -237 170 -216Q193 -196 193 -164Q193 -131 184 -108H151Q145 -92 145 -70Q145 -49 162 -30Q179 -10 212 -10Q245 -10 262 -20Q279 -31 288 -46Q297 -61 302 -93Q308 -139 308 -234Q308 -329 292 -367Q275 -405 217 -405Q159 -405 90 -362Z"], "6": [616, "M34 -308Q34 -501 120 -606Q207 -711 358 -711Q461 -711 516 -670Q571 -628 571 -561Q571 -523 546 -496Q522 -468 482 -468Q442 -468 418 -490Q394 -511 394 -540Q394 -570 402 -592H434Q440 -608 440 -628Q440 -691 369 -691Q298 -691 265 -618Q232 -544 231 -364Q283 -445 382 -445Q481 -445 538 -392Q595 -338 595 -231Q595 -124 520 -57Q445 10 319 10Q34 10 34 -308ZM258 -37Q274 -11 309 -11Q344 -11 362 -24Q379 -38 387 -70Q399 -117 399 -187Q399 -257 398 -280Q398 -303 396 -328Q394 -354 390 -367Q385 -380 378 -392Q365 -412 331 -412Q297 -412 274 -386Q250 -361 242 -326Q233 -292 233 -236Q233 -181 234 -160Q234 -138 236 -108Q239 -79 244 -66Q249 -52 258 -37Z"], "7": [510, "M277 -356 442 -547H186Q115 -547 92 -530Q70 -512 57 -446H41L52 -700H500V-592L389 -398Q315 -267 294 -210Q274 -154 274 -103Q274 -52 304 -9L297 3Q269 10 235 10Q181 10 150 -20Q119 -49 119 -92Q119 -136 148 -188Q178 -241 277 -356Z"], "8": [611, "M249 -368Q152 -373 98 -416Q44 -460 44 -529Q44 -613 111 -662Q178 -711 307 -711Q436 -711 502 -665Q568 -619 568 -542Q568 -464 517 -420Q466 -375 370 -368V-365Q586 -347 586 -182Q586 -86 518 -38Q451 10 308 10Q25 10 25 -181Q25 -350 249 -365ZM395 -182Q395 -275 377 -315Q359 -355 308 -355Q256 -355 238 -314Q220 -274 220 -182Q220 -89 238 -50Q255 -11 308 -11Q361 -11 378 -50Q395 -90 395 -182ZM256 -402Q273 -378 311 -378Q345 -378 362 -402Q375 -421 376 -458Q377 -496 377 -558Q377 -619 364 -654Q352 -690 308 -690Q264 -690 252 -654Q239 -619 239 -558Q239 -498 240 -478Q241 -457 244 -435Q248 -413 256 -402Z"], "9": [616, "M584 -393Q584 -199 500 -94Q415 10 265 10Q160 10 100 -30Q41 -70 41 -134Q41 -174 66 -204Q90 -233 130 -233Q171 -233 194 -212Q218 -190 218 -160Q218 -131 210 -109H180Q173 -94 173 -70Q173 -47 194 -28Q216 -10 258 -10Q325 -10 356 -83Q386 -156 387 -337Q335 -256 229 -256Q139 -256 81 -314Q23 -372 23 -473Q23 -593 102 -652Q182 -711 306 -711Q584 -711 584 -393ZM362 -664Q347 -690 307 -690Q262 -690 240 -654Q223 -625 220 -554Q219 -529 219 -486Q219 -444 220 -421Q220 -398 222 -372Q224 -347 228 -334Q233 -321 240 -309Q253 -289 287 -289Q321 -289 344 -314Q368 -340 376 -374Q385 -409 385 -464Q385 -520 384 -542Q384 -563 382 -592Q380 -622 375 -636Q370 -649 362 -664Z"], "&": [822, "M515 226Q564 226 590 179Q617 132 617 63Q617 -6 564 -77Q488 10 355 10Q222 10 144 -35Q65 -80 65 -177Q65 -244 101 -285Q137 -326 222 -345Q134 -425 134 -520Q134 -614 200 -662Q267 -711 366 -711Q465 -711 514 -675Q564 -639 564 -578Q564 -472 403 -416Q423 -403 476 -370Q587 -298 633 -254Q648 -325 650 -400H571V-420H745V-400H675Q673 -306 656 -231Q699 -183 721 -139Q743 -95 743 -28Q743 80 667 165Q591 250 494 250Q429 250 393 223Q357 196 357 154Q357 112 380 88Q404 65 440 65Q520 65 520 137Q520 152 514 173H479Q461 226 515 226ZM379 -16Q485 -16 547 -98Q501 -146 418 -202Q275 -296 236 -330Q221 -298 221 -200Q221 -102 260 -59Q299 -16 379 -16ZM385 -428Q427 -450 438 -481Q448 -512 448 -572Q448 -690 361 -690Q323 -690 296 -666Q269 -643 269 -592Q269 -541 293 -508Q317 -475 385 -428Z"] }, "P": { "a": [470, "M35 -158Q35 -238 72 -310Q109 -381 170 -424Q232 -468 301 -468Q323 -468 330 -460Q338 -451 343 -429Q364 -433 387 -433Q436 -433 436 -398Q436 -377 421 -298Q398 -183 398 -138Q398 -123 406 -114Q413 -105 425 -105Q444 -105 471 -130Q498 -154 544 -209Q556 -223 571 -223Q584 -223 592 -211Q599 -199 599 -178Q599 -138 580 -116Q539 -65 493 -30Q447 5 404 5Q371 5 344 -18Q316 -40 302 -79Q250 5 171 5Q109 5 72 -40Q35 -85 35 -158ZM278 -191 315 -375Q273 -374 238 -344Q202 -313 181 -263Q160 -213 160 -157Q160 -126 172 -111Q185 -96 207 -96Q229 -96 249 -122Q269 -148 278 -191Z"], "b": [473, "M607 -261Q607 -236 600 -222Q593 -209 578 -204Q518 -183 446 -180Q426 -97 370 -46Q315 5 248 5Q147 5 101 -72Q55 -149 55 -295Q55 -424 87 -576Q119 -727 180 -834Q242 -940 327 -940Q373 -940 401 -900Q429 -861 429 -798Q429 -716 398 -635Q367 -554 295 -465Q362 -460 404 -410Q446 -359 454 -285Q501 -288 566 -305Q572 -307 580 -307Q593 -307 600 -294Q607 -281 607 -261ZM187 -397Q253 -518 292 -610Q332 -703 332 -775Q332 -807 324 -824Q317 -841 304 -841Q284 -841 260 -782Q237 -722 217 -620Q197 -518 187 -397ZM339 -202Q308 -223 292 -257Q275 -291 275 -329Q275 -343 279 -367H276Q235 -367 208 -326Q180 -286 180 -218Q180 -161 202 -131Q223 -101 252 -101Q283 -101 307 -127Q331 -153 339 -202Z"], "c": [368, "M32 -197Q32 -278 64 -339Q96 -400 147 -433Q198 -466 254 -466Q309 -466 340 -434Q370 -401 370 -350Q370 -308 352 -279Q333 -250 303 -250Q284 -250 272 -259Q261 -268 261 -284Q261 -291 263 -300Q265 -309 266 -313Q271 -328 271 -341Q271 -354 264 -361Q258 -368 246 -368Q223 -368 203 -348Q183 -327 171 -292Q159 -257 159 -215Q159 -99 260 -99Q301 -99 348 -126Q396 -154 442 -209Q454 -223 469 -223Q482 -223 490 -211Q497 -199 497 -178Q497 -140 478 -116Q431 -58 366 -26Q300 5 239 5Q141 5 86 -50Q32 -106 32 -197Z"], "d": [515, "M644 -178Q644 -138 625 -116Q584 -66 535 -30Q486 5 438 5Q362 5 322 -84Q280 -31 248 -13Q217 5 175 5Q114 5 74 -40Q35 -86 35 -159Q35 -239 69 -308Q103 -376 162 -420Q222 -463 296 -471Q315 -665 368 -802Q422 -940 509 -940Q552 -940 580 -901Q609 -862 609 -783Q609 -671 554 -521Q499 -371 407 -213Q411 -155 424 -130Q438 -105 459 -105Q486 -105 514 -129Q542 -153 589 -209Q601 -223 616 -223Q629 -223 636 -211Q644 -199 644 -178ZM408 -370Q520 -614 520 -762Q520 -800 514 -821Q507 -842 498 -842Q479 -842 460 -774Q441 -707 428 -598Q414 -489 408 -370ZM296 -169Q286 -223 286 -290Q286 -314 288 -368Q233 -351 196 -294Q160 -238 160 -169Q160 -96 210 -96Q229 -96 248 -112Q267 -127 296 -169Z"], "e": [393, "M522 -178Q522 -138 503 -116Q466 -71 398 -33Q331 5 254 5Q149 5 91 -52Q33 -109 33 -208Q33 -277 62 -336Q91 -396 142 -431Q194 -466 259 -466Q317 -466 352 -432Q387 -397 387 -338Q387 -269 338 -220Q288 -170 170 -141Q195 -95 265 -95Q310 -95 368 -126Q425 -158 467 -209Q479 -223 494 -223Q507 -223 514 -211Q522 -199 522 -178ZM154 -221V-219Q213 -233 247 -261Q281 -289 281 -326Q281 -345 270 -356Q260 -368 242 -368Q205 -368 180 -325Q154 -282 154 -221Z"], "f": [371, "M475 -238Q475 -159 351 -159Q327 -159 282 -168Q295 -106 304 -30Q312 45 312 94Q312 202 277 259Q242 316 185 316Q113 316 82 214Q52 112 52 -94Q52 -286 94 -484Q135 -681 208 -810Q280 -940 367 -940Q414 -940 440 -898Q467 -856 467 -785Q467 -550 186 -273Q176 -175 176 -101Q176 2 183 110Q190 219 206 219Q236 219 236 115Q236 37 226 -36Q215 -109 197 -190Q196 -203 206 -223Q215 -243 229 -258Q243 -273 254 -273Q274 -273 302 -271Q311 -270 323 -270Q363 -270 412 -277Q420 -278 429 -279Q438 -280 447 -280Q475 -280 475 -238ZM204 -406Q284 -497 327 -596Q370 -694 371 -780Q371 -841 346 -841Q328 -841 302 -780Q275 -719 249 -618Q223 -518 204 -406Z"], "g": [479, "M588 -177Q588 -154 581 -141Q574 -128 559 -118Q473 -60 433 -32L369 11Q331 218 270 336Q208 455 113 455Q62 455 30 424Q-2 392 -2 341Q-2 270 54 188Q110 107 264 -12L270 -51Q253 -24 226 -10Q198 5 171 5Q109 5 72 -40Q35 -85 35 -158Q35 -238 72 -310Q109 -381 170 -424Q232 -468 301 -468Q323 -468 330 -460Q338 -451 343 -429Q362 -433 387 -433Q412 -433 422 -426Q433 -418 433 -396Q433 -384 432 -377Q428 -346 407 -220Q403 -196 398 -168Q394 -139 389 -107Q466 -167 537 -213Q550 -221 560 -221Q573 -221 580 -208Q588 -196 588 -177ZM281 -204 313 -375Q272 -374 237 -344Q202 -313 181 -263Q160 -213 160 -157Q160 -126 172 -111Q185 -96 207 -96Q230 -96 251 -124Q272 -152 281 -204ZM241 107Q164 173 130 226Q96 279 96 319Q96 336 102 347Q109 358 124 358Q149 358 180 298Q212 238 241 107Z"], "h": [502, "M631 -178Q631 -138 612 -116Q566 -63 518 -29Q469 5 407 5Q356 5 330 -24Q304 -54 304 -110Q304 -138 318 -210Q331 -273 331 -297Q331 -313 320 -313Q307 -313 283 -280Q259 -246 235 -191Q211 -136 196 -75Q177 5 102 5Q72 5 62 -16Q53 -38 53 -94Q53 -126 54 -145L55 -225Q55 -379 86 -546Q118 -713 180 -826Q241 -940 327 -940Q373 -940 402 -900Q430 -861 430 -798Q430 -697 371 -588Q312 -480 179 -335Q176 -283 176 -228Q209 -313 250 -366Q290 -420 330 -443Q369 -466 402 -466Q467 -466 467 -401Q467 -362 445 -260Q426 -173 426 -145Q426 -105 455 -105Q475 -105 502 -130Q530 -154 576 -209Q588 -223 603 -223Q616 -223 624 -211Q631 -199 631 -178ZM190 -460Q252 -533 292 -619Q333 -705 333 -775Q333 -807 326 -824Q319 -841 306 -841Q288 -841 266 -790Q244 -738 224 -650Q203 -563 190 -460Z"], "i": [246, "M95 -606Q95 -641 122 -664Q150 -688 191 -688Q228 -688 251 -670Q274 -652 274 -619Q274 -579 248 -556Q222 -532 179 -532Q137 -532 116 -552Q95 -571 95 -606ZM47 -163Q47 -208 58 -278Q70 -349 88 -410Q97 -442 112 -454Q127 -466 160 -466Q211 -466 211 -432Q211 -407 192 -316Q168 -206 168 -167Q168 -137 176 -121Q184 -105 203 -105Q221 -105 248 -130Q275 -155 320 -209Q332 -223 347 -223Q360 -223 368 -211Q375 -199 375 -178Q375 -138 356 -116Q257 5 171 5Q106 5 76 -41Q47 -87 47 -163Z"], "j": [254, "M71 -606Q71 -641 98 -664Q126 -688 167 -688Q204 -688 227 -670Q250 -652 250 -619Q250 -579 224 -556Q198 -532 155 -532Q113 -532 92 -552Q71 -571 71 -606ZM363 -177Q363 -154 356 -141Q349 -128 334 -118Q264 -72 147 9Q108 217 46 336Q-16 455 -112 455Q-164 455 -196 424Q-227 392 -227 341Q-227 270 -172 190Q-117 109 35 -9L42 -60Q56 -156 64 -249Q70 -303 83 -410Q87 -439 105 -452Q123 -466 160 -466Q190 -466 200 -457Q209 -448 209 -432Q209 -386 176 -178L166 -109Q246 -169 312 -213Q325 -221 335 -221Q348 -221 356 -208Q363 -196 363 -177ZM14 109Q-62 174 -96 226Q-129 279 -129 319Q-129 358 -101 358Q-75 358 -44 299Q-13 240 14 109Z"], "k": [525, "M654 -178Q654 -138 635 -116Q590 -61 544 -28Q498 5 435 5Q358 5 311 -39Q264 -83 264 -156Q264 -195 304 -212Q348 -231 367 -252Q386 -274 386 -305Q386 -323 378 -332Q371 -341 360 -341Q333 -341 300 -302Q268 -263 240 -202Q212 -140 196 -75Q185 -28 170 -12Q156 5 125 5Q94 5 80 -18Q65 -40 60 -87Q55 -134 55 -225Q55 -379 86 -546Q118 -713 180 -826Q241 -940 327 -940Q373 -940 402 -900Q430 -861 430 -798Q430 -697 371 -588Q312 -480 179 -335Q176 -283 176 -228Q224 -353 286 -410Q348 -466 402 -466Q452 -466 482 -432Q513 -398 513 -348Q513 -293 485 -247Q457 -201 389 -165Q393 -138 414 -122Q434 -105 463 -105Q494 -105 523 -129Q552 -153 599 -209Q611 -223 626 -223Q639 -223 646 -211Q654 -199 654 -178ZM190 -460Q252 -533 292 -619Q333 -705 333 -775Q333 -807 326 -824Q319 -841 306 -841Q288 -841 266 -790Q244 -738 224 -650Q203 -563 190 -460Z"], "l": [326, "M455 -178Q455 -138 436 -116Q393 -63 342 -29Q292 5 228 5Q140 5 98 -75Q55 -155 55 -282Q55 -404 86 -560Q118 -716 180 -828Q241 -940 326 -940Q374 -940 402 -896Q429 -851 429 -768Q429 -649 363 -492Q297 -335 184 -181Q191 -140 207 -122Q223 -105 249 -105Q290 -105 321 -128Q352 -152 400 -209Q412 -223 427 -223Q440 -223 448 -211Q455 -199 455 -178ZM177 -316Q248 -433 290 -550Q332 -668 332 -765Q332 -841 304 -841Q281 -841 252 -758Q223 -675 201 -552Q179 -429 177 -316Z"], "m": [744, "M50 -163Q50 -293 87 -410Q96 -439 116 -452Q137 -466 174 -466Q194 -466 202 -461Q210 -456 210 -442Q210 -426 195 -370Q185 -330 179 -300Q173 -271 169 -227Q196 -305 234 -359Q271 -413 310 -440Q350 -466 385 -466Q420 -466 434 -450Q449 -434 449 -401Q449 -369 430 -285Q422 -249 419 -231Q469 -354 530 -410Q591 -466 644 -466Q709 -466 709 -401Q709 -362 687 -260Q668 -173 668 -145Q668 -105 697 -105Q717 -105 744 -130Q772 -154 818 -209Q830 -223 845 -223Q858 -223 866 -211Q873 -199 873 -178Q873 -138 854 -116Q811 -63 762 -29Q712 5 649 5Q598 5 572 -24Q546 -54 546 -110Q546 -138 560 -210Q573 -273 573 -297Q573 -313 562 -313Q549 -313 525 -280Q501 -246 477 -191Q453 -136 438 -75Q427 -27 412 -11Q398 5 366 5Q333 5 316 -26Q300 -58 300 -103Q300 -141 310 -213Q318 -277 318 -297Q318 -313 307 -313Q292 -313 269 -277Q246 -241 224 -185Q203 -129 190 -75Q179 -28 164 -12Q150 5 119 5Q81 5 66 -35Q50 -75 50 -163Z"], "n": [496, "M50 -163Q50 -293 87 -410Q96 -439 116 -452Q137 -466 174 -466Q194 -466 202 -461Q210 -456 210 -442Q210 -426 195 -370Q185 -330 179 -300Q173 -270 169 -226Q202 -312 243 -366Q284 -420 324 -443Q363 -466 396 -466Q461 -466 461 -401Q461 -362 439 -260Q420 -173 420 -145Q420 -105 449 -105Q469 -105 496 -130Q524 -154 570 -209Q582 -223 597 -223Q610 -223 618 -211Q625 -199 625 -178Q625 -138 606 -116Q563 -63 514 -29Q464 5 401 5Q350 5 324 -24Q298 -54 298 -110Q298 -138 312 -210Q325 -273 325 -297Q325 -313 314 -313Q301 -313 278 -280Q254 -246 230 -191Q205 -136 190 -75Q179 -28 164 -12Q150 5 119 5Q81 5 66 -35Q50 -75 50 -163Z"], "o": [451, "M585 -261Q585 -213 556 -204Q496 -183 424 -180Q405 -96 349 -46Q293 5 222 5Q162 5 120 -24Q77 -53 55 -101Q33 -149 33 -205Q33 -281 62 -340Q91 -400 142 -434Q193 -467 255 -467Q331 -467 378 -414Q424 -362 432 -285Q479 -288 544 -305Q552 -307 558 -307Q571 -307 578 -294Q585 -281 585 -261ZM317 -202Q286 -223 270 -257Q253 -291 253 -329Q253 -345 256 -361H251Q211 -361 184 -322Q158 -284 158 -214Q158 -159 180 -130Q201 -101 230 -101Q262 -101 286 -127Q309 -153 317 -202Z"], "p": [481, "M610 -178Q610 -138 591 -116Q548 -63 498 -29Q449 5 386 5Q333 5 300 -33Q243 4 181 5Q168 198 122 328Q76 457 -13 457Q-67 457 -93 418Q-119 379 -119 310Q-119 212 -74 82Q-29 -49 65 -206Q65 -352 63 -409Q62 -438 86 -455Q110 -472 146 -472Q167 -472 176 -464Q186 -455 187 -430Q187 -405 188 -393Q220 -433 251 -450Q282 -468 317 -468Q373 -468 408 -423Q444 -378 444 -305Q444 -252 427 -202Q410 -152 380 -111Q401 -105 415 -105Q448 -105 478 -129Q508 -153 555 -209Q567 -223 582 -223Q595 -223 602 -211Q610 -199 610 -178ZM319 -306Q319 -336 307 -352Q295 -367 275 -367Q239 -367 188 -291Q187 -247 187 -162Q187 -116 186 -91Q222 -99 252 -130Q283 -162 301 -208Q319 -255 319 -306ZM63 -51Q20 49 -5 140Q-30 231 -30 293Q-30 325 -22 342Q-15 359 -5 359Q22 359 40 242Q58 124 63 -51Z"], "q": [500, "M632 -161Q632 -122 614 -100Q597 -78 567 -78L530 -79Q520 -80 501 -80Q505 -23 505 34Q505 185 466 297Q426 409 342 409Q285 409 256 344Q226 278 226 184Q226 67 252 -47Q218 5 163 5Q108 5 72 -41Q35 -87 35 -160Q35 -239 72 -310Q110 -381 172 -424Q235 -468 306 -468Q330 -468 343 -452Q352 -484 370 -495Q388 -506 420 -506Q454 -506 466 -496Q477 -486 476 -467Q476 -455 464 -412Q451 -368 447 -354Q431 -298 412 -230Q394 -162 383 -106Q351 54 351 177Q351 223 358 256Q366 288 378 288Q388 288 400 254Q411 220 419 163Q427 106 427 42Q427 -34 420 -93Q419 -98 419 -109Q419 -142 436 -164Q452 -186 482 -186Q486 -186 558 -189Q588 -192 609 -192Q632 -192 632 -161ZM277 -193 320 -375Q276 -374 240 -344Q203 -314 182 -264Q160 -215 160 -160Q160 -129 172 -112Q183 -96 203 -96Q226 -96 247 -124Q268 -153 277 -193Z"], "r": [455, "M50 -163Q50 -293 87 -410Q96 -439 116 -452Q137 -466 174 -466Q194 -466 202 -461Q210 -456 210 -442Q210 -426 195 -370Q185 -330 179 -300Q173 -270 169 -226Q202 -312 243 -366Q284 -420 324 -443Q363 -466 396 -466Q461 -466 461 -401Q461 -388 452 -338Q444 -298 444 -288Q444 -253 469 -253Q497 -253 541 -297Q554 -310 568 -310Q581 -310 588 -298Q596 -287 596 -268Q596 -231 576 -210Q548 -181 510 -160Q473 -140 431 -140Q378 -140 350 -167Q323 -194 323 -240Q323 -255 326 -270Q328 -290 328 -297Q328 -313 317 -313Q302 -313 278 -280Q253 -246 229 -191Q205 -136 190 -75Q179 -28 164 -12Q150 5 119 5Q81 5 66 -35Q50 -75 50 -163Z"], "s": [427, "M127 -51Q127 -77 146 -96Q165 -115 202 -115Q215 -115 232 -112Q250 -110 259 -109Q258 -135 248 -158Q237 -181 221 -202Q205 -224 191 -240Q160 -181 130 -142Q99 -103 63 -68Q45 -50 25 -50Q9 -50 -1 -62Q-11 -73 -11 -90Q-11 -110 3 -127L16 -143Q71 -211 99 -255Q116 -284 139 -332Q162 -381 184 -433Q203 -477 263 -477Q291 -477 302 -472Q313 -467 313 -456Q313 -450 309 -437Q305 -424 298 -411Q280 -375 280 -350Q280 -335 290 -317Q301 -299 323 -272Q355 -230 372 -200Q388 -171 388 -136Q388 -126 386 -108Q435 -127 501 -209Q513 -223 528 -223Q541 -223 548 -211Q556 -199 556 -178Q556 -140 537 -116Q487 -54 442 -32Q396 -9 329 -7Q289 27 234 27Q182 27 154 3Q127 -21 127 -51Z"], "t": [393, "M522 -178Q522 -138 503 -116Q460 -63 409 -29Q358 5 292 5Q88 5 88 -282Q88 -326 91 -371H52Q22 -371 12 -382Q1 -393 1 -417Q1 -473 46 -473H103Q120 -583 155 -674Q190 -765 240 -819Q289 -873 346 -873Q388 -873 412 -836Q436 -799 436 -743Q436 -588 306 -473H418Q434 -473 441 -466Q448 -459 448 -440Q448 -371 335 -371H213Q211 -321 211 -293Q211 -189 236 -147Q260 -105 313 -105Q356 -105 389 -131Q422 -157 467 -209Q479 -223 494 -223Q507 -223 514 -211Q522 -199 522 -178ZM223 -488Q282 -539 312 -602Q341 -666 341 -718Q341 -777 319 -777Q304 -777 286 -740Q267 -702 250 -636Q234 -569 223 -488Z"], "u": [462, "M48 -140Q48 -215 58 -278Q68 -340 91 -410Q101 -440 119 -453Q137 -466 176 -466Q198 -466 206 -459Q215 -452 215 -438Q215 -430 204 -384Q194 -347 188 -317Q168 -212 168 -177Q168 -156 173 -148Q178 -139 189 -139Q204 -139 226 -169Q249 -199 274 -260Q300 -321 324 -410Q332 -440 348 -453Q365 -466 398 -466Q421 -466 430 -460Q439 -455 439 -440Q439 -415 414 -303Q386 -175 386 -145Q386 -126 394 -116Q402 -105 415 -105Q435 -105 462 -130Q490 -154 536 -209Q548 -223 563 -223Q576 -223 584 -211Q591 -199 591 -178Q591 -138 572 -116Q529 -63 480 -29Q430 5 367 5Q319 5 296 -32Q274 -69 274 -136Q257 -68 223 -32Q189 5 150 5Q105 5 76 -36Q48 -78 48 -140Z"], "v": [449, "M553 -305Q568 -305 576 -295Q584 -285 584 -268Q584 -237 572 -220Q560 -202 536 -194Q490 -179 438 -179Q394 -179 355 -191Q326 -144 291 -94Q251 -37 222 -16Q193 5 156 5Q115 5 92 -27Q68 -59 62 -128Q50 -268 50 -373V-408Q51 -441 68 -454Q85 -467 119 -467Q145 -467 158 -456Q170 -444 170 -417Q170 -302 184 -118Q244 -207 274 -260Q259 -289 259 -329Q259 -363 274 -395Q289 -427 315 -447Q341 -467 374 -467Q403 -467 421 -446Q439 -426 439 -387Q439 -342 415 -284Q453 -286 516 -299L543 -304Q546 -305 553 -305Z"], "w": [700, "M804 -305Q819 -305 827 -295Q835 -285 835 -268Q835 -237 823 -220Q811 -202 787 -194Q741 -179 689 -179Q645 -179 606 -191Q577 -144 542 -94Q502 -37 474 -16Q445 5 409 5Q369 5 348 -26Q328 -57 323 -128L318 -201Q287 -117 262 -73Q238 -29 214 -12Q189 5 156 5Q115 5 92 -27Q68 -59 62 -128Q50 -268 50 -373V-408Q51 -441 68 -454Q85 -467 119 -467Q145 -467 158 -456Q170 -444 170 -417Q170 -302 184 -118Q252 -261 309 -416Q320 -446 336 -456Q351 -467 373 -467Q400 -467 410 -456Q421 -445 421 -417Q421 -302 435 -118Q495 -207 525 -260Q510 -289 510 -329Q510 -363 525 -395Q540 -427 566 -447Q592 -467 625 -467Q654 -467 672 -446Q690 -426 690 -387Q690 -342 666 -284Q704 -286 767 -299L794 -304Q797 -305 804 -305Z"], "x": [529, "M658 -178Q658 -138 639 -116Q595 -64 542 -30Q490 5 424 5Q373 5 334 -14Q294 -33 271 -68Q214 4 136 4Q81 4 49 -28Q17 -60 17 -113Q17 -163 40 -194Q63 -225 105 -225Q141 -225 141 -198Q141 -191 139 -173Q136 -137 136 -132Q136 -102 162 -102Q181 -102 198 -124Q216 -147 228 -186Q239 -225 239 -272Q239 -308 230 -332Q221 -357 208 -357Q197 -357 192 -352Q187 -346 182 -333Q176 -317 166 -308Q156 -298 131 -298Q109 -298 96 -314Q83 -329 83 -361Q83 -412 114 -441Q145 -470 194 -470Q236 -470 270 -450Q304 -429 322 -390Q352 -430 390 -450Q427 -470 463 -470Q502 -470 522 -452Q543 -434 543 -394Q543 -349 526 -324Q509 -298 485 -298Q463 -298 455 -307Q447 -316 443 -333Q441 -345 437 -351Q433 -357 423 -357Q411 -357 398 -334Q384 -312 374 -275Q365 -238 365 -198Q365 -151 388 -126Q410 -100 449 -100Q488 -100 522 -126Q557 -153 603 -209Q615 -223 630 -223Q643 -223 650 -211Q658 -199 658 -178Z"], "y": [479, "M588 -177Q588 -154 581 -141Q574 -128 559 -118L367 11Q329 218 268 336Q206 455 111 455Q60 455 28 424Q-4 392 -4 341Q-4 294 18 245Q39 196 98 132Q156 69 263 -13L266 -36Q273 -73 282 -142Q262 -70 226 -32Q190 5 150 5Q105 5 76 -36Q48 -78 48 -140Q48 -215 58 -278Q68 -340 91 -410Q101 -440 119 -453Q137 -466 176 -466Q198 -466 206 -459Q215 -452 215 -438Q215 -430 204 -384Q194 -347 188 -317Q180 -276 174 -238Q168 -201 168 -177Q168 -139 189 -139Q204 -139 226 -169Q249 -199 274 -260Q300 -321 324 -410Q332 -440 348 -453Q365 -466 398 -466Q421 -466 430 -460Q439 -454 439 -440Q439 -415 413 -268L387 -107Q464 -165 537 -213Q550 -221 560 -221Q573 -221 580 -208Q588 -196 588 -177ZM240 107Q163 172 128 226Q94 279 94 319Q94 336 100 347Q107 358 122 358Q147 358 178 300Q209 242 240 107Z"], "z": [445, "M575 -178Q575 -141 556 -116Q509 -55 440 -20Q370 15 283 15Q215 15 165 -6Q115 -26 88 -62Q62 -97 62 -141Q62 -207 115 -258Q168 -309 267 -356L103 -352Q81 -351 70 -368Q58 -384 58 -407Q58 -431 70 -450Q81 -468 101 -468Q147 -468 224 -461Q240 -460 282 -457Q325 -454 354 -454Q364 -454 392 -462Q397 -463 412 -467Q426 -471 436 -471Q452 -471 462 -457Q473 -443 473 -414Q473 -382 458 -364Q443 -346 411 -332Q320 -293 260 -248Q200 -204 200 -160Q200 -132 226 -114Q252 -96 303 -96Q359 -96 416 -124Q474 -152 520 -209Q532 -223 547 -223Q560 -223 568 -211Q575 -199 575 -178Z"], "A": [786, "M56 -280Q56 -432 121 -562Q186 -691 313 -770Q440 -848 618 -848Q664 -848 716 -841Q769 -834 812 -820Q840 -812 840 -780Q840 -754 820 -731Q801 -708 775 -708Q767 -708 763 -709Q711 -721 674 -726Q637 -732 596 -732Q469 -732 380 -670Q291 -609 247 -508Q203 -407 203 -290Q203 -205 236 -158Q270 -112 324 -112Q385 -112 431 -162Q477 -212 515 -324Q553 -436 590 -628Q596 -656 614 -666Q632 -676 662 -676Q733 -676 733 -630Q733 -622 730 -610Q704 -513 682 -396Q661 -278 661 -217Q661 -163 677 -138Q693 -114 726 -114Q758 -114 787 -136Q816 -157 860 -209Q872 -223 887 -223Q900 -223 908 -211Q915 -199 915 -178Q915 -139 896 -116Q847 -57 800 -26Q753 5 685 5Q615 5 572 -36Q529 -76 518 -150Q444 5 300 5Q231 5 176 -29Q120 -63 88 -128Q56 -192 56 -280Z"], "B": [827, "M633 -405Q695 -388 727 -350Q759 -311 759 -261Q759 -182 710 -124Q660 -66 565 -34Q470 -3 336 -3Q286 -3 256 -6Q255 22 232 36Q209 50 173 50Q137 50 124 34Q110 18 112 -13Q121 -153 147 -306Q173 -460 213 -603Q220 -628 241 -638Q262 -648 296 -648Q357 -648 357 -614Q357 -600 351 -582Q325 -504 299 -370Q273 -237 262 -116Q310 -112 340 -112Q480 -112 546 -152Q611 -193 611 -256Q611 -300 574 -330Q536 -360 448 -363Q428 -364 420 -373Q412 -382 412 -402Q412 -431 424 -449Q436 -467 468 -468Q539 -470 596 -489Q654 -508 687 -542Q720 -577 720 -623Q720 -681 663 -714Q606 -748 488 -748Q381 -748 281 -720Q181 -693 111 -651Q79 -632 57 -632Q39 -632 30 -644Q20 -657 20 -676Q20 -701 30 -719Q41 -737 81 -760Q165 -808 278 -835Q391 -862 509 -862Q690 -862 779 -801Q868 -740 868 -640Q868 -555 808 -494Q748 -432 633 -405Z"], "C": [686, "M64 -348Q64 -495 120 -609Q175 -723 270 -786Q365 -848 481 -848Q589 -848 645 -792Q701 -737 701 -646Q701 -585 680 -548Q658 -511 618 -511Q590 -511 574 -524Q558 -537 558 -562Q558 -571 562 -595Q568 -625 568 -643Q568 -734 471 -734Q405 -734 345 -691Q285 -648 248 -564Q211 -481 211 -366Q211 -246 278 -180Q345 -115 476 -115Q541 -115 608 -132Q674 -148 755 -182Q770 -188 780 -188Q796 -188 804 -176Q812 -164 812 -145Q812 -84 746 -55Q675 -24 598 -10Q522 5 453 5Q334 5 246 -38Q158 -82 111 -162Q64 -242 64 -348Z"], "D": [836, "M177 -5Q137 -10 122 -26Q107 -42 109 -78Q116 -177 142 -322Q168 -468 205 -603Q212 -628 233 -638Q254 -648 288 -648Q349 -648 349 -614Q349 -600 343 -582Q317 -502 291 -368Q265 -233 254 -111Q284 -108 322 -108Q497 -108 584 -214Q670 -320 670 -497Q670 -616 602 -681Q534 -746 410 -746Q330 -746 252 -721Q173 -696 110 -655Q97 -646 82 -646Q65 -646 55 -660Q45 -675 45 -696Q45 -720 53 -736Q61 -751 80 -764Q149 -811 242 -836Q335 -860 421 -860Q543 -860 632 -818Q721 -775 769 -693Q817 -611 817 -495Q817 -344 757 -232Q697 -119 582 -57Q467 5 308 5Q250 5 177 -5Z"], "E": [686, "M780 -188Q796 -188 804 -176Q812 -164 812 -145Q812 -115 798 -94Q783 -73 748 -56Q689 -28 595 -12Q501 5 410 5Q284 5 199 -24Q114 -52 72 -102Q31 -152 31 -215Q31 -301 86 -362Q142 -422 250 -449Q191 -466 160 -509Q128 -552 128 -605Q128 -677 174 -732Q219 -788 296 -818Q373 -848 465 -848Q589 -848 651 -794Q713 -741 713 -656Q713 -597 692 -560Q670 -524 630 -524Q602 -524 586 -536Q570 -549 570 -574Q570 -591 575 -611Q580 -644 580 -656Q580 -692 553 -714Q526 -737 463 -737Q378 -737 327 -701Q276 -665 276 -604Q276 -557 314 -526Q353 -496 440 -493Q462 -492 471 -483Q480 -474 480 -453Q480 -387 420 -386Q337 -384 282 -363Q228 -342 204 -310Q179 -277 179 -240Q179 -178 237 -146Q295 -115 421 -115Q504 -115 596 -134Q689 -154 755 -182Q770 -188 780 -188Z"], "F": [712, "M936 -778Q936 -709 862 -714L827 -717Q768 -722 710 -725Q651 -728 587 -728H542Q530 -580 517 -458L689 -461Q726 -461 738 -448Q751 -435 751 -413Q751 -379 731 -360Q711 -340 674 -340H503L497 -297Q476 -132 408 -62Q339 8 219 8Q151 8 94 -22Q37 -51 10 -93Q-1 -110 -1 -134Q-1 -158 10 -176Q22 -194 39 -194Q51 -194 62 -186Q74 -178 92 -155Q140 -92 211 -92Q268 -92 306 -138Q345 -185 356 -285L362 -340H314Q291 -340 274 -353Q258 -366 258 -390Q258 -421 274 -438Q290 -454 321 -454Q349 -454 376 -455Q388 -565 402 -722Q294 -712 250 -687Q206 -662 206 -613Q206 -579 226 -548Q232 -539 232 -530Q232 -512 212 -498Q192 -485 167 -485Q140 -485 121 -501Q109 -511 98 -542Q87 -573 87 -611Q87 -735 214 -791Q342 -847 587 -847Q757 -847 887 -829Q915 -825 926 -812Q936 -799 936 -778Z"], "G": [811, "M920 -177Q920 -154 913 -141Q906 -128 891 -118Q832 -79 703 10Q664 217 602 336Q540 455 445 455Q394 455 362 424Q330 392 330 341Q330 294 351 246Q372 198 430 135Q487 72 592 -9L595 -28Q516 5 440 5Q328 5 243 -38Q158 -82 111 -162Q64 -242 64 -348Q64 -496 120 -610Q176 -723 274 -786Q373 -848 495 -848Q612 -848 670 -794Q729 -739 729 -649Q729 -590 708 -554Q686 -519 646 -519Q619 -519 602 -532Q586 -545 586 -568Q586 -578 590 -602Q596 -630 596 -646Q596 -688 570 -711Q545 -734 485 -734Q412 -734 350 -692Q287 -650 249 -566Q211 -483 211 -366Q211 -246 276 -180Q342 -115 466 -115Q535 -115 610 -146L624 -268H522Q494 -268 479 -282Q464 -295 464 -326Q464 -354 479 -370Q494 -386 519 -386H706Q728 -386 742 -372Q757 -357 754 -330Q751 -298 734 -185L723 -109Q803 -169 869 -213Q882 -221 892 -221Q905 -221 912 -208Q920 -196 920 -177ZM571 109Q495 174 462 226Q428 279 428 319Q428 358 456 358Q482 358 513 299Q544 240 571 109Z"], "H": [873, "M1002 -178Q1002 -139 983 -116Q884 5 772 5Q675 5 617 -70Q559 -145 559 -285Q559 -319 562 -353Q496 -341 418 -335Q366 -331 347 -330Q327 -228 291 -80Q270 7 211 7Q147 7 147 -51Q147 -64 152 -87Q186 -224 206 -319L158 -317Q125 -317 110 -328Q95 -340 95 -366Q95 -399 114 -414Q133 -430 177 -432L230 -434Q256 -575 256 -649Q256 -696 242 -713Q228 -730 205 -730Q135 -730 47 -613Q34 -596 18 -596Q4 -596 -6 -609Q-16 -622 -16 -642Q-16 -673 9 -708Q53 -769 120 -808Q187 -848 256 -848Q321 -848 356 -804Q392 -759 392 -665Q392 -582 368 -440L466 -445Q529 -448 574 -455Q592 -565 629 -661Q666 -757 721 -817Q776 -877 844 -877Q894 -877 923 -838Q952 -798 952 -734Q952 -486 699 -390Q696 -350 696 -307Q696 -202 722 -158Q748 -114 795 -114Q836 -114 870 -136Q904 -157 947 -209Q959 -223 974 -223Q987 -223 994 -211Q1002 -199 1002 -178ZM711 -490Q791 -523 829 -584Q867 -645 867 -741Q867 -764 859 -777Q851 -790 839 -790Q817 -790 792 -750Q768 -710 746 -641Q724 -572 711 -490Z"], "I": [495, "M556 -799Q556 -767 536 -748Q516 -728 479 -728Q421 -728 391 -727Q389 -715 373 -619Q355 -512 351 -488L330 -357Q308 -210 295 -111Q316 -112 352 -112Q405 -112 424 -98Q443 -84 443 -56Q443 -30 422 -12Q402 6 365 6Q340 6 286 4Q236 2 220 2Q157 2 82 13Q49 18 35 18Q13 18 -2 6Q-17 -6 -17 -29Q-17 -65 15 -85Q47 -105 105 -106L152 -107L155 -129Q179 -289 190 -355L212 -486Q232 -602 248 -725L164 -724Q128 -724 114 -736Q101 -747 101 -768Q101 -836 199 -841Q245 -843 311 -843L494 -842Q520 -842 538 -830Q556 -817 556 -799Z"], "J": [743, "M713 -707Q711 -686 704 -634Q694 -564 693 -556Q604 107 322 107Q239 107 192 60Q146 13 146 -58Q146 -185 254 -282Q362 -380 538 -444Q549 -515 555 -571L573 -722Q513 -728 461 -728Q322 -728 256 -701Q190 -674 190 -613Q190 -583 210 -548Q216 -538 216 -527Q216 -506 194 -490Q173 -473 148 -473Q116 -473 99 -500Q71 -546 71 -607Q71 -847 491 -847Q613 -847 709 -823Q766 -809 766 -767Q766 -737 754 -722Q741 -707 713 -707ZM519 -333Q275 -226 275 -71Q275 -37 291 -18Q307 0 335 0Q384 0 433 -74Q482 -148 519 -333Z"], "K": [937, "M1066 -178Q1066 -139 1047 -116Q999 -58 950 -26Q901 5 834 5Q760 5 713 -38Q666 -82 625 -174Q595 -240 576 -272Q556 -305 537 -318Q518 -332 489 -335L478 -261Q457 -118 396 -55Q336 8 230 8Q161 8 108 -26Q54 -59 33 -111Q26 -129 26 -150Q26 -180 40 -202Q54 -224 76 -224Q89 -224 98 -218Q107 -211 115 -195Q146 -137 170 -114Q193 -91 228 -91Q268 -91 296 -128Q325 -164 337 -240L351 -335H335Q312 -335 299 -348Q286 -361 286 -384Q286 -410 300 -426Q313 -441 333 -441H366Q373 -490 376 -509L407 -734Q381 -737 358 -737Q273 -737 229 -708Q185 -678 185 -623Q185 -598 190 -582Q196 -567 205 -548Q209 -540 209 -530Q209 -508 188 -492Q168 -475 143 -475Q111 -475 96 -503Q66 -556 66 -617Q66 -680 100 -732Q135 -784 205 -816Q275 -847 378 -847Q423 -847 460 -842Q498 -837 543 -823Q592 -808 592 -767Q592 -712 545 -712L506 -443Q623 -455 696 -544Q770 -632 819 -784Q828 -812 850 -827Q871 -842 904 -842Q932 -842 948 -830Q963 -817 963 -794Q963 -787 959 -771Q909 -606 816 -509Q723 -412 613 -380Q651 -371 676 -353Q700 -335 717 -308Q734 -282 756 -235Q787 -169 814 -142Q841 -114 877 -114Q909 -114 938 -136Q967 -157 1011 -209Q1023 -223 1038 -223Q1051 -223 1058 -211Q1066 -199 1066 -178Z"], "L": [673, "M802 -178Q802 -139 783 -116Q727 -49 674 -22Q622 5 548 5Q496 5 452 -8Q408 -21 345 -47Q288 -72 235 -88Q184 5 82 5Q26 5 -8 -20Q-41 -46 -41 -86Q-41 -135 6 -168Q53 -200 131 -200H144L162 -491Q168 -591 198 -656Q228 -721 281 -767Q327 -807 386 -828Q445 -848 511 -848Q619 -848 677 -792Q735 -736 735 -646Q735 -585 713 -548Q691 -510 652 -510Q624 -510 608 -524Q592 -537 592 -562Q592 -571 596 -595Q602 -623 602 -645Q602 -687 578 -712Q553 -736 503 -736Q415 -736 367 -678Q319 -621 306 -498L283 -271Q278 -223 270 -188Q334 -177 430 -153Q486 -139 516 -133Q546 -127 569 -127Q627 -127 668 -146Q710 -166 747 -209Q759 -223 774 -223Q787 -223 794 -211Q802 -199 802 -178Z"], "M": [1232, "M163 -74Q163 -105 170 -154Q176 -202 191 -287Q217 -444 232 -559Q241 -631 241 -679Q241 -724 208 -724Q182 -724 146 -698Q109 -671 65 -613Q51 -594 34 -594Q20 -594 10 -608Q-1 -621 -1 -638Q-1 -654 6 -670Q12 -687 27 -708Q75 -775 134 -812Q193 -848 252 -848Q307 -848 336 -813Q366 -778 366 -711Q366 -684 361 -648Q356 -611 352 -588Q348 -565 346 -556Q403 -719 474 -784Q545 -848 630 -848Q695 -848 732 -802Q770 -756 770 -672Q770 -639 761 -590Q811 -728 878 -788Q945 -848 1032 -848Q1102 -848 1140 -803Q1177 -758 1177 -677Q1177 -633 1164 -570L1103 -284Q1093 -234 1093 -198Q1093 -156 1112 -135Q1132 -114 1167 -114Q1200 -114 1232 -136Q1263 -158 1306 -209Q1318 -223 1333 -223Q1346 -223 1354 -211Q1361 -199 1361 -178Q1361 -139 1342 -116Q1290 -53 1239 -24Q1188 5 1132 5Q1047 5 999 -46Q951 -96 951 -181Q951 -240 975 -352L1015 -535Q1017 -544 1022 -567Q1027 -590 1030 -610Q1033 -631 1033 -651Q1033 -686 1020 -704Q1006 -721 981 -721Q934 -721 882 -660Q831 -600 784 -460Q738 -320 709 -96Q702 -36 684 -16Q667 5 628 5Q594 5 578 -11Q563 -27 563 -71Q563 -112 574 -178Q585 -245 602 -335Q648 -577 648 -647Q648 -685 634 -703Q619 -721 590 -721Q541 -721 489 -666Q437 -610 388 -468Q338 -327 305 -86Q298 -35 284 -15Q271 5 232 5Q195 5 179 -12Q163 -28 163 -74Z"], "N": [884, "M163 -74Q163 -105 169 -149Q175 -193 190 -282Q192 -294 206 -380Q220 -465 231 -559Q241 -639 241 -679Q241 -724 208 -724Q183 -724 146 -698Q108 -671 65 -613Q51 -594 34 -594Q20 -594 10 -608Q-1 -621 -1 -638Q-1 -655 5 -670Q11 -686 27 -708Q76 -775 136 -812Q196 -848 262 -848Q317 -848 344 -814Q372 -780 372 -715Q372 -657 356 -547Q406 -695 483 -772Q560 -848 664 -848Q746 -848 788 -802Q829 -755 829 -677Q829 -633 816 -570L755 -284Q745 -234 745 -198Q745 -156 764 -135Q784 -114 819 -114Q852 -114 884 -136Q915 -158 958 -209Q970 -223 985 -223Q998 -223 1006 -211Q1013 -199 1013 -178Q1013 -139 994 -116Q942 -53 891 -24Q840 5 784 5Q699 5 651 -46Q603 -96 603 -181Q603 -214 608 -253Q614 -292 627 -352L667 -535Q669 -544 674 -567Q679 -590 682 -610Q685 -631 685 -651Q685 -683 667 -702Q649 -721 616 -721Q556 -721 496 -657Q436 -593 385 -450Q334 -308 305 -86Q298 -35 284 -15Q271 5 232 5Q195 5 179 -12Q163 -28 163 -74Z"], "O": [816, "M64 -338Q64 -490 120 -606Q175 -722 270 -785Q366 -848 482 -848Q571 -848 642 -808Q714 -768 756 -690Q798 -613 798 -505Q798 -353 742 -237Q687 -121 592 -58Q496 5 380 5Q291 5 220 -35Q148 -75 106 -152Q64 -230 64 -338ZM651 -488Q651 -607 601 -668Q551 -730 472 -730Q395 -730 336 -682Q277 -635 244 -550Q211 -464 211 -355Q211 -236 261 -174Q311 -113 390 -113Q468 -113 528 -161Q587 -209 619 -294Q651 -380 651 -488Z"], "P": [805, "M451 -271 408 -30Q383 109 272 109Q211 109 160 73Q108 37 77 -37Q46 -111 46 -219Q46 -422 112 -564Q177 -705 288 -776Q398 -846 531 -846Q625 -846 690 -813Q756 -780 790 -724Q823 -667 823 -596Q823 -511 779 -440Q735 -369 651 -324Q567 -279 451 -271ZM674 -587Q674 -653 630 -694Q587 -736 496 -736Q393 -736 316 -671Q240 -606 198 -490Q157 -375 157 -227Q157 -165 170 -117Q182 -69 202 -42Q221 -16 239 -16Q264 -16 277 -85L310 -274Q271 -280 276 -279Q246 -284 237 -298Q228 -311 228 -332Q228 -354 240 -367Q253 -380 275 -380Q285 -380 290 -379Q314 -375 327 -374Q340 -452 364 -583Q370 -617 392 -632Q413 -646 442 -646Q475 -646 490 -634Q504 -621 504 -594Q504 -578 502 -568L469 -374Q674 -400 674 -587Z"], "Q": [816, "M881 134Q881 166 864 197Q830 259 774 292Q719 326 661 326Q602 326 562 308Q522 289 494 252Q466 216 440 156Q413 94 396 64Q378 33 359 19Q340 5 310 -1Q199 -23 132 -111Q64 -199 64 -338Q64 -490 120 -606Q175 -722 270 -785Q366 -848 482 -848Q571 -848 642 -808Q714 -768 756 -690Q798 -613 798 -505Q798 -379 760 -278Q722 -177 655 -110Q588 -43 501 -15Q526 -1 544 26Q563 53 584 104Q607 160 634 184Q660 208 699 208Q732 208 763 186Q794 163 833 112Q845 96 860 96Q870 96 876 106Q881 117 881 134ZM651 -488Q651 -607 601 -668Q551 -730 472 -730Q396 -730 336 -682Q277 -633 244 -548Q211 -463 211 -355Q211 -236 261 -174Q311 -113 390 -113Q468 -113 528 -161Q587 -209 619 -294Q651 -380 651 -488Z"], "R": [880, "M1009 -178Q1009 -139 990 -116Q942 -58 893 -26Q844 5 777 5Q712 5 666 -30Q621 -65 580 -150Q547 -218 528 -250Q509 -283 490 -297Q472 -311 445 -314Q441 -293 422 -182Q414 -132 412 -121Q402 -60 372 -28Q342 5 281 5Q214 5 162 -34Q111 -74 83 -144Q55 -215 55 -305Q55 -473 114 -595Q172 -717 278 -782Q383 -846 521 -846Q617 -846 682 -817Q747 -788 778 -737Q810 -686 810 -622Q810 -566 784 -512Q757 -459 704 -418Q651 -377 575 -357Q623 -344 649 -315Q675 -286 701 -230Q729 -170 756 -142Q784 -114 820 -114Q852 -114 881 -136Q910 -157 954 -209Q966 -223 981 -223Q994 -223 1002 -211Q1009 -199 1009 -178ZM307 -315Q273 -315 260 -331Q248 -347 248 -367Q248 -391 264 -405Q279 -419 299 -419H324Q340 -517 354 -588Q367 -653 438 -653Q495 -653 495 -602Q495 -591 494 -585L464 -419Q518 -422 562 -445Q607 -468 634 -509Q660 -550 660 -602Q660 -665 617 -701Q574 -737 491 -737Q393 -737 320 -688Q246 -640 205 -544Q164 -449 164 -312Q164 -248 177 -202Q190 -156 209 -133Q228 -110 245 -110Q258 -110 266 -123Q275 -136 280 -165Z"], "S": [693, "M34 -197Q34 -252 53 -281Q72 -310 109 -310Q136 -310 153 -296Q170 -282 170 -260Q170 -240 167 -225Q167 -221 166 -211Q164 -201 164 -190Q164 -145 210 -123Q255 -101 337 -101Q422 -101 470 -132Q518 -162 518 -217Q518 -251 496 -276Q474 -300 441 -316Q408 -333 348 -357Q271 -387 222 -414Q174 -441 140 -488Q105 -534 105 -603Q105 -675 144 -731Q182 -787 254 -818Q327 -849 425 -849Q498 -849 559 -828Q620 -806 656 -762Q693 -718 693 -654Q693 -591 674 -559Q655 -527 618 -527Q592 -527 574 -543Q557 -559 557 -581Q557 -600 560 -616Q563 -646 563 -654Q563 -696 522 -718Q481 -740 420 -740Q334 -740 288 -708Q243 -677 243 -620Q243 -582 266 -555Q290 -528 325 -510Q360 -492 423 -467Q499 -436 545 -411Q591 -386 624 -343Q656 -300 656 -237Q656 -119 566 -56Q477 8 327 8Q194 8 114 -42Q34 -93 34 -197Z"], "T": [697, "M903 -774Q903 -741 884 -726Q866 -711 826 -714Q736 -721 686 -724Q635 -726 553 -727Q516 -543 485 -357Q474 -289 462 -200Q450 -110 446 -55Q444 -26 422 -10Q400 5 369 5Q336 5 318 -11Q300 -27 300 -53Q300 -77 308 -132Q315 -188 325 -249Q336 -310 342 -355Q353 -431 367 -506Q381 -581 395 -648Q398 -663 402 -682Q406 -702 411 -726Q313 -723 257 -710Q201 -697 178 -674Q154 -650 154 -613Q154 -579 174 -548Q178 -541 178 -533Q178 -514 156 -498Q133 -481 109 -481Q92 -481 81 -491Q61 -508 48 -540Q35 -571 35 -611Q35 -696 90 -748Q146 -799 260 -823Q373 -847 551 -847Q661 -847 726 -843Q792 -839 841 -830Q872 -824 888 -809Q903 -794 903 -774Z"], "U": [890, "M162 -166Q162 -210 175 -273L237 -559Q239 -567 246 -603Q254 -639 254 -681Q254 -705 244 -717Q235 -729 219 -729Q189 -729 149 -700Q109 -672 65 -613Q51 -594 34 -594Q20 -594 10 -608Q-1 -621 -1 -638Q-1 -669 27 -708Q129 -848 266 -848Q327 -848 362 -811Q396 -774 396 -702Q396 -651 389 -608Q382 -565 365 -491L324 -308Q322 -299 317 -276Q312 -253 309 -232Q306 -212 306 -192Q306 -160 324 -141Q342 -122 375 -122Q435 -122 496 -186Q558 -250 610 -392Q663 -535 692 -757Q699 -808 712 -828Q726 -848 765 -848Q800 -848 817 -827Q834 -806 834 -759Q834 -732 828 -688Q821 -644 808 -565Q781 -412 765 -284Q757 -226 757 -198Q757 -157 776 -136Q794 -114 825 -114Q858 -114 890 -136Q921 -158 964 -209Q976 -223 991 -223Q1004 -223 1012 -211Q1019 -199 1019 -178Q1019 -139 1000 -116Q948 -53 897 -24Q846 5 790 5Q707 5 663 -38Q619 -80 619 -148Q619 -186 635 -296Q585 -149 508 -72Q432 5 332 5Q248 5 205 -42Q162 -88 162 -166Z"], "V": [763, "M908 -396Q908 -370 892 -350Q877 -330 844 -329Q764 -327 702 -341Q631 -192 530 -94Q430 5 329 5Q225 5 174 -116Q123 -237 123 -443Q123 -619 148 -759Q157 -811 174 -830Q190 -848 230 -848Q296 -848 296 -791Q296 -785 294 -769Q264 -589 264 -443Q264 -290 290 -210Q315 -131 366 -131Q418 -131 479 -203Q540 -275 591 -384Q530 -422 499 -482Q468 -543 468 -622Q468 -701 492 -756Q517 -810 560 -837Q602 -864 654 -864Q718 -864 756 -818Q793 -772 793 -692Q793 -577 743 -441Q796 -432 864 -432Q887 -432 898 -422Q908 -412 908 -396ZM632 -484Q671 -596 671 -669Q671 -711 660 -730Q649 -750 630 -750Q603 -750 586 -718Q569 -687 569 -629Q569 -531 632 -484Z"], "W": [1217, "M1362 -396Q1362 -370 1346 -350Q1331 -330 1298 -329Q1219 -328 1156 -341Q1086 -192 988 -94Q889 5 793 5Q705 5 661 -88Q617 -182 611 -339Q551 -165 476 -80Q400 5 315 5Q219 5 170 -114Q121 -234 121 -436Q121 -583 147 -759Q154 -809 172 -828Q191 -848 231 -848Q261 -848 278 -835Q294 -822 294 -787Q294 -780 292 -760Q262 -555 262 -411Q262 -277 285 -204Q308 -131 347 -131Q382 -131 432 -204Q481 -278 530 -422Q579 -567 613 -767Q621 -813 642 -830Q664 -848 701 -848Q732 -848 746 -834Q761 -821 761 -794Q761 -778 759 -769Q731 -606 731 -443Q731 -332 738 -266Q746 -200 768 -166Q789 -131 830 -131Q878 -131 937 -204Q996 -276 1045 -384Q984 -422 953 -482Q922 -543 922 -622Q922 -701 946 -756Q971 -810 1014 -837Q1056 -864 1108 -864Q1172 -864 1210 -818Q1247 -772 1247 -692Q1247 -579 1198 -441Q1249 -432 1318 -432Q1341 -432 1352 -422Q1362 -412 1362 -396ZM1086 -484Q1125 -596 1125 -669Q1125 -711 1114 -730Q1103 -750 1084 -750Q1057 -750 1040 -718Q1023 -687 1023 -629Q1023 -531 1086 -484Z"], "X": [712, "M841 -178Q841 -139 822 -116Q773 -58 725 -26Q677 5 618 5Q529 5 484 -48Q438 -101 410 -203L376 -327L140 -35Q120 -10 99 -2Q78 5 50 5Q22 5 4 -6Q-15 -16 -15 -35Q-15 -60 14 -92L338 -461L306 -578Q283 -660 255 -693Q227 -726 191 -726Q138 -726 67 -649Q55 -636 40 -636Q25 -636 14 -648Q4 -659 4 -677Q4 -707 33 -742Q74 -790 122 -819Q170 -848 236 -848Q307 -848 353 -804Q399 -759 426 -660L446 -590L621 -803Q641 -827 662 -837Q683 -847 713 -847Q740 -847 756 -837Q771 -827 771 -809Q771 -785 744 -754L484 -454L541 -250Q556 -197 568 -169Q580 -141 598 -128Q615 -114 644 -114Q675 -114 708 -136Q742 -158 786 -209Q798 -223 813 -223Q826 -223 834 -211Q841 -199 841 -178Z"], "Y": [851, "M926 -226Q960 -226 960 -182Q960 -158 950 -142Q939 -125 917 -121Q826 -104 738 -83L735 -59Q707 138 624 232Q540 327 415 327Q332 327 286 286Q241 246 241 183Q241 78 335 -4Q429 -86 620 -149L640 -290Q644 -314 650 -354Q603 -230 530 -169Q457 -108 367 -108Q281 -108 236 -160Q191 -213 191 -296Q191 -333 199 -378Q207 -422 224 -498Q239 -567 246 -608Q254 -649 254 -681Q254 -729 217 -729Q188 -729 148 -700Q109 -672 65 -613Q51 -594 34 -594Q20 -594 10 -608Q-1 -621 -1 -638Q-1 -669 27 -708Q129 -848 266 -848Q327 -848 362 -811Q396 -774 396 -702Q396 -650 386 -596Q377 -541 358 -457Q346 -407 340 -376Q334 -346 334 -326Q334 -275 352 -253Q370 -231 415 -231Q469 -231 526 -290Q582 -350 628 -471Q673 -592 693 -767Q698 -811 716 -830Q734 -848 768 -848Q838 -848 838 -778Q838 -766 837 -759Q816 -610 798 -490Q788 -418 776 -342Q765 -266 754 -188Q827 -208 908 -224Q914 -226 926 -226ZM605 -44Q363 40 363 160Q363 188 380 206Q398 225 430 225Q569 225 604 -37Z"], "Z": [721, "M850 -178Q850 -139 831 -116Q775 -49 722 -22Q670 5 596 5Q544 5 500 -8Q456 -21 393 -47Q339 -70 297 -84Q251 -34 214 -14Q177 5 136 5Q81 5 48 -20Q15 -46 15 -87Q15 -118 36 -144Q56 -170 93 -185Q130 -200 179 -200Q207 -200 221 -199Q417 -443 575 -714Q489 -729 400 -729Q285 -729 232 -702Q178 -676 178 -619Q178 -602 182 -590Q186 -578 194 -562Q203 -544 203 -536Q203 -516 184 -502Q166 -489 142 -489Q117 -489 101 -504Q82 -521 70 -550Q59 -580 59 -617Q59 -734 156 -790Q253 -846 412 -846Q491 -846 574 -837Q656 -828 728 -808Q758 -800 768 -786Q778 -771 778 -748Q778 -721 764 -706Q750 -691 725 -691H718Q610 -515 499 -353Q410 -224 374 -178Q432 -165 475 -154Q528 -140 560 -134Q593 -127 617 -127Q675 -127 716 -146Q758 -166 795 -209Q807 -223 822 -223Q835 -223 842 -211Q850 -199 850 -178Z"], "0": [543, "M51 -242Q51 -343 82 -420Q114 -498 170 -541Q227 -584 302 -584Q400 -584 454 -520Q507 -456 507 -337Q507 -236 476 -158Q444 -81 388 -38Q331 5 256 5Q158 5 104 -59Q51 -123 51 -242ZM382 -330Q382 -399 359 -436Q336 -472 292 -472Q238 -472 207 -412Q176 -351 176 -248Q176 -179 198 -143Q221 -107 266 -107Q320 -107 351 -167Q382 -227 382 -330Z"], "1": [376, "M133 -57 134 -68Q145 -171 160 -282Q176 -394 187 -454L109 -432L97 -430Q78 -430 67 -445Q56 -460 56 -479L57 -488Q59 -507 69 -519Q79 -531 108 -543Q136 -555 193 -569L235 -579Q258 -584 273 -584Q302 -584 316 -569Q331 -554 331 -527Q331 -515 328 -501Q312 -423 267 -57Q259 5 196 5Q171 5 152 -10Q133 -25 133 -57Z"], "2": [560, "M519 -63Q519 -37 502 -16Q486 4 458 4Q410 4 315 -3Q296 -4 245 -7Q194 -10 165 -10Q152 -10 127 -1Q122 0 108 4Q93 8 83 8Q67 8 56 -6Q46 -21 46 -50Q46 -82 61 -100Q76 -117 108 -131Q176 -161 236 -208Q297 -254 334 -308Q370 -362 370 -411Q370 -450 352 -468Q335 -487 297 -487Q253 -487 226 -463Q200 -439 200 -396Q200 -337 141 -337Q113 -337 98 -353Q82 -369 82 -399Q82 -449 108 -491Q134 -533 186 -558Q238 -584 313 -584Q403 -584 454 -539Q505 -494 505 -414Q505 -338 438 -255Q372 -172 247 -108L476 -112Q497 -112 508 -98Q519 -84 519 -63Z"], "3": [520, "M475 -155Q475 -104 444 -68Q413 -32 360 -14Q308 5 246 5Q137 5 82 -33Q28 -71 28 -128Q28 -161 44 -180Q60 -198 87 -198Q110 -198 122 -186Q133 -175 141 -147Q148 -120 170 -106Q192 -92 238 -92Q282 -92 310 -108Q339 -125 339 -159Q339 -194 312 -210Q285 -227 228 -229Q207 -230 196 -244Q186 -257 186 -276Q186 -300 194 -310Q203 -321 224 -325Q290 -335 320 -364Q349 -392 349 -432Q349 -487 273 -487Q189 -487 174 -421Q167 -394 154 -382Q140 -371 116 -371Q89 -371 74 -386Q60 -402 60 -428Q60 -468 88 -504Q116 -540 168 -562Q219 -584 288 -584Q384 -584 435 -547Q486 -510 486 -437Q486 -389 450 -348Q413 -306 355 -285Q406 -278 440 -243Q475 -208 475 -155Z"], "4": [577, "M552 -180Q552 -144 532 -130Q512 -116 469 -116H448L444 -63Q441 -17 424 -1Q408 15 371 15Q318 15 318 -50Q318 -61 319 -67L324 -116Q179 -116 104 -117Q82 -117 65 -137Q48 -157 48 -189Q48 -208 55 -229Q99 -357 187 -520Q206 -555 226 -570Q245 -584 286 -584Q308 -584 320 -574Q331 -564 331 -548Q331 -531 321 -514Q223 -335 183 -225H337Q349 -318 370 -402Q378 -433 396 -450Q414 -466 446 -466Q497 -466 497 -422Q497 -409 495 -402Q477 -317 463 -225H499Q552 -225 552 -180Z"], "5": [518, "M242 -476Q229 -432 213 -356Q342 -349 409 -303Q476 -257 476 -178Q476 -126 450 -84Q423 -43 372 -19Q321 5 252 5Q159 5 102 -31Q46 -67 46 -128Q46 -161 62 -180Q77 -198 105 -198Q127 -198 139 -186Q151 -175 159 -147Q176 -86 262 -86Q299 -86 323 -108Q347 -131 347 -164Q347 -252 160 -258Q120 -259 102 -271Q85 -283 85 -308Q85 -320 88 -333L99 -381Q105 -410 119 -470H117Q97 -470 85 -480Q73 -489 73 -506Q73 -555 121 -570Q166 -584 283 -584Q367 -584 405 -582Q443 -579 464 -574Q484 -569 492 -560Q500 -552 500 -535Q500 -501 486 -486Q473 -472 441 -472Q425 -472 379 -474Q295 -477 284 -477Q255 -477 242 -476Z"], "6": [541, "M180 -304Q206 -334 239 -346Q272 -359 312 -359Q362 -359 402 -338Q441 -317 463 -280Q485 -242 485 -196Q485 -139 458 -94Q432 -48 382 -22Q331 5 262 5Q159 5 104 -60Q50 -124 50 -238Q50 -340 84 -418Q119 -497 182 -540Q246 -584 331 -584Q408 -584 458 -548Q507 -513 514 -455L515 -444Q515 -418 498 -404Q482 -389 452 -389Q430 -389 416 -400Q403 -412 393 -440Q385 -461 366 -473Q348 -485 320 -485Q262 -485 226 -440Q189 -394 180 -304ZM191 -171Q191 -135 211 -114Q231 -93 267 -93Q307 -93 332 -118Q356 -144 356 -185Q356 -219 336 -239Q316 -259 282 -259Q239 -259 215 -235Q191 -211 191 -171Z"], "7": [497, "M518 -524Q518 -497 507 -484Q496 -470 480 -459Q463 -448 456 -443Q350 -370 308 -276Q267 -182 258 -75Q254 -33 236 -14Q217 5 189 5Q161 5 142 -14Q123 -34 123 -83Q123 -140 144 -208Q166 -277 214 -345Q261 -413 334 -466L88 -462Q67 -462 56 -476Q45 -490 45 -511Q45 -537 62 -558Q78 -578 106 -578Q155 -578 249 -571Q268 -570 319 -567Q370 -564 399 -564Q412 -564 437 -573Q442 -574 456 -578Q471 -582 481 -582Q497 -582 508 -568Q518 -553 518 -524Z"], "8": [512, "M476 -163Q476 -113 448 -75Q419 -37 367 -16Q315 5 246 5Q149 5 94 -33Q40 -71 40 -139Q40 -182 66 -218Q92 -254 150 -285Q114 -309 96 -342Q77 -376 77 -413Q77 -493 137 -538Q197 -584 300 -584Q385 -584 436 -547Q488 -510 488 -447Q488 -401 462 -364Q436 -328 378 -297Q476 -247 476 -163ZM200 -419Q200 -374 276 -339Q327 -364 348 -386Q368 -408 368 -432Q368 -487 292 -487Q250 -487 225 -470Q200 -452 200 -419ZM352 -152Q352 -174 328 -194Q305 -214 242 -242Q196 -221 178 -199Q160 -177 160 -151Q160 -123 184 -108Q209 -92 251 -92Q298 -92 325 -108Q352 -124 352 -152Z"], "9": [541, "M505 -341Q505 -239 470 -160Q436 -82 372 -38Q309 5 224 5Q147 5 98 -30Q48 -66 41 -124L40 -135Q40 -161 56 -176Q73 -190 103 -190Q125 -190 138 -178Q152 -167 162 -139Q170 -118 188 -106Q207 -94 235 -94Q293 -94 330 -140Q366 -185 375 -275Q349 -245 316 -232Q283 -220 243 -220Q193 -220 154 -241Q114 -262 92 -300Q70 -337 70 -383Q70 -440 96 -486Q123 -531 174 -558Q224 -584 293 -584Q396 -584 450 -520Q505 -455 505 -341ZM364 -408Q364 -444 344 -465Q324 -486 288 -486Q248 -486 224 -460Q199 -435 199 -394Q199 -360 219 -340Q239 -320 273 -320Q316 -320 340 -344Q364 -368 364 -408Z"] } };

  // src/library/kit.js
  var C = {
    ink: "#1d2238",
    red: "#e8432b",
    coral: "#ff8a73",
    pink: "#f59ab8",
    blush: "#fbd3de",
    rose: "#d95f86",
    mus: "#f4b62c",
    butter: "#ffe08a",
    sky: "#93cbec",
    blue: "#2e62bd",
    navy: "#20315f",
    mint: "#a5dcc4",
    green: "#3f9062",
    forest: "#1f5a45",
    kraft: "#c99c69",
    brown: "#7b4a2c",
    cream: "#fff3dc",
    white: "#fffdf8",
    lilac: "#c3b1ec",
    plum: "#6b3a6e",
    gold: "#d9a441",
    gray: "#98a2b6",
    fog: "#dfe4ec",
    sand: "#ecd2a0",
    skin: "#e9b48c"
  };
  var f1 = (n) => Math.round(n * 10) / 10;
  var uid = 0;
  var R = (x, y, w, h2, r = 0) => r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h2 - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h2 - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z` : `M${x} ${y}h${w}v${h2}h${-w}z`;
  var O = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
  var L2 = (...n) => "M" + n.map((v, i) => (i ? i % 2 ? " " : "L" : "") + v).join("") + "z";
  var star = (cx, cy, r, q = r * 0.45, n = 5, a0 = -90) => {
    const o = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (a0 + i * 180 / n) * Math.PI / 180, k2 = i % 2 ? q : r;
      o.push(f1(cx + k2 * Math.cos(a)), f1(cy + k2 * Math.sin(a)));
    }
    return L2(...o);
  };
  var heart = (cx, cy, s) => {
    const k2 = (v) => f1(v * s);
    return `M${cx} ${f1(cy + k2(0.9))}C${cx - k2(1.5)} ${cy - k2(0.05)} ${cx - k2(0.85)} ${cy - k2(1.15)} ${cx} ${cy - k2(0.4)}C${cx + k2(0.85)} ${cy - k2(1.15)} ${cx + k2(1.5)} ${cy - k2(0.05)} ${cx} ${f1(cy + k2(0.9))}z`;
  };
  var scallop = (cx, cy, r, n = 16, b2 = 0.1) => {
    let d = "";
    const pt = (i) => {
      const a = i * 2 * Math.PI / n;
      return [f1(cx + r * Math.cos(a)), f1(cy + r * Math.sin(a))];
    };
    const rr = f1(r * Math.sin(Math.PI / n) * (1 + b2));
    for (let i = 0; i <= n; i++) {
      const [x, y] = pt(i);
      d += i ? `A${rr} ${rr} 0 0 1 ${x} ${y}` : `M${x} ${y}`;
    }
    return d + "z";
  };
  var rng2 = (s) => () => {
    s |= 0;
    s = s + 1831565813 | 0;
    let t3 = Math.imul(s ^ s >>> 15, 1 | s);
    t3 = t3 + Math.imul(t3 ^ t3 >>> 7, 61 | t3) ^ t3;
    return ((t3 ^ t3 >>> 14) >>> 0) / 4294967296;
  };
  var torn = (x, y, w, h2, seed = 1, sides = "trbl", amp = 3) => {
    const r = rng2(seed), o = [], step = 5;
    const edge = (x0, y0, x1, y1, rough) => {
      const len = Math.hypot(x1 - x0, y1 - y0), n = rough ? Math.max(2, Math.round(len / step)) : 1;
      for (let i = 0; i < n; i++) {
        const t3 = i / n, j = rough && i ? (r() - 0.5) * 2 * amp : 0, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
        o.push(f1(x0 + (x1 - x0) * t3 + nx * j), f1(y0 + (y1 - y0) * t3 + ny * j));
      }
    };
    edge(x, y, x + w, y, sides.includes("t"));
    edge(x + w, y, x + w, y + h2, sides.includes("r"));
    edge(x + w, y + h2, x, y + h2, sides.includes("b"));
    edge(x, y + h2, x, y, sides.includes("l"));
    return L2(...o);
  };
  var p = (d, f3, x = "") => `<path d="${d}" fill="${f3}" ${x}/>`;
  var ln = (d, s, w = 3, x = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  var c = (d, f3, x = "") => `<g ${x}><path d="${d}" fill="#140d2b" opacity=".13" transform="translate(2.2 3.6)"/><path d="${d}" fill="#140d2b" opacity=".17" transform="translate(1 1.7)"/><path d="${d}" fill="${f3}"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1"/></g>`;
  var pat = (d, w, h2, inner, tr = "", op = 1) => {
    const id = "p" + ++uid;
    return `<defs><pattern id="${id}" width="${w}" height="${h2}" patternUnits="userSpaceOnUse" patternTransform="${tr}">${inner}</pattern></defs><path d="${d}" fill="url(#${id})" opacity="${op}"/>`;
  };
  var ht = (d, col = "#000", s = 5, op = 0.18, r = 0.3) => pat(d, s, s, `<circle cx="${s / 2}" cy="${s / 2}" r="${s * r}" fill="${col}"/>`, "rotate(38)", op);
  var sp = (d, col, s = 10, a = 45, op = 1, k2 = 0.5) => pat(d, s, s, `<rect width="${s * k2}" height="${s}" fill="${col}"/>`, `rotate(${a})`, op);
  var gg = (d, col, s = 14, a = 0, op = 1) => pat(d, s, s, `<rect width="${s / 2}" height="${s}" fill="${col}" opacity=".5"/><rect width="${s}" height="${s / 2}" fill="${col}" opacity=".5"/>`, `rotate(${a})`, op);
  var gr = (d, col, s = 10, op = 0.6, w = 0.8) => pat(d, s, s, `<path d="M0 0H${s}M0 0V${s}" stroke="${col}" stroke-width="${w}" fill="none"/>`, "", op);
  var ru = (d, col, s = 10, op = 0.7, w = 0.9) => pat(d, s, s, `<path d="M0 ${s - 1}H${s}" stroke="${col}" stroke-width="${w}"/>`, "", op);
  var nw = (d, col = "#3c3a38", op = 0.55) => pat(d, 46, 21, `<path d="M1 3H40M1 7H44M1 11H31M1 15H42M1 19H37" stroke="${col}" stroke-width="1.5" stroke-dasharray="7 1.6 11 1.4 4 1.7 9 1.5"/>`, "", op);
  var sh = (d, col = "#140d2b", op = 0.12) => p(d, col, `opacity="${op}"`);
  var g = (tr, ...s) => `<g transform="${tr}">${s.flat(9).join("")}</g>`;
  var ro = (a, x, y, ...s) => g(`rotate(${a} ${x} ${y})`, ...s);
  var clip = (d, ...s) => {
    const id = "k" + ++uid;
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${s.flat(9).join("")}</g>`;
  };
  var T = (str2, font, size, x, y, fill, o = {}) => {
    const F2 = glyphs_default[font], k2 = size / 1e3;
    let w = 0;
    const out = [], sp2 = (o.sp || 0) / k2;
    for (const ch of str2) {
      if (ch === " ") {
        w += 260;
        continue;
      }
      const q = F2[ch];
      if (!q) continue;
      out.push(`<path transform="translate(${w} 0)" d="${q[1]}"/>`);
      w += q[0] + sp2;
    }
    const ax = o.a === "l" ? 0 : o.a === "r" ? -w * k2 : -w * k2 / 2;
    return `<g transform="translate(${f1(x + ax)} ${y}) scale(${k2})" fill="${fill}" ${o.x || ""}>${out.join("")}</g>`;
  };
  var petals = (cx, cy, r, n, w, col, cut2 = c) => {
    let s = "";
    for (let i = 0; i < n; i++) s += g(`rotate(${i * 360 / n} ${cx} ${cy})`, cut2(O(cx, cy - r * 0.62, w, r * 0.42), col));
    return s;
  };
  var leaf = (x, y, l, w, a, col, vein = "#ffffff66") => g(`translate(${x} ${y}) rotate(${a})`, c(`M0 0C${w} ${-l * 0.3} ${w} ${-l * 0.75} 0 ${-l}C${-w} ${-l * 0.75} ${-w} ${-l * 0.3} 0 0z`, col), ln(`M0 ${-l * 0.08}V${-l * 0.86}`, vein, 1.2));
  var wrap = (w, h2, body, x = 0, y = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h2}" width="${w}" height="${h2}">${body.flat(9).join("")}</svg>`;

  // src/render/shapes.js
  var dark = (h2) => {
    const n = parseInt(h2.slice(1), 16);
    return (n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11 < 110;
  };
  function shapeSvg(i) {
    const W3 = 200, H = Math.max(8, Math.round(200 * i.h / i.w)), m = 5;
    const d = { torn: () => torn(m, m, W3 - 2 * m, H - 2 * m, i.seed || 1, "trbl", 2.6), rect: () => R(m, m, W3 - 2 * m, H - 2 * m, 1), circle: () => O(W3 / 2, H / 2, W3 / 2 - m, H / 2 - m), scallop: () => scallop(W3 / 2, H / 2, Math.min(W3, H) / 2 - 14, 22), arch: () => `M${m} ${H - m}V${W3 / 2}A${W3 / 2 - m} ${W3 / 2 - m} 0 0 1 ${W3 - m} ${W3 / 2}V${H - m}z`, tag: () => L2(26, m, W3 - m, m, W3 - m, H - m, 26, H - m, m, H - m - 22, m, m + 22), heart: () => heart(W3 / 2, H / 2, Math.min(W3, H) * 0.44) }[i.shape]();
    const ink = dark(i.color) ? "#ffffff" : i.pat === "grid" || i.pat === "ruled" ? "#5b86b8" : "#ffffff";
    const pt = { none: "", dots: ht(d, ink, 15, 0.75, 0.2), stripes: sp(d, ink, 15, 45, 0.35), gingham: gg(d, ink, 15, 0, 0.7), grid: gr(d, ink, 10, 0.55, 0.9), ruled: ru(d, ink, 13, 0.6, 1), news: nw(d, dark(i.color) ? "#fff" : "#3c3a38", 0.45) }[i.pat];
    return wrap(W3, H, [i.shape === "torn" ? p(torn(m - 2, m - 2, W3 - 2 * m + 4, H - 2 * m + 4, (i.seed || 1) + 50, "trbl", 2.4), dark(i.color) ? "#efeae0" : "#ffffff") : "", c(d, i.color), pt]);
  }
  function framePath(kind, w, h2, seed = 3) {
    const q = new Path2D();
    if (kind === "round") q.roundRect ? q.roundRect(0, 0, w, h2, Math.min(w, h2) * 0.09) : q.rect(0, 0, w, h2);
    else if (kind === "circle") q.ellipse(w / 2, h2 / 2, w / 2, h2 / 2, 0, 0, 7);
    else if (kind === "arch") {
      const r = Math.min(w / 2, h2);
      q.moveTo(0, h2);
      q.lineTo(0, r);
      q.ellipse(w / 2, r, w / 2, r, 0, Math.PI, 0);
      q.lineTo(w, h2);
      q.closePath();
    } else if (kind === "heart") {
      const s = 100, m = new DOMMatrix().scale(w / 176, h2 / 160).translate(-12, -18);
      q.addPath(new Path2D(heart(100, 98, s * 0.86)), m);
    } else if (kind === "torn") {
      const k2 = 200 / w;
      q.addPath(new Path2D(torn(2, 2, 196, h2 * k2 - 4, seed, "trbl", 2.6)), new DOMMatrix().scale(1 / k2));
    } else q.rect(0, 0, w, h2);
    return q;
  }

  // src/library/goals.js
  var A = [];
  var S = (id, ar, en, cat, kw, st, art, size = [200, 200]) => A.push({ id, ar, en, cat, kw, st, art, w: size[0], h: size[1] });
  S("gradcap", "قبعة تخرج", "Graduation cap", "study", "تخرج جامعة نجاح شهادة خريج حفل graduate university", "student,magazine,luxe", () => [
    c("M52 104v44c14 20 82 20 96 0v-44z", C.navy),
    ht("M52 104v44c14 20 82 20 96 0v-44z", "#000", 5, 0.3),
    c(L2(100, 48, 190, 90, 100, 132, 10, 90), C.ink),
    sh(L2(100, 90, 190, 90, 100, 132), "#fff", 0.09),
    c(O(100, 89, 8, 5), C.mus),
    ln("M100 89C130 92 160 96 164 108V142", C.mus, 4),
    c("M157 140h14l5 34h-24z", C.mus),
    ln("M159 150v22M164 150v23M169 150v22", "#a8740f", 1.5)
  ]);
  S("diploma", "شهادة ملفوفة", "Diploma scroll", "study", "شهادة تخرج وثيقة نجاح certificate degree", "student,vintage,luxe", () => [ro(
    -22,
    100,
    100,
    c(R(18, 74, 164, 52, 6), C.cream),
    ru(R(18, 74, 164, 52, 6), "#c9a873", 9, 0.35),
    c(O(22, 100, 13, 27), "#ecd9b2"),
    ln("M22 84C12 90 12 110 22 114C30 110 28 94 22 94", "#b48d55", 2),
    c(O(178, 100, 11, 27), "#e6cf9f"),
    c(R(86, 71, 28, 58), C.red),
    c("M100 104l-26 46 14 -3 6 13 14 -40z", C.red),
    c("M100 104l26 46 -14 -3 -6 13 -14 -40z", "#c63521"),
    c(scallop(100, 100, 17, 12), C.mus),
    c(star(100, 100, 10), C.white)
  )]);
  S("books", "رزمة كتب", "Stack of books", "study", "كتاب كتب قراءة مطالعة دراسة ملازم read library", "student,vintage,editorial", () => [
    c(R(26, 142, 150, 34, 4), C.red),
    c(R(34, 148, 142, 22), C.cream),
    ru(R(34, 148, 142, 22), "#b9a27c", 4, 0.6),
    p(R(26, 142, 16, 34, 4), "#b92f1b"),
    c(R(38, 108, 134, 34, 4), C.blue),
    c(R(38, 114, 126, 22), C.cream),
    ru(R(38, 114, 126, 22), "#b9a27c", 4, 0.6),
    p(R(156, 108, 16, 34, 4), "#234c94"),
    c(R(30, 78, 128, 30, 4), C.mus),
    c(R(38, 83, 120, 20), C.cream),
    ru(R(38, 83, 120, 20), "#b9a27c", 4, 0.6),
    p(R(30, 78, 14, 30, 4), "#cf9213"),
    ro(-7, 100, 60, c(R(48, 44, 112, 28, 4), C.green), c(R(48, 49, 104, 18), C.cream), ru(R(48, 49, 104, 18), "#b9a27c", 4, 0.6), p(R(146, 44, 14, 28, 4), "#2d7049")),
    c("M120 38h12v28l-6 -7 -6 7z", C.pink)
  ]);
  S("notebook", "دفتر ملاحظات", "Notebook and pen", "study", "دفتر قلم كتابة خطة ملخص journal write plan", "student,coquette,pastel", () => [ro(
    -6,
    100,
    100,
    c(R(38, 22, 124, 158, 8), "#5a78c8"),
    gg(R(38, 22, 124, 158, 8), "#fff", 16, 0, 0.35),
    c(R(58, 48, 84, 44, 4), C.white),
    ln("M68 62h62M68 74h46", C.ink, 3),
    p(R(38, 22, 16, 158, 6), "#000", 'opacity=".16"'),
    [0, 1, 2, 3, 4, 5, 6].map((i) => ln(`M30 ${40 + i * 20}h16`, "#cfd6e4", 5))
  ), g("translate(150 60) rotate(28)", c(R(-7, -20, 14, 104, 3), C.mus), p(R(-7, -20, 5, 104), "#fff", 'opacity=".3"'), c(L2(-7, 84, 7, 84, 0, 106), "#f1d3a8"), p(L2(-2.6, 98, 2.6, 98, 0, 106), C.ink), c(R(-7, -36, 14, 16, 5), C.pink))]);
  S("pencilcup", "مقلمة أقلام", "Pencil cup", "study", "اقلام قلم رصاص مدرسة قرطاسية pens stationery", "student,pastel,minimal", () => [
    ro(-14, 80, 110, c(R(70, 22, 13, 100), C.red), c(L2(70, 22, 83, 22, 76.5, 4), "#f1d3a8"), p(L2(74, 11, 79, 11, 76.5, 4), C.ink)),
    ro(4, 100, 110, c(R(92, 14, 13, 100), C.mint), c(R(92, 4, 13, 14, 5), C.pink), p(R(92, 18, 13, 5), C.gray)),
    ro(18, 120, 110, c(R(116, 26, 13, 96), C.blue), c(L2(116, 26, 129, 26, 122.5, 8), "#f1d3a8"), p(L2(120, 15, 125, 15, 122.5, 8), C.blue)),
    ro(30, 130, 120, c("M132 34q10 -26 14 0v90h-14z", C.lilac)),
    c("M52 92h96l-8 92q-40 8 -80 0z", C.cream),
    sp("M52 92h96l-8 92q-40 8 -80 0z", C.coral, 18, 0, 0.9),
    sh("M112 92h36l-8 92q-14 3 -28 4z")
  ]);
  S("flask", "دورق مختبر", "Lab flask", "study", "مختبر كيمياء علوم تجربة طب صيدلة science chemistry", "student,minimal,pastel", () => [
    c("M82 28h36v56l44 78q8 20 -14 22H52q-22 -2 -14 -22l44 -78z", "#e3f1f7"),
    c("M66 112C84 104 112 122 134 112L162 162q8 20 -14 22H52q-22 -2 -14 -22z", C.mint),
    ht("M66 112C84 104 112 122 134 112L162 162q8 20 -14 22H52q-22 -2 -14 -22z", C.forest, 6, 0.3),
    c(R(74, 18, 52, 14, 6), C.sky),
    c(O(88, 150, 9), "#e8fbf3"),
    c(O(116, 138, 6), "#e8fbf3"),
    c(O(108, 162, 12), "#e8fbf3"),
    c(O(92, 92, 5), C.mint),
    c(O(106, 70, 4), C.mint),
    ln("M54 160L84 104", "#fff", 4, 'opacity=".8"')
  ]);
  S("microscope", "مجهر", "Microscope", "study", "مايكروسكوب مختبر طب تحليلات بايولوجي biology lab", "student,vintage", () => [
    c(R(36, 168, 128, 16, 6), C.ink),
    c("M118 60C170 74 172 146 128 170H96C140 150 142 104 108 92z", C.blue),
    ht("M118 60C170 74 172 146 128 170H96C140 150 142 104 108 92z", "#000", 5, 0.25),
    c(R(44, 132, 72, 11, 4), C.ink),
    c(R(66, 126, 30, 6, 2), C.sky),
    g("rotate(-24 96 70)", c(R(80, 22, 34, 80, 6), C.mus), c(R(84, 8, 26, 18, 4), C.ink), c(R(86, 100, 22, 18, 3), C.gray), p(R(84, 22, 7, 80), "#fff", 'opacity=".35"')),
    c(O(132, 112, 13), C.mus),
    p(O(132, 112, 5), C.ink)
  ]);
  S("laptop", "لابتوب", "Laptop", "study", "حاسبة لابتوب برمجة شغل دراسة كمبيوتر computer code", "minimal,editorial,student", () => [
    c(R(36, 44, 128, 92, 8), C.ink),
    c(R(44, 52, 112, 76, 3), C.sky),
    c(R(52, 60, 58, 40, 3), C.white),
    ln("M59 70h30M59 78h42M59 86h24", C.blue, 3),
    c(R(100, 84, 48, 36, 3), C.butter),
    c(L2(108, 114, 118, 100, 126, 108, 142, 92, 142, 114), C.red),
    c("M14 140h172l-10 16q-4 6 -12 6H36q-8 0 -12 -6z", "#c7cedb"),
    p(R(82, 140, 36, 6, 3), "#98a2b6")
  ]);
  S("lamp", "مصباح مكتب", "Desk lamp", "study", "اباجورة ضوء سهر دراسة light night", "vintage,student,minimal", () => [
    p("M62 88L18 184H132z", C.butter, 'opacity=".75"'),
    c(O(138, 176, 40, 12), C.forest),
    ln("M138 172L160 104L104 54", C.forest, 9),
    c(O(160, 104, 9), C.mus),
    g("rotate(32 90 62)", c("M70 34h36l22 48H46z", C.green), sp("M70 34h36l22 48H46z", "#000", 9, 0, 0.1), c(R(78, 22, 20, 14, 4), C.forest), c(O(88, 86, 14, 8), "#fff4c4"))
  ]);
  S("backpack", "حقيبة ظهر", "Backpack", "study", "جنطة مدرسة جامعة طالب bag school", "student,pastel", () => [
    ln("M78 40C78 14 122 14 122 40", C.ink, 8),
    c("M44 76C44 30 156 30 156 76V168q0 14 -14 14H58q-14 0 -14 -14z", C.coral),
    ht("M44 76C44 30 156 30 156 76V168q0 14 -14 14H58q-14 0 -14 -14z", "#8f2413", 6, 0.2),
    c("M58 74C58 48 142 48 142 74V92H58z", C.red),
    ln("M62 92h76", "#fff", 2.5, 'stroke-dasharray="5 5"'),
    c(R(62, 112, 76, 54, 10), C.butter),
    ln("M70 126h60", C.ink, 3),
    c(R(94, 122, 12, 16, 3), C.ink),
    c(R(30, 108, 16, 52, 8), C.red),
    c(R(154, 108, 16, 52, 8), C.red),
    c(star(126, 70, 10), C.white)
  ]);
  S("globe", "كرة أرضية", "Globe", "study", "عالم جغرافيا سفر بعثة دراسة بالخارج world abroad scholarship", "vintage,student,kraft", () => [
    c("M96 158h12v18h-12z", C.brown),
    c(O(102, 180, 42, 8), C.brown),
    ln("M150 34A76 76 0 0 1 58 160", C.gold, 7),
    c(O(96, 90, 62), C.sky),
    ht(O(96, 90, 62), C.navy, 6, 0.18),
    clip(O(96, 90, 62), c("M44 62C64 34 92 40 98 58C92 74 74 72 68 92C58 100 40 86 44 62z", C.green), c("M104 78C126 62 160 72 164 96C150 104 146 128 128 140C112 134 118 108 104 100z", C.mus), c("M70 128C88 118 98 136 88 156H66z", C.coral)),
    p("M58 66A46 46 0 0 1 92 38", "none", 'stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"')
  ]);
  S("compassset", "فرجار ومسطرة", "Compass and ruler", "study", "هندسة مهندس رياضيات رسم engineer math", "student,vintage,minimal", () => [
    ro(-18, 100, 120, c(R(16, 126, 168, 34, 3), C.mus), Array.from({ length: 15 }, (_, i) => ln(`M${26 + i * 11} 126v${i % 5 ? 8 : 15}`, C.ink, 2)), T("12", "A", 14, 160, 156, C.ink)),
    ro(-15, 100, 34, c(L2(94, 36, 106, 36, 104, 156, 100, 172, 96, 156), C.gray)),
    ro(17, 100, 34, c(L2(94, 36, 106, 36, 106, 140, 94, 140), C.blue), c(L2(95, 140, 105, 140, 100, 162), "#f1d3a8"), p(L2(98.4, 155, 101.6, 155, 100, 162), C.ink)),
    c(R(92, 8, 16, 22, 5), C.ink),
    c(O(100, 38, 13), C.red),
    p(O(100, 38, 5), C.cream)
  ]);
  S("stethoscope", "سماعة طبيب", "Stethoscope", "work", "طب دكتور دكتورة طبيبة تمريض medicine doctor nurse", "minimal,student,pastel", () => [
    ln("M56 26C40 26 44 60 52 82C62 108 98 108 108 82C116 60 120 26 104 26", C.ink, 8),
    ln("M80 102V136C80 178 146 178 146 134V116", C.ink, 8),
    ln("M82 104V136C82 174 143 174 144 134", "#5f6a8c", 2.5),
    c(R(48, 18, 17, 14, 5), C.gray),
    c(R(95, 18, 17, 14, 5), C.gray),
    c(O(146, 98, 23), C.gray),
    c(O(146, 98, 16), C.sky),
    c(heart(146, 99, 9), C.red)
  ]);
  S("hardhat", "خوذة مهندس", "Engineer hard hat", "work", "مهندس بناء موقع عمل engineer construction", "student,bold", () => [
    c("M34 132C30 62 78 40 100 40C122 40 170 62 166 132z", C.mus),
    ht("M100 40C122 40 170 62 166 132H112z", "#9a5d00", 6, 0.35),
    c("M86 38h28q4 40 4 94H82q0 -54 4 -94z", C.butter),
    ln("M58 74C48 90 46 110 46 124M142 74C152 90 154 110 154 124", "#b87a08", 4),
    c("M18 130H182q6 0 4 10q-4 14 -18 14H32q-14 0 -18 -14q-2 -10 4 -10z", C.mus)
  ]);
  S("labcoat", "صدرية طبيب", "Doctor coat", "work", "صدرية بيضاء طب صيدلة طبيب coat pharmacy", "minimal,student", () => [
    c("M66 26L28 52L16 128L40 134L48 92V184H152V92L160 134L184 128L172 52L134 26z", "#f4f7fb"),
    sh("M112 30L152 60V184H112z", C.navy, 0.06),
    c("M78 24L100 70L122 24z", C.sky),
    c(L2(76, 24, 66, 26, 74, 66, 88, 60, 100, 92), "#e3e9f2"),
    c(L2(124, 24, 134, 26, 126, 66, 112, 60, 100, 92), "#e3e9f2"),
    ln("M100 92V184", "#b9c3d4", 2.5),
    [112, 132, 152].map((y) => c(O(107, y, 3.5), C.gray)),
    c(R(58, 134, 32, 34, 3), "#e9eef6"),
    c(R(114, 84, 28, 20, 2), "#e9eef6"),
    c(R(119, 72, 5, 20, 2), C.red),
    c(R(128, 74, 5, 18, 2), C.blue)
  ]);
  S("briefcase", "حقيبة عمل", "Briefcase", "work", "شغل وظيفة مكتب مدير بزنس job office business", "vintage,editorial,luxe", () => [
    ln("M74 62V44q0 -8 8 -8h36q8 0 8 8v18", C.brown, 9),
    c(R(20, 60, 160, 112, 12), "#a4622f"),
    ht(R(20, 60, 160, 112, 12), "#2d1405", 6, 0.18),
    c("M20 72q0 -12 12 -12h136q12 0 12 12v28C140 122 60 122 20 100z", "#8a4e22"),
    ln("M26 100C62 120 138 120 174 100", "#e4b27b", 2, 'stroke-dasharray="6 5"'),
    c(R(88, 102, 24, 26, 4), C.gold),
    p(O(100, 113, 4), C.brown)
  ]);
  S("growth", "مخطط نمو", "Growth chart", "work", "نجاح مشروع ارباح تطور زيادة profit growth business progress", "bold,editorial,minimal", () => [
    c(R(20, 24, 160, 152, 6), C.white),
    gr(R(20, 24, 160, 152, 6), C.sky, 13, 0.7),
    c(R(38, 128, 24, 34), C.sky),
    c(R(70, 106, 24, 56), C.mint),
    c(R(102, 84, 24, 78), C.mus),
    c(R(134, 58, 24, 104), C.red),
    ht(R(134, 58, 24, 104), "#000", 5, 0.2),
    ln("M34 106L72 84L100 62L142 36", C.ink, 6),
    c(L2(156, 28, 150, 52, 132, 34), C.ink)
  ]);
  S("trophy", "كأس الفوز", "Trophy", "work", "فوز كاس بطولة انجاز نجاح win champion", "bold,luxe,magazine", () => [
    ln("M60 50C22 44 26 100 72 100M140 50C178 44 174 100 128 100", C.gold, 10),
    c("M54 26h92C146 92 130 118 108 122V148H92V122C70 118 54 92 54 26z", C.mus),
    ht("M104 26h42C146 92 130 118 108 122z", "#8a5200", 5, 0.35),
    p("M66 34h10C76 70 82 92 90 106C74 96 66 70 66 34z", "#fff", 'opacity=".5"'),
    c(star(100, 66, 20), C.white),
    c(R(74, 146, 52, 14, 3), C.brown),
    c(R(60, 158, 80, 24, 4), C.ink),
    c(R(82, 164, 36, 11, 2), C.gold)
  ]);
  S("medal", "ميدالية المركز الأول", "First place medal", "work", "الاول ميدالية تفوق امتياز first award", "student,bold", () => [
    c(L2(62, 14, 94, 14, 116, 92, 90, 104), C.blue),
    c(L2(138, 14, 106, 14, 84, 92, 110, 104), C.red),
    p(L2(72, 14, 82, 14, 106, 96, 98, 100), "#fff", 'opacity=".7"'),
    p(L2(128, 14, 118, 14, 94, 96, 102, 100), "#fff", 'opacity=".7"'),
    c(scallop(100, 130, 48, 20), C.gold),
    c(O(100, 130, 40), C.butter),
    T("1", "F", 72, 100, 156, C.red)
  ]);
  S("coffee", "كوب قهوة", "Coffee cup", "work", "كهوة قهوة لاتيه صباح روقان latte morning", "editorial,vintage,minimal", () => [
    ln("M80 40C70 28 92 22 82 8M104 42C94 28 116 22 106 8", "#b9a08a", 5, 'opacity=".7"'),
    c(O(96, 172, 76, 12), C.fog),
    ln("M144 84C184 78 180 136 136 134", C.white, 14),
    ln("M144 84C184 78 180 136 136 134", "#d6cdbd", 3),
    c("M40 62h112C152 130 138 166 96 166C54 166 40 130 40 62z", C.white),
    sp("M40 62h112C152 130 138 166 96 166C54 166 40 130 40 62z", C.sky, 20, 90, 0.55),
    c(O(96, 62, 56, 15), "#f0e6d6"),
    c(O(96, 63, 48, 11), "#8a5630"),
    p(heart(96, 63, 11), C.cream)
  ]);
  S("bulb", "فكرة", "Bright idea", "work", "فكرة ابداع مشروع لمبة idea creative", "bold,pastel,student", () => [
    [0, 45, 90, 135, 180, 315, 270].map((a) => g(`rotate(${a - 90} 100 84)`, c(R(172, 80, 22, 8, 4), C.mus))),
    c("M100 30C62 30 46 62 52 88C56 108 76 116 78 140H122C124 116 144 108 148 88C154 62 138 30 100 30z", C.butter),
    ht("M106 30C140 32 154 62 148 88C144 108 124 116 122 140H106z", "#b87400", 6, 0.3),
    ln("M86 138L80 92L93 102L100 90L107 102L120 92L114 138", C.red, 3.5),
    c(R(78, 138, 44, 11, 4), C.gray),
    c(R(80, 150, 40, 11, 4), "#7f8aa0"),
    c("M86 162h28q-4 14 -14 14t-14 -14z", C.ink)
  ]);
  S("piggy", "حصالة", "Piggy bank", "money", "ادخار توفير حصالة فلوس تجميع save savings", "coquette,pastel,student", () => [
    c(R(56, 136, 22, 38, 6), C.rose),
    c(R(122, 136, 22, 38, 6), C.rose),
    c(L2(128, 56, 156, 40, 152, 76), C.rose),
    c(O(98, 106, 70, 50), C.pink),
    ht("M34 118C50 160 146 162 166 116C168 170 34 172 34 118z", C.plum, 5, 0.3),
    c(O(168, 108, 15, 19), "#ffc3d5"),
    p(O(165, 104, 2.6, 4) + O(172, 104, 2.6, 4), C.plum),
    p(O(142, 90, 4.5), C.ink),
    ln("M30 98C14 92 14 116 26 112", C.rose, 5),
    c(R(76, 58, 40, 8, 3), C.plum),
    c(O(96, 34, 21), C.mus),
    c(O(96, 34, 14), C.butter),
    T("$", "A", 1, 0, 0, C.ink),
    c(star(96, 34, 9), C.gold)
  ]);
  S("coins", "عملات ذهبية", "Coin stacks", "money", "فلوس دنانير راتب ذهب ثروة money gold salary", "luxe,bold", () => [
    [0, 1, 2, 3].map((i) => [c(`M20 ${158 - i * 15}v11a30 10 0 0 0 60 0v-11z`, "#cf9213"), c(O(50, 158 - i * 15, 30, 10), C.mus)]),
    [0, 1, 2, 3, 4, 5, 6].map((i) => [c(`M74 ${164 - i * 15}v11a30 10 0 0 0 60 0v-11z`, "#cf9213"), c(O(104, 164 - i * 15, 30, 10), C.mus)]),
    [0, 1].map((i) => [c(`M128 ${166 - i * 15}v11a29 10 0 0 0 58 0v-11z`, "#cf9213"), c(O(157, 166 - i * 15, 29, 10), C.mus)]),
    c(O(104, 74, 19, 6), C.butter),
    c(O(50, 113, 19, 6), C.butter),
    c(O(157, 151, 19, 6), C.butter),
    c(O(152, 100, 24), C.mus),
    c(O(152, 100, 17), C.butter),
    c(star(152, 100, 11), C.gold),
    c(star(30, 60, 9, 3, 4), C.butter),
    c(star(68, 34, 12, 4, 4), C.butter)
  ]);
  S("wallet", "محفظة", "Wallet", "money", "محفظة جزدان فلوس مصروف cash budget", "vintage,kraft", () => [
    ro(-8, 100, 60, c(R(44, 34, 112, 60, 3), "#a9d3b1"), c(R(52, 42, 96, 44, 2), "#cfe8d2"), c(O(100, 64, 15), C.green)),
    ro(5, 100, 60, c(R(52, 46, 108, 56, 3), C.mint), p(R(60, 54, 92, 4), C.green, 'opacity=".6"')),
    c(R(22, 76, 156, 100, 12), "#8a4e22"),
    ht(R(22, 76, 156, 100, 12), "#000", 6, 0.16),
    ln("M32 86H168M32 166H168", "#e4b27b", 2, 'stroke-dasharray="6 5"'),
    c("M132 106h46v38h-46q-10 0 -10 -19t10 -19z", "#a4622f"),
    c(O(142, 125, 8), C.gold)
  ]);
  S("jar", "مرطبان توفير", "Savings jar", "money", "توفير جرة تجميع سفر هدف dream fund", "pastel,kraft,coquette", () => [
    c("M54 48h92v12q22 8 22 34v68q0 20 -20 20H52q-20 0 -20 -20V94q0 -26 22 -34z", "#dceff5"),
    clip("M54 48h92v12q22 8 22 34v68q0 20 -20 20H52q-20 0 -20 -20V94q0 -26 22 -34z", [[52, 168], [84, 172], [116, 170], [148, 168], [66, 148], [100, 150], [134, 148], [82, 128], [118, 130]].map(([x, y]) => [c(O(x, y, 19), C.mus), p(O(x, y, 12), C.butter)])),
    c(R(50, 30, 100, 20, 6), C.red),
    sp(R(50, 30, 100, 20, 6), "#fff", 12, 0, 0.35),
    c(R(64, 84, 72, 34, 3), C.cream),
    ln("M76 96h48M84 107h32", C.ink, 3),
    c(heart(150, 78, 11), C.pink),
    p(R(42, 90, 7, 66, 4), "#fff", 'opacity=".75"')
  ]);
  S("shoppingbag", "أكياس تسوق", "Shopping bags", "money", "تسوق ملابس شراء مول shopping clothes", "coquette,editorial", () => [
    ln("M104 74C104 40 148 40 148 74", C.ink, 5),
    c(L2(88, 70, 166, 70, 176, 180, 84, 180), C.ink),
    sp(L2(88, 70, 166, 70, 176, 180, 84, 180), "#fff", 16, 0, 0.12),
    ln("M46 92C46 62 92 62 92 92", C.rose, 5),
    c(L2(28, 88, 112, 88, 120, 184, 22, 184), C.pink),
    gg(L2(28, 88, 112, 88, 120, 184, 22, 184), "#fff", 18, 0, 0.6),
    c(heart(70, 138, 20), C.red),
    c(L2(146, 96, 166, 90, 170, 118, 150, 122), C.mus)
  ]);
  S("house", "بيت الأحلام", "Dream house", "home", "بيت منزل دار سكن عائلة home", "pastel,kraft,magazine", () => [
    c(R(130, 34, 20, 40), "#b24a35"),
    c(R(38, 84, 124, 98), C.cream),
    sh(R(112, 84, 50, 98)),
    c(L2(100, 20, 188, 94, 12, 94), C.red),
    ru(L2(100, 20, 188, 94, 12, 94), "#8d2010", 9, 0.6, 1.6),
    c("M84 182v-44a16 16 0 0 1 32 0v44z", C.blue),
    p(O(110, 160, 3), C.mus),
    c(R(50, 106, 26, 28), C.sky),
    ln("M63 106v28M50 120h26", C.white, 3),
    c(R(126, 106, 26, 28), C.sky),
    ln("M139 106v28M126 120h26", C.white, 3),
    c(O(100, 66, 11), C.sky),
    leafs(38, 182),
    leafs(160, 182)
  ]);
  function leafs(x, y) {
    return [c(O(x, y - 12, 18, 16), C.green), c(O(x + 8, y - 6, 14, 10), C.forest)];
  }
  S("key", "مفتاح البيت", "House key", "home", "مفتاح بيت شقة سيارة تملك own apartment", "vintage,luxe,kraft", () => [ro(
    -38,
    100,
    100,
    c("M56 62a38 38 0 1 0 0 76a38 38 0 0 0 36 -28h50v22h14v-22h12v16h14v-36H92a38 38 0 0 0 -36 -28z", C.gold),
    p(O(52, 100, 17), C.white),
    ht("M56 118a38 38 0 0 0 36 -8h90v6H92a38 38 0 0 1 -36 22z", "#5b3600", 4, 0.4),
    ln("M34 84A24 24 0 0 1 56 74", "#fff", 5, 'opacity=".8"')
  ), ln("M64 134C50 150 40 150 34 168", C.red, 4), c(heart(34, 172, 15), C.red)]);
  S("sofa", "قنفة مريحة", "Cozy sofa", "home", "قنفة كنبة صالة ديكور اثاث living room decor", "minimal,editorial,pastel", () => [
    c(R(34, 60, 132, 76, 18), "#4d8f86"),
    ln("M100 64V118", "#2f655e", 3),
    ht(R(34, 60, 132, 76, 18), "#0c3a34", 6, 0.18),
    c(R(44, 108, 112, 36, 8), "#5fa79d"),
    c("M14 104q0 -16 16 -16t16 16v50H14z", "#4d8f86"),
    c("M154 104q0 -16 16 -16t16 16v50h-32z", "#4d8f86"),
    c(R(18, 140, 164, 18, 6), "#3e7a72"),
    c(R(32, 158, 9, 18), C.brown),
    c(R(159, 158, 9, 18), C.brown),
    ro(-14, 70, 96, c(R(50, 76, 38, 38, 6), C.mus), gg(R(50, 76, 38, 38, 6), "#fff", 10, 0, 0.7)),
    ro(10, 132, 96, c(R(114, 76, 38, 38, 6), C.coral))
  ]);
  S("plantpot", "نبتة بالسندانة", "Potted plant", "home", "نبات زرع سندانة ديكور اخضر plant green", "minimal,pastel,kraft", () => [
    leaf(100, 124, 92, 26, 0, C.green),
    leaf(98, 126, 84, 24, -34, C.forest),
    leaf(102, 126, 84, 24, 34, "#57ab79"),
    leaf(96, 128, 66, 20, -66, "#57ab79"),
    leaf(104, 128, 66, 20, 66, C.green),
    c(R(56, 120, 88, 18, 4), "#d9714a"),
    c("M62 138h76l-10 46H72z", C.coral),
    sp("M62 138h76l-10 46H72z", C.white, 15, 90, 0.4)
  ]);
  S("bed", "غرفة نوم", "Bedroom", "home", "سرير غرفة نوم راحة ديكور sleep room", "coquette,pastel", () => [
    c("M28 84C28 34 172 34 172 84V150H28z", C.rose),
    c("M42 86C42 52 158 52 158 86V120H42z", C.blush),
    c(R(48, 84, 46, 34, 10), C.white),
    c(R(106, 84, 46, 34, 10), C.white),
    c("M24 114H176V160H24z", C.white),
    c("M24 126C60 116 140 136 176 122V166H24z", C.lilac),
    gg("M24 126C60 116 140 136 176 122V166H24z", "#fff", 18, 45, 0.5),
    c(R(28, 164, 12, 16), C.brown),
    c(R(160, 164, 12, 16), C.brown),
    c(heart(100, 104, 14), C.red)
  ]);
  S("window", "شباك مشمس", "Sunny window", "home", "شباك ضوء صباح ستائر morning curtains", "vintage,pastel", () => [
    c("M44 172V74a56 56 0 0 1 112 0v98z", C.white),
    clip("M54 164V74a46 46 0 0 1 92 0v90z", p(R(40, 20, 120, 150), C.sky), c(O(120, 74, 20), C.butter), c("M40 130C70 104 100 132 160 112V170H40z", C.mint), c("M40 148C80 130 120 154 160 138V170H40z", C.green)),
    ln("M100 28V164M54 96H146", C.white, 6),
    c("M30 34C64 60 60 120 38 168H26z", C.pink),
    c("M170 34C136 60 140 120 162 168H174z", C.pink),
    ln("M22 32H178", C.brown, 7),
    c(R(34, 166, 132, 12, 3), C.kraft)
  ]);
  S("kitchen", "مطبخ وطبخ", "Cooking pot", "home", "مطبخ طبخ جدر اكل بيتي kitchen cook", "vintage,kraft", () => [
    ln("M72 42C62 32 82 26 74 12M104 42C94 32 114 26 106 12M134 42C124 32 144 26 136 12", "#b7bdc9", 5, 'opacity=".75"'),
    c(R(12, 98, 30, 14, 7), C.ink),
    c(R(158, 98, 30, 14, 7), C.ink),
    c("M34 84H166V148q0 28 -28 28H62q-28 0 -28 -28z", C.red),
    ht("M112 84H166V148q0 28 -28 28H112z", "#4a0b00", 6, 0.25),
    c("M30 84C36 56 164 56 170 84z", "#c93721"),
    c(R(26, 80, 148, 12, 5), C.cream),
    c(O(100, 56, 9), C.ink),
    p(R(48, 100, 9, 44, 5), "#fff", 'opacity=".4"')
  ]);
  S("car", "سيارة جديدة", "New car", "car", "سيارة سياقة قيادة رخصة drive", "bold,magazine,pastel", () => [
    c("M44 92C54 54 70 48 104 48C136 48 146 62 160 90L184 98q8 4 8 16v20H10v-22q0 -14 14 -16z", C.red),
    ht("M10 116H192V134H10z", "#4a0b00", 5, 0.35),
    c("M58 90C64 64 74 60 96 60V90z", C.sky),
    c("M104 60C128 60 136 68 146 90H104z", C.sky),
    p("M66 86L76 64H84L74 86z", "#fff", 'opacity=".7"'),
    ln("M100 92V130M112 104H124", "#8d2010", 3),
    c(O(184, 112, 7, 6), C.butter),
    c(R(8, 128, 186, 11, 5), C.ink),
    [52, 150].map((x) => [c(O(x, 138, 23), C.ink), c(O(x, 138, 12), C.fog), p(O(x, 138, 4), C.ink)])
  ], [200, 172]);
  S("steering", "ستيرن السيارة", "Steering wheel", "car", "ستيرن سياقة قيادة اجازة driving", "editorial,luxe", () => [
    c("M100 14a86 86 0 1 0 0.01 0zM100 36a64 64 0 1 1 -0.01 0z", C.ink, 'fill-rule="evenodd"'),
    ln("M34 60A78 78 0 0 1 62 30", "#fff", 5, 'opacity=".4"'),
    c("M38 92C70 78 130 78 162 92L160 112C140 108 132 118 128 128L112 164H88L72 128C68 118 60 108 40 112z", "#39425e"),
    c(O(100, 106, 21), C.red),
    c(star(100, 106, 12), C.white),
    ln("M52 100h16M132 100h16", C.gray, 5)
  ]);
  S("license", "إجازة سوق", "Driving licence", "car", "اجازة سوق رخصة سياقة licence permit", "magazine,student", () => [ro(
    -5,
    100,
    70,
    c(R(10, 16, 180, 110, 10), "#cfe6f3"),
    sp(R(10, 16, 180, 110, 10), "#fff", 12, 60, 0.45),
    c("M10 26q0 -10 10 -10h160q10 0 10 10v14H10z", C.blue),
    c(R(22, 52, 48, 60, 4), C.white),
    c(O(46, 74, 12), C.skin),
    c("M26 112C26 88 66 88 66 112z", C.red),
    p("M33 72C32 54 60 54 59 72C52 64 40 64 33 72z", C.ink),
    ln("M84 60h84M84 74h62M84 88h72", C.navy, 5),
    c(R(84, 98, 44, 14, 3), C.mus),
    ln("M140 108c8 -14 10 8 18 -4s8 4 14 -2", C.ink, 2.5)
  )], [200, 142]);
  S("bicycle", "دراجة هوائية", "Bicycle", "car", "بايسكل دراجة رياضة مشوار bike ride", "vintage,coquette", () => [
    [46, 154].map((x) => [ln(O(x, 118, 34), C.ink, 6), ln(`M${x} 84v68M${x - 34} 118h68M${x - 24} 94l48 48M${x + 24} 94l-48 48`, C.gray, 1.4)]),
    ln("M46 118L80 66H136L100 118zM80 66L100 118M136 66L154 118M136 66L130 46H116", C.coral, 7),
    ln("M74 54h20", C.brown, 9),
    c(R(136, 58, 34, 26, 4), C.kraft),
    gg(R(136, 58, 34, 26, 4), C.brown, 8, 0, 0.8),
    petals(144, 50, 10, 6, 3.5, C.white, p),
    p(O(144, 50, 3), C.mus),
    petals(162, 48, 11, 6, 4, C.pink, p),
    p(O(162, 48, 3), C.mus),
    c(O(100, 118, 7), C.ink)
  ], [200, 160]);
  S("plane", "طائرة", "Airplane", "travel", "سفر طيارة رحلة هجرة fly trip", "magazine,pastel,vintage", () => [ro(
    -24,
    100,
    100,
    c(L2(96, 100, 46, 32, 66, 30, 128, 94), C.blue),
    c("M14 98C22 80 60 82 150 84C184 86 194 98 194 104C194 112 184 118 150 118H42C28 118 18 112 14 98z", C.white),
    c("M20 104C60 112 140 110 193 106C190 114 180 118 150 118H42C32 118 24 114 20 104z", C.red),
    c(L2(16, 100, 6, 58, 24, 58, 46, 88), C.blue),
    [70, 86, 102, 118, 134].map((x) => p(R(x, 91, 8, 9, 3), C.navy)),
    p("M160 90C172 90 180 95 184 99H164z", C.navy),
    c(L2(92, 108, 60, 172, 80, 172, 130, 110), C.sky)
  )]);
  S("suitcase", "حقيبة سفر", "Suitcase", "travel", "جنطة سفر حقيبة رحلة luggage trip", "vintage,kraft,magazine", () => [
    ln("M78 46V26q0 -8 8 -8h28q8 0 8 8v20", C.brown, 8),
    c(R(30, 44, 140, 134, 14), C.mus),
    ht(R(30, 44, 140, 134, 14), "#7a4a00", 7, 0.16),
    c(R(52, 44, 14, 134), C.brown),
    c(R(134, 44, 14, 134), C.brown),
    c(R(48, 92, 22, 16, 3), C.fog),
    c(R(130, 92, 22, 16, 3), C.fog),
    ro(-10, 96, 80, c(O(98, 76, 20), C.red), c(star(98, 76, 12), C.white)),
    ro(8, 104, 136, c(R(76, 120, 50, 30, 3), C.sky), c(L2(80, 146, 96, 126, 106, 138, 112, 132, 122, 146), C.forest)),
    c(R(40, 176, 18, 9, 4), C.ink),
    c(R(142, 176, 18, 9, 4), C.ink)
  ]);
  S("passport", "جواز سفر", "Passport", "travel", "جواز سفر فيزا هجرة visa", "vintage,student,magazine", () => [ro(8, 100, 100, c(R(66, 12, 96, 60, 4), C.cream), ln("M76 26h60M76 36h44", C.blue, 3), c(L2(136, 22, 154, 32, 134, 42), C.red), c(R(44, 34, 116, 150, 8), "#1f4d3c"), ht(R(44, 34, 116, 150, 8), "#000", 6, 0.2), ln(R(54, 44, 96, 130, 5), C.gold, 2), ln(O(102, 94, 27) + "M75 94h54M102 67v54M102 67C84 82 84 106 102 121C120 106 120 82 102 67", C.gold, 3.5), T("PASSPORT", "A", 17, 102, 150, C.gold, { sp: 1.6 }), p(R(92, 158, 20, 9, 2), C.gold))]);
  S("camera", "كاميرا", "Camera", "travel", "كاميرا تصوير صور ذكريات photo", "vintage,magazine,editorial", () => [
    c(R(36, 38, 34, 18, 4), C.ink),
    c(L2(78, 54, 88, 28, 124, 28, 134, 54), C.gray),
    c(R(16, 50, 168, 112, 12), C.fog),
    c(R(16, 78, 168, 58), "#3a2f3f"),
    ht(R(16, 78, 168, 58), "#fff", 5, 0.08),
    c(O(104, 107, 42), C.gray),
    c(O(104, 107, 34), C.ink),
    c(O(104, 107, 22), C.navy),
    p(O(104, 107, 12), C.blue),
    p(O(94, 96, 7, 5), "#fff", 'opacity=".85"'),
    c(R(150, 58, 22, 13, 3), C.butter),
    c(O(38, 64, 6), C.red)
  ], [200, 180]);
  S("mappin", "خريطة وموقع", "Map pin", "travel", "خريطة موقع مكان رحلة map place", "pastel,vintage", () => [
    c(L2(14, 98, 62, 82, 62, 172, 14, 188), "#d9ecd0"),
    c(L2(62, 82, 124, 100, 124, 190, 62, 172), "#eef4dc"),
    c(L2(124, 100, 186, 80, 186, 170, 124, 190), "#d9ecd0"),
    ln("M20 160C50 120 80 170 104 140S160 150 180 104", C.sky, 8),
    ln("M24 120L58 110M136 170L176 156", C.coral, 4, 'stroke-dasharray="6 6"'),
    c("M100 14C68 14 52 38 52 60C52 90 84 104 100 140C116 104 148 90 148 60C148 38 132 14 100 14z", C.red),
    ht("M104 14C132 16 148 38 148 60C148 90 116 104 104 132z", "#4a0b00", 5, 0.3),
    c(O(100, 58, 19), C.white)
  ]);
  S("boarding", "بطاقة صعود", "Boarding pass", "travel", "تذكرة طيارة سفر مطار ticket flight", "magazine,vintage,editorial", () => [ro(
    -6,
    110,
    55,
    c("M8 10H150a8 8 0 0 0 16 0H212V100H166a8 8 0 0 0 -16 0H8z", C.white),
    c("M8 10H150a8 8 0 0 0 16 0H212V34H8z", C.blue),
    ln("M158 24V94", C.gray, 2, 'stroke-dasharray="4 5"'),
    T("BGW", "A", 25, 38, 72, C.ink),
    T("2027", "A", 21, 131, 71, C.red),
    g("translate(66 50) scale(.17)", p("M0 98C22 80 60 82 150 84C194 90 194 108 150 118H42zM96 100L46 12h26l70 82zM92 108L46 190h26l70 -80z", C.blue)),
    ln("M18 84h50M80 84h32", C.gray, 4),
    T("DREAM", "A", 13, 185, 52, C.ink),
    [172, 176, 181, 184, 190, 193, 198].map((x, i) => p(R(x, 62, i % 2 ? 1.6 : 3, 30), C.ink)),
    T("BOARDING", "A", 13, 40, 28, C.white, { sp: 1 })
  )], [220, 112]);
  S("balloon", "منطاد", "Hot-air balloon", "travel", "منطاد مغامرة حلم سماء adventure sky", "pastel,vintage,coquette", () => [
    c("M100 12C46 12 26 52 34 84C42 112 74 126 82 146H118C126 126 158 112 166 84C174 52 154 12 100 12z", C.coral),
    clip("M100 12C46 12 26 52 34 84C42 112 74 126 82 146H118C126 126 158 112 166 84C174 52 154 12 100 12z", p("M100 12C66 30 62 110 88 148H112C138 110 134 30 100 12z", C.butter), p("M100 12C88 40 88 110 96 148H104C112 110 112 40 100 12z", C.red), p("M30 40C52 30 40 100 74 148H40z", C.sky), p("M170 40C148 30 160 100 126 148H160z", C.sky), sh(R(120, 0, 60, 150))),
    ln("M84 146L88 164M116 146L112 164", C.brown, 2.5),
    c(R(84, 162, 32, 24, 5), C.kraft),
    gg(R(84, 162, 32, 24, 5), C.brown, 7, 0, 0.8)
  ]);
  S("beach", "شمسية بحر", "Beach day", "travel", "بحر شاطئ عطلة استراحة شمس sea holiday", "pastel,coquette,bold", () => [
    c(O(100, 172, 86, 18), C.sand),
    ro(16, 100, 100, c(R(97, 40, 6, 132), C.brown), c("M24 92C30 38 68 18 100 18C132 18 170 38 176 92C160 80 146 80 138 92C126 80 112 80 100 92C88 80 74 80 62 92C54 80 40 80 24 92z", C.red), p("M62 92C62 52 80 26 100 18C120 26 138 52 138 92C126 80 112 80 100 92C88 80 74 80 62 92z", C.white), p("M88 82C88 50 94 28 100 18C106 28 112 50 112 82Q106 84 100 92Q94 84 88 82z", C.red)),
    c("M118 168L160 150L186 160L146 178z", C.sky),
    c(O(50, 166, 14), C.mus),
    sp(O(50, 166, 14), C.red, 9, 30, 0.9),
    c(star(84, 174, 10, 5), C.coral)
  ]);
  S("tent", "تخييم", "Camping tent", "travel", "خيمة بر تخييم نار كشتة camp", "kraft,vintage", () => [
    c(L2(150, 30, 176, 92, 124, 92), C.forest),
    c(L2(150, 60, 186, 142, 114, 142), C.green),
    c(L2(84, 52, 156, 168, 12, 168), C.mus),
    sh(L2(84, 52, 156, 168, 96, 168), "#7a4a00", 0.25),
    c(L2(84, 84, 112, 168, 56, 168), C.ink),
    c(L2(84, 84, 56, 168, 44, 168), C.butter),
    ln("M84 52L78 38M84 52L92 40", C.brown, 4),
    c("M158 170C146 150 160 146 160 128C176 142 184 156 172 170z", C.red),
    c("M162 170C158 158 166 154 166 146C174 154 174 164 170 170z", C.butter),
    ln("M146 176L186 168M146 168L186 176", C.brown, 6),
    c(star(40, 34, 10, 4, 4), C.butter),
    c(star(66, 20, 7, 3, 4), C.butter)
  ]);
  S("malwiya", "ملوية سامراء", "Samarra Malwiya", "iraq", "ملوية سامراء العراق اثار تراث minaret heritage iraq", "vintage,kraft,magazine", () => [
    c(R(22, 160, 156, 24, 2), "#b98a55"),
    [[34, 132, 132, 30], [48, 104, 104, 30], [62, 76, 76, 30], [74, 50, 52, 28], [84, 30, 32, 22]].map(([x, y, w, h2], i) => [c(L2(x, y + h2, x + 5, y + 4, x + w - 5, y, x + w, y + h2), i % 2 ? "#d8ab6e" : "#e2ba80"), ln(`M${x + 6} ${y + 9}L${x + w - 6} ${y + 5}`, "#a4713c", 3), ht(L2(x + w * 0.6, y + h2, x + w * 0.62, y + 2, x + w - 5, y, x + w, y + h2), "#5b3410", 5, 0.3)]),
    c("M90 30v-10a10 10 0 0 1 20 0v10z", "#d8ab6e"),
    c("M92 184v-14a8 8 0 0 1 16 0v14z", C.brown)
  ]);
  S("ishtar", "بوابة عشتار", "Ishtar gate", "iraq", "بابل عشتار حضارة العراق babylon", "vintage,luxe,magazine", () => [
    c("M18 182V52h10V40h12v12h10V40h12v12h6v18h64V52h6V40h12v12h10V40h12v12h10v130z", C.blue),
    ru("M18 182V52h164v130z", "#fff", 9, 0.16),
    p(R(18, 74, 164, 8), C.mus),
    p(R(18, 164, 164, 7), C.mus),
    c("M74 182v-54a26 26 0 0 1 52 0v54z", C.ink),
    ln("M70 182v-54a30 30 0 0 1 60 0v54", C.mus, 5),
    [[42, 100], [158, 100], [42, 134], [158, 134]].map(([x, y]) => petals(x, y, 12, 8, 3, C.white, p) + p(O(x, y, 4), C.mus)),
    petals(100, 88, 0, 1, 0, C.white, p),
    [58, 142].map((x) => petals(x, 118, 0, 1, 0, C.white, p))
  ]);
  S("shanasheel", "شناشيل بغداد", "Baghdadi shanasheel", "iraq", "شناشيل بغداد تراث بيت قديم baghdad old house", "vintage,kraft", () => [
    c(R(28, 20, 144, 164), "#e0b680"),
    nwBrick(R(28, 20, 144, 164)),
    c(R(20, 14, 160, 12, 2), C.brown),
    c(R(42, 40, 116, 74, 3), "#8a4e22"),
    [50, 78, 106, 134].map((x, i) => [c(`M${x} 106V62a9 9 0 0 1 18 0v44z`, i % 2 ? C.mus : C.sky), ln(`M${x + 9} 54V106M${x} 72h18M${x} 88h18`, "#5b3013", 2)]),
    c(L2(38, 112, 162, 112, 148, 128, 52, 128), "#6a3a18"),
    ln("M56 118v8M76 118v8M100 118v8M124 118v8M144 118v8", "#d8a669", 2),
    c("M80 184v-34a20 20 0 0 1 40 0v34z", "#2f6f7a"),
    ln("M100 132v52", "#1c474f", 3),
    c(O(94, 160, 2.5), C.mus),
    c(R(40, 142, 24, 26, 2), C.brown),
    c(R(136, 142, 24, 26, 2), C.brown)
  ]);
  function nwBrick(d) {
    return ru(d, "#a4713c", 8, 0.4, 1.2);
  }
  S("mudhif", "مضيف الأهوار", "Marsh reed house", "iraq", "اهوار مضيف قصب جنوب العراق marshes", "kraft,vintage", () => [
    c(O(100, 170, 92, 14), C.sky),
    c("M22 168V104C22 48 60 24 100 24C140 24 178 48 178 104V168z", C.sand),
    sp("M22 168V104C22 48 60 24 100 24C140 24 178 48 178 104V168z", "#b98a45", 6, 0, 0.5),
    [22, 58, 142, 178].map((x) => ln(`M${x} 168V${x === 22 || x === 178 ? 100 : 40}`, "#9a6c2c", 9)),
    ln("M22 104C22 48 60 24 100 24C140 24 178 48 178 104", "#9a6c2c", 10),
    c("M80 168v-46a20 20 0 0 1 40 0v46z", C.brown),
    gg(R(66, 62, 68, 30), "#7b4a1c", 9, 45, 0.9),
    ln("M30 176h28M120 180h40", "#fff", 3, 'opacity=".7"')
  ]);
  S("palm", "نخلة", "Palm tree", "iraq", "نخلة تمر عراق صيف palm date", "vintage,pastel,kraft", () => [
    c("M92 72C96 110 92 150 84 186H116C108 150 106 110 110 72z", "#a4703c"),
    ln("M91 90l19 6M91 106l18 6M90 122l19 6M89 138l20 6M87 154l24 6M86 170l26 6", "#6d431c", 3),
    [[-100, C.forest], [100, C.forest], [-64, C.green], [64, C.green], [-28, "#57ab79"], [28, "#57ab79"], [-130, C.green], [130, C.green]].map(([a, k2]) => g(`translate(100 70) rotate(${a})`, c("M0 0C16 -22 14 -58 0 -80C-6 -54 -10 -24 0 0z", k2), ln("M1 -4V-70", "#ffffff55", 1.5))),
    [[-14, 84], [12, 86], [-4, 94]].map(([x, y]) => [0, 1, 2].map((i) => c(O(100 + x + i * 5 - 4, y + i % 2 * 8, 5, 7), "#9c4a12")))
  ]);
  S("istikan", "استكان چاي", "Iraqi tea istikan", "iraq", "چاي شاي استكان عراقي كعدة tea", "vintage,kraft,luxe", () => [
    ln("M88 36C78 26 98 20 90 8M110 36C100 26 120 20 112 8", "#b7a58f", 5, 'opacity=".7"'),
    c(O(100, 168, 74, 17), C.white),
    ln(O(100, 167, 60, 12), C.gold, 3),
    c("M66 46H134C132 84 118 92 118 112C118 132 130 138 128 158H72C70 138 82 132 82 112C82 92 68 84 66 46z", "#e8f3f5"),
    c("M69 62H131C128 86 118 94 118 112C118 132 128 138 126 153H74C72 138 82 132 82 112C82 94 72 86 69 62z", "#a93c12"),
    p("M76 66H86C88 86 92 98 90 112C88 128 82 138 82 150H78C76 138 84 130 84 112C84 96 78 88 76 66z", "#fff", 'opacity=".5"'),
    ln("M66 47H134", C.gold, 4),
    ro(-24, 150, 150, c(O(168, 152, 13, 8), C.gray), c(R(112, 149, 48, 6, 3), C.gray))
  ]);
  S("dallah", "دلة قهوة", "Arabic coffee dallah", "iraq", "دلة قهوة عربية ضيافة مضيف كرم coffee hospitality", "luxe,vintage,kraft", () => [
    c("M100 10L108 34H92z", C.gold),
    c(O(100, 10, 5), C.gold),
    c("M74 60C78 34 122 34 126 60z", "#c08a2a"),
    c("M72 62H128C124 88 150 110 150 144C150 172 134 182 100 182C66 182 50 172 50 144C50 110 76 88 72 62z", C.gold),
    ht("M104 62H128C124 88 150 110 150 144C150 172 134 182 104 182z", "#5b3600", 6, 0.35),
    c("M74 66L20 60C16 70 40 78 66 100C74 92 76 80 74 66z", C.gold),
    ln("M128 70C184 64 182 150 146 154", "#8a5a14", 10),
    ln("M58 128H142M54 142H146", "#8a5a14", 3),
    [70, 90, 110, 130].map((x) => p(star(x, 135, 5, 2, 4), C.cream))
  ]);
  S("mashhoof", "مشحوف", "Marsh boat", "iraq", "مشحوف هور جنوب نهر دجلة boat river", "kraft,vintage,pastel", () => [
    c(O(110, 92, 32), C.coral),
    ln("M150 30L96 118", C.brown, 5),
    c("M12 84C50 116 160 116 208 74C200 118 170 132 112 132C58 132 26 120 12 84z", "#5b3a22"),
    ln("M26 98C66 122 156 120 198 92", C.kraft, 3),
    c("M60 98C62 70 92 66 100 104z", C.sand),
    sp("M60 98C62 70 92 66 100 104z", "#a87a34", 5, 20, 0.6),
    c("M4 128C30 118 48 138 76 128S130 138 156 128S200 136 216 126V150H4z", C.sky),
    ln("M20 142h34M90 144h44M160 141h36", "#fff", 3, 'opacity=".8"')
  ], [220, 156]);
  S("samoon", "صمون حار", "Iraqi samoon bread", "iraq", "صمون خبز ريوك فطور bread breakfast", "kraft,vintage", () => [
    c(R(20, 122, 160, 44, 8), C.kraft),
    gg(R(20, 122, 160, 44, 8), C.brown, 11, 0, 0.7),
    [[-20, 66, 96], [16, 130, 92], [0, 100, 122]].map(([a, x, y]) => ro(a, x, y, c(`M${x - 58} ${y}C${x - 34} ${y - 34} ${x + 34} ${y - 34} ${x + 58} ${y}C${x + 34} ${y + 30} ${x - 34} ${y + 30} ${x - 58} ${y}z`, "#e6a951"), p(`M${x - 40} ${y - 2}C${x - 20} ${y - 22} ${x + 20} ${y - 22} ${x + 40} ${y - 2}C${x + 16} ${y - 12} ${x - 16} ${y - 12} ${x - 40} ${y - 2}z`, "#f8d28c"), ln(`M${x - 14} ${y + 10}h28`, "#a8671d", 3)))
  ], [200, 180]);
  S("oud", "عود", "Oud", "iraq", "عود موسيقى عزف طرب music", "vintage,luxe", () => [ro(32, 100, 100, c(R(92, 2, 16, 72, 2), C.ink), c(L2(92, 4, 108, 4, 132, 22, 124, 32), C.brown), c("M100 60C60 72 44 108 48 142C52 172 78 190 100 190C122 190 148 172 152 142C156 108 140 72 100 60z", "#d99a52"), sp("M104 60C140 72 156 108 152 142C148 172 122 190 104 190z", "#8a4e1a", 8, 0, 0.35), c(O(100, 118, 17), C.ink), ln(O(100, 118, 22), C.cream, 3, 'stroke-dasharray="4 4"'), c(R(74, 156, 52, 8, 3), C.brown), ln("M95 8V158M100 8V158M105 8V158", C.cream, 1.3))]);
  S("fanous", "فانوس", "Lantern", "iraq", "فانوس رمضان ضوء زينة ramadan light", "luxe,vintage", () => [
    ln(O(100, 18, 9), C.gold, 4),
    c("M70 54C72 32 128 32 130 54z", C.gold),
    c(R(62, 52, 76, 10, 3), "#b5812a"),
    c(L2(66, 62, 134, 62, 148, 104, 128, 156, 72, 156, 52, 104), C.gold),
    c(L2(76, 72, 97, 72, 97, 146, 80, 146, 64, 104), C.red),
    c(L2(124, 72, 103, 72, 103, 146, 120, 146, 136, 104), C.blue),
    p(O(100, 116, 20, 30), C.butter, 'opacity=".85"'),
    c("M100 92C90 110 92 126 100 130C108 126 110 110 100 92z", "#fff"),
    c(R(68, 154, 64, 12, 3), "#b5812a"),
    c(R(60, 166, 80, 14, 4), C.gold),
    ln("M52 104H148", C.gold, 4)
  ]);
  S("shoe", "حذاء رياضي", "Running shoe", "health", "رياضة ركض مشي بوط run walk", "bold,pastel", () => [
    c("M14 60C34 70 52 62 58 44L84 40C104 74 140 84 176 92C192 96 194 112 192 124H16C8 104 10 80 14 60z", C.blue),
    ht("M14 96H190V124H16z", "#000", 5, 0.25),
    c("M58 44L84 40C94 58 108 68 122 76L104 92C80 86 62 70 58 44z", C.white),
    ln("M72 60l18 -10M82 72l16 -12M94 82l15 -12", C.red, 4),
    c("M30 92C60 84 90 108 128 108L104 118C70 116 44 112 30 92z", C.mus),
    c("M10 122H194q2 20 -16 20H26q-16 0 -16 -20z", C.white),
    ln("M18 134H186", C.red, 4)
  ], [200, 156]);
  S("dumbbell", "دمبل", "Dumbbell", "health", "جم نادي حديد عضلات رياضة gym", "bold,minimal", () => [ro(-24, 100, 100, c(R(62, 90, 76, 20, 4), C.gray), gr(R(62, 90, 76, 20, 4), "#5f6a80", 5, 0.7), [[22, 1], [138, 0]].map(([x]) => [c(R(x, 56, 40, 88, 10), C.red), ht(R(x + 18, 56, 22, 88, 8), "#000", 5, 0.28)]), c(R(8, 74, 18, 52, 6), C.ink), c(R(174, 74, 18, 52, 6), C.ink), p(R(30, 64, 6, 60, 3), "#fff", 'opacity=".5"'), p(R(146, 64, 6, 60, 3), "#fff", 'opacity=".5"'))]);
  S("water", "بطل ماء", "Water bottle", "health", "ماي ماء شرب صحة hydrate drink", "minimal,pastel", () => [
    c(R(80, 12, 40, 24, 5), C.navy),
    c("M84 36h32C118 52 136 56 136 78V168q0 16 -16 16H80q-16 0 -16 -16V78C64 56 82 52 84 36z", "#d7eef8"),
    c("M64 96C84 86 112 108 136 96V168q0 16 -16 16H80q-16 0 -16 -16z", C.sky),
    ht("M64 96C84 86 112 108 136 96V168q0 16 -16 16H80q-16 0 -16 -16z", C.blue, 6, 0.3),
    ln("M122 112h14M126 126h10M122 140h14M126 154h10", C.navy, 3),
    p(R(72, 74, 8, 88, 4), "#fff", 'opacity=".75"'),
    c("M154 40C142 58 144 70 154 70C164 70 166 58 154 40z", C.sky),
    c("M40 118C30 134 32 144 40 144C48 144 50 134 40 118z", C.blue)
  ]);
  S("salad", "وجبة صحية", "Healthy bowl", "health", "اكل صحي سلطة رجيم وجبات food healthy", "pastel,minimal", () => [
    c(O(100, 88, 82, 34), C.white),
    leaf(48, 96, 54, 20, -30, C.green),
    leaf(74, 90, 60, 20, 6, "#57ab79"),
    leaf(146, 98, 58, 20, 34, C.green),
    leaf(118, 88, 56, 20, -8, C.forest),
    c(O(70, 84, 15), C.red),
    p(O(66, 79, 4), "#fff", 'opacity=".6"'),
    c(O(130, 80, 14), C.red),
    c(O(100, 74, 19), C.white),
    c(O(101, 74, 9), C.mus),
    c("M84 98C88 80 116 82 118 100z", C.mint),
    c(O(100, 96, 7), C.brown),
    c("M18 92H182C180 142 146 172 100 172C54 172 20 142 18 92z", C.coral),
    sp("M18 92H182C180 142 146 172 100 172C54 172 20 142 18 92z", C.white, 22, 45, 0.4)
  ]);
  S("apple", "تفاحة", "Red apple", "health", "تفاح فاكهة صحة معلم fruit", "pastel,student", () => [
    c("M100 58C78 34 30 44 30 98C30 144 64 184 86 180C94 178 106 178 114 180C136 184 170 144 170 98C170 44 122 34 100 58z", C.red),
    ht("M118 48C160 46 170 74 170 98C170 144 136 184 114 180C150 150 150 90 118 48z", "#4a0b00", 6, 0.35),
    p(O(60, 88, 9, 18), "#fff", 'opacity=".5"'),
    ln("M100 60C98 44 102 32 110 22", C.brown, 6),
    leaf(106, 44, 48, 16, 66, C.green)
  ]);
  S("sleep", "نوم هادئ", "Good sleep", "health", "نوم راحة قمر ليل moon rest", "pastel,coquette,luxe", () => [
    c("M122 22A76 76 0 1 0 176 130A62 62 0 0 1 122 22z", C.butter),
    ht("M122 22A76 76 0 1 0 176 130A70 70 0 0 1 122 22z", "#b87400", 6, 0.2),
    ln("M66 104q8 8 16 0M98 116q8 8 16 0", C.ink, 4),
    ln("M80 134q10 8 20 2", C.ink, 4),
    c("M58 60C70 22 118 10 134 36L62 74z", C.blue),
    sp("M58 60C70 22 118 10 134 36L62 74z", "#fff", 12, 60, 0.4),
    c(R(52, 58, 92, 14, 7), C.white, 'transform="rotate(-22 98 65)"'),
    c(O(142, 34, 11), C.white),
    c(star(164, 70, 13, 5, 4), C.mus),
    c(star(150, 98, 8, 3, 4), C.mus)
  ]);
  S("lotus", "هدوء وتأمل", "Calm lotus", "health", "يوغا هدوء راحة نفسية توازن yoga balance", "pastel,coquette,minimal", () => [
    [-66, 66].map((a) => g(`rotate(${a} 100 150)`, c("M100 150C70 120 76 78 100 58C124 78 130 120 100 150z", C.rose))),
    [-36, 36].map((a) => g(`rotate(${a} 100 150)`, c("M100 150C68 118 74 66 100 44C126 66 132 118 100 150z", C.pink))),
    c("M100 152C66 116 74 56 100 32C126 56 134 116 100 152z", C.blush),
    ht("M100 152C90 116 92 56 100 32C126 56 134 116 100 152z", C.rose, 6, 0.35),
    c("M20 152C60 138 140 138 180 152C150 178 50 178 20 152z", C.green),
    ln("M40 154C80 162 120 162 160 154", "#fff", 2.5, 'opacity=".5"')
  ]);
  S("heartbeat", "صحة القلب", "Healthy heart", "health", "صحة قلب نبض عافية health pulse", "bold,minimal", () => [c(heart(100, 96, 82), C.red), ht("M104 60C150 -4 210 70 104 170z", "#4a0b00", 6, 0.28), ln("M28 104H66L78 78L94 134L110 66L122 104H172", C.white, 8), p("M44 62C48 44 62 38 74 40", "none", 'stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"')]);
  S("family", "عائلة ورقية", "Paper family", "family", "عائلة اهل بيت اطفال ام اب family parents", "pastel,kraft,magazine", () => [
    doll(52, 92, 1, C.blue, "#3b2a24", 0),
    doll(148, 92, 1, C.rose, "#4b3226", 1),
    doll(100, 124, 0.68, C.mus, "#3b2a24", 0),
    c(heart(100, 38, 15), C.red)
  ]);
  function doll(x, y, s, k2, hair, dress) {
    return g(`translate(${x} ${y}) scale(${s})`, c(dress ? "M-14 -14H14L34 66H-34z" : "M-24 -12H24V62H-24z", k2), sh(dress ? "M2 -14H14L34 66H2z" : "M2 -12H24V62H2z"), c(R(-16, 62, 12, 26, 3), dress ? C.skin : C.navy), c(R(4, 62, 12, 26, 3), dress ? C.skin : C.navy), dress ? c("M-30 -36C-34 -76 34 -76 30 -36L26 4H-26z", hair) : "", c(O(0, -36, 22), C.skin), dress ? p("M-23 -36C-20 -66 20 -66 23 -36C10 -44 -4 -50 -8 -52C-12 -44 -18 -40 -23 -36z", hair) : c("M-23 -38C-26 -70 26 -70 23 -38C16 -52 -12 -54 -23 -38z", hair), p(O(-8, -34, 2.4) + O(8, -34, 2.4), C.ink), ln("M-7 -24q7 6 14 0", C.ink, 2.4), p(O(-14, -27, 3.5, 2.4) + O(14, -27, 3.5, 2.4), C.pink, 'opacity=".7"'));
  }
  S("rings", "خواتم الزواج", "Wedding rings", "family", "زواج خطوبة محبس عرس حب wedding engagement", "luxe,coquette", () => [ln(O(74, 126, 44), "#a8740f", 14), ln(O(74, 126, 44), C.mus, 9), ln("M44 98A44 44 0 0 1 74 84", C.cream, 4), ln(O(130, 118, 44), "#8f98aa", 14), ln(O(130, 118, 44), "#e6ebf3", 9), c(L2(130, 78, 102, 46, 114, 28, 146, 28, 158, 46), "#cfeefa"), ln("M102 46H158M114 28L122 46L130 78L138 46L146 28", "#6fb6d3", 2.2), c(star(172, 24, 11, 3.5, 4), C.white)]);
  S("gift", "هدية", "Gift box", "family", "هدية عيد ميلاد مفاجأة birthday surprise", "coquette,pastel,bold", () => [c(R(34, 84, 132, 98, 4), C.pink), gg(R(34, 84, 132, 98, 4), "#fff", 18, 0, 0.6), c(R(24, 62, 152, 30, 4), C.rose), c(R(88, 62, 24, 120), C.red), c("M100 62C70 10 24 24 44 54C56 68 84 64 100 62z", C.red), c("M100 62C130 10 176 24 156 54C144 68 116 64 100 62z", "#c93721"), p("M92 58C76 32 54 32 58 46C64 56 80 58 92 58z", "#8d2010"), p("M108 58C124 32 146 32 142 46C136 56 120 58 108 58z", "#8d2010"), c(R(88, 48, 24, 20, 6), C.red)]);
  S("letter", "رسالة حب", "Love letter", "family", "رسالة حب ظرف مكتوب envelope love", "coquette,vintage,kraft", () => [ro(-5, 100, 80, c(L2(40, 18, 160, 18, 160, 110, 40, 110), C.white), ln("M54 34H146M54 46H130M54 58H140", C.rose, 3), c(R(18, 60, 164, 100, 5), C.blush), c(L2(18, 156, 84, 104, 116, 104, 182, 156, 178, 160, 22, 160), "#f7bccd"), c("M18 64L18 60H182V64L108 118Q100 124 92 118z", C.pink), c(scallop(100, 114, 19, 10), C.red), c(heart(100, 114, 10), "#ff9d8c"))], [200, 176]);
  S("picnic", "سلة نزهة", "Picnic basket", "family", "طلعة نزهة حديقة عائلة جمعة outing", "kraft,vintage,coquette", () => [ln("M50 92C50 14 150 14 150 92", C.brown, 10), c(O(64, 78, 16, 22), C.red), c("M128 40h14v20q8 6 8 16v20h-30V76q0 -10 8 -16z", C.green), c("M92 72C100 48 124 56 120 86H88z", "#e6a951"), c("M24 90H176L160 176H40z", C.kraft), gg("M24 90H176L160 176H40z", C.brown, 14, 0, 0.9), c("M20 84H180V96C160 122 148 96 130 98C116 122 98 98 84 98C66 122 50 98 20 98z", C.white), gg("M20 84H180V96C160 122 148 96 130 98C116 122 98 98 84 98C66 122 50 98 20 98z", C.red, 12, 0, 0.9)]);
  S("hands", "إيد بإيد", "Hand in hand", "family", "صداقة دعم سوا عهد friendship together", "editorial,kraft", () => [c(R(4, 74, 46, 62, 4), C.blue), c(R(150, 74, 46, 62, 4), C.mus), c("M44 80C70 70 96 76 118 84L150 82V128C130 142 110 146 92 142L44 128z", "#e0a67c"), c("M156 80C130 72 104 74 88 86C78 96 86 106 98 102L112 98C126 112 140 122 156 128z", C.skin), ln("M94 142C90 132 98 128 104 134M108 142C104 130 114 126 120 134M124 136C120 126 130 122 134 128", "#a86b44", 3), c(heart(100, 38, 20), C.red), ln("M60 44l-10 -10M50 62H36M140 44l10 -10M150 62h14", C.mus, 5)], [200, 170]);
  S("palette", "لوحة ألوان", "Paint palette", "hobby", "رسم فن الوان هواية art paint", "pastel,vintage,bold", () => [c("M100 26C50 26 14 62 14 104C14 148 54 176 92 174C112 172 102 150 112 140C126 128 186 148 186 98C186 56 150 26 100 26z", "#d9a86c"), ht("M14 104C14 148 54 176 92 174C112 172 102 150 112 140L60 130z", "#5b3410", 6, 0.2), p(O(76, 148, 12, 9), C.white), [[50, 92, C.red], [72, 58, C.mus], [110, 48, C.green], [146, 66, C.blue], [156, 102, C.plum]].map(([x, y, k2]) => [c(O(x, y, 15, 13), k2), p(O(x - 5, y - 4, 4, 3), "#fff", 'opacity=".6"')]), g("translate(148 128) rotate(-36)", c(R(-4, -10, 8, 74, 3), C.blue), c(R(-5, -24, 10, 16), C.gray), c("M-6 -24C-10 -44 2 -50 0 -60C10 -50 10 -34 6 -24z", C.red))]);
  S("headphones", "سماعات", "Headphones", "hobby", "سماعات موسيقى اغاني بودكاست music podcast", "bold,editorial", () => [ln("M36 118C28 20 172 20 164 118", C.ink, 13), ln("M42 104C40 34 160 34 158 104", C.gray, 3), c(R(18, 100, 36, 72, 16), C.lilac), c(R(146, 100, 36, 72, 16), C.lilac), c(R(46, 104, 18, 64, 8), C.ink), c(R(136, 104, 18, 64, 8), C.ink), ln("M88 142V108L114 102V134", C.red, 5), c(O(82, 142, 8, 6), C.red), c(O(108, 135, 8, 6), C.red)]);
  S("gamepad", "يد بلايستيشن", "Game controller", "hobby", "العاب لعب كيم يدة games", "bold,pastel", () => [c("M58 58C84 66 116 66 142 58C172 52 194 128 184 150C174 170 152 146 138 128H62C48 146 26 170 16 150C6 128 28 52 58 58z", C.fog), ht("M16 130C6 160 40 160 62 128H138C160 160 194 160 184 130V170H16z", C.navy, 5, 0.25), c("M50 78h12v12h12v12H62v12H50v-12H38V90h12z", C.ink), [[150, 80, C.red], [166, 95, C.blue], [150, 110, C.green], [134, 95, C.mus]].map(([x, y, k2]) => c(O(x, y, 8), k2)), c(O(82, 118, 11), C.ink), c(O(118, 118, 11), C.ink), c(R(90, 78, 20, 7, 3), C.gray)], [200, 176]);
  S("mic", "مايكروفون", "Microphone", "hobby", "غناء بودكاست صوت محتوى podcast sing", "luxe,editorial,bold", () => [ro(26, 100, 100, c(L2(82, 88, 118, 88, 110, 190, 90, 190), C.ink), p(L2(88, 92, 96, 92, 97, 186, 93, 186), "#fff", 'opacity=".25"'), c(O(100, 54, 38), C.gray), gr(O(100, 54, 38), "#4d566b", 8, 0.8, 1.6), c(R(66, 78, 68, 14, 5), C.mus), c(R(94, 112, 12, 18, 4), C.red))]);
  S("clapper", "كلاكيت", "Film clapper", "hobby", "سينما فلم تصوير محتوى movie film", "editorial,bold,magazine", () => [c(R(22, 78, 156, 100, 6), C.ink), ln("M34 118H166M34 146H166M96 146V170", "#fff", 2.5, 'opacity=".5"'), c(R(22, 74, 156, 24, 3), C.white), sp(R(22, 74, 156, 24, 3), C.ink, 26, 35, 1), ro(-13, 24, 74, c(R(22, 48, 156, 24, 3), C.white), sp(R(22, 48, 156, 24, 3), C.ink, 26, -35, 1)), c(O(32, 74, 6), C.gray), c(L2(120, 108, 120, 140, 148, 124), C.red)]);
  S("football", "كرة قدم", "Football", "hobby", "طوبة كرة قدم رياضة فريق soccer", "bold,student", () => [c(O(100, 100, 82), C.white), clip(O(100, 100, 82), c(star(100, 100, 30, 24.3, 5), C.ink), [0, 72, 144, 216, 288].map((a) => g(`rotate(${a} 100 100)`, ln("M100 70V44", C.ink, 4), c(L2(100, 44, 126, 28, 122, 6, 78, 6, 74, 28), C.ink), ln("M126 28L150 46", C.ink, 4))), ht("M100 18A82 82 0 0 1 100 182A110 110 0 0 0 100 18z", C.navy, 6, 0.3))]);
  S("yarn", "خيوط وحياكة", "Yarn and needles", "hobby", "حياكة كروشيه خيوط اعمال يدوية crochet craft", "coquette,pastel,kraft", () => [ro(38, 100, 100, c(R(96, 2, 7, 150, 3), C.kraft), c(O(99.5, 4, 8), C.red)), ro(-34, 100, 100, c(R(96, 2, 7, 150, 3), C.kraft), c(O(99.5, 4, 8), C.red)), c(O(100, 116, 62), C.lilac), clip(O(100, 116, 62), [0, 12, 24, 36, 48].map((i) => ln(`M${34 + i} 90C${70 + i} ${60 + i} ${130 + i} ${80 + i} ${170} ${130 + i}`, "#8b74c4", 3)), [0, 14, 28, 42].map((i) => ln(`M${44 + i * 1.6} 180C${50 + i} 140 ${90 + i} 100 ${150 + i} 80`, "#e2d8f8", 3.5))), ln("M150 152C190 160 184 188 150 184S96 186 84 192", "#8b74c4", 4)]);
  S("chess", "حصان شطرنج", "Chess knight", "hobby", "شطرنج ذكاء تخطيط strategy", "editorial,luxe,vintage", () => [c("M62 158C62 116 92 108 88 88C76 96 60 102 50 92C44 84 52 72 66 62C76 40 92 30 100 14L112 34C150 44 154 104 142 158z", C.ink), ht("M112 34C150 44 154 104 142 158H112C124 110 124 70 112 34z", "#fff", 5, 0.2), p(O(92, 56, 5), C.white), ln("M118 44C138 62 140 100 134 136", "#fff", 3, 'opacity=".45"'), c(R(52, 156, 96, 14, 4), C.gold), c(R(42, 168, 116, 16, 5), C.ink)]);
  S("gardening", "مرشة زرع", "Watering can", "hobby", "حديقة زراعة سقي ورد garden", "pastel,vintage", () => [ln("M84 66C70 20 150 14 150 74", C.forest, 9), c("M66 66H152L160 170H58z", C.mint), ht("M112 66H152L160 170H112z", C.forest, 6, 0.3), c("M68 120L26 62L14 70L62 156z", C.mint), g("rotate(-36 24 62)", c(R(6, 48, 36, 14, 4), C.green)), ln("M12 88V106M24 94V118M36 88V104", C.sky, 5), petals(110, 118, 22, 8, 7, C.white), c(O(110, 118, 8), C.mus)]);
  S("kaaba", "الكعبة المشرفة", "The Kaaba", "faith", "حج عمرة مكة كعبة بيت الله hajj umrah makkah", "luxe,minimal,vintage", () => [c(O(100, 172, 88, 14), "#e8e2d4"), c(L2(40, 46, 112, 30, 112, 176, 40, 164), "#1a1a22"), c(L2(112, 30, 164, 48, 164, 162, 112, 176), "#2a2a36"), c(L2(40, 72, 112, 60, 112, 76, 40, 87), C.gold), c(L2(112, 60, 164, 73, 164, 88, 112, 76), "#c08a2a"), ln("M44 80L108 69M116 69L160 81", "#7a5310", 2, 'stroke-dasharray="7 4"'), c(L2(76, 112, 98, 109, 98, 173, 76, 170), C.gold), ln("M87 111V171", "#7a5310", 2)]);
  S("mosque", "قبة ومئذنة", "Dome and minaret", "faith", "جامع مسجد صلاة روحانيات mosque prayer", "luxe,pastel,vintage", () => [c(R(148, 62, 22, 120), C.cream), c("M144 62C144 40 159 34 159 18C159 34 174 40 174 62z", "#2f8f95"), c(R(143, 92, 32, 9, 2), C.gold), c(R(22, 112, 122, 70), C.cream), sh(R(100, 112, 44, 70)), c("M36 112C22 66 72 60 83 28C94 60 144 66 130 112z", "#2f8f95"), sp("M36 112C22 66 72 60 83 28C94 60 144 66 130 112z", "#fff", 12, 45, 0.14), c(R(30, 106, 106, 10, 2), C.gold), ln("M83 28V16", C.gold, 3.5), c("M70 182V148C70 134 83 130 83 124C83 130 96 134 96 148V182z", C.navy), [40, 114].map((x) => c(`M${x - 8} 164V146C${x - 8} 138 ${x} 136 ${x} 132C${x} 136 ${x + 8} 138 ${x + 8} 146V164z`, C.navy))]);
  S("prayerrug", "سجادة صلاة", "Prayer rug", "faith", "صلاة سجادة عبادة خشوع prayer", "luxe,vintage", () => [Array.from({ length: 15 }, (_, i) => ln(`M${46 + i * 8} 8v10M${46 + i * 8} 220v10`, C.gold, 2.5)), c(R(40, 16, 120, 206, 2), "#8f2436"), c(R(50, 26, 100, 186), C.gold), c(R(56, 32, 88, 174), "#1f5a52"), gg(R(56, 32, 88, 174), "#fff", 12, 45, 0.08), c("M66 200V96C66 72 100 66 100 44C100 66 134 72 134 96V200z", "#b53248"), ln("M74 192V100C74 82 100 74 100 60C100 74 126 82 126 100V192", C.gold, 2.5), ln("M100 66V92", C.gold, 2), c("M92 92h16l6 14q-14 16 -28 0z", C.gold), petals(100, 158, 20, 8, 5, C.sand, p), p(O(100, 158, 6), "#8f2436")], [200, 238]);
  S("misbaha", "مسبحة", "Prayer beads", "faith", "مسبحة سبحة ذكر تسبيح beads", "luxe,vintage,kraft", () => [ln(O(100, 78, 62, 56), C.brown, 2), Array.from({ length: 26 }, (_, i) => {
    const a = (i + 0.5) / 26 * Math.PI * 2 + Math.PI / 2;
    return c(O(Math.round(100 + 62 * Math.cos(a)), Math.round(78 + 56 * Math.sin(a)), 8), i % 9 === 8 ? C.gold : "#2f8f95");
  }), c(R(94, 128, 12, 24, 5), C.gold), ln("M100 152V160", C.brown, 3), c("M92 160H108L114 192H86z", "#1f6a70"), ln("M94 168V190M100 168V191M106 168V190", "#8fd0d4", 1.6)]);
  S("mushaf", "مصحف على رحلة", "Book of faith on stand", "faith", "قران ختمة حفظ تلاوة رحلة quran", "luxe,vintage", () => [c(L2(58, 184, 74, 184, 150, 108, 134, 104), C.brown), c(L2(142, 184, 126, 184, 50, 108, 66, 104), "#a4622f"), c("M100 104L24 78V34L100 58z", "#1f5a45"), c("M100 104L176 78V34L100 58z", "#2b7259"), c("M100 98L30 74V36C60 34 88 44 100 58z", C.cream), c("M100 98L170 74V36C140 34 112 44 100 58z", "#fff8e6"), ln("M38 44C62 44 82 52 93 62V88L38 69zM162 44C138 44 118 52 107 62V88L162 69z", C.gold, 2.5), petals(100, 128, 0, 1, 0, C.gold, p)]);
  S("crescent", "هلال ونجمة رمضان", "Ramadan crescent", "faith", "رمضان هلال عيد صيام eid", "luxe,pastel", () => [ln("M100 4V30M46 4V92M154 4V70", C.gold, 2), c("M118 30A72 72 0 1 0 168 142A58 58 0 0 1 118 30z", C.gold), ht("M58 60A72 72 0 0 0 168 142A66 66 0 0 1 58 60z", "#5b3600", 6, 0.3), c(star(150, 88, 21), C.mus), c(star(46, 100, 12), C.butter), c("M142 100", C.gold)]);
  S("sun", "شمس مشرقة", "Smiling sun", "nature", "شمس صباح امل تفاؤل صيف morning hope", "pastel,bold,vintage", () => [Array.from({ length: 12 }, (_, i) => g(`rotate(${i * 30} 100 100)`, c(i % 2 ? L2(92, 42, 108, 42, 100, 8) : "M92 42C82 26 112 24 102 8C122 20 116 32 108 42z", i % 2 ? C.mus : C.coral))), c(O(100, 100, 54), C.mus), ht("M100 46A54 54 0 0 1 100 154A74 74 0 0 0 100 46z", "#9a5d00", 6, 0.3), p(O(82, 94, 5) + O(118, 94, 5), C.ink), ln("M82 114q18 16 36 0", C.ink, 5), p(O(70, 108, 8, 5) + O(130, 108, 8, 5), C.coral, 'opacity=".7"')]);
  S("wave", "موجة بحر", "Sea wave", "nature", "بحر موج صيف راحة sea", "pastel,vintage,bold", () => [c("M10 170C10 96 54 34 118 34C166 34 186 70 176 96C168 76 144 70 128 82C108 96 120 128 148 128C164 128 176 124 190 116V170z", C.blue), sp("M10 170C10 96 54 34 118 34C150 34 166 50 172 66C140 50 100 60 96 100C92 140 130 160 190 150V170z", C.sky, 13, 120, 0.7), c("M118 34C166 34 186 70 176 96C168 76 144 70 128 82C122 66 136 60 128 54C116 58 108 48 96 38z", C.white), c("M10 156C40 144 58 168 88 158S150 168 190 152V182H10z", C.sky), [[150, 28], [172, 46], [186, 70]].map(([x, y]) => c(O(x, y, 5), C.white))]);
  S("mountain", "جبال كردستان", "Mountains", "nature", "جبل طبيعة شمال اربيل دهوك هايكنق hike", "minimal,vintage,editorial", () => [c(O(146, 52, 24), C.coral), c(L2(130, 60, 194, 172, 66, 172), "#6f86b8"), c(L2(76, 28, 156, 172, 4, 172), C.navy), c(L2(76, 28, 98, 68, 86, 62, 76, 76, 66, 62, 53, 70), C.white), c(L2(130, 60, 142, 82, 132, 78, 124, 86, 119, 79), C.white), sh(L2(76, 28, 156, 172, 84, 172), "#fff", 0.1), c("M4 172C40 146 80 170 120 156S176 158 194 172z", C.green)], [200, 184]);
  S("sunflower", "زهرة عباد الشمس", "Sunflower", "nature", "ورد عباد الشمس تفاؤل flower", "vintage,pastel,kraft", () => [ln("M100 100V214", C.forest, 9), leaf(100, 176, 52, 20, 58, C.green), leaf(100, 192, 52, 20, -58, C.green), petals(100, 84, 82, 14, 13, C.mus), petals(100, 84, 66, 14, 11, C.butter), c(O(100, 84, 31), C.brown), ht(O(100, 84, 31), "#1e0c02", 6, 0.7), p(O(100, 84, 13), "#3b2010")], [200, 218]);
  S("rainbow", "قوس قزح", "Rainbow", "nature", "قوس قزح فرح الوان امل joy", "pastel,coquette", () => [[[84, C.red], [68, C.mus], [52, C.mint], [36, C.sky], [20, C.lilac]].map(([r, k2]) => c(`M${100 - r} 128a${r} ${r} 0 0 1 ${2 * r} 0z`, k2)), c("M94 128a6 6 0 0 1 12 0z", C.white), [22, 178].map((x) => [c(O(x - 6, 130, 18), C.white), c(O(x + 10, 124, 19), C.white), c(O(x + 2, 138, 22, 13), C.white)])], [200, 160]);
  S("tree", "شجرة الأهداف", "Growing tree", "nature", "شجرة نمو صبر زرع grow", "kraft,vintage,pastel", () => [c("M90 184C94 150 92 124 72 104L80 98L98 114L112 92L120 98C110 122 108 150 114 184z", C.brown), [[62, 82, 34, C.green], [138, 82, 34, C.forest], [100, 50, 40, "#57ab79"], [76, 58, 24, C.mint], [126, 54, 22, C.green]].map(([x, y, r, k2]) => c(O(x, y, r, r * 0.9), k2)), [[60, 80], [92, 40], [130, 84], [116, 62], [82, 92]].map(([x, y]) => c(heart(x, y, 9), C.red)), c("M50 184C80 172 130 172 154 184z", C.green)]);
  var goals_default = A;

  // src/library/decor.js
  var A2 = [];
  var S2 = (id, ar, en, kw, st, art, size = [200, 200], cat = "decor") => A2.push({ id, ar, en, cat, kw, st, art, w: size[0], h: size[1] });
  var W2 = (...a) => S2(...a.slice(0, 6), a[6] || [260, 56], "tape");
  var N = (...a) => S2(...a.slice(0, 6), a[6] || [200, 200], "paper");
  var bow = (k2, k22, k3, tex) => {
    const l = "M100 82C70 30 10 24 16 66C20 104 72 104 100 92z", r = "M100 82C130 30 190 24 184 66C180 104 128 104 100 92z", tl = "M94 88C84 120 66 146 44 176L72 168L86 188C96 150 104 120 104 90z", tr = "M106 88C116 120 134 146 156 176L128 168L114 188C104 150 96 120 96 90z";
    return [c(tl, k22), c(tr, k22), c(l, k2), c(r, k2), tex ? [tl, tr, l, r].map(tex) : "", p("M94 80C76 56 40 50 40 66C42 82 74 86 94 86z", k3), p("M106 80C124 56 160 50 160 66C158 82 126 86 106 86z", k3), c(R(86, 70, 28, 30, 9), k2), tex ? tex(R(86, 70, 28, 30, 9)) : "", ln("M94 74q-3 12 0 22M106 74q3 12 0 22", k3, 2)];
  };
  S2("bow-satin", "فيونكة ساتان", "Satin bow", "شريطة فيونكة وردي bow ribbon", "coquette,pastel", () => bow(C.pink, "#e97fa2", "#d95f86"));
  S2("bow-gingham", "فيونكة كاروهات", "Gingham bow", "شريطة مربعات احمر bow check", "vintage,coquette", () => bow("#fff6f2", "#fdeae4", "#d98b7e", (d) => gg(d, C.red, 13, 45, 0.85)));
  S2("bow-velvet", "فيونكة مخمل", "Velvet bow", "شريطة اسود فخم luxe bow", "luxe,editorial", () => bow("#2a2440", "#1c1830", "#0f0c1d", (d) => ht(d, "#fff", 4, 0.1)));
  S2("banner", "شريط عنوان", "Ribbon banner", "شريط عنوان banner title", "vintage,student,luxe", () => [c(L2(4, 34, 52, 34, 52, 82, 4, 82, 20, 58), "#b92f1b"), c(L2(256, 34, 208, 34, 208, 82, 256, 82, 240, 58), "#b92f1b"), p(L2(34, 66, 52, 66, 52, 82), "#6d1508"), p(L2(226, 66, 208, 66, 208, 82), "#6d1508"), c(R(34, 16, 192, 50), C.red), ln("M42 22H218M42 60H218", "#fff", 1.6, 'opacity=".7" stroke-dasharray="6 4"')], [260, 90]);
  S2("rosette", "وردة شريط", "Ribbon rosette", "وسام شريط جائزة rosette prize", "vintage,student", () => [c(L2(72, 110, 60, 192, 84, 178, 98, 194, 100, 118), C.blue), c(L2(128, 110, 140, 192, 116, 178, 102, 194, 100, 118), "#234c94"), c(scallop(100, 82, 66, 22), C.blue), Array.from({ length: 22 }, (_, i) => g(`rotate(${i * 360 / 22} 100 82)`, ln("M100 50V14", "#ffffff66", 2))), c(O(100, 82, 40), C.white), ln(O(100, 82, 33), C.mus, 3), c(star(100, 82, 21), C.mus)]);
  S2("daisy", "زهرة أقحوان", "Daisy", "ورد وردة ابيض flower", "pastel,coquette,kraft", () => [petals(100, 100, 90, 12, 15, "#fbfbff"), petals(100, 100, 74, 12, 11, C.white), c(O(100, 100, 28), C.mus), ht(O(100, 100, 28), "#9a5d00", 5, 0.6)]);
  S2("rose", "جوري", "Red rose", "ورد جوري احمر حب rose", "coquette,vintage,luxe", () => [ln("M100 100C104 140 98 170 100 196", C.forest, 7), leaf(100, 168, 52, 20, 56, C.green), leaf(100, 150, 48, 18, -56, C.forest), c("M100 14C146 6 170 50 156 84C144 118 118 126 100 126C82 126 56 118 44 84C30 50 54 6 100 14z", C.red), c("M52 50C74 34 80 82 100 124C70 124 44 100 52 50z", "#c93721"), c("M148 50C126 34 120 82 100 124C130 124 156 100 148 50z", "#d63c25"), c("M72 34C98 18 136 32 128 60C120 88 78 88 72 60C70 48 70 42 72 34z", "#f0593f"), ln("M84 48C96 34 122 42 114 58C106 70 90 66 94 56C98 50 106 52 104 58", "#8d1a0a", 3.5)]);
  S2("tulips", "باقة تيوليب", "Tulip bouquet", "باقة ورد تيوليب هدية bouquet", "coquette,pastel", () => [[[-22, C.pink], [22, C.mus], [0, C.red]].map(([a, k2]) => g(`rotate(${a} 100 190)`, ln("M100 180V70", C.green, 6), leaf(100, 150, 56, 13, a / 2 + 14, C.forest), c("M100 74C70 74 74 34 78 18L90 34L100 12L110 34L122 18C126 34 130 74 100 74z", k2), sh("M100 74C130 74 126 34 122 18L110 34L100 12z", "#000", 0.08))), c(L2(54, 112, 100, 128, 146, 112, 112, 196, 88, 196), C.kraft), sp(L2(54, 112, 100, 128, 146, 112, 112, 196, 88, 196), "#a97a45", 10, 80, 0.35), c(R(82, 150, 36, 10, 3), C.white)]);
  S2("lavender", "خزامى", "Lavender sprig", "لافندر خزامى بنفسجي هدوء lavender", "pastel,vintage,minimal", () => [[-16, 14, 0].map((a, j) => g(`rotate(${a} 60 200)`, ln("M60 196V40", C.green, 3), Array.from({ length: 9 }, (_, i) => [c(O(52 - i % 2, 26 + i * 11, 7, 5), j ? C.lilac : "#a58be0"), c(O(68 + i % 2, 26 + i * 11, 7, 5), j ? "#a58be0" : C.lilac)]), c(O(60, 18, 5, 8), "#a58be0"))), c(R(44, 158, 32, 9, 3), C.kraft)], [120, 204]);
  S2("poppy", "شقائق النعمان", "Poppy", "ورد شقائق ربيع poppy", "vintage,kraft,bold", () => [ln("M80 90C84 140 74 170 82 200", C.forest, 4), c("M76 150C60 140 50 150 42 138C48 156 60 162 78 160z", C.green), c("M80 16C116 4 150 36 138 72C130 100 104 98 80 94C56 98 30 100 22 72C10 36 44 4 80 16z", C.coral), c("M80 48C104 40 128 60 118 82C108 100 52 100 42 82C32 60 56 40 80 48z", C.red), c(O(80, 72, 15), C.ink), [0, 45, 90, 135, 180, 225, 270, 315].map((a) => g(`rotate(${a} 80 72)`, ln("M80 54V46", C.ink, 2.4), p(O(80, 45, 2.6), C.ink)))], [160, 204]);
  S2("jasmine", "غصن رازقي", "Razqi jasmine branch", "رازقي ياسمين فل عطر jasmine", "coquette,luxe,minimal", () => [ln("M14 120C70 110 130 80 206 26", C.forest, 4), leaf(50, 114, 44, 15, 24, C.green), leaf(92, 100, 46, 16, 138, C.forest), leaf(134, 78, 46, 16, 20, C.green), leaf(172, 52, 40, 14, 130, C.forest), [[64, 78, 21], [118, 58, 24], [100, 124, 18], [168, 88, 20]].map(([x, y, r]) => [petals(x, y, r, 5, r * 0.34, C.white), p(O(x, y, r * 0.2), C.butter)]), c(O(200, 30, 7, 10), C.white)], [220, 150]);
  S2("eucalyptus", "غصن يوكالبتوس", "Eucalyptus", "غصن ورق اخضر leaves branch", "minimal,kraft,editorial", () => [ln("M56 210C60 150 46 90 64 12", "#6f8f80", 3.5), Array.from({ length: 7 }, (_, i) => [g(`rotate(${-28} 36 ${40 + i * 24})`, c(O(36, 40 + i * 24, 18, 14), i % 2 ? "#8fb8a5" : "#a9cbbb")), g(`rotate(28 80 ${30 + i * 24})`, c(O(80, 30 + i * 24, 18, 14), i % 2 ? "#a9cbbb" : "#7ba893"))]), c(O(64, 14, 9, 12), "#a9cbbb")], [116, 214]);
  S2("fern", "ورقة سرخس", "Fern leaf", "ورق نبات سرخس leaf", "vintage,kraft", () => [ln("M50 206V16", C.forest, 3.5), Array.from({ length: 11 }, (_, i) => {
    const l = 14 + i * 3.4;
    return [leaf(50, 24 + i * 15, l, 6, -62, i % 2 ? C.green : C.forest, "#ffffff33"), leaf(50, 24 + i * 15, l, 6, 62, i % 2 ? C.forest : C.green, "#ffffff33")];
  })], [100, 210]);
  S2("star-gold", "نجمة ذهبية", "Gold star", "نجمة ذهب نجاح star", "luxe,student,bold", () => [c(star(100, 106, 96, 44), C.mus), [0, 72, 144, 216, 288].map((a) => g(`rotate(${a} 100 106)`, p(L2(100, 106, 100, 10, 125.8, 70.4), "#b87408", 'opacity=".45"')))]);
  S2("stars-garland", "زينة نجوم", "Star garland", "نجوم زينة حبل garland", "pastel,coquette", () => [ln("M4 14C70 70 190 70 256 14", C.gray, 2.5), [[34, 36, C.mus], [82, 54, C.pink], [130, 62, C.sky], [178, 54, C.mint], [226, 36, C.coral]].map(([x, y, k2], i) => ro(i % 2 ? 12 : -10, x, y, c(star(x, y + 18, 24), k2)))], [260, 116]);
  S2("sparkles", "بريق", "Sparkles", "لمعة بريق نجوم sparkle shine", "luxe,coquette,pastel", () => [c(star(82, 96, 78, 17, 4), C.mus), c(star(158, 44, 38, 9, 4), C.butter), c(star(160, 150, 28, 7, 4), C.mus), p(star(82, 96, 34, 8, 4), "#fff", 'opacity=".55"')]);
  S2("heart-stitched", "قلب مخيّط", "Stitched heart", "قلب حب خياطة heart", "kraft,coquette,vintage", () => [c(heart(100, 98, 88), C.red), ln(heart(100, 97, 74), "#fff", 3.4, 'stroke-dasharray="10 7"'), ro(-8, 126, 82, c(R(110, 66, 34, 30, 3), C.butter), gg(R(110, 66, 34, 30, 3), C.blue, 9, 0, 0.7), ln("M114 62v8M126 62v8M138 62v8M114 92v8M126 92v8M138 92v8", C.ink, 2.4))]);
  S2("heart-doily", "قلب دانتيل", "Lace heart", "قلب دانتيل ابيض lace doily", "coquette,vintage", () => {
    const n = 26, pts = Array.from({ length: n }, (_, i) => {
      const t3 = i / n * Math.PI * 2;
      return [100 + 4.9 * 16 * Math.sin(t3) ** 3, 96 - 4.9 * (13 * Math.cos(t3) - 5 * Math.cos(2 * t3) - 2 * Math.cos(3 * t3) - Math.cos(4 * t3))];
    });
    return [pts.map(([x, y]) => c(O(+x.toFixed(1), +y.toFixed(1), 13), C.white)), pts.map(([x, y]) => p(O(+x.toFixed(1), +y.toFixed(1), 4.4), C.blush)), c(heart(100, 100, 84), C.white), c(heart(100, 98, 66), C.pink), ln(heart(100, 98, 56), "#fff", 2.5, 'stroke-dasharray="3 6"')];
  });
  S2("hearts-trio", "ثلاث قلوب", "Three hearts", "قلوب حب عائلة hearts", "coquette,pastel", () => [ro(-14, 60, 80, c(heart(58, 80, 46), C.pink), gg(heart(58, 80, 46), "#fff", 14, 45, 0.6)), ro(12, 140, 70, c(heart(144, 66, 42), C.red), ht(heart(144, 66, 42), "#4a0b00", 5, 0.25)), c(heart(108, 146, 40), C.lilac), sp(heart(108, 146, 40), "#fff", 10, 45, 0.5)]);
  var fly = (a, b2, d) => [[1, -1].map((s) => g(`translate(100 100) scale(${s} 1)`, c("M4 -8C24 -78 92 -92 90 -50C88 -10 40 6 6 4z", a), c("M4 4C40 0 78 20 66 56C56 86 14 56 4 14z", b2), p("M20 -20C36 -58 74 -68 74 -46C72 -22 44 -8 20 -10z", d, 'opacity=".55"'), p(O(76, -58, 5) + O(68, -70, 4) + O(52, 50, 5), "#fff"), ht("M4 -8C24 -78 92 -92 90 -50C88 -10 40 6 6 4z", C.ink, 6, 0.16))), c(O(100, 104, 6, 36), C.ink), ln("M98 70C92 50 84 44 78 42M102 70C108 50 116 44 122 42", C.ink, 3)];
  S2("butterfly-blue", "فراشة زرقاء", "Blue butterfly", "فراشة تغيير بداية butterfly", "pastel,vintage,minimal", () => fly(C.sky, C.blue, C.navy));
  S2("butterfly-monarch", "فراشة ملكية", "Monarch butterfly", "فراشة برتقالي butterfly", "vintage,kraft", () => fly("#f08a2c", C.mus, C.ink));
  S2("dove", "حمامة ورقية", "Paper dove", "حمامة سلام طير bird peace", "minimal,pastel,luxe", () => [c("M10 118C44 112 58 92 84 86C110 78 138 82 156 64C164 52 184 52 186 68L200 74L184 80C180 120 142 146 96 142C64 142 40 130 10 118z", C.white), c("M84 92C70 60 78 28 108 8C112 40 144 54 140 92C124 108 100 106 84 92z", "#e6edf7"), ln("M96 84C92 62 98 42 106 28M110 88C110 68 114 56 118 48", "#b3c2d9", 3), p(O(172, 66, 3.2), C.ink), leaf(200, 78, 26, 9, 100, C.green)], [230, 156]);
  S2("paperclip", "مشبك ورق", "Paper clip", "مشبك كلبس clip", "editorial,student,minimal", () => {
    const d = "M58 60V138a18 18 0 0 1 -36 0V42a26 26 0 0 1 52 0V146a34 34 0 0 1 -34 34";
    return [ln(d, "#140d2b", 9, 'opacity=".2" transform="translate(2 3)"'), ln(d, "#5f6d88", 9), ln(d, "#c8d1e0", 5)];
  }, [96, 190]);
  S2("binderclip", "كلبس أسود", "Binder clip", "كلبس مشبك اسود binder", "editorial,student", () => [ln("M58 84C44 60 42 20 60 12H80C98 20 96 60 82 84", "#7f8aa0", 6), c(L2(34, 78, 106, 78, 132, 142, 8, 142), C.ink), p(L2(40, 84, 100, 84, 104, 94, 36, 94), "#fff", 'opacity=".22"'), c(R(4, 134, 132, 13, 5), "#0f1326")], [140, 152]);
  S2("clothespin", "ملقط خشب", "Clothespin", "ملقط خشب قراصة صور peg", "kraft,vintage", () => [c("M10 8H30V96L26 178H14L10 96z", "#dcae74"), c("M34 8H54V96L50 178H38L34 96z", "#c8965a"), ln("M16 18V90M48 18V90", "#a3703a", 1.6, 'opacity=".6"'), c(R(4, 76, 56, 14, 4), C.gray), ln("M10 83h44", "#5f6d88", 3)], [64, 186]);
  S2("pushpin", "دبوس لوحة", "Push pin", "دبوس تثبيت فلين pin", "corkboard,bold,student", () => [ln("M58 78L40 116", "#8f98aa", 4), p(O(44, 116, 12, 3), "#140d2b", 'opacity=".25"'), g("rotate(24 60 50)", c(R(48, 28, 24, 40, 4), "#c93721"), c(O(60, 70, 26, 9), C.red), c(O(60, 26, 21, 9), C.red), p(R(52, 32, 6, 32, 3), "#fff", 'opacity=".5"'))], [110, 126]);
  S2("pearl-pin", "دبوس لؤلؤة", "Pearl pin", "دبوس لولو pearl pin", "coquette,luxe", () => [ln("M50 50L88 150", "#aab3c4", 4), c(O(46, 44, 34), "#f7f1f4"), p(O(46, 52, 28, 22), "#e3d0dc", 'opacity=".7"'), p(O(36, 32, 11, 8), "#fff")], [110, 158]);
  S2("pearls", "خيط لؤلؤ", "String of pearls", "لولو عقد pearls", "coquette,luxe", () => Array.from({ length: 17 }, (_, i) => {
    const x = 14 + i * 14.6, y = +(20 + 44 * Math.sin(i / 16 * Math.PI)).toFixed(1);
    return [c(O(+x.toFixed(1), y, 9), "#f9f3f5"), p(O(+(x - 2.6).toFixed(1), y - 3, 3), "#fff"), p(O(+x.toFixed(1), y + 3, 6, 4), "#dcc7d3", 'opacity=".5"')];
  }), [262, 82]);
  S2("button-trio", "أزرار خياطة", "Sewing buttons", "دكم ازرار خياطة buttons", "vintage,kraft,coquette", () => [[62, 70, 50, C.blue], [146, 58, 36, C.mus], [126, 140, 44, C.coral]].map(([x, y, r, k2]) => [c(O(x, y, r), k2), ln(O(x, y, r * 0.76), "#00000033", 3), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b2]) => p(O(x + a * r * 0.2, y + b2 * r * 0.2, r * 0.1), C.ink)), ln(`M${x - r * 0.2} ${y - r * 0.2}L${x + r * 0.2} ${y + r * 0.2}M${x + r * 0.2} ${y - r * 0.2}L${x - r * 0.2} ${y + r * 0.2}`, C.white, r * 0.08)]));
  S2("waxseal", "ختم شمع", "Wax seal", "ختم شمع احمر رسالة seal", "vintage,luxe", () => [c("M100 12C124 6 136 24 156 30C182 40 176 66 188 90C196 116 176 128 168 150C158 176 130 172 108 188C86 194 72 176 48 172C22 164 26 136 14 112C6 88 24 74 30 52C38 26 74 22 100 12z", "#a3192b"), c(O(100, 100, 62), "#8a1222"), ln(O(100, 100, 56), "#c43a4c", 3), c(star(100, 100, 40, 17, 8), "#b7273a"), p(O(100, 100, 9), "#7a0e1c"), p("M42 58C52 42 66 34 82 30", "none", 'stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"')]);
  S2("crown", "تاج مرسوم", "Doodle crown", "تاج ملكة ملك crown queen", "coquette,luxe,bold", () => [c("M24 116L12 34L62 74L100 14L138 74L188 34L176 116z", C.mus), ln("M34 104L26 58L64 88L100 38L136 88L174 58L166 104z", "#b87408", 3), c(R(22, 112, 156, 20, 6), C.gold), [[12, 32], [100, 14], [188, 32]].map(([x, y]) => c(O(x, y, 9), C.red)), [50, 100, 150].map((x, i) => c(O(x, 122, 6), i === 1 ? C.red : C.sky))], [200, 142]);
  S2("washi-corner", "زوايا ألبوم", "Photo corners", "زاوية صورة البوم corner", "vintage,editorial,kraft", () => [c(L2(10, 10, 110, 10, 10, 110), C.ink), p(L2(22, 22, 78, 22, 22, 78), C.gold), c(L2(190, 190, 90, 190, 190, 90), C.ink), p(L2(178, 178, 122, 178, 178, 122), C.gold)]);
  S2("lace", "شريط دانتيل", "Lace strip", "دانتيل ابيض شريط lace", "coquette,vintage", () => [Array.from({ length: 13 }, (_, i) => [c(O(20 + i * 18.4, 40, 13), C.white), p(O(20 + i * 18.4, 42, 5), "#f4b9cb")]), c(R(6, 10, 248, 30), C.white), Array.from({ length: 16 }, (_, i) => p(heart(16 + i * 15.2, 25, 4.4), "#f4b9cb"))], [260, 58], "tape");
  var D = (id, ar, en, kw, art, size) => S2(id, ar, en, kw, "editorial,student,bold,minimal", art, size, "doodle");
  D("arrow-loop", "سهم ملتف", "Loop arrow", "سهم اتجاه arrow", () => [ln("M12 96C60 20 126 20 118 66C112 100 74 92 86 62C100 26 160 40 194 86", C.ink, 7), ln("M164 88L196 90L192 58", C.ink, 7)], [208, 108]);
  D("arrow-brush", "سهم فرشاة", "Brush arrow", "سهم احمر arrow", () => [c("M8 62C60 40 110 38 150 44L142 14L206 56L146 96L150 70C104 64 58 68 14 86z", C.red)], [214, 106]);
  D("arrow-dashed", "سهم مسار", "Dashed path arrow", "مسار طريق خطوات path", () => [ln("M12 18C16 96 110 20 122 88C128 130 172 118 188 82", C.blue, 6, 'stroke-dasharray="4 14"'), ln("M168 88L190 78L196 104", C.blue, 6), c(O(14, 16, 9), C.red)], [208, 134]);
  D("check", "علامة صح", "Check mark", "صح تم انجاز done check", () => [c("M10 78C24 62 32 62 44 86C70 40 102 16 146 6C104 44 74 88 54 134C42 136 36 134 32 124C26 106 20 92 10 78z", C.green)], [154, 142]);
  D("scribble-circle", "دائرة تحديد", "Highlight circle", "دائرة تحديد مهم circle", () => [ln("M200 34C150 2 40 6 16 56C0 104 90 126 156 112C224 96 236 44 180 22C146 10 100 12 70 22", C.red, 6)], [226, 126]);
  D("underline", "خط تحت الكلمة", "Double underline", "خط تاكيد underline", () => [ln("M8 14C80 4 160 6 232 12C160 14 90 18 40 28C100 24 150 24 198 30", C.mus, 8)], [240, 40]);
  D("highlight", "مسحة هايلايت", "Marker swash", "هايلايت ماركر تعليم highlighter", () => [p("M10 16L244 8L250 26L238 28L252 40L240 44L14 54L4 42L16 38L2 28z", C.butter)], [256, 60]);
  D("burst", "أشعة فرح", "Joy burst", "اشعة فرح مفاجأة burst", () => [0, 30, 60, 90, 120, 150, 180].map((a, i) => g(`rotate(${a - 90} 100 104)`, c(R(97, i % 2 ? 26 : 8, 7, i % 2 ? 38 : 54, 3.5), [C.red, C.mus, C.blue][i % 3]))), [200, 116]);
  D("squiggle", "خط متموج", "Squiggle", "خط موج squiggle", () => [ln("M12 40C30 4 46 4 60 34S92 64 108 34S140 4 156 34S190 60 206 26", C.coral, 10)], [218, 62]);
  D("cloud", "غيمة", "Cloud", "غيمة سماء حلم cloud", () => [c("M44 104C8 104 6 60 40 56C44 16 104 8 116 44C152 30 178 60 160 84C172 100 150 106 142 104z", C.white), ln("M56 72C60 62 72 60 78 66", C.sky, 4)], [180, 112]);
  D("bubble", "فقاعة كلام", "Speech bubble", "كلام حوار فقاعة speech", () => [c("M24 10H176q14 0 14 14V92q0 14 -14 14H92L56 140L62 106H24q-14 0 -14 -14V24q0 -14 14 -14z", C.white), ln("M34 24H166", C.sky, 0.1)], [200, 146]);
  D("bolt", "صاعقة طاقة", "Lightning bolt", "طاقة برق حماس energy", () => [c(L2(74, 6, 14, 104, 56, 104, 38, 190, 116, 76, 70, 76, 100, 6), C.mus), sh(L2(100, 6, 70, 76, 116, 76, 38, 190, 60, 100, 84, 6), "#9a5d00", 0.25)], [130, 196]);
  D("smile", "وجه مبتسم", "Smiley", "ابتسامة فرح سعادة smile", () => [c("M80 8C126 4 154 40 152 82C150 128 116 154 78 152C34 150 6 118 8 76C10 36 40 10 80 8z", C.mus), p(O(58, 62, 7, 11) + O(102, 62, 7, 11), C.ink), ln("M44 92C56 122 104 122 116 92", C.ink, 7)], [160, 160]);
  var ends = (seed) => torn(6, 6, 248, 44, seed, "rl", 4);
  W2("tape-gingham", "واشي كاروهات", "Gingham washi", "شريط لاصق مربعات tape", "coquette,vintage", () => [p(ends(3), "#fff3f0", 'opacity=".94"'), gg(ends(3), C.red, 15, 0, 0.8)]);
  W2("tape-dots", "واشي منقط", "Dotted washi", "شريط لاصق نقاط tape", "pastel,student", () => [p(ends(5), C.mint, 'opacity=".95"'), ht(ends(5), "#fff", 15, 0.95, 0.27)]);
  W2("tape-stripes", "واشي مخطط", "Striped washi", "شريط لاصق خطوط tape", "bold,student", () => [p(ends(7), C.butter, 'opacity=".95"'), sp(ends(7), C.mus, 17, 45, 0.9)]);
  W2("tape-floral", "واشي ورود", "Floral washi", "شريط لاصق ورد tape", "coquette,pastel", () => [p(ends(9), C.blush, 'opacity=".95"'), Array.from({ length: 8 }, (_, i) => [petals(26 + i * 30, i % 2 ? 36 : 19, 9, 5, 3.3, i % 3 ? C.white : C.rose, p), p(O(26 + i * 30, i % 2 ? 36 : 19, 2.4), C.mus)])]);
  W2("tape-gold", "شريط ذهبي", "Gold foil tape", "شريط ذهب فخم gold", "luxe", () => [p(ends(11), C.gold), sp(ends(11), "#fff", 62, 60, 0.35, 0.2), ln("M12 12H248M12 44H248", "#8a5a14", 1.4)]);
  W2("tape-kilim", "واشي سدو عراقي", "Kilim washi", "سدو تراث عراقي نقشة kilim pattern", "kraft,vintage", () => [p(ends(13), "#a3192b"), clip(ends(13), Array.from({ length: 9 }, (_, i) => [p(L2(10 + i * 30, 28, 25 + i * 30, 12, 40 + i * 30, 28, 25 + i * 30, 44), i % 2 ? C.mus : C.cream), p(L2(18 + i * 30, 28, 25 + i * 30, 20, 32 + i * 30, 28, 25 + i * 30, 36), C.navy)]), p(R(0, 6, 260, 4) + R(0, 46, 260, 4), C.ink))]);
  W2("tape-kraft", "لاصق كرافت", "Kraft tape", "شريط بني لاصق kraft", "kraft,vintage,corkboard", () => [p(ends(15), "#d3a873"), sp(ends(15), "#b98a55", 5, 90, 0.25), ln("M14 14H246M14 42H246", "#a4713c", 1, 'opacity=".5"')]);
  W2("tape-ruler", "شريط مسطرة", "Ruler tape", "مسطرة قياس ruler", "student,minimal", () => [p(ends(17), C.white), Array.from({ length: 24 }, (_, i) => ln(`M${16 + i * 10} 6v${i % 5 ? 12 : 22}`, C.ink, 1.8)), [0, 1, 2, 3, 4].map((i) => T(String(i + 1), "A", 15, 24 + i * 50, 44, C.red, { a: "l" }))]);
  N("torn-ruled", "ورقة دفتر ممزقة", "Torn ruled paper", "ورقة دفتر ممزقة سطور note", "student,vintage,magazine", () => [c(torn(10, 10, 220, 150, 21, "rb", 5), C.white), ru(torn(10, 10, 220, 150, 21, "rb", 5), C.sky, 17, 0.9, 1.3), ln("M40 12V156", C.coral, 1.6), [34, 74, 114].map((y) => p(O(24, y, 5), "#c4cbd8"))], [240, 170]);
  N("torn-news", "قصاصة جريدة", "Newspaper scrap", "جريدة قصاصة مجلة news magazine", "magazine,vintage,editorial", () => [c(torn(10, 10, 220, 140, 33, "trbl", 5), "#ece6da"), clip(torn(10, 10, 220, 140, 33, "trbl", 5), g("translate(20 58)", nw(R(0, 0, 94, 90)), nw(R(104, 0, 100, 90))), p(R(22, 24, 130, 9) + R(22, 39, 86, 7), C.ink), p(R(168, 20, 46, 32), "#8f8b84"), ht(R(168, 20, 46, 32), "#000", 4, 0.5))], [240, 160]);
  N("torn-kraft", "ورق كرافت ممزق", "Torn kraft", "ورق بني كرافت note", "kraft,vintage,corkboard", () => [c(torn(8, 10, 224, 130, 44, "trbl", 6), "#e9d3ae"), c(torn(14, 16, 212, 118, 45, "trbl", 5), C.kraft), ht(torn(14, 16, 212, 118, 45, "trbl", 5), "#5b3410", 7, 0.18, 0.16)], [240, 150]);
  N("torn-graph", "ورق مربعات", "Graph paper", "ورقة مربعات رياضيات graph", "student,minimal", () => [c(torn(10, 10, 200, 160, 55, "b", 6), "#f3f9ff"), gr(torn(10, 10, 200, 160, 55, "b", 6), C.sky, 12, 0.9, 1)], [220, 184]);
  N("torn-pink", "ورق وردي ممزق", "Torn pink paper", "ورقة وردي note pink", "coquette,pastel", () => [c(torn(8, 10, 224, 124, 66, "trbl", 6), C.white), c(torn(14, 15, 212, 113, 67, "trbl", 5), C.pink), sp(torn(14, 15, 212, 113, 67, "trbl", 5), "#fff", 16, 45, 0.18)], [240, 144]);
  N("sticky", "ورقة ملاحظة صفراء", "Sticky note", "ستيكي نوت ملاحظة note", "student,corkboard,bold", () => [c("M12 12H188V152L156 188H12z", C.butter), p("M188 152L156 188C160 170 160 160 156 150C166 156 178 156 188 152z", "#e0b13c"), sh(R(12, 12, 176, 26), "#9a5d00", 0.1)]);
  N("tag-kraft", "بطاقة معلقة", "Kraft tag", "بطاقة تاك سعر tag label", "kraft,vintage", () => [c("M44 22H196V118H44L10 88V52z", C.kraft), ln("M50 30H188V110H48L18 86V56z", "#8a5a2c", 1.6, 'stroke-dasharray="5 4"'), c(O(38, 70, 12), C.cream), p(O(38, 70, 6), "#5b3410"), ln("M38 70C20 50 24 20 4 10M38 70C18 72 10 40 2 36", C.white, 3)], [206, 136]);
  N("ticket", "تذكرة", "Admit-one ticket", "تذكرة سينما دخول ticket", "magazine,vintage,bold", () => {
    const d = "M10 12H230V46a14 14 0 0 0 0 28V108H10V74a14 14 0 0 0 0 -28z";
    return [c(d, C.red), ln("M20 22H220V40M20 22V40M20 98H220V80M20 98V80", "#fff", 2.2), T("ADMIT", "A", 34, 118, 58, C.white, { sp: 5 }), T("ONE DREAM", "A", 21, 118, 86, C.butter, { sp: 4 }), ln("M54 18V102M184 18V102", "#fff", 2, 'stroke-dasharray="5 5"'), [36, 204].map((x) => c(star(x, 60, 9), C.butter))];
  }, [240, 120]);
  N("ticket-blank", "تذكرة فارغة", "Blank ticket", "تذكرة فارغة كتابة ticket", "coquette,pastel,vintage", () => {
    const d = "M10 12H230V46a14 14 0 0 0 0 28V108H10V74a14 14 0 0 0 0 -28z";
    return [c(d, C.blush), ln("M22 22H218M22 98H218", C.rose, 2), ln("M58 18V102", C.rose, 2, 'stroke-dasharray="5 5"'), c(heart(36, 58, 11), C.rose)];
  }, [240, 120]);
  var stampEdge = (x, y, w, h2, r = 5) => {
    let d = `M${x} ${y}`;
    const n = Math.round(w / (r * 3)), m = Math.round(h2 / (r * 3)), a = w / n, b2 = h2 / m;
    for (let i = 0; i < n; i++) d += `h${a / 2 - r}a${r} ${r} 0 0 0 ${2 * r} 0h${a / 2 - r}`;
    for (let i = 0; i < m; i++) d += `v${b2 / 2 - r}a${r} ${r} 0 0 0 0 ${2 * r}v${b2 / 2 - r}`;
    for (let i = 0; i < n; i++) d += `h${-(a / 2 - r)}a${r} ${r} 0 0 0 ${-2 * r} 0h${-(a / 2 - r)}`;
    for (let i = 0; i < m; i++) d += `v${-(b2 / 2 - r)}a${r} ${r} 0 0 0 0 ${-2 * r}v${-(b2 / 2 - r)}`;
    return d + "z";
  };
  N("stamp-palm", "طابع نخلة", "Palm postage stamp", "طابع بريد نخلة عراق stamp", "vintage,kraft,magazine", () => [c(stampEdge(8, 8, 144, 180), C.white), c(R(22, 22, 116, 152), C.coral), c(O(80, 92, 34), C.butter), ln("M80 154C84 126 82 106 78 88", C.brown, 7), [-90, 90, -50, 50, -10, 20].map((a, i) => g(`translate(78 88) rotate(${a})`, c("M0 0C10 -14 8 -36 0 -50C-5 -34 -6 -14 0 0z", i % 2 ? C.green : C.forest))), c("M22 150C60 138 100 158 138 146V174H22z", C.blue), T("2027", "A", 17, 112, 44, C.white)], [160, 196]);
  N("stamp-moon", "طابع قمر", "Moon postage stamp", "طابع بريد قمر ليل stamp", "luxe,vintage,pastel", () => [c(stampEdge(8, 8, 180, 144), C.white), c(R(22, 22, 152, 116), C.navy), c("M112 40A38 38 0 1 0 138 100A32 32 0 0 1 112 40z", C.butter), [[42, 44], [60, 112], [146, 48], [44, 84]].map(([x, y]) => p(star(x, y, 7, 2.4, 4), C.white)), c("M22 124C60 108 120 132 174 116V138H22z", C.plum), T("DREAM", "A", 14, 146, 132, C.white, { sp: 2 })], [196, 160]);
  N("postmark", "ختم بريد", "Postmark", "ختم بريد تاريخ postmark", "vintage,magazine,editorial", () => [g("", ln(O(74, 74, 62), C.ink, 4), ln(O(74, 74, 42), C.ink, 2.5), T("BAGHDAD", "A", 17, 74, 28, C.ink, { sp: 3 }), T("01.01", "A", 21, 74, 72, C.ink), T("2027", "A", 21, 74, 96, C.ink), T("DREAMS", "A", 13, 74, 130, C.ink, { sp: 3 })), [50, 64, 78, 92].map((y) => ln(`M140 ${y}C160 ${y - 10} 172 ${y + 10} 190 ${y}S220 ${y - 10} 240 ${y}`, C.ink, 3.5))], [246, 148]);
  N("polaroid", "إطار بولارويد فارغ", "Blank polaroid", "اطار صورة بولارويد frame", "vintage,coquette,editorial", () => [c(R(10, 10, 160, 192, 3), "#fdfdfb"), c(R(22, 22, 136, 134), "#2b3350"), p(L2(22, 156, 22, 90, 100, 22, 158, 22), "#fff", 'opacity=".08"')], [180, 212]);
  N("filmstrip", "شريط فلم", "Film strip", "فلم سينما شريط film", "editorial,magazine,bold", () => [c(R(8, 8, 264, 92, 3), C.ink), Array.from({ length: 16 }, (_, i) => p(R(15 + i * 16.2, 14, 8, 9, 2) + R(15 + i * 16.2, 85, 8, 9, 2), "#f2f4f8")), [[16, C.coral, C.butter], [102, C.sky, C.white], [188, C.plum, C.mus]].map(([x, a, b2]) => [p(R(x, 29, 78, 50, 2), a), p(O(x + 50, 48, 11), b2), p(`M${x} 79V66C${x + 24} 52 ${x + 50} 72 ${x + 78} 60V79z`, C.navy)])], [280, 108]);
  N("envelope", "ظرف كرافت", "Kraft envelope", "ظرف رسالة envelope", "kraft,vintage", () => [c(R(10, 20, 200, 126, 4), "#d6ab74"), c(L2(10, 146, 92, 80, 128, 80, 210, 146), "#c99c69"), c("M10 24V20H210V24L118 94Q110 100 102 94z", "#dfb884"), ln("M10 24L102 94Q110 100 118 94L210 24", "#a4713c", 1.6), c(O(110, 92, 14), C.red), c(heart(110, 92, 8), C.white)], [220, 156]);
  N("index-card", "بطاقة فهرسة", "Index card", "بطاقة ملاحظات card", "student,editorial,minimal", () => [c(R(8, 8, 224, 136, 4), "#fffef8"), ln("M8 38H232", C.red, 2.4), Array.from({ length: 5 }, (_, i) => ln(`M8 ${58 + i * 18}H232`, "#a8c4e2", 1.4))], [240, 152]);
  N("label-vintage", "ليبل كلاسيكي", "Vintage label", "ليبل كلاسيك عنوان label", "vintage,luxe", () => {
    const d = "M34 10H206q2 16 24 18V92q-22 2 -24 18H34q-2 -16 -24 -18V28q22 -2 24 -18z";
    return [c(d, "#f3e3bf"), ln("M40 18H200q4 14 22 17V85q-18 3 -22 17H40q-4 -14 -22 -17V35q18 -3 22 -17z", C.brown, 2.4), ln("M46 24H194M46 96H194", C.brown, 1), [40, 200].map((x) => petals(x, 60, 9, 6, 3, C.red, p))];
  }, [240, 120]);
  N("scallop-label", "ليبل دائري", "Scalloped label", "ليبل دائري عنوان round label", "coquette,pastel", () => [c(scallop(100, 100, 86, 24), C.lilac), c(O(100, 100, 74), C.white), ln(O(100, 100, 67), C.lilac, 3, 'stroke-dasharray="1 8"')]);
  N("book-page", "صفحة كتاب", "Old book page", "صفحة كتاب قديم page", "vintage,kraft", () => [c(torn(10, 10, 150, 200, 77, "r", 6), "#efe0bd"), nw(R(28, 46, 112, 148), "#6d5a3c", 0.5), petals(84, 28, 9, 6, 3, C.brown, p), ln("M36 28h34M98 28h34", C.brown, 1.6), g("translate(116 178) rotate(-18)", p("M0 0C10 -20 8 -50 0 -70C-8 -50 -10 -20 0 0z", C.forest, 'opacity=".55"'))], [174, 220]);
  var decor_default = A2;

  // src/library/marks.js
  var A3 = [];
  var S3 = (id, ar, en, cat, kw, st, art, size = [200, 200]) => A3.push({ id, ar, en, cat, kw, st, art, w: size[0], h: size[1] });
  var F = R(0, 0, 240, 180);
  var card = (...x) => clip(F, ...x, ht(F, "#1a1030", 5, 0.07));
  var scene = (id, ar, en, kw, st, art) => S3(id, ar, en, "scene", kw, st, () => card(...art()), [240, 180]);
  var stars = (n, seed, h2) => {
    const r = rng2(seed);
    return Array.from({ length: n }, () => p(O(Math.round(r() * 240), Math.round(r() * h2), r() * 1.4 + 0.7), "#fff"));
  };
  var palmAt = (x, y, s, k2 = "#1b1733") => g(`translate(${x} ${y}) scale(${s})`, ln("M0 0C4 -30 0 -60 -4 -80", k2, 7), [-100, -60, -20, 25, 65, 105].map((a) => g(`translate(-4 -80) rotate(${a})`, p("M0 0C12 -14 10 -38 0 -52C-4 -36 -6 -14 0 0z", k2))));
  scene("sc-tigris", "غروب دجلة", "Tigris sunset", "بغداد دجلة نهر غروب نخيل عراق baghdad river sunset", "magazine,vintage,editorial", () => [p(F, "#f9a26c"), p(R(0, 0, 240, 50), "#e8606a"), p(R(0, 40, 240, 26), "#f28369"), c(O(150, 92, 30), C.butter), p("M0 110V92h14v-10h10v10h18v-22h6v-12l5 -8l5 8v12h6v24h22v-12c0 -12 24 -12 24 0v12h30v-8h16v10h84v24z", "#5a2f5c"), p(R(0, 108, 240, 72), "#c4546b"), [116, 126, 138, 152].map((y, i) => ln(`M${130 - i * 6} ${y}h${40 + i * 12}`, C.butter, 3, 'opacity=".8"')), palmAt(28, 182, 1.15), palmAt(62, 186, 0.8), palmAt(222, 184, 1.05), c("M96 150C108 160 140 160 152 148L148 158Q124 168 100 160z", "#2b1836")]);
  scene("sc-marsh", "صباح الأهوار", "Marshes morning", "اهوار جنوب قصب مشحوف صباح marsh", "vintage,kraft,pastel", () => [p(F, "#bfe3e6"), c(O(56, 52, 20), C.butter), p("M0 92C40 78 90 90 130 82S210 78 240 88V180H0z", "#8cc3a8"), p(R(0, 98, 240, 82), "#6fb3bd"), c("M136 98V78C136 58 188 58 188 78V98z", C.sand), sp("M136 98V78C136 58 188 58 188 78V98z", "#a87a34", 5, 0, 0.6), p("M156 98V86a6 6 0 0 1 12 0v12z", C.brown), c("M62 130C84 144 130 144 156 126C150 146 132 152 108 152C84 152 70 146 62 130z", "#3b2a1c"), ln("M112 132V104M132 88L100 158", "#3b2a1c", 4), p(O(112, 100, 6), "#3b2a1c"), [6, 14, 22, 30, 206, 214, 222, 230, 236].map((x, i) => ln(`M${x} 180C${x + 2} ${150 - i * 3} ${x + (i % 2 ? 6 : -4)} ${130 - i % 3 * 14} ${x + (i % 2 ? 10 : -6)} ${104 - i % 3 * 12}`, i % 2 ? "#3f7d4c" : "#5d9a57", 4))]);
  scene("sc-kurdistan", "بحيرة الجبل", "Mountain lake", "جبل كردستان دوكان بحيرة طبيعة lake", "minimal,editorial,pastel", () => [p(F, "#a9d6ef"), p("M0 96L40 40L70 78L110 22L160 84L196 50L240 92V120H0z", "#6d86b5"), p(L2(110, 22, 128, 45, 114, 42, 104, 50, 95, 43), "#fff"), p(L2(40, 40, 52, 55, 40, 54, 30, 54), "#fff"), p("M0 116C40 92 80 108 120 100S200 92 240 108V130H0z", "#3f7d5c"), p(R(0, 124, 240, 56), "#4b8fc4"), [134, 146, 160].map((y, i) => ln(`M${20 + i * 40} ${y}h70`, "#cfe9f7", 2.5, 'opacity=".8"')), [18, 34, 206, 222].map((x, i) => [p(L2(x, 74 + i % 2 * 14, x + 14, 130, x - 14, 130), "#1f4d3c"), p(R(x - 2, 128, 4, 8), C.brown)])]);
  scene("sc-beach", "شاطئ أزرق", "Blue beach", "بحر شاطئ عطلة صيف beach", "coquette,pastel,bold", () => [p(F, "#8fd4ee"), c(O(196, 38, 18), C.butter), p(R(0, 64, 240, 60), "#2f9fc4"), p("M0 104C30 94 60 112 92 104S160 94 190 106S230 102 240 100V180H0z", "#fff"), p("M0 114C30 104 60 122 92 114S160 104 190 116S230 112 240 110V180H0z", C.sand), c("M46 150C50 112 116 112 120 150C108 142 100 142 94 150C88 142 78 142 72 150C66 142 58 142 46 150z", C.red), ln("M83 120V176", C.brown, 4), c(L2(138, 156, 190, 146, 204, 154, 152, 166), C.pink), c(star(214, 168, 9, 4), C.coral), c("M150 74L150 46L172 72z", "#fff"), c("M138 78H178L170 88H146z", C.red)]);
  scene("sc-airplane", "من شباك الطيارة", "Airplane window", "طيارة شباك سفر غيوم window seat", "editorial,magazine,minimal", () => [p(F, "#dfe4ec"), c(R(62, 8, 116, 164, 56), "#f7f9fc"), clip(R(76, 22, 88, 136, 42), p(R(70, 20, 100, 140), "#7fbfe8"), p(R(70, 20, 100, 40), "#5aa4d8"), c(O(92, 132, 26, 18), "#fff"), c(O(130, 142, 34, 20), "#fff"), c(O(160, 126, 20, 14), "#fff"), c(L2(164, 96, 90, 118, 96, 124, 170, 122), "#e9eef6"), c(L2(92, 116, 86, 100, 94, 98, 102, 114), C.red)), ln(R(76, 22, 88, 136, 42), "#b6c0d0", 4)]);
  scene("sc-city", "مدينة بالليل", "City at night", "مدينة ليل ابراج شغل city night", "luxe,bold,editorial", () => [p(F, "#1c1f4a"), stars(26, 4, 70), c(O(196, 36, 15), C.butter), [[0, 70, 34], [38, 46, 28], [70, 84, 30], [104, 30, 30], [138, 62, 36], [178, 78, 26], [206, 52, 34]].map(([x, y, w], i) => [p(R(x, y, w, 120), ["#34387a", "#2a2d64", "#41468f"][i % 3]), Array.from({ length: 24 }, (_, j) => (i * 7 + j * 5) % 3 ? p(R(x + 5 + j % 3 * (w / 3.4), y + 8 + Math.floor(j / 3) * 13, 5, 6), j % 4 ? C.butter : C.coral) : "")]), p(R(0, 160, 240, 20), "#12132f"), ln("M10 170H230", C.butter, 2, 'stroke-dasharray="14 12"')]);
  scene("sc-desk", "زاوية الدراسة", "Study corner", "مكتب دراسة غرفة لابتوب كتب desk", "student,pastel,coquette", () => [p(F, "#f6cfd6"), p(R(0, 128, 240, 52), "#b97b4d"), c(R(150, 16, 70, 60, 2), C.white), p(R(156, 22, 58, 48), C.sky), ln("M185 22V70M156 46h58", C.white, 3), c(R(20, 34, 86, 7, 2), C.brown), [[24, C.red, 24], [33, C.blue, 28], [42, C.mus, 22], [51, C.green, 27], [60, C.plum, 24]].map(([x, k2, h2]) => c(R(x, 34 - h2, 8, h2), k2)), c(O(88, 24, 9, 9), C.green), c(R(82, 28, 13, 7), C.coral), c(R(70, 82, 82, 50, 4), C.ink), p(R(76, 88, 70, 38), "#e8f3ff"), ln("M84 98h30M84 106h42M84 114h24", C.blue, 3), c(R(60, 130, 102, 7, 3), C.gray), c("M178 108h22v16q0 8 -11 8t-11 -8z", C.white), ln("M200 112q9 0 0 12", C.white, 3), c(R(22, 118, 34, 12, 2), C.mus), c(R(26, 107, 28, 11, 2), C.red)]);
  scene("sc-road", "طريق مفتوح", "Open road", "طريق سفر سيارة مغامرة road trip", "vintage,magazine,kraft", () => [p(F, "#ffd08a"), c(O(120, 76, 32), "#fff0c0"), p("M0 96L46 62L84 90L128 58L176 92L212 66L240 88V180H0z", "#d9784e"), p("M0 104C60 90 180 90 240 104V180H0z", "#a8562f"), p(L2(112, 98, 128, 98, 196, 180, 44, 180), "#3a3450"), [[118.5, 104, 3, 8], [117.5, 120, 5, 13], [116, 142, 8, 20]].map(([x, y, w, h2]) => p(R(x, y, w, h2), C.butter)), [[22, 118], [214, 126]].map(([x, y]) => ln(`M${x} ${y + 26}V${y - 14}M${x} ${y + 6}h-9v-10M${x} ${y + 12}h9v-12`, "#2f6b4a", 6))]);
  scene("sc-room", "غرفة أحلامي", "Dream room", "غرفة ديكور بيت راحة room", "minimal,coquette,pastel", () => [p(F, "#cfe0d6"), p(R(0, 132, 240, 48), "#e2c49b"), c(R(26, 28, 44, 56, 2), C.white), p(R(31, 33, 34, 46), C.coral), p(O(48, 52, 9), C.butter), c(R(78, 38, 34, 42, 2), C.white), leaf(95, 74, 28, 8, 0, C.green), c(R(60, 94, 124, 40, 12), "#f3efe6"), c(R(48, 108, 22, 38, 8), "#e7e0d2"), c(R(174, 108, 22, 38, 8), "#e7e0d2"), c(R(64, 122, 116, 22, 6), "#faf7f0"), ro(-10, 92, 112, c(R(80, 98, 26, 26, 4), C.mus)), ro(8, 154, 112, c(R(142, 98, 26, 26, 4), C.rose)), ln("M212 146V62", C.ink, 3), c(L2(198, 66, 226, 66, 219, 44, 205, 44), C.butter), c(O(120, 164, 76, 10), "#c46a58")]);
  scene("sc-stars", "ليلة صافية", "Starry night", "نجوم ليل صحراء امنية desert wish", "luxe,pastel,vintage", () => [p(F, "#251e52"), p(R(0, 60, 240, 60), "#3f2f77"), p("M20 0C70 40 120 60 240 74V40C160 34 110 20 70 0z", "#6a55a8", 'opacity=".6"'), stars(60, 9, 110), ln("M170 18L132 40", "#fff", 2.5), p(star(172, 17, 6, 2, 4), "#fff"), p("M0 128C60 104 120 134 170 116S220 118 240 122V180H0z", "#8a4a6b"), p("M0 146C50 130 100 158 150 142S220 140 240 148V180H0z", "#5c2f52"), c(L2(70, 118, 98, 152, 42, 152), C.coral), p(L2(70, 126, 80, 152, 60, 152), C.butter)]);
  scene("sc-garden", "حديقة البيت", "Home garden", "حديقة ورد بيت عائلة garden", "coquette,vintage,kraft", () => [p(F, "#cdeaf4"), c(R(130, 48, 90, 80), C.cream), c(L2(175, 16, 232, 56, 118, 56), C.red), c(R(164, 88, 24, 42, 2), C.blue), c(R(138, 74, 18, 20), C.sky), c(R(196, 74, 18, 20), C.sky), p("M0 118C80 104 160 122 240 112V180H0z", "#79bd7a"), Array.from({ length: 12 }, (_, i) => c(L2(4 + i * 20, 118, 10 + i * 20, 110, 16 + i * 20, 118, 16 + i * 20, 146, 4 + i * 20, 146), C.white)), ln("M0 126H240", C.white, 5), [[20, 158, C.red], [48, 164, C.mus], [78, 156, C.pink], [110, 166, C.red], [142, 158, C.lilac], [172, 164, C.mus], [204, 156, C.pink], [228, 166, C.red]].map(([x, y, k2]) => [petals(x, y, 13, 6, 4, k2, p), p(O(x, y, 3.4), C.white)]), c(O(54, 76, 30, 26), C.green), c(R(50, 96, 8, 26), C.brown)]);
  scene("sc-cap", "يوم التخرج", "Graduation day", "تخرج قبعات فرح نجاح جامعة graduation", "student,magazine,bold", () => [p(F, "#f7c948"), Array.from({ length: 12 }, (_, i) => p(L2(120, 200, Math.round(120 + 260 * Math.cos(i * 30 * Math.PI / 180)), Math.round(200 + 260 * Math.sin(i * 30 * Math.PI / 180)), Math.round(120 + 260 * Math.cos((i * 30 + 15) * Math.PI / 180)), Math.round(200 + 260 * Math.sin((i * 30 + 15) * Math.PI / 180))), "#fbdc7e")), [[60, 46, -18, 0.42], [170, 34, 14, 0.46], [118, 84, -4, 0.62]].map(([x, y, a, s]) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, c("M-48 14v34c14 16 82 16 96 0v-34z", C.navy), c(L2(0, -42, 90, 0, 0, 42, -90, 0), C.ink), ln("M0 0C30 4 60 6 64 20V50", C.red, 5), c("M58 48h12l4 24H54z", C.red))), [30, 70, 110, 150, 190, 222].map((x, i) => [c(R(x - 9, 150 - i % 2 * 6, 18, 40, 6), [C.navy, C.plum][i % 2]), c(O(x, 142 - i % 2 * 6, 10), i % 2 ? C.skin : "#c98a5e"), ln(`M${x - 8} 158L${x - 18} 128M${x + 8} 158L${x + 18} 128`, [C.navy, C.plum][i % 2], 6)])]);
  var badge = (id, ar, en, kw, k2, k22, art) => S3("hb-" + id, ar, en, "habit", kw, "student,minimal,pastel,bold", () => [c(scallop(100, 100, 84, 20), k2), c(O(100, 100, 72), k22), ln(O(100, 100, 64), k2, 2.5, 'stroke-dasharray="2 7"'), art()]);
  badge("water", "أشرب ماي", "Drink water", "ماي ماء شرب 8 اكواب water", C.blue, "#e3f3fb", () => [c("M72 62H128L120 140H80z", "#fff"), c("M76 84H124L118 136H82z", C.sky), ln("M104 40L112 76", C.red, 6)]);
  badge("read", "أقرأ كل يوم", "Read daily", "قراءة كتاب صفحات read", C.plum, "#f0e8fb", () => [c("M100 72C80 56 56 58 48 62V130C64 124 84 126 100 138z", C.white), c("M100 72C120 56 144 58 152 62V130C136 124 116 126 100 138z", "#fff"), ln("M58 78C70 74 82 76 90 82M58 94C70 90 82 92 90 98M110 82C118 76 130 74 142 78M110 98C118 92 130 90 142 94", C.plum, 3)]);
  badge("sleep", "أنام بوقت", "Sleep on time", "نوم بدري ليل sleep", C.navy, "#dfe3fb", () => [c("M112 50A48 48 0 1 0 146 118A40 40 0 0 1 112 50z", C.mus), T("Z", "A", 30, 128, 88, C.navy), T("Z", "A", 20, 146, 66, C.navy)]);
  badge("walk", "أمشي 30 دقيقة", "Walk 30 min", "مشي رياضة خطوات walk", C.green, "#e4f5ea", () => [[84, 118, -12], [122, 80, 14]].map(([x, y, a]) => ro(a, x, y, c(O(x, y - 8, 13, 19), C.forest), c(O(x, y + 24, 9, 9), C.forest))));
  badge("phone", "أقلل الموبايل", "Less phone", "موبايل سوشيال تركيز phone detox", C.red, "#fde8e3", () => [c(R(78, 48, 44, 92, 8), C.ink), p(R(83, 58, 34, 66, 2), C.sky), ln("M54 54L146 146", "#fff", 16), ln("M54 54L146 146", C.red, 9)]);
  badge("save", "أوفر كل أسبوع", "Save weekly", "ادخار توفير فلوس save", C.gold, "#fff4d8", () => [c(O(100, 100, 36), C.mus), c(O(100, 100, 26), C.butter), ln("M100 84V116M88 104L100 116L112 104", C.brown, 6), ln("M58 138H142", C.brown, 6)]);
  badge("pray", "أحافظ على صلاتي", "Keep my prayers", "صلاة عبادة سجادة pray", "#2f8f95", "#def1f1", () => [c("M66 144V92C66 66 96 62 100 44C104 62 134 66 134 92V144z", "#2f8f95"), c("M78 144V98C78 80 96 78 100 64C104 78 122 80 122 98V144z", C.cream), c(R(84, 126, 32, 18, 2), C.red), ln("M88 131h24M88 138h24", C.mus, 2)]);
  badge("family", "أتصل بأهلي", "Call family", "اهل عائلة اتصال call", C.rose, "#fde6ee", () => [c("M64 58C58 100 100 144 142 138C152 134 150 122 144 116L124 106C116 104 114 112 108 114C98 110 90 100 86 92C88 86 96 84 94 76L84 58C78 52 68 50 64 58z", C.rose), c(heart(128, 70, 16), C.red)]);
  badge("gym", "أتمرن", "Work out", "رياضة جم تمرين gym", C.ink, "#e7eaf2", () => ro(-20, 100, 100, c(R(70, 94, 60, 12, 3), C.gray), c(R(54, 70, 18, 60, 5), C.red), c(R(128, 70, 18, 60, 5), C.red), c(R(44, 80, 12, 40, 4), C.ink), c(R(144, 80, 12, 40, 4), C.ink)));
  badge("food", "آكل صحي", "Eat well", "اكل صحي خضار food", "#57ab79", "#ecf8ee", () => [c("M100 146C74 116 78 84 84 74H116C122 84 126 116 100 146z", "#f08a2c"), ln("M88 92h14M100 106h12M92 118h10", "#b85c0c", 3), leaf(94, 76, 34, 10, -22, C.green), leaf(100, 74, 38, 10, 0, C.forest), leaf(106, 76, 34, 10, 22, C.green)]);
  badge("language", "أتعلم لغة", "Learn a language", "لغة انكليزي كورس language", C.blue, "#e6eefc", () => [c("M48 58H112q8 0 8 8V98q0 8 -8 8H78L60 120V106H48q-6 0 -6 -8V66q0 -8 6 -8z", C.blue), T("Hi", "F", 38, 81, 95, "#fff"), c("M94 100H152q8 0 8 8V132q0 8 -8 8H146V152L130 140H94q-8 0 -8 -8V108q0 -8 8 -8z", C.mus), [104, 122, 140].map((x) => p(O(x, 120, 5), C.ink))]);
  badge("journal", "أكتب يومياتي", "Journal", "كتابة يوميات امتنان write", C.kraft, "#fbf1e0", () => [c(R(66, 50, 62, 92, 4), C.coral), c(R(74, 50, 54, 92, 3), C.white), ln("M84 72h34M84 86h34M84 100h22", C.brown, 3), ro(34, 128, 108, c(R(122, 66, 11, 66, 2), C.blue), c(L2(122, 132, 133, 132, 127.5, 148), "#f1d3a8"))]);
  badge("wake", "أكعد من وقت", "Wake up early", "كعدة صباح منبه بدري early", C.mus, "#fff6dd", () => [c(O(74, 66, 15), C.red), c(O(126, 66, 15), C.red), ln("M72 134L62 146M128 134L138 146", C.ink, 7), c(O(100, 104, 42), C.red), c(O(100, 104, 32), C.white), ln("M100 82V104L116 112", C.ink, 6)]);
  badge("study", "ساعة تركيز", "Focus hour", "تركيز دراسة ساعة مؤقت focus", C.red, "#fdeae5", () => [c(R(66, 48, 68, 9, 3), C.brown), c(R(66, 143, 68, 9, 3), C.brown), c("M72 57H128C128 84 108 90 108 100C108 110 128 116 128 143H72C72 116 92 110 92 100C92 90 72 84 72 57z", "#fff"), p("M80 74H120C116 86 104 90 100 98C96 90 84 86 80 74zM78 143C80 126 96 126 100 112C104 126 120 126 122 143z", C.mus)]);
  badge("clean", "أرتب غرفتي", "Tidy up", "ترتيب تنظيف غرفة clean", C.mint, "#eaf8f2", () => [ro(28, 100, 96, c(R(96, 34, 8, 74, 3), C.brown), c(R(80, 104, 40, 14, 4), C.red), c(L2(80, 118, 120, 118, 130, 158, 70, 158), C.mus), ln("M84 126L78 154M96 126L94 154M108 126L110 154M116 126L122 154", "#b87408", 2.6)), c(star(62, 72, 13, 4, 4), C.green)]);
  badge("kind", "أساعد شخص", "Help someone", "مساعدة عطاء صدقة خير kindness", C.coral, "#ffefe9", () => [c("M44 118C60 104 80 106 94 114H116q8 4 2 12H96C114 128 128 116 146 106C156 104 158 112 152 118C136 136 118 146 98 146C80 146 66 138 44 138z", C.skin), c(heart(104, 78, 26), C.red)]);
  var DT = (id, ar, en, kw, st, art, size) => S3(id, ar, en, "date", kw, st, art, size);
  DT("y27-magazine", "2027 قص مجلة", "2027 magazine cut", "2027 سنة جديدة راس السنة new year", "magazine,bold,editorial", () => [["2", "A", C.red, C.white, -6], ["0", "F", C.butter, C.ink, 5], ["2", "P", C.blue, C.white, -3], ["7", "A", C.ink, C.butter, 7]].map(([t3, f3, k2, k22, a], i) => ro(a, 38 + i * 62, 62, c(torn(10 + i * 62, 14 + i % 2 * 5, 58, 88, 100 + i, "trbl", 2.4), k2), i === 1 ? sp(torn(10 + i * 62, 19, 58, 88, 101, "trbl", 2.4), C.mus, 9, 45, 0.5) : i === 2 ? ht(torn(10 + i * 62, 14, 58, 88, 102, "trbl", 2.4), "#000", 5, 0.2) : "", T(t3, f3, 74, 39 + i * 62, 86 + i % 2 * 5, k22))), [264, 122]);
  DT("y27-balloon", "2027 بالونات", "2027 balloons", "2027 بالون حفلة party", "coquette,pastel", () => [..."2027"].map((t3, i) => [ln(`M${38 + i * 62} 96C${30 + i * 62} 116 ${46 + i * 62} 128 ${38 + i * 62} 146`, C.gray, 1.8), T(t3, "P", 96, 38 + i * 62, 92 - i % 2 * 8, "#c94f78", { x: 'stroke="#c94f78" stroke-width="120" stroke-linejoin="round"' }), T(t3, "P", 96, 38 + i * 62, 90 - i % 2 * 8, i % 2 ? "#ffc2d5" : C.pink, { x: `stroke="${i % 2 ? "#ffc2d5" : C.pink}" stroke-width="80" stroke-linejoin="round"` }), p(O(26 + i * 62, 36 - i % 2 * 8, 4, 8), "#fff", 'opacity=".9"')]), [262, 150]);
  DT("y27-gold", "2027 ذهبي", "2027 gold", "2027 ذهب فخم luxe", "luxe,vintage", () => [c(R(8, 8, 244, 104, 4), "#17152b"), ln(R(16, 16, 228, 88, 2), C.gold, 2), T("2027", "F", 84, 130, 88, "#8a5a14", { sp: 4 }), T("2027", "F", 84, 128, 85, C.mus, { sp: 4 }), [[30, 30], [230, 30], [30, 90], [230, 90]].map(([x, y]) => p(star(x, y, 9, 2.6, 4), C.butter))], [260, 120]);
  DT("y27-stamp", "ختم 2027", "2027 rubber stamp", "2027 ختم stamp", "editorial,student,kraft", () => [ro(-8, 110, 55, ln(R(12, 14, 196, 82, 8), C.red, 7), ln(R(22, 24, 176, 62, 4), C.red, 2.5), T("2027", "A", 58, 110, 78, C.red, { sp: 9 }))], [220, 112]);
  DT("y27-varsity", "2027 جامعي", "2027 varsity patch", "2027 جامعة تخرج college", "student,bold", () => [c("M20 30Q130 -4 240 30V104Q130 138 20 104z", C.navy), ln("M28 36Q130 6 232 36V98Q130 128 28 98z", C.mus, 3), T("2027", "A", 72, 130, 92, C.mus, { sp: 6 }), T("CLASS OF", "A", 15, 130, 25, C.white, { sp: 3 })], [260, 134]);
  var cal = (id, ar, en, name, first, days, k2) => DT(id, ar, en, "تقويم شهر جدول calendar " + name, "student,minimal,pastel", () => [c(R(8, 14, 184, 180, 6), C.white), c("M8 20q0 -6 6 -6H186q6 0 6 6V56H8z", k2), T(name, "A", 26, 100, 46, C.white, { sp: 3 }), [40, 76, 124, 160].map((x) => [c(O(x, 14, 5), C.ink), ln(`M${x} 4v12`, C.gray, 4)]), Array.from({ length: days }, (_, i) => {
    const q = i + first;
    return T(String(i + 1), "A", 13, 26 + q % 7 * 24.6, 80 + Math.floor(q / 7) * 21, q % 7 === 6 ? k2 : C.ink);
  })], [200, 200]);
  cal("cal-jan", "تقويم كانون الثاني 2027", "January 2027 calendar", "JANUARY", 6, 31, C.red);
  DT("tracker30", "متتبع 30 يوم", "30-day tracker", "متابعة عادة تحدي 30 يوم habit tracker", "student,minimal,bold", () => [c(R(8, 8, 224, 184, 6), "#fffef8"), c(R(8, 8, 224, 34, 6), C.green), T("30 DAYS", "A", 22, 120, 33, C.white, { sp: 4 }), Array.from({ length: 30 }, (_, i) => {
    const x = 34 + i % 6 * 34, y = 60 + Math.floor(i / 6) * 28;
    return [ln(O(x, y, 11), C.green, 2.2), T(String(i + 1), "A", 11, x, y + 4, C.gray)];
  })], [240, 200]);
  DT("month-strip", "شريط أشهر السنة", "Twelve-month strip", "اشهر السنة خطة year plan", "editorial,student", () => [c(R(6, 8, 308, 60, 3), C.white), ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].map((m, i) => [p(R(8 + i * 25.4, 10, 24.4, 56), [C.sky, C.mint, C.butter, C.coral, C.pink, C.lilac][i % 6]), T(m, "A", 11, 20.4 + i * 25.4, 28, C.ink), ln(R(13 + i * 25.4, 38, 15, 15, 2), C.ink, 1.8)])], [320, 76]);
  var num = (n, k2, k22, st) => DT("num-" + n, "رقم " + n, "Number " + n, "رقم هدف ترتيب number goal " + n, st, () => [n % 2 ? c(scallop(70, 70, 56, 14), k2) : ro(-6, 70, 70, c(torn(14, 14, 112, 112, n * 7, "trbl", 3), k2)), n % 2 ? ln(O(70, 70, 46), k22, 2, 'stroke-dasharray="5 5"') : "", T(String(n), "F", 84, 70, 99, k22)], [140, 140]);
  num(1, C.red, C.white, "bold,student");
  num(2, C.blue, C.butter, "magazine,student");
  num(3, C.mus, C.ink, "pastel,student");
  var marks_default = A3;

  // src/library/ink.js
  var A4 = [];
  var S4 = (id, ar, en, cat, c2, st, art, size = [200, 220]) => A4.push({ id: "i-" + id, ar, en, cat, c: c2, kw: "", st, art, w: size[0], h: size[1], look: "ink" });
  var K = "#221a1e";
  var RO = "#d98a8f";
  var TE = "#c4634a";
  var SA = "#9fae8f";
  var BU = "#eccb7d";
  var PE = "#3f6f78";
  var CR = "#f6ead9";
  var BL = "#efc9c4";
  var WI = "#8a2f43";
  var LI = "#b9a6cf";
  var SK = "#a9c7d6";
  var WO = "#b98a5e";
  var GO = "#d6a549";
  var b = (d, col) => `<path d="${d}" fill="${col}" transform="translate(-4 4)"/>`;
  var k = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  var f = (d, col = K) => `<path d="${d}" fill="${col}"/>`;
  var bk = (d, col, w) => b(d, col) + k(d, w);
  var dots = (n, x, y, w, h2, r = 1.6) => Array.from({ length: n }, (_, i) => f(O(x + i * 47 % 100 / 100 * w, y + i * 71 % 100 / 100 * h2, r))).join("");
  var flower = (x, y, r, col) => g(`translate(${x} ${y}) scale(${r / 20})`, b("M0-20C14-22 22-8 18 4 14 18-6 22-16 12-26 0-16-20 0-20z", col), k("M0-20C14-22 22-8 18 4 14 18-6 22-16 12-26 0-16-20 0-20zM-2-10c8-3 13 4 9 10-5 7-16 4-15-4 1-6 8-7 10-2 1 4-4 5-5 2M-12 6c4 8 16 9 22 2", 2.4));
  var lf = (x, y, a, s = 1, col = SA) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, b("M0 0C10-8 11-26 0-38-11-26-10-8 0 0z", col), k("M0 0C10-8 11-26 0-38-11-26-10-8 0 0zM0 6V-30", 2));
  var wheel = (x, y, r) => f(O(x, y, r)) + f(O(x, y, r * 0.58), CR) + k(O(x, y, r * 0.58), 2) + k(`M${x} ${y - r * 0.5}V${y + r * 0.5}M${x - r * 0.5} ${y}H${x + r * 0.5}`, 2);
  S4("singer", "فنانة على المسرح", "Singer on stage", "party", "singer concert mic party", "editorial,collage,film", () => [b(O(100, 92, 78), BU), f("M92 48c-3-14 8-24 19-20 10 3 13 13 9 22 6 9 5 22 10 32-9 3-17 0-21-6l1 8c10 3 16 9 18 18 6 26-2 40 6 66 6 20 16 32 26 42-40 10-90 10-124 0 14-14 22-32 25-52 3-22-2-36 4-54 3-9 9-15 18-18l1-8c-9-6-10-20 8-30z", WI), f("M80 98C62 92 48 80 42 62l8-4c7 13 18 21 36 26zM120 96c16 4 28-6 34-22l10-26 8 4-9 30c-7 20-22 32-42 32z", "#5f1f30"), f("M162 50c-2-8 0-14 4-18l3 7 5-6 0 9 6-2-6 12z", "#5f1f30"), k("M50 58L36 40", 5), f(O(34, 37, 6)), k("M96 210c4-30 4-60 2-88M112 212c2-28 0-50-6-80M80 208c8-24 10-44 10-66", 1.6), dots(9, 78, 110, 44, 80, 1.5)]);
  S4("mic", "مايك وأسلاك", "Microphone sketch", "party", "mic singer concert podcast", "editorial,film,bold", () => [ro(28, 100, 110, bk("M76 20h48c8 0 12 6 12 14v36c0 18-16 30-36 30S64 88 64 70V34c0-8 4-14 12-14z", SK), k("M64 44H136M64 62H136M84 20V96M100 20V100M116 20V96", 1.8), bk("M84 100h32l-6 92H90z", K === "" ? K : TE), k("M88 122h24", 2)), k("M62 196c-26 14-46-6-28-18 20-12 34 20 8 26", 2.4)]);
  S4("guitar", "كيتار", "Guitar", "party", "music concert", "vintage,film,academia", () => [ro(26, 100, 110, bk("M100 92c22 0 30 12 28 26-2 10 10 16 12 34 2 26-16 40-40 40s-42-14-40-40c2-18 14-24 12-34-2-14 6-26 28-26z", WO), f(O(100, 136, 13)), bk("M94 14h12v104H94z", K === "" ? K : "#5b3a2a", 2), bk("M90 2h20v20H90z", "#5b3a2a", 2), k("M97 20V170M103 20V170", 1), k("M84 168h32", 4)), k("M30 60c8-6 10-20 6-30M44 70c10-8 14-26 10-40", 2)]);
  S4("vinyl", "أسطوانة وأغنية", "Record", "party", "music singer party", "film,vintage,collage", () => [bk(R(22, 40, 124, 132, 3), TE), f(O(126, 106, 60)), k(O(126, 106, 46), 1), `<circle cx="126" cy="106" r="50" fill="none" stroke="#f6ead9" stroke-width="1"/><circle cx="126" cy="106" r="38" fill="none" stroke="#f6ead9" stroke-width="1"/>`, f(O(126, 106, 18), BU), f(O(126, 106, 3)), k("M34 158c20-30 40-36 52-34", 2), k(R(22, 40, 124, 132, 3))], [200, 210]);
  S4("disco", "كرة ديسكو", "Disco ball", "party", "disco party concert", "collage,film,coquette", () => [k("M100 0V38", 2.4), bk(O(100, 104, 66), SK), k("M36 92H164M34 112H166M42 132H158M42 72H158M58 54H142M58 154H142M100 38V170M78 41C60 80 60 128 78 167M122 41C140 80 140 128 122 167M56 56C38 86 38 122 56 152M144 56c18 30 18 66 0 96", 1.5), f(L2(66, 74, 82, 74, 80, 90, 64, 90), "#fff"), f(L2(122, 114, 138, 114, 136, 130, 120, 130), "#fff"), f(star(172, 40, 14, 3, 4)), f(star(28, 168, 11, 2.5, 4)), f(star(24, 52, 7, 2, 4))], [200, 190]);
  S4("toast", "كاسات عصير", "Glasses raised", "party", "drink party friends", "film,editorial,coquette", () => [ro(-14, 70, 110, b("M44 60h50l-6 40c-2 14-36 14-38 0z", BU), k("M40 30h58l-8 70c-3 16-40 16-43 0zM69 112v60M48 176c12-6 30-6 42 0"), k("M43 58h52", 2)), ro(14, 134, 110, b("M108 66h50l-6 34c-2 14-36 14-38 0z", RO), k("M104 30h58l-8 70c-3 16-40 16-43 0zM133 112v60M112 176c12-6 30-6 42 0"), k("M107 62h52", 2)), k("M100 8V24M84 12l6 14M116 12l-6 14", 2.4), dots(8, 60, 66, 80, 28, 2)], [200, 200]);
  S4("cake", "كيكة ميلاد", "Birthday cake", "party", "birthday party", "coquette,scrapbook,pastel", () => [bk("M36 104c0-14 128-14 128 0v62c0 14-128 14-128 0z", BL), k("M36 104c0 14 128 14 128 0M36 120c8 12 16 12 21 2 6 14 16 14 22 2 6 14 16 14 22 2 6 14 16 14 22 2 6 12 16 10 20 0 6 10 16 6 21-8", 2.4), b("M36 100c20-14 108-14 128 0-10 16-118 16-128 0z", RO), k("M20 172c40 20 120 20 160 0M100 188v18M70 210c20-6 40-6 60 0"), ...[60, 82, 104, 126, 144].map((x, i) => k(`M${x} ${96 - i % 2 * 3}V${66 - i % 2 * 6}`, 4) + f(`M${x} ${60 - i % 2 * 6}c-7-8 0-14 0-18 0 4 7 10 0 18z`, GO)), flower(60, 154, 9, WI), flower(140, 154, 9, WI)]);
  S4("balloons", "بالونات بخيط", "Balloons", "party", "balloon birthday party", "coquette,pastel,scrapbook", () => [k("M66 86C70 130 96 150 98 214M104 72C102 130 100 160 99 214M142 92C134 134 104 160 100 214", 1.8), bk("M66 12c22 0 32 18 30 38-2 18-16 32-28 36-14-4-30-18-32-36C34 28 46 12 66 12z", RO), bk("M142 22c20 0 30 16 28 36-2 16-14 28-26 32-14-4-28-16-30-34-2-20 10-34 28-34z", BU), bk("M106 2c18 0 26 16 24 32-2 16-14 30-24 34-12-4-24-18-26-34S88 2 106 2z", CR), k("M50 30c2-6 6-9 10-10M126 38c2-5 5-8 9-9M92 18c2-5 5-7 8-8", 2.2), f("M94 172c-16-14-26 6-8 8-16 6-2 20 10 2zM104 172c16-14 26 6 8 8 16 6 2 20-10 2z", WI)]);
  S4("gift", "هدية", "Gift", "party", "gift birthday", "coquette,scrapbook,clean", () => [bk(L2(34, 92, 166, 92, 160, 196, 40, 196), CR), bk(L2(26, 70, 174, 70, 172, 96, 28, 96), CR), b("M88 70h24v126H88z", TE), k("M88 70V196M112 70V196"), bk("M100 68C70 72 42 52 56 34c14-16 40 8 44 34zM100 68c30 4 58-16 44-34-14-16-40 8-44 34z", TE), k("M66 44c12 2 24 12 30 20M134 44c-12 2-24 12-30 20", 1.8)], [200, 210]);
  S4("friends", "صديقات من الخلف", "Friends from behind", "friends", "friends memories party", "film,scrapbook,editorial", () => [b(O(100, 70, 56), BU), f("M40 74c0-16 26-16 26 0 0 10-2 16-4 20 14 4 18 18 16 34l-4 70H32l-6-70c-2-16 4-30 16-34-2-4-2-10-2-20z", TE), f("M40 74c0-18 26-18 26 0 2 14 4 26 2 36-8 5-20 5-28 0-2-10-2-22 0-36z", K), f("M86 60c-2-18 28-18 28 0 1 10 4 20 8 28 8 6 10 18 9 32l-5 78H74l-5-78c-1-14 1-26 9-32 4-8 7-18 8-28z", PE), f("M134 76c0-16 26-16 26 0 0 10-2 16-2 20 14 4 18 18 16 34l-6 68h-42l-4-70c-2-16 2-28 14-32-2-4-2-10-2-20z", RO), f("M134 78c-2-20 28-20 26 0 0 8 4 14 2 22-10 4-20 4-28 0-2-8 0-14 0-22z", "#6b3f2c"), k("M66 116c10 8 14 8 18 2M126 120c4 6 10 6 14 0", 5), k("M14 200c60-8 120-8 172 0", 2)], [200, 210]);
  S4("gown", "فستان سهرة", "Evening gown", "fashion", "dress fashion party", "editorial,luxury,coquette", () => [bk("M74 18c8 10 18 14 26 14s18-4 26-14c4 20 2 38-4 54 10 40 28 78 50 124-44 20-100 20-144 0 22-46 40-84 50-124-6-16-8-34-4-54z", WI), k("M78 72c14 6 30 6 44 0M100 78c-4 40-12 80-26 128M108 78c6 40 14 80 28 126M92 78c-10 38-26 74-44 110", 1.8), f(O(100, 74, 4), GO)]);
  S4("dress-day", "فستان يومي", "Day dress", "fashion", "dress fashion shopping", "clean,vintage,pastel", () => [bk("M72 26l16-10c6 8 18 8 24 0l16 10 22 46-20 10-8-16v30c12 30 24 60 30 94-34 12-70 12-104 0 6-34 18-64 30-94V66l-8 16-20-10z", SA), k("M78 96c14 5 30 5 44 0M88 100c-4 34-12 64-22 92M112 100c4 34 12 64 22 92", 1.8), dots(26, 70, 108, 62, 78, 2)]);
  S4("abaya", "عباية", "Abaya", "fashion", "abaya fashion", "luxury,editorial,clean", () => [bk("M80 20c10 8 30 8 40 0 16 6 26 16 30 34l24 86-28 8-10-40c4 34 8 66 10 98-30 8-62 8-92 0 2-32 6-64 10-98l-10 40-28-8 24-86c4-18 14-28 30-34z", "#4a4048"), `<path d="M100 28V208" stroke="${GO}" stroke-width="4"/><path d="M28 132l26 8M172 132l-26 8" stroke="${GO}" stroke-width="5"/>`, k("M80 20c10 8 30 8 40 0M76 60c-2 50-6 100-12 144M124 60c2 50 6 100 12 144", 1.6)]);
  S4("hijab", "حجاب", "Hijab portrait", "fashion", "abaya fashion beauty", "editorial,pastel,clean", () => [b(O(104, 96, 74), BL), f("M60 86C54 34 144 28 146 88c2 26-6 42-4 58 10 10 30 18 40 44H22c6-28 28-34 40-46 2-16 0-34-2-58z", PE), f("M74 90c0-34 56-36 58 0 0 26-14 46-28 46S74 116 74 90z", "#e9c3a3"), k("M86 88c4-3 9-3 12 0M112 88c4-3 9-3 12 0M104 92c-2 8-4 10 0 12M96 116c6 4 12 4 16 0", 2), k("M62 86C58 38 142 32 146 88M64 144c20 18 56 16 76-6M60 150c10 20 50 34 96 26M74 90c-2 24 12 46 30 46", 2)], [200, 200]);
  S4("heels", "كعب عالي", "High heels", "fashion", "shoes fashion party", "editorial,luxury,coquette", () => [bk("M28 46c14 4 22 14 28 30 12 32 46 48 96 58 14 4 20 10 20 18-24 6-60 2-84-10-26-14-44-34-52-58l-2 74-9 0-3-88c0-10 2-18 6-24z", WI), k("M56 76c-10 4-16 6-20 8M126 128c6 4 12 6 18 6", 2), k("M34 158h-10M172 152c-30 8-60 6-84-4", 3)], [200, 180]);
  S4("handbag", "جنطة يد", "Handbag", "fashion", "handbag fashion shopping", "luxury,editorial,clean", () => [k("M62 84C60 20 140 20 138 84", 5), bk("M36 82c40-8 88-8 128 0l14 92c-50 12-106 12-156 0z", TE), k("M36 82c4 34 20 52 64 52s60-18 64-52"), bk(R(88, 124, 24, 20, 4), GO, 2.4), k("M44 172l-8-80M156 172l8-80", 1.6)], [200, 200]);
  S4("shades", "نظارة شمسية", "Sunglasses", "fashion", "sun beach fashion", "film,clean,collage", () => [b("M14 40c26-8 58-8 72 0 4 34-6 56-34 56S14 78 14 40zM114 40c26-8 58-8 72 0 0 38-10 56-38 56s-38-22-34-56z", K), f("M14 36c26-8 58-8 72 0 4 34-6 56-34 56S14 74 14 36zM114 36c26-8 58-8 72 0 0 38-10 56-38 56s-38-22-34-56z"), k("M86 42c8-8 20-8 28 0", 5), `<path d="M28 46l22 34M42 42l18 28M130 46l22 34M144 42l18 28" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>`], [200, 110]);
  S4("lipstick", "حمرة", "Lipstick", "beauty", "makeup beauty makeupbiz", "editorial,luxury,collage", () => [bk("M84 90V44c0-8 14-24 32-32v78z", WI), bk(R(78, 88, 44, 34, 2), GO), bk(R(70, 120, 60, 84, 3), K === "" ? K : "#33282c"), k("M92 88V52", 2), k("M148 46c12-6 24-2 30 8M150 66c8-2 14 0 20 6", 2), f("M20 150c10-14 20-4 24-6 6 2 14-8 24 6-12 16-34 16-48 0z", WI)], [200, 215]);
  S4("palette", "باليت وفرش", "Palette and brushes", "beauty", "makeup makeupbiz beauty", "coquette,editorial,clean", () => [ro(-10, 90, 130, bk(R(24, 90, 128, 84, 10), CR), ...[[50, BL], [78, RO], [106, TE], [130, WI]].flatMap(([x, q], i) => [bk(O(x, 114, 11), q, 2), bk(O(x, 148, 11), [GO, WO, LI, "#5b3a2a"][i], 2)])), ro(24, 156, 90, bk(R(150, 70, 12, 104, 5), WI), k("M149 70h14v-16h-14z"), b("M146 54c-4-20 4-36 10-42 8 6 16 24 10 42z", WO), k("M146 54c-4-20 4-36 10-42 8 6 16 24 10 42zM156 50V22", 2))]);
  S4("perfume", "عطر", "Perfume", "beauty", "perfume beauty", "luxury,vintage,coquette", () => [bk("M50 84h100c10 0 14 6 14 14v84c0 10-6 14-14 14H50c-8 0-14-4-14-14V98c0-8 4-14 14-14z", BU), k("M36 126c40 12 88-10 128 2", 2), bk(R(84, 62, 32, 22), GO), bk(R(76, 24, 48, 38, 6), CR), bk(R(70, 132, 60, 40, 2), CR, 2), k("M84 146h32M90 158h20", 2), k("M150 30c10 0 16-6 20-14M154 42c12 2 20-2 28-8", 2)], [200, 210]);
  S4("serum", "سيروم وكريم", "Serum and cream", "beauty", "skincare beauty", "clean,pastel,editorial", () => [bk("M46 100c0-8 40-8 40 0v86c0 8-40 8-40 0z", WO), bk(R(56, 70, 20, 24), K === "" ? K : "#33282c"), k("M66 70V44c0-10-8-10-8-18s16-8 16 0-8 8-8 18"), bk(R(52, 124, 28, 40), CR, 2), bk("M102 142h72v40c0 14-72 14-72 0z", BL), bk("M100 122h76v22h-76z", CR), k("M126 100c8-12 18-12 26-6", 2), lf(170, 118, 30, 0.9), lf(150, 112, -10, 0.8)], [200, 210]);
  S4("nails", "مناكير", "Nail polish", "beauty", "nails beauty", "coquette,pastel,collage", () => [bk("M44 112c0-10 52-10 52 0v66c0 10-52 10-52 0z", RO), bk("M58 34c0-6 24-6 24 0l4 72H54z", K === "" ? K : "#33282c"), bk("M112 128c0-10 52-10 52 0v52c0 10-52 10-52 0z", WI), bk("M126 58c0-6 24-6 24 0l4 64h-32z", K === "" ? K : "#33282c"), k("M52 126v44M120 140v34", 2)], [200, 210]);
  S4("mirror", "مرآة وجمال", "Mirror", "beauty", "beauty makeup decor", "vintage,luxury,coquette", () => [bk(O(100, 78, 56, 64), GO), bk(O(100, 78, 44, 52), SK), k("M74 62c4-12 12-20 22-24M80 80l30-34", 2), bk("M92 142h16l6 62c-6 8-22 8-28 0z", GO), flower(56, 128, 13, RO), flower(142, 34, 12, BL), lf(66, 118, 40, 0.7), lf(136, 44, 210, 0.7)]);
  S4("hair", "شعر وفيونكة", "Long hair with bow", "beauty", "hair beauty", "coquette,film,vintage", () => [f("M100 14c34 0 48 28 46 58-2 34 22 70 10 130-36 14-76 14-112 0C32 142 56 106 54 72 52 42 66 14 100 14z", "#6b3f2c"), `<path d="M72 60c-2 50-14 90-10 144M88 60c0 50-6 90-4 148M106 60c2 50 4 90 2 150M124 60c4 50 14 90 12 144" fill="none" stroke="#3b2017" stroke-width="2.4"/>`, bk("M100 70C74 40 46 50 54 74c4 18 30 16 46-4 16 20 42 22 46 4 8-24-20-34-46-4z", WI), bk("M96 72c-10 24-22 38-30 56l14-2 6 12c8-20 14-40 16-64zM104 72c10 24 22 38 30 56l-14-2-6 12c-8-20-14-40-16-64z", WI), f(O(100, 72, 9), "#5f1f30")]);
  S4("suv", "جيب", "SUV", "car", "suv car luxcar", "editorial,clean,bold", () => [bk("M14 128V92c0-8 4-12 12-14l28-6 16-38c2-6 6-8 12-8h86c8 0 12 4 16 10l24 40 30 8c10 2 14 8 14 18v26c0 6-4 10-10 10H24c-6 0-10-4-10-10z", CR), b("M62 72l14-34h36v34zM118 38h44l22 34h-66z", SK), k("M62 72l14-34h36v34zM118 38h44l22 34h-66zM114 72V134M60 92h12M124 92h12M14 104h20M236 96l16 2M78 26v-8h82v8", 2.2), f(R(234, 92, 16, 9, 3), GO), f(R(14, 92, 9, 14, 2), WI), wheel(64, 136, 22), wheel(200, 136, 22), k("M0 160H262", 2)], [264, 166]);
  S4("sedan", "سيارة", "Car", "car", "car drive", "vintage,film,pastel", () => [bk("M10 104c0-14 10-20 30-22l28-6 26-32c4-6 10-8 18-8h42c10 0 18 4 26 10l34 28 32 8c12 4 14 12 14 24 0 8-4 12-12 12H22c-8 0-12-4-12-14z", PE), b("M80 76l20-26c2-4 6-6 12-6h20v32zM140 44h14c8 0 14 2 20 8l26 24h-60z", CR), k("M80 76l20-26c2-4 6-6 12-6h20v32zM140 44h14c8 0 14 2 20 8l26 24h-60zM136 76v40M100 88h12M150 88h12", 2.2), f(R(240, 90, 16, 9, 4), GO), f(R(10, 92, 10, 10, 2), WI), wheel(62, 118, 20), wheel(204, 118, 20), k("M0 140H266", 2)], [266, 146]);
  S4("convertible", "كشف وردية", "Convertible", "car", "luxcar car drive", "coquette,vintage,film", () => [bk("M8 92c4-18 22-22 40-24 20-4 40-2 60 2h54l22-2c24 0 52 4 66 14 8 6 8 16 4 24-2 6-6 8-12 8H20c-10 0-14-10-12-22z", RO), k("M162 70l-20-34M142 36l4-2 24 34", 3), k("M92 68c-2-14 14-16 18-4M66 66c0-14 16-14 18 0M150 70v44M176 84c24-2 46 0 66 8M20 88h52", 2.2), f(O(248, 92, 6), GO), wheel(60, 112, 20), wheel(206, 112, 20), k("M118 66c4-10 14-12 20-8", 4), k("M20 48c14-8 26 6 40-2M4 62c10-4 18 2 26 0", 2), k("M0 134H266", 2)], [266, 140]);
  S4("carkey", "مفتاح سيارة", "Car key", "car", "carkey car", "clean,luxury,scrapbook", () => [k(O(84, 40, 26), 4), ro(18, 70, 130, bk(R(40, 72, 60, 108, 22), K === "" ? K : "#33282c"), ...[96, 122, 148].map((y) => `<path d="${R(56, y, 28, 14, 6)}" fill="#f6ead9"/>`)), k("M100 58c16 10 24 20 28 34", 3), bk(heart(140, 122, 30), WI)], [200, 200]);
  S4("steering", "ستيرن وطريق", "Behind the wheel", "car", "drive car", "film,editorial,bold", () => [b("M0 96L80 30h80l80 66z", BU), k("M110 30L96 96M134 30l14 66M121 38v10M121 58v14M121 82v12", 2.2), k("M0 96C60 84 180 84 240 96", 3), bk("M120 104a66 66 0 1 0 .1 0zM120 122a48 48 0 1 1-.1 0z", TE), k("M74 164c22-8 70-8 92 0M106 170l4 46M134 170l-4 46", 3), bk(O(120, 172, 17, 14), K === "" ? K : CR), f(heart(120, 172, 7), WI)], [240, 240]);
  S4("villa", "فيلا", "Villa", "home", "villa home lux", "editorial,luxury,clean", () => [bk(R(60, 34, 120, 56), CR), bk(R(24, 88, 176, 68), CR), bk("M50 22h140v14H50zM14 78h196v12H14z", TE), b(R(74, 48, 44, 32), SK), b(R(38, 102, 66, 42), SK), b(R(130, 104, 28, 52), WO), k(R(74, 48, 44, 32) + R(38, 102, 66, 42) + R(130, 104, 28, 52) + "M96 48v32M60 102v42M82 102v42M132 48v32M146 48v32M160 48v32", 2), k("M224 156C226 120 222 90 226 64", 4), ...[-70, -30, 10, 50, 95, 140, 185, 230].map((a) => g(`translate(226 62) rotate(${a})`, b("M0 0C16-8 34-6 42 8 28 2 12 4 0 0z", SA), k("M0 0C16-8 34-6 42 8 28 2 12 4 0 0z", 1.8))), b("M20 170c40-8 110-8 150 0-30 14-120 14-150 0z", SK), k("M20 170c40-8 110-8 150 0-30 14-120 14-150 0zM0 158H262", 2.2)], [270, 184]);
  S4("apartment", "عمارة وبلكونات", "Apartment", "home", "apartment home city", "film,vintage,editorial", () => [bk(R(46, 18, 110, 184), RO), k("M40 18h122M40 26h122", 3), ...[42, 92, 142].flatMap((y) => [58, 114].flatMap((x) => [b(R(x, y, 28, 32, 2), BU), k(R(x, y, 28, 32, 2) + `M${x + 14} ${y}v32M${x - 5} ${y + 34}h38v-12M${x - 5} ${y + 34}v-12M${x + 5} ${y + 34}v-10M${x + 14} ${y + 34}v-10M${x + 23} ${y + 34}v-10`, 2)])), lf(60, 76, -20, 0.5), lf(134, 126, 20, 0.5), k("M20 204H182", 2.4)], [200, 212]);
  S4("armchair", "كرسي وركن", "Armchair corner", "home", "living decor home", "clean,vintage,editorial", () => [bk("M52 100c-4-50 96-50 92 0v40H52z", SA), bk("M34 104c-2-18 24-20 26 0v34h76v-34c2-20 28-18 26 0l-6 66H40z", SA), k("M60 138h76M48 172l-6 24M148 172l6 24M80 76c10-4 30-4 40 0"), bk(R(74, 106, 44, 34, 8), BU), k("M184 196V70", 3), bk("M166 70l10-34h20l10 34z", CR), k("M170 196h28", 3)], [216, 204]);
  S4("lamp", "ركن دافي", "Side table", "home", "decor living plant", "clean,scrapbook,academia", () => [bk("M40 74l16-46h50l16 46z", BU), k("M81 74v44M62 120h38", 4), bk("M24 120h152v12H24z", WO), k("M42 132l-6 72M158 132l6 72", 3.4), bk(R(116, 100, 46, 10), WI), bk(R(120, 90, 38, 10), PE), bk("M134 62h22l-4 28h-14z", TE), lf(144, 62, -24, 0.9), lf(146, 60, 18, 1), k("M20 40l-12-6M22 60H8", 2)]);
  S4("pot", "مطبخ", "Kitchen", "home", "kitchen home", "scrapbook,vintage,clean", () => [bk("M36 96h112v66c0 16-10 24-24 24H60c-14 0-24-8-24-24z", TE), bk("M28 82h128v14H28z", TE), k("M82 82v-8h20v8M36 112H20v-10h16M148 112h16v-10h-16"), k("M70 58c-8-10 8-16 0-28M94 54c-8-10 8-16 0-28M118 58c-8-10 8-16 0-28", 2.4), ro(14, 176, 120, k("M176 40v80", 4), bk(O(176, 130, 12, 18), WO)), dots(8, 48, 126, 84, 46, 2.2)], [208, 196]);
  S4("window", "شباك ونباتات", "Window with plants", "home", "plant home garden calm", "scrapbook,pastel,film", () => [bk(R(38, 16, 124, 142, 2), SK), k("M100 16v142M38 80h124", 3), b("M44 150c20-30 40-10 50-30 20 30 40 0 62 30z", SA), bk("M26 158h148v10H26z", WO), ...[[56, TE], [100, CR], [144, RO]].flatMap(([x, q], i) => [lf(x, 142, -26, 0.8), lf(x, 142, 22, 0.85), lf(x, 140, -2, 0.95 + i * 0.05), bk(`M${x - 14} 140h28l-4 22h-20z`, q)])], [200, 182]);
  S4("housekey", "مفتاح البيت", "House key", "home", "housekey home apartment", "vintage,scrapbook,luxury", () => [ro(-34, 100, 100, bk("M100 20c20 0 34 14 34 34S120 88 108 90v78h20v14h-12v10h12v12h-28V90C82 88 66 74 66 54s14-34 34-34z", GO), f(heart(100, 52, 14), CR), k(heart(100, 52, 14), 2)), k("M140 34c20-10 34 4 30 20", 2.4)], [200, 210]);
  S4("bride", "عروس من الخلف", "Bride from behind", "wedding", "wedding wdress", "editorial,film,luxury", () => [b("M100 30C60 70 30 140 14 204c56 14 118 14 172 0C170 140 140 70 100 30z", BL), f("M86 40c-2-20 30-20 28 0 2 12-4 20-6 26h-16c-2-6-8-14-6-26z", "#5b3a2a"), b("M82 68h36l-4 40c16 32 34 62 50 92-42 10-86 10-128 0 16-30 34-60 50-92z", "#fffaf2"), k("M82 68h36l-4 40c16 32 34 62 50 92-42 10-86 10-128 0 16-30 34-60 50-92z"), k("M100 32C60 74 32 140 16 202M100 32c40 42 68 108 84 170M100 32c-18 50-30 110-34 168M100 32c18 50 30 110 34 168", 1.5), k("M94 72v30M100 72v30M106 72v30", 1.6), ...[0, 1, 2, 3, 4].map((i) => flower(82 + i * 9, 30 - i % 2 * 3, 5, RO))], [200, 214]);
  S4("ring", "خاتم", "Ring", "wedding", "ring engagement wedding jewelry", "luxury,clean,coquette", () => [bk("M100 78a58 58 0 1 0 .1 0zM100 96a40 40 0 1 1-.1 0z", GO), bk("M66 36l16-20h36l16 20-34 42z", SK), k("M66 36h68M82 16l8 20 10-20 10 20 8-20M90 36l10 42 10-42", 2), k("M100 4v-4M52 20l-8-6M148 20l8-6", 2.6)], [200, 204]);
  S4("bouquet", "مسكة ورد", "Bouquet", "wedding", "bouquet flowers wedding", "coquette,vintage,editorial", () => [...[[-50, 40, 82], [-25, 60, 60], [20, 140, 58], [48, 160, 84], [70, 168, 104], [-72, 34, 106]].map(([a, x, y]) => lf(x, y, a, 1.2)), k("M88 130l-10 78M100 132v78M112 130l10 78M94 130l22 76M106 130l-22 76", 3), flower(100, 58, 26, BL), flower(64, 78, 23, RO), flower(136, 78, 23, CR), flower(82, 108, 22, CR), flower(120, 108, 23, WI), bk("M76 134c16 8 32 8 48 0l-6 26c-12 6-24 6-36 0z", CR), k("M100 150c-20-8-30 6-14 12M100 150c20-8 30 6 14 12M96 156l-12 34M104 156l12 34", 2.4)], [200, 218]);
  S4("wcake", "كيكة عرس", "Wedding cake", "wedding", "weddingcake wedding", "luxury,clean,coquette", () => [bk(R(74, 34, 52, 40, 3), CR), bk(R(54, 74, 92, 50, 3), CR), bk(R(34, 124, 132, 60, 3), CR), k("M54 84c8 10 14 10 18 0 6 10 14 10 18 0 6 10 14 10 18 0 6 10 14 10 18 0 6 10 14 8 20 0M34 136c8 12 16 12 22 0 6 12 16 12 22 0 6 12 16 12 22 0 6 12 16 12 22 0 6 12 16 12 22 0 6 12 14 10 22 0", 2), k("M18 186h164M100 188v16M66 206h68", 3), flower(100, 24, 14, RO), flower(66, 74, 11, WI), flower(130, 122, 13, RO), lf(116, 28, 60, 0.6), lf(84, 28, -60, 0.6)], [200, 212]);
  S4("couple", "زوجين يمشون", "Couple walking", "wedding", "love wedding family", "film,vintage,editorial", () => [b(O(100, 90, 74), BU), f("M60 44c0-16 22-16 22 0 0 6-1 12-4 14 14 4 16 14 16 30l-2 40-4 76H74l-3-66-3 66H54l-4-76-2-40c0-16 4-26 16-30-3-2-4-8-4-14z", "#3a333c"), f("M112 52c-2-18 26-18 26 0 2 10 6 18 4 28 10 6 10 16 8 32l20 92c-24 6-60 6-84 0l20-92c-2-16-2-26 4-32-2-10 0-18 2-28z", CR), k("M112 80c-8 10-6 30 2 32h22c10-4 10-24 4-32M116 114c-6 32-14 64-22 92M134 114c6 32 14 64 24 90", 2), f("M112 52c-2-18 26-18 26 0 2 12 8 22 4 32-10 4-24 4-32 0-4-10 0-20 2-32z", "#6b3f2c"), k("M92 118c6 8 10 8 14 2", 5), k("M10 208c60-8 120-8 180 0", 2)], [200, 216]);
  S4("invite", "دعوة", "Invitation", "wedding", "hall wedding letters", "vintage,luxury,scrapbook", () => [bk(L2(20, 84, 100, 30, 180, 84, 180, 186, 20, 186), BL), bk(R(40, 40, 120, 96, 2), CR), k(R(50, 50, 100, 76, 2), 1.6), k("M74 74c10-10 22-10 26 2 4-12 16-12 26-2-6 14-16 20-26 26-10-6-20-12-26-26z", 2.4), k("M76 112h48", 2), b("M20 86l80 62 80-62v100H20z", BL), k("M20 86l80 62 80-62v100H20zM20 186l62-52M180 186l-62-52"), bk(O(100, 148, 14), WI)], [200, 200]);
  S4("shop", "محلي", "My shop", "business", "boutique project", "editorial,vintage,scrapbook", () => [bk(R(28, 78, 164, 116), CR), bk(L2(28, 44, 192, 44, 206, 84, 14, 84), TE), ...[0, 2, 4, 6].map((i) => b(L2(28 + i * 23.4, 44, 51.4 + i * 23.4, 44, 41 + i * 27.4 - 0, 84, 14 + i * 27.4, 84), CR)), k("M51 44L41 84M75 44l-6 40M98 44l-2 40M122 44l2 40M145 44l6 40M168 44l10 40M14 84c6 10 20 10 27 0 7 10 20 10 28 0 7 10 20 10 27 0 7 10 20 10 28 0 7 10 20 10 27 0 7 10 20 10 27 0 7 10 20 10 28 0", 2), k(L2(28, 44, 192, 44, 206, 84, 14, 84)), b(R(42, 106, 74, 66), SK), bk(R(134, 104, 42, 90), WO), k(R(42, 106, 74, 66), 2.6), k("M166 150v8", 4), k("M62 110v10M62 120c-12 4-12 14-10 50M62 120c12 4 12 14 10 50M92 128h14l4 42H88zM94 128c0-12 10-12 10 0", 2), bk(R(72, 18, 76, 26, 3), GO), k("M84 32h52", 2.4), k("M8 196H214", 2.4)], [220, 204]);
  S4("bags", "أكياس تسوق", "Shopping bags", "business", "shopping packaging boutique onlineshop", "coquette,collage,editorial", () => [bk(L2(24, 70, 104, 62, 114, 190, 30, 196), RO), k("M46 66C44 26 80 24 82 64", 3), bk(L2(100, 100, 178, 106, 170, 200, 104, 196), CR), k("M118 102c2-34 38-32 38 2", 3), f(heart(138, 152, 14), WI), k("M40 120c20-6 40-8 60-8", 2)], [200, 208]);
  S4("parcel", "طلبات أونلاين", "Online orders", "business", "packaging onlineshop project", "clean,scrapbook,collage", () => [bk(L2(24, 88, 100, 62, 176, 88, 100, 116), WO), bk(L2(24, 88, 100, 116, 100, 202, 24, 170), WO), bk(L2(176, 88, 100, 116, 100, 202, 176, 170), "#cda274"), b(L2(52, 78, 66, 73, 142, 100, 128, 106), CR), k("M62 75l76 27v22l-10-4", 2.2), bk(R(118, 136, 40, 26), CR, 2), k("M124 145h26M124 153h16", 2), bk("M112 10h40c6 0 10 4 10 10v20c0 6-4 10-10 10h-16l-10 12v-12h-14c-6 0-10-4-10-10V20c0-6 4-10 10-10z", BL), f(heart(132, 30, 10), WI)], [200, 212]);
  S4("laptop", "شغل من اللابتوب", "Laptop work", "business", "laptop freelance office design", "clean,editorial,academia", () => [bk("M40 36h140c6 0 8 4 8 8v92H32V44c0-4 4-8 8-8z", CR), b(R(46, 50, 128, 76), SK), k(R(46, 50, 128, 76), 2), bk("M14 136h192l10 22c0 4-4 6-8 6H12c-4 0-8-2-8-6z", CR), k("M92 148h36", 3), k("M60 110l24-26 18 14 34-34M122 62h16v16", 3), bk("M192 96h30l-3 38c0 6-24 6-24 0z", TE), k("M222 104c14-4 14 18-2 18M202 84c-4-6 4-8 0-16", 2)], [240, 172]);
  S4("coffee", "قهوة وكافيه", "Coffee", "business", "cafe drink", "film,clean,scrapbook", () => [bk("M44 74h100l-6 66c-2 16-14 24-28 24H78c-14 0-26-8-28-24z", CR), b("M46 76c20-12 76-12 96 0-16 12-80 12-96 0z", WO), k("M44 74c20-14 80-14 100 0-20 14-80 14-100 0zM142 88c26-10 32 34-6 36"), k("M94 78c-8-8-18 0 0 8 18-8 8-16 0-8z", 2), bk("M20 168c40 16 108 16 148 0-20 24-128 24-148 0z", RO), k("M80 48c-8-10 8-14 0-26M106 48c-8-10 8-14 0-26", 2.4)], [196, 196]);
  S4("camera", "كاميرا", "Camera", "business", "photography content memories", "film,vintage,scrapbook", () => [bk("M26 60h36l12-20h52l12 20h36c6 0 10 4 10 10v88c0 6-4 10-10 10H26c-6 0-10-4-10-10V70c0-6 4-10 10-10z", "#5b4650"), bk(O(100, 112, 40), CR), bk(O(100, 112, 27), PE), k("M86 104c2-6 8-10 14-10", 3), f(R(148, 74, 20, 12, 2), GO), f(O(38, 80, 6), TE), k("M16 100h40M144 100h40", 2), k("M26 60C10 20 60 0 100 14M174 60c16-40-34-60-74-46", 2.4)], [200, 174]);
  S4("ringlight", "زاوية المحتوى", "Content corner", "business", "content onlineshop podcast", "clean,coquette,collage", () => [bk("M100 14a56 56 0 1 0 .1 0zM100 30a40 40 0 1 1-.1 0z", BU), bk(R(84, 42, 32, 58, 5), CR), f("M94 60l16 10-16 10z", WI), k("M100 126v44M100 160l-34 44M100 160l34 44M100 160v46", 3.4), k("M30 24l-12-8M28 70H12M170 24l12-8M172 70h16", 2.6)], [200, 212]);
  S4("design", "لوحة تصميم", "Swatches", "business", "design art project", "collage,editorial,bold", () => [...[[-40, TE], [-20, BU], [0, SA], [20, PE], [40, WI]].map(([a, q]) => ro(a, 100, 190, bk(R(78, 24, 44, 172, 4), CR), b(R(78, 24, 44, 100, 4), q), k(R(78, 24, 44, 100, 4), 2))), f(O(100, 184, 5))], [200, 206]);
  S4("gradcap", "قبعة تخرج", "Graduation cap", "study", "graduation study", "academia,editorial,clean", () => [bk("M58 92v44c16 22 68 22 84 0V92z", "#4a4458"), bk(L2(100, 40, 188, 82, 100, 124, 12, 82), "#4a4458"), k("M100 82c30 4 58 6 62 14v40", 2.8), bk("M154 134h16l6 34c-8 4-20 4-28 0z", GO), k("M162 140v26", 1.6), f(star(40, 32, 12, 3, 4), GO), f(star(170, 30, 9, 2, 4), GO)], [200, 176]);
  S4("books", "كتب وچاي", "Books and tea", "study", "study reading library tea", "academia,scrapbook,vintage", () => [...[[24, 160, 150, WI], [34, 132, 132, PE], [20, 104, 146, BU]].flatMap(([x, y, w, q]) => [bk(R(x, y, w, 28, 3), q), b(R(x + w - 26, y + 6, 24, 16), CR), k(`M${x + w - 26} ${y + 6}h26M${x + w - 26} ${y + 22}h26M${x + w - 24} ${y + 14}h22M${x + 14} ${y}v28M${x + 24} ${y}v28`, 1.8)]), bk("M72 58h40c0 14-6 20-8 28l4 14H76l4-14c-2-8-8-14-8-28z", TE), k("M60 102h64", 3), k("M84 46c-6-8 6-12 0-22M100 46c-6-8 6-12 0-22", 2.2)], [196, 194]);
  S4("stetho", "سماعة طبية", "Stethoscope", "study", "medicine study", "clean,editorial,academia", () => [k("M58 14c-20 10-8 50 0 74 8 20 38 20 46 0 8-24 20-64 0-74", 5), k("M81 104v34c0 40 66 40 66 0v-20", 5), bk(O(147, 98, 22), WI), bk(O(147, 98, 11), CR), f(O(58, 14, 6)), f(O(104, 14, 6)), k("M20 150h20l8-18 12 40 10-22h14", 2.4)], [190, 184]);
  S4("blueprint", "هندسة", "Engineering", "study", "engineering study design", "clean,academia,editorial", () => [bk(L2(18, 60, 168, 40, 184, 160, 34, 180), PE), `<path d="M50 80l50-7 6 44-50 7zM100 73l44-6 10 72-88 12-4-32M76 77l3 22M118 98l30-4" fill="none" stroke="#f6ead9" stroke-width="2.4"/>`, bk("M92 44c0-40 74-44 78 0l12 2v10H80V46z", BU), k("M122 14v26M140 12v26", 2.4), ro(30, 40, 150, bk(R(34, 100, 10, 80), GO, 2), f("M34 180h10l-5 14z"))], [200, 200]);
  S4("plane", "طيارة", "Plane", "travel", "travel", "film,clean,vintage", () => [k("M8 160c40 10 70-4 92-34", 2), `<path d="M8 160c40 10 70-4 92-34" stroke="#f6ead9" stroke-width="2" stroke-dasharray="2 8" fill="none"/>`, bk("M188 24c8 8-4 24-14 34l-26 26 12 64-12 10-26-50-24 24 2 22-10 8-14-26-26-14 8-10 22 2 24-24-50-26 10-12 64 12 26-26c10-10 26-22 34-14z", CR), k("M158 46l10 10M118 84l12 12", 2), b("M20 40c4-14 22-14 26-4 12-4 20 14 8 18H22c-12 0-12-14-2-14z", SK), k("M20 40c4-14 22-14 26-4 12-4 20 14 8 18H22c-12 0-12-14-2-14z", 2)], [200, 180]);
  S4("suitcase", "جنطة سفر", "Suitcase", "travel", "travel", "vintage,scrapbook,clean", () => [k("M76 48V22h48v26", 5), bk(R(28, 48, 144, 126, 12), WO), b(R(56, 48, 14, 126), WI), b(R(130, 48, 14, 126), WI), k("M56 48v126M70 48v126M130 48v126M144 48v126"), f(R(56, 96, 14, 12, 2), GO), f(R(130, 96, 14, 12, 2), GO), bk(O(100, 88, 18), CR, 2), k("M88 88h24M100 76c-8 8-8 16 0 24 8-8 8-16 0-24", 1.8), ro(-8, 100, 140, bk(R(78, 126, 44, 26, 2), SK, 2))], [200, 184]);
  S4("paris", "برج إيفل", "Eiffel Tower", "travel", "paris travel city", "film,vintage,coquette", () => [b(O(100, 100, 74), BL), k("M100 6v16M92 60C90 110 74 156 52 202M108 60c2 50 18 96 40 142M96 24l-6 40h20l-6-40zM86 64h28M80 104h40M66 148h68M74 202c2-34 50-34 52 0M88 64l22 40M112 64l-22 40M80 104l42 44M120 104l-42 44M66 148l12 40M134 148l-12 40", 2.8), k("M30 204h140", 2.6), flower(44, 190, 13, RO), flower(160, 192, 11, WI), lf(58, 196, 50, 0.6)], [200, 210]);
  S4("istanbul", "إسطنبول", "Istanbul", "travel", "istanbul travel city", "film,vintage,editorial", () => [b(O(130, 70, 56), BU), bk("M62 124c0-46 86-46 86 0z", PE), k("M105 78V58M100 56c6 2 10-2 10-8", 2.6), bk(R(50, 124, 110, 40), CR), k("M70 164v-20c0-10 14-10 14 0v20M98 164v-24c0-10 14-10 14 0v24M126 164v-20c0-10 14-10 14 0v20", 2.2), bk("M24 164V60l8-24 8 24v104zM170 164V60l8-24 8 24v104z", CR), k("M20 84h24M166 84h24", 3), b("M0 170c40-8 170-8 210 0v24H0z", SK), k("M0 174c20-8 30 8 50 0s30 8 50 0 30 8 50 0 30 8 60 0M20 190c20-6 30 6 50 0s60 6 90 0", 2.2), k("M56 28c6-8 10-6 14 0 4-6 10-8 14 0M100 20c4-6 8-4 11 0 3-4 7-6 11 0", 2.2)], [212, 200]);
  S4("tower-city", "مدينة أبراج", "Skyline", "travel", "dubai city travel", "luxury,clean,editorial", () => [b(O(100, 92, 78), BL), bk("M96 12l8 0 4 40 6 0 4 56 8 0 4 90H70l4-90 8 0 4-56 6 0z", SK), k("M100 0v14M88 60v136M100 20v176M112 60v136", 1.6), bk(R(26, 118, 34, 80), PE), bk(L2(144, 96, 176, 82, 176, 198, 144, 198), WO), k("M34 130v60M44 130v60M54 130v60M152 104v90M162 100v94M8 200h184", 2)], [200, 206]);
  S4("beach", "بحر ونخلة", "Beach", "travel", "beach travel sun honeymoon", "film,pastel,vintage", () => [b(O(136, 54, 34), GO), b("M0 128c50-14 150-14 210 0v40H0z", SK), k("M0 130c30-10 40 8 70 0s40 8 70 0 40 6 70 0M20 148c20-8 30 6 50 0M130 150c20-6 30 6 60 0", 2.2), b("M0 168c60-20 140-20 210 0v36H0z", CR), k("M0 170c60-18 140-18 210 0", 2.2), k("M60 186C70 140 64 100 74 58", 5), ...[-200, -160, -120, -60, -20, 20].map((a) => g(`translate(74 58) rotate(${a})`, b("M0 0C20-14 46-12 60 10 40 0 18 6 0 0z", SA), k("M0 0C20-14 46-12 60 10 40 0 18 6 0 0z", 2))), bk("M130 178l50-14 6 12-50 16z", TE), k("M146 173l6 14M162 168l6 14", 2)], [212, 206]);
  S4("mountain", "جبال وكوخ", "Mountains", "travel", "snow nature travel", "scrapbook,vintage,academia", () => [bk("M8 160L70 50l34 52 26-36 66 94z", PE), b("M70 50l-20 36 14-6 10 10 12-12zM130 66l-14 20 12-4 8 8 10-8z", "#fffaf2"), k("M50 86l14-6 10 10 12-12M116 86l12-4 8 8 10-8", 2.2), bk(L2(84, 132, 112, 108, 140, 132), WI), bk(R(92, 132, 40, 28), WO), f(R(106, 140, 12, 20), BU), k(R(106, 140, 12, 20), 2), ...[[30, 160], [48, 166], [166, 162], [184, 168]].map(([x, y]) => b(L2(x, y - 46, x + 14, y, x - 14, y), SA) + k(L2(x, y - 46, x + 14, y, x - 14, y) + `M${x} ${y}v8`, 2)), k("M4 172h196", 2.2)], [206, 180]);
  S4("coins", "ادخار", "Savings", "money", "savings money gold", "clean,luxury,scrapbook", () => [bk("M50 60h100v116c0 12-10 16-20 16H70c-10 0-20-4-20-16z", SK), bk(R(44, 38, 112, 24, 4), WO), ...[[72, 172], [100, 176], [128, 170], [84, 152], [114, 154], [98, 132], [130, 144], [68, 142]].map(([x, y]) => bk(O(x, y, 15, 8), GO, 2)), bk(R(74, 84, 52, 32, 2), CR, 2.2), f(heart(100, 100, 9), WI), bk(O(100, 14, 13), GO, 2.4), k("M100 8v12", 2.4)], [200, 204]);
  S4("goldset", "ذهب", "Gold jewellery", "money", "gold jewelry lux", "luxury,vintage,editorial", () => [k("M34 14c0 80 32 118 66 118s66-38 66-118", 3), ...Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.1 + 0.8 * i / 10);
    return bk(O(100 - Math.cos(a) * 66, 30 + Math.sin(a) * 100, 8 - Math.abs(i - 5) * 0.5), GO, 2);
  }), bk("M100 134l18 20-18 30-18-30z", WI), k("M82 154h36M100 134v50", 1.8), bk(O(30, 166, 12), GO, 2), bk(O(170, 166, 12), GO, 2), k("M30 178v16M170 178v16", 3)], [200, 200]);
  S4("dumbbell", "تمرين", "Workout", "health", "gym health", "clean,bold,collage", () => [ro(-20, 110, 90, k("M70 90h80", 9), bk(R(24, 56, 26, 68, 8), RO), bk(R(48, 46, 24, 88, 8), RO), bk(R(148, 46, 24, 88, 8), RO), bk(R(170, 56, 26, 68, 8), RO)), k("M30 30l10 12M60 16l4 14M190 150l-10-12", 2.6)], [220, 180]);
  S4("yoga", "يوغا وهدوء", "Yoga", "health", "yoga calm health", "pastel,clean,film", () => [b(O(100, 84, 70), BU), f("M88 42c-2-18 26-18 24 0 0 8-4 14-8 16v6c16 4 20 16 22 34l16 30-8 6-18-22 2 24c30 4 52 12 60 24-20 12-46 6-78-2-32 8-58 14-78 2 8-12 30-20 60-24l2-24-18 22-8-6 16-30c2-18 6-30 22-34v-6c-4-2-8-8-8-16z", PE), f("M88 42c-2-18 26-18 24 0 0 5-2 9-4 12-6-4-14-8-20-12z", "#5b3a2a"), b("M10 176h180v12H10z", LI), k("M10 176h180v12H10z", 2.4)], [200, 196]);
  S4("sneaker", "مشي وركض", "Sneakers", "health", "running shoes gym", "film,clean,collage", () => [bk("M18 60c16 8 30 4 38-8l14-4 60 48c18 8 44 8 48 28v14H14c-4-26-4-52 4-78z", CR), bk("M14 126h166v14c0 6-4 8-10 8H24c-6 0-10-4-10-8z", TE), k("M70 48L58 78M84 60L74 82M98 72l-8 16M112 84l-6 12M18 60c6 16 4 40-2 60M130 96c-4 10-4 20-2 30", 2.2), k("M0 80h-14M4 100h-24M0 118h-12", 2.4)], [200, 156]);
  S4("padel", "بادل", "Padel", "health", "padel gym", "bold,clean,collage", () => [ro(24, 100, 100, bk("M100 14c38 0 54 26 50 58-4 26-26 44-38 58H88C76 116 54 98 50 72c-4-32 12-58 50-58z", PE), ...[[80, 46], [100, 42], [120, 46], [74, 66], [92, 64], [108, 64], [126, 66], [84, 86], [100, 84], [116, 86]].map(([x, y]) => f(O(x, y, 4.5), CR)), k("M86 130h28M88 134l6 66h12l6-66", 3), b("M92 142h16l-3 56h-10z", TE), k("M92 156l16 8M93 170l14 8M94 184l12 8", 2)), bk(O(34, 172, 17), BU), k("M20 164c10 2 16 10 16 24M46 160c-8 4-8 14 2 20", 1.8)], [200, 212]);
  S4("bowl", "أكل صحي", "Healthy bowl", "health", "health kitchen", "clean,pastel,scrapbook", () => [b("M36 84c8-30 30-46 50-36 14-22 50-14 54 8 20-4 34 12 34 28z", SA), k("M36 84c8-30 30-46 50-36 14-22 50-14 54 8 20-4 34 12 34 28", 2.4), bk(O(70, 70, 16), TE, 2.2), bk(O(140, 72, 14), RO, 2.2), bk("M96 76c-4-22 8-34 18-34s16 16 10 34z", "#cdd98f", 2.2), f(O(112, 66, 6), WO), bk("M24 84h160c-4 50-34 76-80 76S28 134 24 84z", CR), k("M34 104c40 10 100 10 142 0", 2), k("M78 164h54", 4)], [208, 176]);
  S4("tea", "استكان وراحة", "Tea", "calm", "tea iraq calm", "scrapbook,vintage,academia", () => [b("M72 74h56c-2 18-12 24-12 38 0 16 12 24 10 44H74c-2-20 10-28 10-44 0-14-10-20-12-38z", TE), k("M68 46h64c0 34-16 42-16 64 0 16 12 26 10 48-10 6-42 6-52 0-2-22 10-32 10-48 0-22-16-30-16-64zM71 72h58"), bk("M24 160c40 16 112 16 152 0-14 26-138 26-152 0z", CR), k("M154 150l30-26", 4), k("M88 32c-8-10 8-14 0-28M110 32c-8-10 8-14 0-28", 2.4)], [200, 190]);
  S4("journal", "دفتر يوميات", "Journal", "calm", "journal calendar calm", "scrapbook,academia,pastel", () => [bk("M104 40C80 26 48 26 22 38v124c28-10 58-10 82 4 24-14 54-14 82-4V38c-26-12-58-12-82 2z", CR), k("M104 40v126", 2.6), k("M36 62c18-4 36-4 54 2M36 82c18-4 36-4 54 2M36 102c18-4 30-4 40 0M118 64c18-6 36-6 54-2", 2), flower(146, 104, 15, RO), lf(136, 122, -40, 0.7), lf(158, 122, 40, 0.7), ro(32, 170, 160, bk(R(164, 100, 11, 78, 3), GO, 2.2), f("M164 178h11l-5 14z"))], [208, 190]);
  S4("lantern", "فانوس", "Lantern", "calm", "faith calm", "luxury,vintage,academia", () => [k("M100 26a12 12 0 1 0-.1 0z", 3), bk("M70 62c4-20 18-30 30-36 12 6 26 16 30 36z", GO), bk("M62 62h76l8 94H54z", BU), k("M100 62v94M80 62l-6 94M120 62l6 94", 2.4), bk("M46 156h108l6 18H40z", GO), f("M100 128c-14-14 0-26 0-36 0 10 14 22 0 36z", TE), k("M24 100l-14-4M176 100l14-4M30 134l-12 6M170 134l12 6", 2.4)], [200, 182]);
  S4("sleep", "نوم هادي", "Sleep", "calm", "sleep bedroom calm", "pastel,scrapbook,clean", () => [b("M120 14a52 52 0 1 0 44 78 44 44 0 1 1-44-78z", BU), k("M120 14a52 52 0 1 0 44 78 44 44 0 1 1-44-78z"), bk("M14 128c30-14 146-14 176 0v40H14z", LI), bk("M22 112c20-16 60-14 70 4-20 12-50 14-70-4z", CR), k("M14 168v14M190 168v14M30 142c40 10 100 10 146 0", 2.4), f(star(40, 50, 9, 2.5, 4)), f(star(176, 30, 11, 3, 4)), f(star(30, 84, 6, 2, 4))], [204, 188]);
  S4("polaroids", "صور وذكريات", "Photo memories", "friends", "polaroid memories photography", "film,scrapbook,collage", () => [ro(-12, 80, 100, bk(R(24, 34, 92, 112, 2), CR), b(R(32, 42, 76, 74), SK), b("M32 100c20-20 40-4 50-16 10 6 20 2 26 8v24H32z", SA), k(R(32, 42, 76, 74), 2)), ro(10, 130, 120, bk(R(88, 70, 92, 112, 2), CR), b(R(96, 78, 76, 74), RO), b(O(134, 106, 16), BU), k(R(96, 78, 76, 74), 2), f(heart(134, 166, 7), WI))], [200, 200]);
  S4("letter", "رسالة", "Letter", "friends", "letters love memories", "vintage,academia,coquette", () => [ro(-6, 100, 100, bk(R(44, 20, 112, 110, 2), CR), k("M58 44c12-6 16 6 28 0s16 6 28 0 14 6 26 0M58 62c12-6 16 6 28 0s16 6 28 0M58 80c12-6 16 6 28 0s16 6 28 0 14 6 26 0", 2)), bk("M22 90l78 52 78-52v88H22z", BL), k("M22 178l60-50M178 178l-60-50"), bk(O(100, 144, 13), WI, 2.4), f(heart(100, 144, 5), CR)], [200, 190]);
  S4("flowers", "ورد بالبيت", "Flowers in a jug", "calm", "flowers decor calm love", "vintage,coquette,scrapbook", () => [k("M84 122L64 62M96 120L98 44M108 122l30-58", 3), lf(74, 92, -50, 0.9), lf(122, 94, 50, 0.9), lf(98, 78, -30, 0.7), flower(62, 54, 21, RO), flower(100, 36, 23, BU), flower(140, 58, 21, WI), bk("M68 118h64c-2 12 14 24 14 46 0 18-10 32-22 32H76c-12 0-22-14-22-32 0-22 16-34 14-46z", SK), k("M132 128c26-8 30 30 10 36M66 152c20 8 50 8 68 0", 2.6)], [200, 202]);
  S4("cat", "قطة", "Cat", "calm", "pet calm", "film,scrapbook,clean", () => [bk("M44 96c-4-30 0-44 6-54l20 18c12-4 28-4 40 0l20-18c6 10 10 24 6 54 20 14 30 40 26 74-40 10-92 10-128 0-4-34-2-60 10-74z", WO), k("M66 88c4-4 10-4 14 0M100 88c4-4 10-4 14 0M86 100h8l-4 5zM90 105c-2 8-10 8-14 4M90 105c2 8 10 8 14 4M46 98l-22-6M46 106l-22 2M134 98l22-6M134 106l22 2", 2.2), k("M160 168c30-4 30-50 10-54", 7), k("M72 60l-2 14M90 56v14M108 60l2 14", 2.2)], [200, 184]);
  S4("telescope", "تلسكوب ونجوم", "Telescope", "study", "space study", "pastel,academia,film", () => [ro(-32, 100, 84, bk("M28 66h96v36H28z", PE), bk("M124 58h30v52h-30z", BU), bk("M14 72h14v24H14z", TE), k("M60 66v36M96 66v36", 1.8)), k("M100 104L70 204M104 104L134 204M102 104V196", 4), bk(O(102, 104, 10), K === "" ? K : RO), f(star(40, 34, 12, 3, 4), GO), f(star(176, 120, 9, 2.5, 4), GO), f(star(24, 130, 7, 2, 4), GO), dots(6, 20, 20, 60, 90, 1.8)]);
  S4("saturn", "زحل", "Saturn", "study", "space", "pastel,collage,film", () => [bk(O(100, 104, 50), BU), k("M54 84c30 12 62 10 92-4M52 108c32 12 66 12 97-2M62 132c26 8 52 8 76-2", 1.8), ro(-18, 100, 104, `<path d="M52 92C10 98-4 116 12 126c26 16 150 16 176 0 16-10 2-28-40-34" fill="none" stroke="${TE}" stroke-width="9" stroke-linecap="round" transform="translate(-3 4)"/>`, k("M52 92C10 98-4 116 12 126c26 16 150 16 176 0 16-10 2-28-40-34")), f(star(34, 38, 13, 3, 4)), f(star(170, 44, 9, 2.5, 4)), f(star(160, 186, 8, 2, 4)), dots(8, 16, 20, 170, 170, 1.7)], [200, 210]);
  S4("football", "كرة قدم", "Football", "health", "football gym", "collage,film,clean", () => [b(O(100, 100, 74), CR), k(O(100, 100, 74), 3), f(L2(100, 72, 126, 91, 116, 121, 84, 121, 74, 91)), k("M100 72V40M126 91l31-10M116 121l19 27M84 121l-19 27M74 91L43 81", 2.4), f("M84 28c10-3 22-3 32 0l-16 12z"), f("M157 81l14-6c4 9 5 18 5 28l-11-4z"), f("M135 148l10-4c-6 11-14 19-24 25l0-11z"), f("M65 148l14 10 0 11C69 163 60 155 55 144z"), f("M43 81l-8 18-11 4c0-10 2-19 5-28z"), k("M6 176c10-6 20-8 32-8M14 192c12-6 26-8 42-7", 2.2)], [200, 204]);
  S4("medal", "ميدالية", "Medal", "health", "trophy football gym running", "collage,clean,film", () => [bk("M58 6h34l20 74-26 14z", TE), bk("M142 6h-34L88 80l26 14z", PE), bk(O(100, 138, 48), BU), k(O(100, 138, 37), 1.6), f(star(100, 139, 26, 11, 5), WI)], [200, 200]);
  S4("tent", "خيمة وجبل", "Tent by a mountain", "travel", "camping nature snow travel", "film,scrapbook,vintage", () => [b("M4 150L70 34l36 58 22-34 68 92z", SK), k("M4 150L70 34l36 58 22-34 68 92"), f("M70 34l20 33-10 6-9-9-9 11-11-5z", "#fff"), k("M51 70l11 5 9-11 9 9 10-6", 2), bk("M38 190L96 104l62 86z", TE), bk("M78 190l18-86 24 86z", BU), k("M96 104l-6-12M96 104l5-12", 2.2), k("M10 191H190", 2.6), f(star(160, 28, 10, 2.5, 4)), f(star(24, 40, 7, 2, 4))], [200, 204]);
  S4("scales", "ميزان العدالة", "Scales of justice", "business", "law office", "editorial,academia,luxury", () => [k("M100 26V186", 5), bk("M62 186h76l8 16H54z", GO), bk(O(100, 24, 9), GO), k("M36 52C62 40 80 48 100 44s40-8 66 2", 4), k("M36 52L14 118M36 52l24 66M166 46l-24 66M166 46l22 66", 1.8), bk("M8 118h58c-4 20-16 27-29 27S12 138 8 118z", WI), bk("M136 112h58c-4 20-16 27-29 27s-25-7-29-27z", WI), k("M100 70c-8 0-12 6-12 10M100 70c8 0 12 6 12 10", 1.8)], [202, 210]);
  S4("sprout", "إيدين وشتلة", "Hands with a seedling", "nature", "volunteer plant nature garden", "scrapbook,clean,pastel", () => [k("M100 124C100 96 98 78 100 58", 3.4), lf(100, 82, -52, 1.25), lf(100, 74, 50, 1.35), lf(100, 62, 0, 1.05), bk("M66 128c10-12 58-12 68 0 4 8-8 14-34 14s-38-6-34-14z", "#7a4a30"), bk("M18 126c-8 4-8 14 0 22 16 18 34 34 62 38h42c28-4 46-20 62-38 8-8 8-18 0-22-10-4-20 6-34 12-12 6-28 10-50 10s-38-4-50-10c-14-6-24-16-32-12z", "#d9a27e"), k("M60 146c14 10 26 12 42 12M140 146c-10 6-18 9-28 11M100 158v26", 2)], [200, 200]);
  S4("lightstick", "لايت ستك وقلب", "Fan light stick", "party", "kpop concert party", "coquette,pastel,collage", () => [b(O(100, 66, 52), LI), k(O(100, 66, 52), 3), f(heart(100, 70, 26), RO), k("M66 46c6-12 16-18 28-20", 2.4), bk("M86 116h28v14H86z", K === "" ? K : BL), bk("M89 130h22l-3 68H92z", CR), k("M95 146h10M95 156h10", 2), f(star(168, 34, 11, 3, 4)), f(star(30, 30, 9, 2.5, 4)), f(star(172, 112, 8, 2, 4)), k("M28 78l-14 2M34 104l-12 8M172 76l14 0", 2.4)], [200, 210]);
  S4("scarves", "شالات وحجابات", "Folded scarves", "fashion", "abaya fashion", "coquette,editorial,clean", () => [bk("M22 150h152c8 0 12 6 12 14s-4 16-12 16H22c-8 0-12-8-12-16s4-14 12-14z", PE), bk("M26 118h146c8 0 12 7 12 15s-4 15-12 15H26c-8 0-12-7-12-15s4-15 12-15z", RO), bk("M30 86h138c8 0 12 7 12 15s-4 15-12 15H30c-8 0-12-7-12-15s4-15 12-15z", BU), k("M30 164h120M34 133h112M38 101h106", 1.6), bk("M56 86c2-30 18-48 44-50 28 2 44 20 46 50z", LI), k("M72 84c4-22 14-34 28-38 14 4 24 16 28 38M88 84c2-14 6-22 12-28 6 6 10 14 12 28", 1.8), k("M140 180l4 14M150 180l2 14M160 180l0 14M130 180l4 14", 2)], [198, 204]);
  S4("quill", "دفتر وقلم حبر", "Notebook and pen", "art", "journal reading letters", "academia,vintage,film", () => [ro(-8, 90, 120, bk("M26 54h112v136H26z", CR), k("M44 80h76M44 98h76M44 116h60M44 134h70M44 152h44", 1.8), k("M26 54c-6 0-6 10 0 10M26 84c-6 0-6 10 0 10M26 114c-6 0-6 10 0 10M26 144c-6 0-6 10 0 10M26 172c-6 0-6 10 0 10", 2.2)), ro(38, 140, 90, bk("M130 6h20v100h-20z", WI), bk("M132 106h16l-8 40z", GO), k("M140 122v18", 1.8), k("M130 30h20", 2)), f(O(94, 168, 3)), k("M94 168c-10 8-24 4-30 12", 2)], [206, 212]);
  S4("phone", "تلفوني الجديد", "New phone", "tech", "phone content", "pastel,clean,coquette", () => [ro(-9, 100, 120, bk("M62 18h76c9 0 14 6 14 14v176c0 8-5 14-14 14H62c-9 0-14-6-14-14V32c0-8 5-14 14-14z", PE), f("M58 30h84c2 0 4 2 4 4v172c0 2-2 4-4 4H58c-2 0-4-2-4-4V34c0-2 2-4 4-4z", BL), k("M58 30h84c2 0 4 2 4 4v172c0 2-2 4-4 4H58c-2 0-4-2-4-4V34c0-2 2-4 4-4z", 1.8), k("M88 24h24", 2.6), `<text x="100" y="74" text-anchor="middle" font-family="Georgia,serif" font-size="27" fill="${K}">20:27</text>`, flower(100, 134, 26, RO), lf(78, 164, -40, 0.8), lf(124, 164, 42, 0.8), k("M84 200h32", 3)), f(star(178, 44, 12, 3, 4), GO), f(star(22, 190, 9, 2.5, 4), GO)], [200, 240]);
  S4("phones", "تلفونات بألوانها", "Phones in three colours", "tech", "phone", "collage,clean,film", () => [...[[-13, 42, SA], [0, 74, BU], [13, 106, LI]].map(([a, x, c2]) => ro(a, x + 28, 190, bk(R(x, 40, 62, 142, 13), c2), bk(R(x + 8, 52, 46, 17, 8.5), CR, 2), f(O(x + 18, 60.5, 5)), f(O(x + 33, 60.5, 5)), f(O(x + 46, 60.5, 2.2), TE), k(`M${x + 62} 84v18`, 3))), f(star(30, 34, 11, 3, 4)), f(star(186, 30, 9, 2.5, 4))], [212, 214]);
  S4("notebook-pc", "لابتوبي الجديد", "New laptop", "tech", "laptop office freelance", "clean,editorial,pastel", () => [bk("M48 32h144c7 0 10 4 10 10v92H38V42c0-6 3-10 10-10z", SK), f(R(50, 44, 140, 84, 3), CR), k(R(50, 44, 140, 84, 3), 1.8), b(R(58, 52, 40, 32, 2), BL), k(R(58, 52, 40, 32, 2), 1.6), b(R(104, 52, 34, 46, 2), SA), k(R(104, 52, 34, 46, 2), 1.6), b(R(144, 52, 38, 26, 2), BU), k(R(144, 52, 38, 26, 2), 1.6), b(R(58, 90, 40, 30, 2), LI), k(R(58, 90, 40, 30, 2), 1.6), k("M104 106h34M104 114h24", 2), f(heart(163, 100, 13), WI), bk("M38 134h164l26 30c2 4 0 8-6 8H18c-6 0-8-4-6-8z", CR), k("M50 142h140M46 149h148M42 156h156M98 164h44", 1.6)], [240, 184]);
  S4("tablet-pen", "تابلت وقلم", "Tablet and pen", "tech", "tablet design art study", "pastel,academia,clean", () => [ro(-6, 100, 100, bk(R(20, 26, 150, 158, 10), WI), f(R(31, 37, 128, 136, 3), CR), k(R(31, 37, 128, 136, 3), 1.8), flower(82, 92, 27, RO), k("M82 122c-2 16 0 26 6 36M86 142c12-2 20-8 24-18", 2.6), lf(112, 126, 46, 0.7), k("M118 58h28M118 68h20", 2)), ro(32, 168, 120, bk("M162 46h13v118h-13z", CR), bk("M162 164h13l-6.5 20z", K === "" ? K : GO), k("M162 62h13", 2))], [212, 204]);
  S4("smartwatch", "ساعة ذكية", "Smart watch", "tech", "watch health gym calendar", "clean,luxury,film", () => [bk("M72 60L78 8h44l6 52z", TE), bk("M72 150l6 52h44l6-52z", TE), k("M94 18v.5M106 18v.5M100 176v.5M100 186v.5", 5), bk(O(100, 105, 54), CR), f(O(100, 105, 43)), `<circle cx="100" cy="105" r="35" fill="none" stroke="#4d3f46" stroke-width="7"/><path d="M100 70a35 35 0 1 1-33 24" fill="none" stroke="${BU}" stroke-width="7" stroke-linecap="round"/>`, `<text x="100" y="113" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#f6ead9">10:10</text>`, bk(R(154, 98, 9, 15, 3), BU, 2)], [200, 212]);
  S4("earbuds", "سماعات لاسلكية", "Wireless earbuds", "tech", "earbuds music", "coquette,pastel,clean", () => [bk("M40 110h120v34c0 28-24 46-60 46s-60-18-60-46z", LI), k("M40 122h120M94 150h12", 2.2), bk("M44 104C40 66 62 44 100 44s60 22 56 60z", LI), f("M56 104c0-26 18-44 44-44s44 18 44 44z", "#fff"), k("M56 104c0-26 18-44 44-44s44 18 44 44", 1.8), ...[[78, -1], [122, 1]].map(([x, d]) => bk(`M${x} 66c9 0 14 6 14 14s-5 13-10 14l-1 12h-7l-1-12c-6-1-10-6-10-14s6-14 15-14z`, CR, 2) + f(O(x + d * 3, 80, 4))), f(star(174, 40, 11, 3, 4)), f(star(24, 62, 8, 2, 4)), k("M20 30c8-8 18-8 26-2M168 20c6-4 12-4 18 0", 2)], [200, 206]);
  S4("overear", "سماعات راس كبيرة", "Over-ear headphones", "tech", "earbuds music podcast", "vintage,film,collage", () => [k("M40 122C36 54 66 22 102 22s66 32 62 100", 13), `<path d="M40 122C36 54 66 22 102 22s66 32 62 100" fill="none" stroke="${WO}" stroke-width="7.5" stroke-linecap="round"/>`, bk("M34 104c-18 4-24 22-22 42s14 32 28 30l10-4-6-70z", RO), bk("M168 104c18 4 24 22 22 42s-14 32-28 30l-10-4 6-70z", RO), bk("M44 100h14c5 0 8 4 8 9v56c0 5-3 9-8 9H46z", K === "" ? K : CR), bk("M160 100h-14c-5 0-8 4-8 9v56c0 5 3 9 8 9h14z", CR), k("M24 126c-2 12-1 22 3 32M178 126c2 12 1 22-3 32", 2)], [204, 190]);
  S4("gamepad", "يد ألعاب", "Game controller", "tech", "hobbygame", "bold,collage,film", () => [bk("M58 52h100c30 0 46 32 50 74 2 24-22 32-36 14l-18-24H62l-18 24c-14 18-38 10-36-14 4-42 20-74 50-74z", SA), bk("M52 74h12v12h12v12H64v12H52V98H40V86h12z", CR, 2.2), ...[[158, 74, TE], [172, 88, BU], [144, 88, PE], [158, 102, WI]].map(([x, y, c2]) => f(O(x, y, 7), c2) + k(O(x, y, 7), 1.8)), f(O(94, 100, 10)), f(O(122, 100, 10)), f(O(94, 98, 5.5), LI), f(O(122, 98, 5.5), LI), k("M98 68h20M102 76h12", 2.6), k("M66 50c2-10 18-10 22 0M128 50c4-10 20-10 22 0", 2.6)], [216, 164]);
  S4("desk-setup", "مكتب بشاشة كبيرة", "Desk with a big screen", "tech", "monitor office laptop decor content", "clean,editorial,film", () => [bk(R(54, 22, 142, 88, 6), K === "" ? K : PE), f(R(62, 30, 126, 72, 2), BL), b("M62 102l34-38 24 24 20-18 48 32z", SA), k("M62 102l34-38 24 24 20-18 48 32", 2), f(O(160, 48, 9), BU), k(R(62, 30, 126, 72, 2), 1.8), bk("M116 110h18l4 26h-26z", CR, 2.2), k("M98 136h54", 4), bk("M12 138h228v12H12z", WO), k("M30 150v46M222 150v46", 4), bk("M206 104h20l-3 34h-14z", TE, 2.2), lf(214, 104, -24, 0.8), lf(220, 104, 22, 0.9), bk(R(86, 128, 50, 8, 2), CR, 1.8), bk("M22 138c0-6 4-9 9-9s9 3 9 9z", LI, 2), k("M31 129V74l20-14", 3), bk("M42 50l22 10-14 14z", BU, 2.2)], [250, 200]);
  S4("speaker", "سبيكر صغير", "Little speaker", "tech", "speaker music party picnic", "vintage,film,scrapbook", () => [k("M66 56c0-34 70-34 70 0", 5), bk(R(28, 54, 146, 122, 22), TE), f(R(42, 68, 118, 94, 12), CR), k(R(42, 68, 118, 94, 12), 2), f(O(101, 115, 35)), k(O(101, 115, 35), 2), f(O(101, 115, 23), BU), f(O(101, 115, 8)), dots(18, 50, 76, 100, 78, 1.8), bk(O(46, 48, 7), BU, 2), k("M184 82c10 12 10 34 0 48M194 70c18 22 18 56 0 76", 2.6)], [214, 186]);
  S4("ereader", "قارئ كتب", "E-reader", "tech", "tablet reading", "academia,vintage,clean", () => [ro(8, 90, 110, bk(R(30, 20, 122, 170, 10), SA), f(R(42, 34, 98, 128, 2), CR), k(R(42, 34, 98, 128, 2), 1.8), k("M54 52h48M54 66h74M54 78h74M54 90h60M54 108h74M54 120h74M54 132h42", 2.2), k("M80 176h22", 3)), bk("M150 142h34v24c0 10-7 16-17 16s-17-6-17-16z", TE), k("M184 148c14-2 14 18 0 18M158 134c-4-6 4-8 0-14M170 134c-4-6 4-8 0-14", 2.2)], [212, 206]);
  var ink_default = A4;

  // src/library/gloss.js
  var A5 = [];
  var f12 = (n) => Math.round(n * 10) / 10;
  var S5 = (id, ar, en, c2, st, w, h2, art) => A5.push({ id: "g-" + id, ar, en, cat: "tech", c: c2, kw: "واقعي realistic real", st, w, h: h2, look: "gloss", art: () => {
    const p2 = "g" + id.replace(/\W/g, "") + "-", defs = [], u = (n) => `url(#${p2}${n})`, stops = (s) => s.map(([o, c3, a]) => `<stop offset="${o}" stop-color="${c3}"${a === void 0 ? "" : ` stop-opacity="${a}"`}/>`).join("");
    const k2 = { u, lg: (n, x1, y1, x2, y2, s) => {
      defs.push(`<linearGradient id="${p2}${n}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`);
      return u(n);
    }, rg: (n, x, y, r, s, fx = x, fy = y) => {
      defs.push(`<radialGradient id="${p2}${n}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}" fx="${fx}" fy="${fy}">${stops(s)}</radialGradient>`);
      return u(n);
    }, blur: (n, d) => {
      defs.push(`<filter id="${p2}${n}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${d}"/></filter>`);
      return u(n);
    }, clip: (n, ...d) => {
      defs.push(`<clipPath id="${p2}${n}">${d.map((q) => q[0] === "<" ? q : `<path d="${q}"/>`).join("")}</clipPath>`);
      return u(n);
    } };
    const body = art(k2).flat(9).join("");
    return [`<defs>${defs.join("")}</defs>`, body];
  } });
  var P = (d, fill, x = "") => `<path d="${d}" fill="${fill}" ${x}/>`;
  var K2 = (d, s, w, x = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  var G = (t3, ...c2) => `<g ${t3}>${c2.flat(9).join("")}</g>`;
  var T2 = (x, y, s, t3, fill, w = 300) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Helvetica Neue,Arial,sans-serif" font-weight="${w}" font-size="${s}" fill="${fill}">${t3}</text>`;
  var STEEL = [[0, "#6f7480"], [0.12, "#f3f5f8"], [0.3, "#a9aeb9"], [0.55, "#e4e7ec"], [0.8, "#8d929e"], [1, "#d5d8de"]];
  var GOLD = [[0, "#8d7762"], [0.12, "#fdf4e9"], [0.3, "#c4ad95"], [0.55, "#efe2d2"], [0.8, "#a38c75"], [1, "#e2d2bf"]];
  var dusk = (k2, n, x, y, w, h2, clip2, o = {}) => {
    const Y = (v) => f12(y + h2 * v), X = (v) => f12(x + w * v), b2 = k2.blur(n + "b", w * 0.035);
    return G(
      `clip-path="${clip2}"`,
      P(R(x, y, w, h2), k2.lg(n + "sky", x, y, x, y + h2, o.sky || [[0, "#2c3566"], [0.28, "#7a5c95"], [0.48, "#e58f8b"], [0.62, "#ffd0a0"], [1, "#ffe7c4"]])),
      P(O(X(0.66), Y(0.5), w * 0.09), "#fff3d6", `filter="${b2}"`),
      P(O(X(0.66), Y(0.5), w * 0.055), "#fffaf0"),
      G(`filter="${b2}" opacity=".5"`, P(O(X(0.25), Y(0.33), w * 0.3, h2 * 0.02), "#ffd9cf"), P(O(X(0.8), Y(0.25), w * 0.26, h2 * 0.015), "#f7c1c4")),
      P(`M${x} ${Y(0.6)}C${X(0.15)} ${Y(0.52)} ${X(0.24)} ${Y(0.56)} ${X(0.36)} ${Y(0.61)}S${X(0.62)} ${Y(0.55)} ${X(0.76)} ${Y(0.6)} ${X(0.92)} ${Y(0.57)} ${X(1)} ${Y(0.59)}V${Y(1)}H${x}z`, k2.lg(n + "h1", x, Y(0.54), x, Y(0.75), [[0, "#b87f9c"], [1, "#e8b3a5"]])),
      P(`M${x} ${Y(0.71)}C${X(0.2)} ${Y(0.62)} ${X(0.4)} ${Y(0.7)} ${X(0.55)} ${Y(0.73)}S${X(0.85)} ${Y(0.65)} ${X(1)} ${Y(0.69)}V${Y(1)}H${x}z`, k2.lg(n + "h2", x, Y(0.64), x, Y(0.9), [[0, "#80567f"], [1, "#b9788d"]])),
      P(`M${x} ${Y(0.82)}C${X(0.25)} ${Y(0.75)} ${X(0.45)} ${Y(0.86)} ${X(0.65)} ${Y(0.83)}S${X(0.9)} ${Y(0.76)} ${X(1)} ${Y(0.8)}V${Y(1)}H${x}z`, k2.lg(n + "h3", x, Y(0.77), x, Y(1), [[0, "#4a3560"], [1, "#2c2145"]]))
    );
  };
  var glare = (k2, n, clip2, x, y, w, h2, a = 0.2) => G(`clip-path="${clip2}"`, P(L2(f12(x + w * 0.42), y, x + w, y, x + w, f12(y + h2 * 0.5), f12(x + w * 0.1), y + h2, x, y + h2, x, f12(y + h2 * 0.86)), k2.lg(n, x, y, x + w, y + h2, [[0, "#fff", a * 0.2], [0.45, "#fff", a], [0.72, "#fff", a * 0.35], [1, "#fff", 0]])));
  var lens = (k2, n, x, y, r) => [P(O(x, y, r * 1.16), k2.lg(n + "r", x - r, y - r, x + r, y + r, [[0, "#f8f9fb"], [0.5, "#8b909b"], [1, "#e9ebef"]])), P(O(x, y, r), "#0d0f16"), P(O(x, y, r * 0.78), k2.rg(n + "g", x, y, r * 0.78, [[0, "#050609"], [0.35, "#10182e"], [0.62, "#27407a"], [0.8, "#141a30"], [1, "#07080d"]])), P(O(x, y, r * 0.3), "#030306"), P(O(x - r * 0.3, y - r * 0.34, r * 0.17), "#fff", 'opacity=".85"'), P(O(x + r * 0.28, y + r * 0.3, r * 0.1), "#9db8ff", 'opacity=".6"'), K2(`M${f12(x - r * 0.6)} ${f12(y + r * 0.1)}A${f12(r * 0.62)} ${f12(r * 0.62)} 0 0 1 ${f12(x)} ${f12(y - r * 0.61)}`, "#8fb0ff", r * 0.07, 'opacity=".5"')];
  S5("phone", "تلفون واقعي", "Phone, realistic", "phone content", "clean,luxury,editorial", 300, 560, (k2) => {
    const c2 = k2.clip("s", R(27, 25, 236, 502, 30));
    return [P(R(22, 14, 256, 532, 42), k2.lg("side", 22, 0, 278, 0, [[0, "#4d5160"], [0.93, "#565b6b"], [0.965, "#e9ecf2"], [1, "#7c8190"]])), P(R(277, 150, 4, 62, 2), k2.lg("b1", 0, 150, 0, 212, STEEL)), P(R(277, 232, 4, 38, 2), k2.lg("b2", 0, 232, 0, 270, STEEL)), P(R(16, 14, 258, 526, 41), k2.lg("fr", 16, 14, 274, 540, [[0, "#f4f6fa"], [0.2, "#8f95a3"], [0.5, "#dfe3ea"], [0.75, "#747a89"], [1, "#eceff4"]])), P(R(19, 17, 252, 518, 38), "#07080c"), dusk(k2, "w", 27, 25, 236, 502, c2), P(O(145, 46, 7), "#05060a"), P(O(143.5, 44.5, 2), "#3a4c86"), T2(145, 142, 74, "20:27", "#fff", 200), T2(145, 172, 15, "31.12", "#ffffffd0", 400), P(R(100, 508, 90, 5, 2.5), "#fff", 'opacity=".85"'), glare(k2, "gl", c2, 27, 25, 236, 502, 0.26), K2(R(20.5, 18.5, 249, 515, 37), k2.lg("ed", 20, 18, 270, 534, [[0, "#fff", 0.55], [0.3, "#fff", 0], [0.75, "#fff", 0], [1, "#fff", 0.35]]), 1.4)];
  });
  S5("phones", "تلفونات بألوان، واقعي", "Phones in three colours, realistic", "phone", "clean,pastel,collage", 560, 500, (k2) => [[-15, 236, "#b9c9b6", "#8ea58c", "#e3ece0", "a"], [15, 324, "#c9bbe4", "#9c8ac2", "#eae2f8", "c"], [0, 280, "#f0d9a6", "#cfae6a", "#fff2d3", "b"]].map(([a, cx, c1, c2, c3, n]) => {
    const x = cx - 92, c4 = k2.clip("s" + n, R(x + 3, 53, 178, 384, 32));
    return [a ? "" : G(`clip-path="${k2.clip("un", `<path d="${R(144, 50, 184, 390, 35)}" transform="rotate(-15 236 470)"/>`, `<path d="${R(232, 50, 184, 390, 35)}" transform="rotate(15 324 470)"/>`)}"`, P(R(x - 4, 54, 192, 390, 38), "#1b1420", `opacity=".6" filter="${k2.blur("sh", 9)}"`)), G(`transform="rotate(${a} ${cx} 470)"`, P(R(x, 50, 184, 390, 35), k2.lg("f" + n, x, 0, x + 184, 0, [[0, c2], [0.03, "#fff"], [0.08, c2], [0.92, c1], [0.97, "#fff"], [1, c2]])), P(R(x + 3, 53, 178, 384, 32), k2.lg("g" + n, x, 50, x + 184, 440, [[0, c3], [0.35, c1], [0.7, c1], [1, c2]])), G(`clip-path="${c4}"`, P(L2(x + 120, 40, x + 200, 40, x + 60, 460, x - 40, 460), "#fff", `opacity=".3" filter="${k2.blur("hl" + n, 16)}"`)), P(R(x + 16, 80, 152, 50, 25), c2, `opacity=".55" filter="${k2.blur("bs" + n, 4)}"`), P(R(x + 16, 76, 152, 50, 25), k2.lg("br" + n, 0, 76, 0, 126, [[0, "#fff"], [0.08, c1], [0.9, c1], [1, c2]])), P(R(x + 19, 79, 146, 44, 22), k2.lg("bi" + n, x, 79, x + 146, 123, [[0, "#23242c"], [0.5, "#3a3c47"], [1, "#15161b"]])), lens(k2, "l1" + n, x + 43, 101, 15), lens(k2, "l2" + n, x + 85, 101, 15), P(O(x + 122, 101, 6.5), k2.rg("fl" + n, x + 122, 101, 6.5, [[0, "#fffdf2"], [0.6, "#ffe9b0"], [1, "#c9b48a"]])), P(O(x + 144, 101, 2.4), "#0a0a0e"), K2(R(x + 1, 51, 182, 388, 34), "#fff", 1, 'opacity=".5"'))];
  }));
  S5("laptop", "لابتوب واقعي", "Laptop, realistic", "laptop office freelance", "clean,editorial,luxury", 760, 500, (k2) => {
    const c2 = k2.clip("s", R(124, 36, 512, 318, 6)), B = (u, v) => {
      const w = v ** 1.18, l = 92 - 72 * w, r = 668 + 72 * w;
      return [f12(l + (r - l) * u), f12(376 + 82 * w)];
    }, quad = (u0, v0, u1, v1) => L2(...B(u0, v0), ...B(u1, v0), ...B(u1, v1), ...B(u0, v1)), keys2 = [];
    for (let r = 0; r < 5; r++) {
      const n = 14, v0 = 0.07 + r * 0.108, v1 = v0 + 0.088;
      if (r === 4) for (const [a, b2] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 9.5], [9.5, 10.5], [10.5, 11.5], [11.5, 12.7], [12.7, 14]]) keys2.push([a, b2, v0, v1]);
      else for (let i = 0; i < n; i++) keys2.push([i, i + 1, v0, v1]);
    }
    return [
      P(R(106, 16, 548, 360, 18), k2.lg("lid", 106, 16, 654, 376, GOLD)),
      P(R(109, 19, 542, 356, 15.5), "#0a0b10"),
      dusk(k2, "w", 124, 36, 512, 318, c2),
      P(O(380, 27.5, 2.6), "#20263a"),
      P(O(379.4, 27, 0.9), "#6f8fd8"),
      glare(k2, "gl", c2, 124, 36, 512, 318, 0.17),
      [150, 500].map((x, m) => P(R(x, 362, 110, 16, 7), k2.lg("hg" + m, 0, 362, 0, 378, [[0, "#8f7a65"], [0.35, "#f7ece0"], [1, "#806c58"]]))),
      P(L2(...B(0, 0), ...B(1, 0), ...B(1, 1), ...B(0, 1)), k2.lg("dk", 0, 376, 0, 458, [[0, "#b79f88"], [0.12, "#dccab6"], [0.6, "#ecdfd0"], [1, "#f8f0e6"]])),
      P(quad(0.075, 0.045, 0.925, 0.63), k2.lg("kb", 0, 380, 0, 430, [[0, "#9d8872"], [1, "#c6b39d"]])),
      keys2.map(([a, b2, v0, v1]) => {
        const s = 0.85 / 14, u0 = 0.075 + a * s + 4e-3, u1 = 0.075 + b2 * s - 4e-3;
        return P(quad(u0, v0, u1, v1), "#4a3c36") + K2(`M${B(u0 + 3e-3, v0 + 4e-3).join(" ")}L${B(u1 - 3e-3, v0 + 4e-3).join(" ")}`, "#8d786c", 0.7);
      }),
      P(quad(0.36, 0.68, 0.64, 0.94), k2.lg("tp", 0, 432, 0, 452, [[0, "#d9c8b4"], [1, "#efe4d6"]]), 'stroke="#b9a48d" stroke-width=".9"'),
      P(`M20 458H740V464C740 472 728 476 716 476H44C32 476 20 472 20 464z`, k2.lg("ft", 0, 458, 0, 476, [[0, "#fffaf3"], [0.18, "#d3bfa8"], [0.7, "#a18a72"], [1, "#6d5a48"]])),
      P("M318 458H442C440 464 434 466 428 466H332C326 466 320 464 318 458z", k2.lg("nt", 0, 458, 0, 466, [[0, "#97816a"], [1, "#d5c2ad"]]))
    ];
  });
  S5("tablet", "تابلت وقلم، واقعي", "Tablet and pen, realistic", "tablet design art study", "clean,pastel,academia", 660, 510, (k2) => {
    const c2 = k2.clip("s", R(48, 46, 374, 408, 8));
    return [
      G('transform="rotate(-5 235 250)"', P(R(22, 20, 426, 460, 28), k2.lg("sd", 22, 20, 448, 480, STEEL)), P(R(25, 23, 420, 454, 25), "#0b0c11"), P(R(48, 46, 374, 408, 8), "#fbf6ee"), G(`clip-path="${c2}"`, ...[[190, 190, 64, "#f2a9b4", 0], [252, 176, 58, "#ee8fa3", 1], [222, 232, 66, "#f7c3c6", 2], [166, 246, 50, "#e97f97", 3], [280, 236, 52, "#f5b6bf", 4]].map(([x, y, r, q, i]) => P(O(x, y, r, r * 0.86), k2.rg("p" + i, x, y, r, [[0, q, 0.95], [0.6, q, 0.65], [1, q, 0.12]]), `transform="rotate(${i * 37} ${x} ${y})"`)), P(O(222, 208, 24), k2.rg("ct", 222, 208, 24, [[0, "#8f2f49", 0.9], [0.5, "#c8566d", 0.7], [1, "#c8566d", 0]])), K2("M226 268C222 320 232 362 252 420", "#6d8b62", 7, 'opacity=".85"'), P("M236 338C268 300 316 300 336 320 312 352 268 362 238 350z", k2.lg("lf", 236, 300, 336, 360, [[0, "#5f8157", 0.95], [1, "#a9c49a", 0.7]])), P("M228 322C196 298 158 304 146 322 168 346 204 350 230 336z", k2.lg("lg", 146, 300, 230, 350, [[0, "#b5cda6", 0.7], [1, "#64865b", 0.95]])), ...["#e97f97", "#f2c46d", "#8fb09a", "#7c86b8", "#3a3440"].map((q, i) => P(O(82, 92 + i * 40, 13), q) + P(O(78, 88 + i * 40, 4), "#fff", 'opacity=".45"'))), glare(k2, "gl", c2, 48, 46, 374, 408, 0.22), G(`clip-path="${k2.clip("tb", R(22, 20, 426, 460, 28))}"`, P(R(452, 44, 22, 372, 11), "#1b1420", `opacity=".5" filter="${k2.blur("ps", 5)}" transform="rotate(32 470 260)"`))),
      G('transform="rotate(27 470 260)"', P(R(460, 34, 22, 330, 10), k2.lg("pn", 460, 0, 482, 0, [[0, "#c9ccd3"], [0.22, "#ffffff"], [0.6, "#eff1f4"], [1, "#a7abb5"]])), P("M460 362H482L473.500 408C472.500 412 469.500 412 468.500 408z".replace(/00\b/g, ""), k2.lg("tip", 460, 0, 482, 0, [[0, "#b9bdc6"], [0.3, "#fff"], [1, "#8d919c"]])), P("M469 398h4l-1 11c-.3 2-1.700 2-2 0z".replace("1.700", "1.7"), "#50535d"), K2("M460.5 78h21M460.5 81h21", "#b2b6bf", 0.8))
    ];
  });
  S5("watch", "ساعة ذكية واقعية", "Smart watch, realistic", "watch health gym calendar", "luxury,clean,editorial", 320, 560, (k2) => {
    const strap = [[0, "#6e3f2a"], [0.12, "#a9694a"], [0.5, "#c98a66"], [0.85, "#9a5c3f"], [1, "#5c3321"]];
    const st = (d, y0, y1, n) => [P(d, k2.lg("s" + n, 98, 0, 222, 0, strap)), P(d, k2.lg("v" + n, 0, y0, 0, y1, [[0, "#2c140a", 0.55], [0.35, "#2c140a", 0], [1, "#2c140a", 0.1]]))];
    const tick = Array.from({ length: 60 }, (_, i) => {
      const a = i * Math.PI / 30, q = i % 5 ? 101 : 97;
      return K2(`M${f12(160 + Math.sin(a) * q)} ${f12(280 - Math.cos(a) * q)}L${f12(160 + Math.sin(a) * 105)} ${f12(280 - Math.cos(a) * 105)}`, i % 5 ? "#6d7080" : "#e9e6df", i % 5 ? 0.9 : 1.9);
    });
    return [st("M104 190L112 22C112 14 118 10 126 10H194C202 10 208 14 208 22L216 190z", 190, 10, "a"), st("M104 370L112 530C113 544 126 552 160 552S207 544 208 530L216 370z", 370, 552, "b"), K2("M120 26L113 172M200 26L207 172M113 388L120 526M207 388L200 526", "#f0d3bd", 1.8, 'stroke-dasharray="6 5" opacity=".85"'), [60, 88, 116].map((y) => P(O(160, y, 6, 4.6), "#3a1d10") + K2(`M155 ${y + 4}a6 4.600 0 0 0 10 0`.replace("4.600", "4.6"), "#d9a184", 0.9)), P(R(272, 262, 18, 36, 6), k2.lg("cr", 0, 262, 0, 298, STEEL)), K2("M276 268v24M280 268v24M284 268v24", "#6b707c", 1.1), G(`clip-path="${k2.clip("sc", "M104 190L112 22C112 14 118 10 126 10H194C202 10 208 14 208 22L216 190z", "M104 370L112 530C113 544 126 552 160 552S207 544 208 530L216 370z")}"`, P(O(160, 284, 126), "#1a0f0a", `opacity=".55" filter="${k2.blur("sh", 7)}"`)), P(O(160, 280, 122), k2.lg("cs", 60, 170, 260, 390, STEEL)), P(O(160, 280, 116), k2.lg("c2", 260, 170, 60, 390, STEEL)), P(O(160, 280, 110), "#08090d"), tick, K2(O(160, 280, 78), "#232532", 14), K2(`M160 202A78 78 0 1 1 ${f12(160 - 78 * Math.sin(1.1))} ${f12(280 - 78 * Math.cos(1.1))}`, k2.lg("rn", 82, 200, 238, 360, [[0, "#ffd27a"], [0.5, "#ff9d7a"], [1, "#e8668c"]]), 14), T2(160, 290, 48, "10:10", "#fff", 300), T2(160, 314, 13, "7 420", "#ffb59a", 500), P(O(160, 280, 110), k2.rg("gl", 160, 280, 230, [[0, "#fff", 0.34], [0.42, "#fff", 0.06], [0.6, "#fff", 0]], 100, 190))];
  });
  S5("earbuds", "سماعات لاسلكية واقعية", "Wireless earbuds, realistic", "earbuds music", "coquette,clean,pastel", 460, 460, (k2) => {
    const pearl = (n, x0, y0, x1, y1) => k2.lg(n, x0, y0, x1, y1, [[0, "#fff6f5"], [0.3, "#f6d9dc"], [0.65, "#e6b3bc"], [1, "#c48693"]]);
    const bud = (x, d, n) => G(`transform="translate(${x} 158) scale(${d} 1)"`, P("M-14 6C-14 -20 6 -36 26 -30 44 -24 50 -4 42 12 36 24 24 28 18 34L14 86C13 94 -3 94 -4 86L-8 34C-12 26 -14 16 -14 6z", k2.lg("u" + n, -14, -30, 44, 60, [[0, "#ffffff"], [0.4, "#f7ecec"], [0.8, "#dcc3c6"], [1, "#b99aa0"]])), P(O(30, -2, 13, 17), k2.rg("t" + n, 30, -2, 17, [[0, "#55484c"], [0.6, "#8a7478"], [1, "#d8c3c5"]]), 'transform="rotate(14 30 -2)"'), P(O(-2, -8, 7, 12), "#fff", `opacity=".9" filter="${k2.blur("w" + n, 2)}" transform="rotate(24 -2 -8)"`), K2("M4 44v30", "#c9adb1", 2.4));
    return [P("M56 214C50 96 130 34 230 34S410 96 404 214z", pearl("ld", 90, 40, 380, 220)), P("M78 214C74 112 142 58 230 58S386 112 382 214z", k2.lg("li", 0, 58, 0, 214, [[0, "#8f5f6a"], [0.35, "#c08f99"], [1, "#e9c9cd"]])), P("M112 84C146 50 190 42 232 44", "none"), K2("M92 130C108 84 150 56 196 50", "#fff", 7, `opacity=".85" filter="${k2.blur("h1", 3)}"`), bud(162, 1, "a"), bud(298, -1, "b"), P("M48 214H412C420 214 424 219 424 228V262C424 368 340 428 230 428S36 368 36 262V228C36 219 40 214 48 214z", pearl("bs", 80, 214, 370, 428)), P("M48 214H412C420 214 424 219 424 228V232H36V228C36 219 40 214 48 214z", k2.lg("rm", 0, 214, 0, 232, [[0, "#fff"], [0.5, "#f1d0d5"], [1, "#c98f9b"]])), K2("M38 236H422", "#a96f7c", 1.6, 'opacity=".7"'), P(O(130, 296, 34, 58), "#fff", `opacity=".7" filter="${k2.blur("h2", 15)}" transform="rotate(22 130 296)"`), P(O(230, 262, 5), "#8ff0b0"), P(O(230, 262, 11), "#8ff0b0", `opacity=".45" filter="${k2.blur("ld2", 4)}"`), K2("M96 372C140 410 190 420 230 420S330 408 366 370", "#fff", 3, `opacity=".55" filter="${k2.blur("h3", 2)}"`)];
  });
  S5("headphones", "سماعات راس واقعية", "Over-ear headphones, realistic", "earbuds music podcast", "clean,vintage,film", 480, 500, (k2) => {
    const cup = (m, n) => G(m ? 'transform="translate(480 0) scale(-1 1)"' : "", P("M66 236C40 244 24 288 26 344S52 446 84 450L112 440 104 236z", k2.lg("o" + n, 26, 236, 112, 450, [[0, "#fffaf1"], [0.35, "#efe3d0"], [0.75, "#cdbba1"], [1, "#97866f"]])), P("M62 262C44 280 38 316 40 346S52 410 66 422C52 390 48 300 62 262z", "#fff", `opacity=".8" filter="${k2.blur("ch" + n, 4)}"`), K2("M88 240C70 290 72 400 92 446", "#a59378", 1.6), P("M100 232C128 222 150 236 154 262L160 412C160 442 138 460 108 452 96 440 90 400 90 342S92 246 100 232z", k2.lg("c" + n, 90, 0, 160, 0, [[0, "#5e3b28"], [0.25, "#a87150"], [0.55, "#c38c69"], [1, "#6f4630"]])), P("M124 250C136 252 142 266 143 284L147 396C147 414 142 428 132 434 126 380 122 300 124 250z", "#ffe1c9", `opacity=".4" filter="${k2.blur("cl" + n, 5)}"`), K2("M106 250C98 300 98 392 110 438", "#3e2417", 1.4, 'opacity=".7"'), P(R(72, 188, 18, 70, 8), k2.lg("st" + n, 72, 0, 90, 0, STEEL)));
    return [K2("M82 214C70 96 144 36 240 36S410 96 398 214", k2.lg("b1", 80, 0, 400, 0, [[0, "#8c7a62"], [0.2, "#f4e9d8"], [0.5, "#fffaf0"], [0.8, "#dccbb2"], [1, "#85735b"]]), 32), K2("M92 208C84 108 152 52 240 52S396 108 388 208", k2.lg("b2", 90, 0, 390, 0, [[0, "#5b3826"], [0.3, "#b27a58"], [0.6, "#c99370"], [1, "#5f3b29"]]), 11), K2("M112 112C140 62 188 34 244 30", "#fff", 6, `opacity=".9" filter="${k2.blur("bh", 2.5)}"`), cup(0, "a"), cup(1, "b")];
  });
  S5("gamepad", "يد ألعاب واقعية", "Game controller, realistic", "hobbygame", "bold,clean,film", 640, 440, (k2) => {
    const body = "M168 86C196 74 220 82 240 90H400C420 82 444 74 472 86 540 100 592 208 606 314 614 376 584 408 546 400 508 392 482 348 452 314 440 302 428 298 412 298H228C212 298 200 302 188 314 158 348 132 392 94 400 56 408 26 376 34 314 48 208 100 100 168 86z", stick = (x, y, n) => [P(O(x, y + 3, 44), "#20302a", `opacity=".45" filter="${k2.blur("ks" + n, 4)}"`), P(O(x, y, 42), k2.lg("kr" + n, x, y - 42, x, y + 42, [[0, "#5e7467"], [1, "#c5d6c9"]])), P(O(x, y, 37), "#15171c"), P(O(x, y - 4, 30), k2.rg("kt" + n, x, y - 4, 30, [[0, "#23262e"], [0.62, "#30343e"], [0.72, "#565b69"], [0.84, "#2a2d36"], [1, "#101216"]], x - 6, y - 14))], bt = (x, y, q, n) => [P(O(x, y + 2, 18), "#22332c", 'opacity=".4"'), P(O(x, y, 16.5), k2.rg("b" + n, x, y, 17, [[0, "#fff", 1], [0.25, q], [0.85, q], [1, "#2a2020"]], x - 7, y - 9))];
    return [P("M150 96C156 62 200 52 238 66L244 96zM490 96C484 62 440 52 402 66L396 96z", k2.lg("sh1", 0, 56, 0, 96, [[0, "#7b8f82"], [0.4, "#4a5a50"], [1, "#2b362f"]])), P(body, k2.lg("bd", 120, 80, 420, 410, [[0, "#eaf2ea"], [0.3, "#b9cdbd"], [0.7, "#8ea896"], [1, "#5d7566"]])), G(`clip-path="${k2.clip("b", body)}"`, P(O(170, 110, 130, 34), "#fff", `opacity=".75" filter="${k2.blur("h1", 16)}" transform="rotate(-24 170 110)"`), P(O(480, 104, 90, 22), "#fff", `opacity=".5" filter="${k2.blur("h2", 13)}" transform="rotate(22 480 104)"`), P("M20 330C60 420 130 420 200 306L220 440H0z", "#33463b", `opacity=".35" filter="${k2.blur("h3", 18)}"`), P("M620 330C580 420 510 420 440 306L420 440H640z", "#33463b", `opacity=".45" filter="${k2.blur("h4", 18)}"`)), K2(body, "#fff", 1.6, 'opacity=".45"'), P("M150 146h30v-0h0v0h0v30h30v30h-30v30h-30v-30h-30v-30h30z", "#20302a", `opacity=".5" filter="${k2.blur("ds", 3)}" transform="translate(0 4)"`), P("M155 142h20c3 0 5 2 5 5v29h29c3 0 5 2 5 5v20c0 3-2 5-5 5h-29v29c0 3-2 5-5 5h-20c-3 0-5-2-5-5v-29h-29c-3 0-5-2-5-5v-20c0-3 2-5 5-5h29v-29c0-3 2-5 5-5z", k2.lg("dp", 116, 142, 214, 240, [[0, "#4c505c"], [0.4, "#262931"], [1, "#111318"]])), K2("M156 144.500h18M122 178.500h28".replace(/00\b/g, ""), "#8b90a0", 1.4), stick(238, 262, "a"), stick(402, 262, "b"), bt(474, 142, "#e0a53d", 1), bt(512, 180, "#c9543f", 2), bt(474, 218, "#4f7fa8", 3), bt(436, 180, "#8a6fb0", 4), P(R(276, 134, 34, 11, 5.5), k2.lg("m1", 0, 134, 0, 145, [[0, "#2c2f38"], [1, "#5a5f6d"]])), P(R(330, 134, 34, 11, 5.5), k2.lg("m2", 0, 134, 0, 145, [[0, "#2c2f38"], [1, "#5a5f6d"]])), P(R(268, 178, 104, 5, 2.5), "#ffe3b0"), P(R(268, 176, 104, 9, 4.5), "#ffd48a", `opacity=".7" filter="${k2.blur("lb", 4)}"`)];
  });
  S5("screen", "شاشة ومكتب واقعي", "Screen on a desk, realistic", "monitor office laptop decor content", "clean,editorial,film", 800, 580, (k2) => {
    const c2 = k2.clip("s", R(148, 32, 504, 292, 4)), r = rng2(5), grain2 = Array.from({ length: 26 }, (_, i) => K2(`M${f12(24 + r() * 200)} ${f12(476 + i * 1.7)}C${f12(260 + r() * 60)} ${f12(475 + i * 1.7 + r() * 3)} ${f12(480 + r() * 60)} ${f12(474 + i * 1.7 + r() * 3)} ${f12(560 + r() * 200)} ${f12(476 + i * 1.7)}`, "#7d4f2c", 0.7, 'opacity=".32"')), keys2 = [];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 15; x++) keys2.push(P(R(f12(263 + x * 16.4 - y * 2 + 0), f12(446 + y * 8.6), 14.4, 6.6, 1.6), k2.u("ky")));
    k2.lg("ky", 0, 446, 0, 472, [[0, "#ffffff"], [1, "#dfe1e7"]]);
    return [
      P(R(136, 20, 528, 324, 12), k2.lg("fr", 136, 20, 664, 344, STEEL)),
      P(R(139, 23, 522, 318, 9), "#0a0b10"),
      dusk(k2, "w", 148, 32, 504, 292, c2),
      glare(k2, "gl", c2, 148, 32, 504, 292, 0.15),
      P("M372 344H428L436 424H364z", k2.lg("nk", 364, 0, 436, 0, STEEL)),
      P(O(400, 430, 92, 12), k2.lg("ft", 0, 418, 0, 442, [[0, "#f7f8fa"], [0.5, "#b7bbc5"], [1, "#747985"]])),
      P(R(10, 434, 780, 90, 8), k2.lg("wd", 0, 434, 0, 524, [[0, "#d9ab79"], [0.42, "#c79461"], [0.45, "#a87443"], [1, "#80532d"]])),
      grain2,
      P(O(400, 440, 100, 7), "#3a2110", `opacity=".45" filter="${k2.blur("s1", 4)}"`),
      P(O(400, 430, 92, 11), k2.lg("f2", 0, 418, 0, 442, [[0, "#f7f8fa"], [0.5, "#c5c9d2"], [1, "#848996"]])),
      P("M252 474H532L540 480H244z", "#3a2110", `opacity=".5" filter="${k2.blur("s2", 3)}"`),
      P(R(252, 441, 262, 34, 6), k2.lg("kb", 0, 441, 0, 475, [[0, "#e9ebef"], [1, "#aeb3be"]])),
      keys2,
      P(O(566, 462, 15, 11), k2.rg("ms", 566, 462, 16, [[0, "#fff"], [0.7, "#e3e5ea"], [1, "#a2a7b3"]], 560, 455)),
      P("M676 354H748L738 446C737 452 733 454 727 454H697C691 454 687 452 686 446z", k2.lg("pt", 676, 0, 748, 0, [[0, "#a8573a"], [0.3, "#d98663"], [0.6, "#c26e4d"], [1, "#7a3a25"]])),
      P(R(670, 342, 84, 18, 5), k2.lg("pr", 670, 0, 754, 0, [[0, "#b4603f"], [0.3, "#e89a77"], [1, "#8a4329"]])),
      ...[[-46, 118, "a"], [-24, 150, "b"], [2, 168, "c"], [26, 146, "d"], [48, 112, "e"], [-64, 84, "f"], [66, 80, "g"]].map(([a, h2, n]) => G(`transform="rotate(${a} 712 344)"`, P(`M712 344C${712 - h2 * 0.17} ${344 - h2 * 0.4} ${712 - h2 * 0.13} ${344 - h2 * 0.8} 712 ${344 - h2}C${712 + h2 * 0.13} ${344 - h2 * 0.8} ${712 + h2 * 0.17} ${344 - h2 * 0.4} 712 344z`, k2.lg("l" + n, 712 - 24, 0, 712 + 24, 0, [[0, "#3f6b48"], [0.48, "#79a878"], [0.52, "#4d7d55"], [1, "#2f5539"]])), K2(`M712 342V${344 - h2 * 0.93}`, "#b9d6b0", 1, 'opacity=".7"'))),
      P("M30 522H70V572H38zM730 522H770L762 572H730z", k2.lg("legs", 0, 522, 0, 572, [[0, "#6b4322"], [1, "#a8713f"]]))
    ];
  });
  S5("speaker", "سبيكر واقعي", "Speaker, realistic", "speaker music party picnic", "vintage,film,clean", 520, 440, (k2) => {
    const face = R(40, 112, 440, 280, 44), c2 = k2.clip("f", R(58, 130, 404, 244, 30)), w = [];
    for (let y = 0; y < 41; y++) for (let x = 0; x < 68; x++) w.push(`M${61 + x * 6 + y % 2 * 3} ${133 + y * 6}h.1`);
    return [K2("M136 120C136 36 384 36 384 120", k2.lg("h", 0, 50, 0, 120, [[0, "#d09a74"], [0.5, "#9d6443"], [1, "#6a3d26"]]), 20), K2("M140 112C146 48 374 48 380 112", "#f3c8a8", 2, 'opacity=".7" stroke-dasharray="7 6"'), P(R(122, 106, 30, 22, 5), k2.lg("m1", 0, 106, 0, 128, STEEL)), P(R(368, 106, 30, 22, 5), k2.lg("m2", 0, 106, 0, 128, STEEL)), P(face, k2.lg("bd", 40, 112, 480, 392, [[0, "#e6cdb4"], [0.25, "#c9a27e"], [0.7, "#9b704d"], [1, "#6a472d"]])), K2(R(42, 114, 436, 276, 42), "#fff", 2, 'opacity=".4"'), P(R(58, 130, 404, 244, 30), k2.lg("cl", 58, 130, 462, 374, [[0, "#efe6d8"], [0.5, "#d9ccb8"], [1, "#b3a288"]])), G(`clip-path="${c2}"`, `<path d="${w.join("")}" stroke="#7d6c54" stroke-width="2.300" stroke-linecap="round" opacity=".55"/>`.replace("2.300", "2.3"), P(O(200, 170, 190, 60), "#fff", `opacity=".45" filter="${k2.blur("g1", 26)}"`), P(O(260, 252, 86), "#4d3d2a", `opacity=".22" filter="${k2.blur("g2", 12)}"`), P("M58 300H462V374H58z", "#4d3b26", `opacity=".22" filter="${k2.blur("g3", 16)}"`)), P(O(260, 252, 34), k2.lg("kn", 228, 220, 292, 286, STEEL)), P(O(260, 252, 28), k2.rg("k2", 260, 252, 28, [[0, "#f8f4ec"], [0.7, "#d9d3c7"], [1, "#a39b8c"]], 250, 240)), K2("M260 232v10", "#b4543c", 3.4), P(R(108, 384, 48, 12, 5), "#2a2320"), P(R(364, 384, 48, 12, 5), "#2a2320"), P(O(424, 156, 3.2), "#8ff0b0")];
  });
  S5("ereader", "قارئ كتب واقعي", "E-reader, realistic", "tablet reading", "academia,clean,film", 380, 520, (k2) => {
    const r = rng2(9), rows = [];
    for (let i = 0; i < 18; i++) {
      if (i === 6 || i === 13) continue;
      let x = i === 7 || i === 14 ? 76 : 62;
      const end = i === 5 || i === 12 ? 190 : 318;
      while (x < end - 8) {
        const w = Math.min(end - x, 10 + r() * 30);
        rows.push(P(R(f12(x), 108 + i * 17, f12(w), 5.4, 1.4), "#4b4a46"));
        x += w + 5.5;
      }
    }
    return [P(R(18, 12, 344, 492, 26), k2.lg("sd", 18, 0, 362, 0, [[0, "#3a4a40"], [0.03, "#a9bbae"], [0.5, "#6d8375"], [0.97, "#9fb2a4"], [1, "#2f3d34"]])), P(R(21, 15, 338, 484, 24), k2.lg("bz", 21, 15, 359, 499, [[0, "#8da294"], [0.4, "#74897b"], [1, "#56695d"]])), P(R(43, 40, 294, 396, 5), "#33413a"), P(R(45, 42, 290, 392, 4), k2.lg("pg", 45, 42, 335, 434, [[0, "#f3f0e8"], [1, "#e2ded3"]])), `<g opacity=".88">${rows.join("")}</g>`, P(R(134, 72, 112, 9, 2), "#2e2d2a"), P(R(62, 418, 256, 2, 1), "#b8b4a8"), P(R(62, 417, 110, 4, 2), "#4b4a46"), P(O(190, 468, 14), k2.lg("bt", 176, 454, 204, 482, [[0, "#566a5e"], [1, "#93a799"]])), P(O(190, 468, 11), "#6d8375"), K2(R(22, 16, 336, 482, 23), "#fff", 1.4, 'opacity=".35"')];
  });
  var gloss_default = A5;

  // src/library/cards.js
  var PAL = { wine: ["#2b1b2e", "#fbf3ec", "#9b2347"], night: ["#f6ead0", "#241a2c", "#d6a549"], sage: ["#2f3a30", "#eef0e4", "#5f7b58"], petrol: ["#1f3338", "#e6eff0", "#3f6f78"], rose: ["#5a2338", "#fae5e6", "#c2577a"], butter: ["#3b2f1c", "#f8edc9", "#b4642d"], noir: ["#1d1a20", "#f4f2f0", "#1d1a20"], lilac: ["#33284a", "#ece6f5", "#7a5fa0"] };
  var ART = { playlist: "vinyl", "party-inv": "disco", "car-cover": "convertible", "home-cover": "armchair", wedding: "bouquet", "shop-cover": "shop", opening: "shop", "beauty-cover": "mirror", fashion: "gown", "grad-inv": "gradcap", "travel-post": "beach", friends: "friends", love: "flowers" };
  var A6 = [];
  var D2 = (id, ar, en, cat, c2, st, tpl, pal, a, b2, cc, n = 0) => {
    const [ink, paper, acc] = PAL[pal];
    A6.push({ id: "c-" + id, ar, en, cat, c: c2, kw: "", st, look: "card", make: { tpl, ink, paper, acc, a, b: b2, c: cc, n, art: ART[id] ? "i-" + ART[id] : "" } });
  };
  D2("concert", "تذكرة حفلة", "Concert ticket", "party", "ticket concert singer party", "film,luxury,collage", "ticket", "night", "ليلة العمر", "الصف الأول", "صيف 2027، بغداد");
  D2("concert-en", "تذكرة فرونت رو", "Front row ticket", "party", "ticket concert singer party", "editorial,film,clean", "ticket", "rose", "Front Row", "one night only", "summer 2027");
  D2("playlist", "أغاني سنتي", "My playlist", "party", "music singer concert party", "film,collage,clean", "playlist", "wine", "أغاني 2027", "للطريق وللسهرات", "أغنية الصبح، أغنية الطريق، أغنية الفوز، أغنيتي");
  D2("birthday", "يوم ميلادي", "My birthday", "party", "birthday party calendar", "coquette,pastel,scrapbook", "day", "rose", "ميلادي", "27", "أحلى يوم");
  D2("party-inv", "دعوة حفلة", "Party invitation", "party", "party birthday friends", "coquette,luxury,vintage", "invite", "night", "حفلة بنات", "ليلتنا", "الخميس 8 مساءً");
  D2("car-saving", "أجمع لسيارتي", "Saving for my car", "car", "car suv savings carkey", "clean,editorial,collage", "saving", "petrol", "سيارتي", "أول قسط من تعبي", "", 40);
  D2("car-day", "يوم الاستلام", "Pick-up day", "car", "car carkey calendar suv luxcar", "bold,collage,film", "day", "wine", "أيلول", "15", "استلام السيارة");
  D2("car-cover", "غلاف سيارتي", "Car cover", "car", "car luxcar drive suv", "editorial,luxury,vintage", "cover", "butter", "طريقي", "أسوق وحدي", "أول سيارة، وين نروح؟، أغاني الطريق، مفتاحي بجنطتي");
  D2("home-list", "خطوات البيت", "New home list", "home", "home apartment villa housekey", "clean,scrapbook,vintage", "list", "sage", "بيتي الجديد", "", "أحدد المنطقة، أشوف ثلاث بيوت، أجمع العربون، أختار الأثاث، أستلم المفتاح", 40);
  D2("home-pin", "عنواني الجديد", "My new address", "home", "home apartment villa city", "clean,editorial,collage", "pin", "wine", "بيت الأحلام", "عنواني الجديد 2027");
  D2("home-cover", "غلاف بيت", "Interiors cover", "home", "decor living home villa bedroom kitchen", "editorial,clean,luxury", "cover", "sage", "بيتي", "زاوية تشبهني", "صالة هادئة، نباتات، إضاءة دافية، ركن القهوة");
  D2("wedding", "دعوة زفاف", "Wedding invitation", "wedding", "hall wedding engagement", "luxury,vintage,coquette", "invite", "wine", "يوم زفافنا", "أنا وأنت", "10 . 10 . 2027");
  D2("wedding-day", "يوم العمر", "The big day", "wedding", "wedding hall calendar engagement", "editorial,clean,film", "day", "rose", "تشرين", "10", "يوم العمر");
  D2("wedding-list", "تجهيز العرس", "Wedding list", "wedding", "wedding wdress hall bouquet", "scrapbook,coquette,pastel", "list", "wine", "تجهيز العرس", "", "الفستان، القاعة، المصورة، المسكة، الدعوات، شهر العسل", 34);
  D2("shop-cover", "مشروعي على الغلاف", "My business cover", "business", "project boutique onlineshop office", "editorial,luxury,collage", "cover", "noir", "مشروعي", "من فكرة إلى محل", "أول طلبية، اسم البراند، التغليف، افتتاح 2027");
  D2("order", "طلبية جديدة", "New order", "business", "onlineshop packaging project", "clean,coquette,film", "note", "rose", "أحلامي", "وصلتك أول طلبية على مشروعك", "هسه");
  D2("opening", "افتتاح", "Opening day", "business", "boutique cafe project calendar", "vintage,editorial,scrapbook", "invite", "sage", "افتتاح", "مشروعي", "ربيع 2027");
  D2("biz-list", "خطة المشروع", "Business plan", "business", "project onlineshop freelance office journal", "clean,academia,scrapbook", "list", "petrol", "خطة مشروعي", "", "اسم المشروع، أول منتج، صور المنتجات، صفحة البيع، أول زبونة", 40);
  D2("beauty", "روتيني", "My routine", "beauty", "skincare beauty makeup hair", "pastel,clean,coquette", "list", "lilac", "روتيني", "", "واقي شمس، ماء، نوم بدري، ترطيب، يوم إلي", 60);
  D2("beauty-cover", "غلاف جمال", "Beauty cover", "beauty", "beauty makeup fashion makeupbiz hair", "editorial,luxury,film", "cover", "rose", "GLOW", "أجمل نسخة مني", "عنايتي، ستايلي، ثقتي، 2027");
  D2("fashion", "تنسيقات السنة", "Outfit list", "fashion", "fashion dress shoes handbag shopping abaya", "editorial,clean,vintage", "cover", "butter", "STYLE", "خزانة تشبهني", "قطع أقل، ألوان أهدأ، جنطة حلمي، كعب واحد مريح");
  D2("grad", "يوم التخرج", "Graduation day", "study", "graduation study calendar", "academia,editorial,film", "day", "petrol", "حزيران", "20", "يوم تخرّجي");
  D2("grad-inv", "دعوة تخرج", "Graduation invite", "study", "graduation study party", "academia,luxury,vintage", "invite", "butter", "حفل تخرّج", "دفعة 2027", "أنتظركم");
  D2("study-list", "خطة الدراسة", "Study plan", "study", "study journal reading library", "academia,clean,pastel", "list", "sage", "خطة الدراسة", "", "فصل باليوم، ملخص، أسئلة، مراجعة الجمعة، نوم كافي", 40);
  D2("exam", "معدل الحلم", "Dream grade", "study", "study graduation trophy medicine", "bold,academia,collage", "saving", "wine", "معدلي", "أوصل للحلم", "", 90);
  D2("paris", "بطاقة باريس", "Pass to Paris", "travel", "paris travel honeymoon", "film,vintage,coquette", "boarding", "wine", "بغداد", "باريس", "مقعد الشباك، ربيع 2027");
  D2("istanbul", "بطاقة إسطنبول", "Pass to Istanbul", "travel", "istanbul travel", "film,editorial,scrapbook", "boarding", "petrol", "بغداد", "إسطنبول", "مقعد الشباك، خريف 2027");
  D2("dubai", "بطاقة دبي", "Pass to Dubai", "travel", "dubai travel city", "luxury,clean,editorial", "boarding", "night", "بغداد", "دبي", "مقعد الشباك، شتاء 2027");
  D2("travel-post", "بوستكارد", "Postcard", "travel", "travel beach sun city", "vintage,scrapbook,film", "postcard", "butter", "من البحر", "وصلت أخيراً، الجو يجنن، الصور بالطريق", "صيف 2027");
  D2("travel-pin", "وجهتي الجاية", "Next stop", "travel", "travel city paris istanbul dubai", "clean,collage,film", "pin", "petrol", "وجهتي الجاية", "أول ختم بجوازي");
  D2("saving", "هدف الادخار", "Savings goal", "money", "savings money gold", "clean,scrapbook,pastel", "saving", "sage", "حصالتي", "كل شهر شوية", "", 60);
  D2("money-list", "عادات الفلوس", "Money habits", "money", "money savings journal", "clean,editorial,academia", "list", "noir", "فلوسي بترتيب", "", "أكتب مصاريفي، أدخر أول الشهر، أشتري أقل، صندوق طوارئ", 50);
  D2("gym", "أسبوع الحركة", "Moving week", "health", "gym running yoga padel health", "bold,clean,collage", "list", "butter", "أسبوع الحركة", "", "مشي، تمرين، يوغا، بادل، راحة", 60);
  D2("friends", "شريط صور", "Photo strip", "friends", "friends memories polaroid photography", "film,scrapbook,collage", "booth", "noir", "ويه البنات", "", "");
  D2("friends-day", "يوم البنات", "Girls day", "friends", "friends cafe party picnic calendar", "pastel,coquette,scrapbook", "day", "lilac", "الجمعة", "1", "يوم البنات");
  D2("love", "رسالة لنفسي", "Letter to me", "friends", "letters love memories calm", "vintage,coquette,academia", "postcard", "rose", "إلى أنا", "فخورة بيك، وصلتي أبعد، كمّلي", "كانون 2027");
  D2("calm", "تذكير لطيف", "Gentle reminder", "calm", "calm sleep journal beauty", "pastel,clean,film", "note", "lilac", "تذكير", "ارتاحي، سويتي اللي تگدرين عليه", "10:00");
  D2("habits", "عاداتي", "My habits", "calm", "journal calendar health sleep reading calm", "scrapbook,clean,pastel", "list", "rose", "عاداتي", "", "ماء، قراءة، مشي، نوم بدري، بلا موبايل", 60);
  var cards_default = A6;

  // src/library/phrases.js
  var P2 = [
    // Arabic — original wording
    ["hafla", "ليلة ما تنّسي", "ticket", "El Messiri", "#f6ead0", "#2b1b2e", "party"],
    ["first-row", "أول صف إلي", "strip", "Readex Pro", "#ffffff", "#9b2347", "party"],
    ["my-car", "السويچ بإيدي", "dymo", "Lalezar", "#fffdf8", "#2b1b2e", "car"],
    ["ride", "أسوق وحدي", "marker", "Lalezar", "#2b1b2e", "#e8cf72", "car"],
    ["shop-open", "افتتاح مشروعي", "label", "Katibeh", "#6e4c1e", "#f6ead0", "business"],
    ["boss", "صاحبة المشروع", "strip", "El Messiri", "#ffffff", "#3f6f78", "business"],
    ["first-order", "أول طلبية", "sticky", "Playpen Sans Arabic", "#2b1b2e", "#f3cdd3", "business"],
    ["aroos", "عروس 2027", "label", "Aref Ruqaa", "#8a2f43", "#fbf3ec", "wedding"],
    ["naseeb", "نصيب حلو", "torn", "Aref Ruqaa", "#8a2f43", "#fbf3ec", "wedding"],
    ["yom-omri", "يوم العمر", "plain", "Katibeh", "#8a2f43", "", "wedding"],
    ["jamali", "أجمل نسخة مني", "torn", "El Messiri", "#8a2f43", "#fbf3ec", "beauty fashion"],
    ["my-style", "ستايلي يشبهني", "strip", "Readex Pro", "#2b1b2e", "#efc9c4", "fashion"],
    ["my-room", "مكاني الهادئ", "kraft", "El Messiri", "#5b2d14", "#d9b28c", "home calm"],
    ["my-villa", "مفتاح بيتي", "label", "Katibeh", "#3f4a3a", "#e8ecdf", "home"],
    ["besties", "صديقات العمر", "bubble", "Lemonada", "#ffffff", "#c2577a", "friends"],
    ["paris", "موعدي ويه باريس", "ticket", "El Messiri", "#2b1b2e", "#f3cdd3", "travel"],
    ["soft-year", "سنة أحن على نفسي", "torn", "Mirza", "#4a3a50", "#f4eef6", "calm beauty"],
    ["daftari", "أكتب حتى أوصل", "sticky", "Playpen Sans Arabic", "#33405e", "#dfe9ee", "calm study"],
    ["main", "main character year", "plain", "Playfair Display", "#8a2f43", "", "party fashion"],
    ["ceo", "CEO of my life", "strip", "Bebas Neue", "#ffffff", "#2b1b2e", "business"],
    ["bride", "bride to be", "label", "Dancing Script", "#8a2f43", "#fbf3ec", "wedding"],
    ["front-row", "FRONT ROW", "ticket", "Bebas Neue", "#f6ead0", "#2b1b2e", "party"],
    ["new-keys", "new keys, new me", "kraft", "Caveat", "#5b2d14", "#d9b28c", "home car"],
    ["soft-glow", "soft glow era", "plain", "Cormorant Garamond", "#6d4a3a", "", "beauty"],
    ["bonjour", "bonjour", "plain", "Dancing Script", "#3f6f78", "", "travel"],
    ["open-soon", "opening soon", "dymo", "Bebas Neue", "#ffffff", "#3f6f78", "business"],
    ["sasil", "سأصل", "magazine", "Lalezar", "", "", "study work"],
    ["khatwa", "كل يوم خطوة", "magazine", "Rakkas", "", "", "study health work"],
    ["atawakkal", "أعمل وأتوكل", "label", "Aref Ruqaa", "#5b3410", "#f3e3bf", "faith work"],
    ["aila-raha", "عائلة وراحة", "kraft", "Marhey", "#5b2d14", "#c99c69", "family home"],
    ["sanati", "هاي سنتي", "marker", "Lalezar", "#1d2238", "#ffe08a", ""],
    ["abda", "أبدي من اليوم", "torn", "Rakkas", "#e8432b", "#fffdf8", ""],
    ["hilmi", "حلمي له موعد", "ticket", "Rakkas", "#fffdf8", "#e8432b", "travel study"],
    ["shwaya", "شوية شوية أوصل", "torn", "Playpen Sans Arabic", "#20315f", "#fffdf8", "study health"],
    ["tafaool", "تفاءلوا بالخير تجدوه", "plain", "Amiri", "#1f5a45", "", "faith"],
    ["ya-rab", "يا ربّ", "plain", "Aref Ruqaa", "#20315f", "", "faith"],
    ["alhamd", "الحمد لله دائماً", "label", "Aref Ruqaa", "#1f5a45", "#fff3dc", "faith"],
    ["takharruj", "سنة التخرّج", "stamp", "Lalezar", "#2e62bd", "", "study"],
    ["mustaqbal", "أكتب مستقبلي بإيدي", "sticky", "Playpen Sans Arabic", "#1d2238", "#ffe08a", "study work"],
    ["bayti", "بيتي… مملكتي", "kraft", "Aref Ruqaa", "#5b2d14", "#d9b283", "home"],
    ["miftah", "المفتاح صار بيدي", "strip", "Lalezar", "#fffdf8", "#1d2238", "home car"],
    ["syarti", "سيارتي بالطريق", "dymo", "IBM Plex Sans Arabic", "#fffdf8", "#e8432b", "car"],
    ["safra", "سفرة تستاهل", "ticket", "Lalezar", "#1d2238", "#ffe08a", "travel"],
    ["dunya", "الدنيا أوسع من الشباك", "torn", "Marhey", "#2e62bd", "#eaf5fb", "travel"],
    ["wifr", "أوفّر اليوم وأفرح بكرة", "sticky", "Marhey", "#1f5a45", "#a5dcc4", "money"],
    ["rizq", "رزق وبركة", "stamp", "Aref Ruqaa", "#3f9062", "", "money faith"],
    ["mashroo", "مشروعي يكبر", "strip", "Lalezar", "#1d2238", "#f4b62c", "work money"],
    ["sihti", "صحتي أولاً", "marker", "Lalezar", "#1d2238", "#a5dcc4", "health"],
    ["aqwa", "أقوى من البارحة", "magazine", "Lalezar", "", "", "health"],
    ["hadi", "هدوء من جوّه", "plain", "Playpen Sans Arabic", "#6b3a6e", "", "health"],
    ["sawa", "سوا أحلى", "bubble", "Marhey", "#e8432b", "#fffdf8", "family"],
    ["hob", "حب يكفي سنة", "torn", "Aref Ruqaa", "#c23a66", "#fbd3de", "family"],
    ["aqra", "أقرأ أكثر", "dymo", "IBM Plex Sans Arabic", "#fffdf8", "#2e62bd", "study hobby"],
    ["mousiqa", "وقت لهوايتي", "bubble", "Playpen Sans Arabic", "#1d2238", "#c3b1ec", "hobby"],
    ["baghdad", "بغداد بالقلب", "label", "Aref Ruqaa", "#8f2436", "#fff3dc", "iraq"],
    ["ahli", "رضا أمي وأبوي", "kraft", "Aref Ruqaa", "#4a2410", "#d9b283", "family faith"],
    ["ma-aqaf", "ما أوقف", "strip", "Rakkas", "#fffdf8", "#e8432b", "work health"],
    ["tarkeez", "تركيز", "magazine", "Lalezar", "", "", "study work"],
    ["imtinan", "ممتنّة على كل شي", "plain", "Amiri", "#7b4a2c", "", ""],
    ["bidaya", "بداية جديدة", "label", "Reem Kufi", "#20315f", "#dfe4ec", ""],
    ["khutta", "عندي خطة", "sticky", "Lalezar", "#1d2238", "#fbd3de", "work study"],
    ["wasalna", "ووصلنا!", "bubble", "Lalezar", "#fffdf8", "#e8432b", ""],
    ["nawm", "أنام مرتاحة", "torn", "Marhey", "#20315f", "#c3b1ec", "health"],
    ["muhandisa", "مهندسة قريباً", "dymo", "IBM Plex Sans Arabic", "#1d2238", "#f4b62c", "study work"],
    // English — short
    ["focus", "FOCUS", "magazine", "Anton", "", "", "study work"],
    ["progress", "progress, not perfection", "torn", "Special Elite", "#1d2238", "#fffdf8", "study health"],
    ["dream", "dream big", "plain", "Pacifico", "#d95f86", "", ""],
    ["myyear", "THIS IS MY YEAR", "magazine", "Anton", "", "", ""],
    ["goals27", "2027 goals", "marker", "Abril Fatface", "#1d2238", "#ffe08a", ""],
    ["home", "home sweet home", "kraft", "Pacifico", "#5b2d14", "#d9b283", "home"],
    ["travelmore", "travel more", "ticket", "Abril Fatface", "#1d2238", "#93cbec", "travel"],
    ["selflove", "self care", "bubble", "Pacifico", "#d95f86", "#fffdf8", "health"],
    ["save", "SAVE FIRST", "dymo", "Special Elite", "#fffdf8", "#1f5a45", "money"],
    ["breathe", "breathe", "plain", "Abril Fatface", "#3f9062", "", "health"],
    ["cando", "I can & I will", "strip", "Abril Fatface", "#fffdf8", "#1d2238", "work study"],
    ["family", "family first", "label", "Pacifico", "#c23a66", "#fff3dc", "family"],
    ["create", "CREATE", "strip", "Anton", "#1d2238", "#c3b1ec", "hobby"],
    ["grateful", "grateful", "torn", "Pacifico", "#7b4a2c", "#fff3dc", "faith family"],
    ["newme", "new chapter", "label", "Abril Fatface", "#20315f", "#fffdf8", ""],
    ["discipline", "DISCIPLINE", "stamp", "Anton", "#1d2238", "", "health study"],
    ["glow", "glow up", "sticky", "Pacifico", "#c23a66", "#fbd3de", "health"],
    ["oneday", "day one, not one day", "dymo", "Special Elite", "#1d2238", "#f4b62c", ""],
    ["joy", "more joy", "marker", "Pacifico", "#1d2238", "#ffc2d5", "hobby family"],
    ["hustle", "BUILD IT", "stamp", "Anton", "#e8432b", "", "work money"],
    ["read", "read. rest. repeat.", "torn", "Special Elite", "#1d2238", "#eaf5fb", "hobby study"],
    ["yes", "yes!", "bubble", "Abril Fatface", "#fffdf8", "#2e62bd", ""]
  ];
  var TREATS = [
    ["plain", "كتابة فقط", "Plain"],
    ["magazine", "قص مجلة", "Magazine cut"],
    ["torn", "ورقة ممزقة", "Torn note"],
    ["strip", "شريط ورق", "Paper strip"],
    ["marker", "هايلايت", "Highlighter"],
    ["kraft", "بطاقة كرافت", "Kraft tag"],
    ["label", "ليبل كلاسيك", "Vintage label"],
    ["ticket", "تذكرة", "Ticket"],
    ["stamp", "ختم", "Rubber stamp"],
    ["sticky", "ستيكي نوت", "Sticky note"],
    ["bubble", "فقاعة كلام", "Speech bubble"],
    ["dymo", "شريط بارز", "Label maker"]
  ];
  var LETTERING = [
    ["vogue", "غلاف مجلة", "Magazine cover", { font: "El Messiri", en: "Playfair Display", treat: "plain", ink: "#2b1b2e", ls: 0.02 }],
    ["chic", "أنيق هادئ", "Quiet chic", { font: "Mirza", en: "Cormorant Garamond", treat: "plain", ink: "#6d4a3a", ls: 0.12 }],
    ["bubblegum", "منفوخ بحد أبيض", "White outline", { font: "Lemonada", en: "Pacifico", treat: "plain", ink: "#c2577a", sw: 0.09, sc: "#ffffff", fx: "soft", fc: "#7a3350" }],
    ["retro", "سبعينات", "Seventies", { font: "Rakkas", en: "Abril Fatface", treat: "plain", ink: "#c4634a", fx: "echo", fc: "#d6a549" }],
    ["poster", "بوستر جريء", "Bold poster", { font: "Lalezar", en: "Bebas Neue", treat: "plain", ink: "#ffffff", sw: 0.05, sc: "#2b1b2e", fx: "hard", fc: "#9b2347" }],
    ["neon", "نيون الحفلة", "Party neon", { font: "Marhey", en: "Dancing Script", treat: "plain", ink: "#fff4fa", fx: "glow", fc: "#e0367f" }],
    ["diary", "خط يدي", "My handwriting", { font: "Playpen Sans Arabic", en: "Caveat", treat: "plain", ink: "#33405e" }],
    ["ruqaa", "رقعة على ورقة", "Ruqaa on paper", { font: "Aref Ruqaa", en: "Dancing Script", treat: "torn", ink: "#8a2f43", paper: "#fbf3ec" }],
    ["royal", "كلاسيك ملكي", "Classic royal", { font: "Katibeh", en: "Playfair Display", treat: "label", ink: "#6e4c1e", paper: "#f6ead0" }],
    ["cutout", "قصاصات", "Cuttings", { font: "Lalezar", en: "Anton", treat: "magazine" }],
    ["modern", "حديث واضح", "Clean modern", { font: "Readex Pro", en: "Bebas Neue", treat: "strip", ink: "#ffffff", paper: "#2b1b2e" }],
    ["arc", "مقوّس", "Curved", { font: "El Messiri", en: "Playfair Display", treat: "plain", ink: "#3f6f78", cv: 45 }]
  ];
  var FONTS = [
    ["Lalezar", "لاله‌زار", "ar"],
    ["Rakkas", "رقّاص", "ar"],
    ["IBM Plex Sans Arabic", "بلكس", "ar"],
    ["Amiri", "أميري (تشكيل)", "ar"],
    ["Aref Ruqaa", "رقعة", "ar"],
    ["Marhey", "مرحي", "ar"],
    ["Playpen Sans Arabic", "خط يد", "ar"],
    ["Reem Kufi", "ريم كوفي", "ar"],
    ["El Messiri", "المسيري", "ar"],
    ["Readex Pro", "ريدكس (حديث)", "ar"],
    ["Katibeh", "كتيبة (كلاسيك)", "ar"],
    ["Lemonada", "ليمونادة", "ar"],
    ["Mirza", "ميرزا (نص طويل)", "ar"],
    ["Anton", "Anton", "en"],
    ["Abril Fatface", "Abril", "en"],
    ["Special Elite", "Typewriter", "en"],
    ["Pacifico", "Pacifico", "en"],
    ["Playfair Display", "Playfair", "en"],
    ["Cormorant Garamond", "Cormorant", "en"],
    ["Dancing Script", "Dancing Script", "en"],
    ["Caveat", "Caveat", "en"],
    ["Bebas Neue", "Bebas", "en"]
  ];
  var phrases_default = P2.map(([id, text, treat, font, ink, paper, areas]) => ({ id: "ph-" + id, kind: "phrase", cat: "phrase", ar: text, en: text, text, treat, font, ink: ink || "#1d2238", paper: paper || "#fffdf8", kw: areas + " عبارة كلام quote phrase " + treat, st: "", lang: /[\u0600-\u06ff]/.test(text) ? "ar" : "en", areas: areas ? areas.split(" ") : [] }));

  // src/library/raster.js
  var raster_default = [{ "id": "r-key", "ar": "مفتاح نحاسي", "en": "Brass key", "cat": "home", "kw": "مفتاح بيت شقة own key", "st": "vintage,luxe,kraft,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 726, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-rings", "ar": "خواتم زواج", "en": "Wedding rings", "cat": "family", "kw": "محبس زواج خطوبة عرس ذهب wedding", "st": "luxe,coquette,editorial", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 698, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-istikan", "ar": "استكان چاي مهيّل", "en": "Iraqi tea glass", "cat": "iraq", "kw": "چاي شاي استكان عراقي tea", "st": "vintage,kraft,magazine,luxe", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 763, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-coffee", "ar": "كوب لاتيه", "en": "Latte cup", "cat": "work", "kw": "قهوة كهوة لاتيه صباح coffee", "st": "editorial,minimal,coquette,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 684, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-books", "ar": "كتب", "en": "Cloth-bound books", "cat": "study", "kw": "كتب كتاب دراسة قراءة books read", "st": "vintage,student,magazine,editorial", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 634, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-y27-foil", "ar": "بالونات 2027 ذهبية", "en": "2027 foil balloons", "cat": "date", "kw": "2027 سنة جديدة بالون حفلة راس السنة new year", "st": "luxe,magazine,bold,coquette", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 496, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-y27-blocks", "ar": "مكعبات 2027 خشب", "en": "2027 wooden blocks", "cat": "date", "kw": "2027 مكعبات خشب سنة جديدة new year", "st": "kraft,vintage,student,corkboard", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 320, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-heart-balloon", "ar": "بالون قلب", "en": "Heart balloon", "cat": "family", "kw": "قلب بالون حب عيد heart love", "st": "coquette,magazine,bold", "kind": "sticker", "look": "real", "src": "raster", "w": 480, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-star", "ar": "نجمة ذهبية", "en": "Gold star balloon", "cat": "decor", "kw": "نجمة ذهب نجاح star", "st": "luxe,student,bold,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 814, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-pearls", "ar": "قلادة لؤلؤ", "en": "Pearl necklace", "cat": "decor", "kw": "لولو عقد قلادة pearls", "st": "coquette,luxe", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 564, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-gift", "ar": "هدية بشريطة", "en": "Gift with ribbon", "cat": "family", "kw": "هدية عيد ميلاد مفاجأة gift", "st": "coquette,magazine,luxe", "kind": "sticker", "look": "real", "src": "raster", "w": 778, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-suitcase", "ar": "حقيبة سفر وردية", "en": "Travel suitcase", "cat": "travel", "kw": "جنطة سفر حقيبة رحلة suitcase", "st": "coquette,magazine,editorial,pastel", "kind": "sticker", "look": "real", "src": "raster", "w": 422, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-coins", "ar": "عملات ذهب", "en": "Gold coins", "cat": "money", "kw": "فلوس ذهب ليرات راتب ادخار gold money", "st": "luxe,magazine,bold", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 520, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-piggy", "ar": "حصالة خزف", "en": "Ceramic piggy bank", "cat": "money", "kw": "حصالة ادخار توفير فلوس savings", "st": "coquette,pastel,magazine,student", "kind": "sticker", "look": "real", "src": "raster", "w": 762, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-candle", "ar": "شمعة معطرة", "en": "Scented candle", "cat": "home", "kw": "شمعة راحة ديكور هدوء candle", "st": "minimal,coquette,editorial", "kind": "sticker", "look": "real", "src": "raster", "w": 628, "h": 819, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-succulent", "ar": "نبتة عصارية", "en": "Succulent plant", "cat": "nature", "kw": "نبتة زرع صبار سندانة plant", "st": "minimal,kraft,editorial,pastel", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 766, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-tulips", "ar": "باقة تيوليب", "en": "Tulip bouquet", "cat": "nature", "kw": "ورد باقة تيوليب flowers", "st": "coquette,pastel,editorial,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 642, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-rose", "ar": "وردة جوري", "en": "Red rose", "cat": "nature", "kw": "ورد جوري وردة حب rose", "st": "vintage,luxe,coquette", "kind": "sticker", "look": "real", "src": "raster", "w": 342, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-gradcap", "ar": "قبعة تخرج", "en": "Graduation cap", "cat": "study", "kw": "تخرج جامعة نجاح خريج graduation", "st": "student,magazine,luxe,editorial", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 538, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-diploma", "ar": "شهادة بختم", "en": "Sealed diploma", "cat": "study", "kw": "شهادة تخرج وثيقة نجاح diploma", "st": "student,vintage,luxe,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 481, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-camera", "ar": "كاميرا فلم", "en": "Film camera", "cat": "hobby", "kw": "كاميرا تصوير صور camera photo", "st": "vintage,editorial,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 632, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-dumbbell", "ar": "دمبل", "en": "Dumbbell", "cat": "health", "kw": "جم نادي رياضة حديد gym", "st": "bold,minimal,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 324, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-headphones", "ar": "سماعات راس", "en": "Headphones", "cat": "hobby", "kw": "سماعات موسيقى بودكاست music", "st": "minimal,editorial,pastel", "kind": "sticker", "look": "real", "src": "raster", "w": 804, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-car", "ar": "سيارة حمراء", "en": "Red car", "cat": "car", "kw": "سيارة سياقة اجازة car drive", "st": "magazine,bold,student", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 405, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-house", "ar": "بيت مصغّر", "en": "Miniature house", "cat": "home", "kw": "بيت دار سكن حديقة house", "st": "pastel,kraft,magazine,coquette", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 746, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-plane", "ar": "طائرة", "en": "Airplane", "cat": "travel", "kw": "طيارة سفر رحلة هجرة plane", "st": "magazine,pastel,editorial", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 434, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-lantern", "ar": "فانوس نحاس", "en": "Brass lantern", "cat": "faith", "kw": "فانوس رمضان ضوء lantern", "st": "luxe,vintage", "kind": "sticker", "look": "real", "src": "raster", "w": 458, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-misbaha", "ar": "سبحة كهرب", "en": "Amber prayer beads", "cat": "faith", "kw": "سبحة مسبحة كهرب ذكر beads", "st": "luxe,vintage,kraft", "kind": "sticker", "look": "real", "src": "raster", "w": 750, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-dallah", "ar": "دلة قهوة", "en": "Brass dallah", "cat": "iraq", "kw": "دلة قهوة عربية ضيافة مضيف dallah", "st": "luxe,vintage,kraft", "kind": "sticker", "look": "real", "src": "raster", "w": 769, "h": 819, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-pushpins", "ar": "دبابيس ملونة", "en": "Push pins", "cat": "decor", "kw": "دبوس تثبيت لوحة pin", "st": "student,corkboard,bold", "kind": "sticker", "look": "real", "src": "raster", "w": 786, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-clips", "ar": "مشابك معدن", "en": "Metal paper clips", "cat": "decor", "kw": "كلبس مشبك clip", "st": "editorial,minimal,student", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 686, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-pencils", "ar": "أقلام رصاص", "en": "Pencils", "cat": "study", "kw": "قلم رصاص مدرسة كتابة pencil", "st": "student,corkboard,vintage", "kind": "sticker", "look": "real", "src": "raster", "w": 546, "h": 819, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-bulb", "ar": "لمبة فكرة", "en": "Light bulb", "cat": "work", "kw": "فكرة ابداع مشروع لمبة idea", "st": "editorial,minimal,bold", "kind": "sticker", "look": "real", "src": "raster", "w": 494, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-dates", "ar": "صحن تمر", "en": "Bowl of dates", "cat": "iraq", "kw": "تمر رطب عراق فطور dates", "st": "vintage,kraft", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 520, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-apple", "ar": "تفاحة", "en": "Apple", "cat": "health", "kw": "تفاحة فاكهة صحة اكل صحي apple", "st": "student,minimal,pastel", "kind": "sticker", "look": "real", "src": "raster", "w": 792, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-football", "ar": "كرة قدم", "en": "Football", "cat": "hobby", "kw": "طوبة كرة قدم رياضة football", "st": "bold,student,magazine", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 818, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-alarm", "ar": "ساعة منبه", "en": "Alarm clock", "cat": "study", "kw": "ساعة منبه وقت كعدة صباح clock time", "st": "vintage,student,magazine,pastel", "kind": "sticker", "look": "real", "src": "raster", "w": 594, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-perfume", "ar": "عطر", "en": "Perfume bottle", "cat": "hobby", "kw": "عطر ريحة اناقة perfume", "st": "coquette,luxe,editorial", "kind": "sticker", "look": "real", "src": "raster", "w": 482, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-sunglasses", "ar": "نظارة شمسية", "en": "Sunglasses", "cat": "travel", "kw": "نظارة شمس صيف بحر sunglasses", "st": "editorial,magazine,vintage", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 364, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-satin-bow", "ar": "فيونكة ساتان", "en": "Satin bow", "cat": "decor", "kw": "شريطة فيونكة وردي bow", "st": "coquette,pastel", "kind": "sticker", "look": "real", "src": "raster", "w": 820, "h": 745, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }, { "id": "r-moon-cloud", "ar": "قمر وغيمة", "en": "Moon and cloud", "cat": "nature", "kw": "قمر غيمة ليل نوم حلم moon", "st": "pastel,coquette,luxe", "kind": "sticker", "look": "real", "src": "raster", "w": 798, "h": 820, "origin": "SPACE EYE 3D render (scripts/realistic/render.py)", "license": "SPACE EYE original" }];

  // src/library/photos.js
  var photos_default = [{ "id": "cg-car-suv-photo_cutout", "w": 298, "h": 180, "ar": "سيارة دفع رباعي بيضاء", "en": "White luxury SUV", "kw": "سيارة سياره عربية دفع رباعي SUV white luxury جيب", "c": "suv car", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-villa-modern-photo_cutout", "w": 316, "h": 285, "ar": "فيلا عصرية وحديقة", "en": "Modern villa and garden", "kw": "بيت منزل دار فيلا حديقة عقار house villa", "c": "villa home garden", "cat": "photo", "kind2": "pic", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-bridal-gown-photo_cutout", "w": 317, "h": 289, "ar": "فستان زفاف", "en": "Wedding gown", "kw": "عرس زواج عروس فستان طرحة dress wedding", "c": "wdress wedding dress", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-engagement-ring-photo_cutout", "w": 216, "h": 275, "ar": "خاتم خطوبة ألماس", "en": "Diamond engagement ring", "kw": "زواج خطوبة محبس خاتم ذهب diamond ring engagement", "c": "ring engagement wedding jewelry", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-concert-stage-photo_cutout", "w": 313, "h": 238, "ar": "حفلة موسيقية ومسرح", "en": "Concert stage and audience", "kw": "حفلة حفلات موسيقى مهرجان مسرح جمهور كونسر트 concert festival", "c": "concert party", "cat": "photo", "kind2": "pic", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-microphone-photo_cutout", "w": 204, "h": 257, "ar": "مايكروفون الحفلات", "en": "Stage microphone", "kw": "مايك ميكروفون مغني مطرب مطربة غناء microphone singer", "c": "mic singer concert podcast", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-concert-tickets-photo_cutout", "w": 303, "h": 238, "ar": "تذاكر حفلات", "en": "Concert tickets", "kw": "تذكرة تكت حفلة حفلات مهرجان ticket concert", "c": "ticket concert", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-vinyl-headphones-photo_cutout", "w": 311, "h": 254, "ar": "أسطوانة وسماعات", "en": "Vinyl record and headphones", "kw": "اغاني أغنية مغني موسيقى اسطوانة سماعات vinyl headphones", "c": "music", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-beauty-brand-photo_cutout", "w": 312, "h": 253, "ar": "منتجات مشروع العناية والجمال", "en": "Beauty brand products", "kw": "مشروع بزنس متجر سكين كير عناية مكياج beauty skincare brand", "c": "skincare packaging onlineshop beauty makeupbiz", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-creative-desk-photo_cutout", "w": 307, "h": 283, "ar": "مكتب عمل ومخطط", "en": "Creative business workspace", "kw": "مكتب شغل مشروع لابتوب فريلانسر تنظيم planner laptop freelance", "c": "office laptop freelance project", "cat": "photo", "kind2": "pic", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-boutique-front-photo_cutout", "w": 316, "h": 259, "ar": "واجهة بوتيك أزياء", "en": "Fashion boutique storefront", "kw": "بوتيك متجر ملابس ازياء مشروع boutique clothing fashion", "c": "boutique project fashion", "cat": "photo", "kind2": "pic", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-camera-photo_cutout", "w": 314, "h": 225, "ar": "كاميرا تصوير", "en": "Vintage camera", "kw": "تصوير كامرة كاميرا مصورة photography camera", "c": "photography content", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-travel-luggage-photo_cutout", "w": 260, "h": 308, "ar": "حقيبة سفر وجواز", "en": "Suitcase and passport", "kw": "سفر جنطة حقيبة جواز سياحة passport suitcase travel", "c": "travel", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-bridal-bouquet-photo_cutout", "w": 310, "h": 307, "ar": "باقة زفاف وردية", "en": "Bridal bouquet", "kw": "ورد ورود بوكيه باقة عروس زفاف engagement bouquet flowers", "c": "bouquet wedding flowers", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-perfume-photo_cutout", "w": 243, "h": 279, "ar": "عطر فاخر", "en": "Luxury perfume", "kw": "عطر عطور برفان مكياج هدية perfume fragrance", "c": "perfume beauty lux", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-iced-latte-photo_cutout", "w": 216, "h": 306, "ar": "آيس لاتيه بالفيونكة", "en": "Iced latte with ribbon", "kw": "قهوة كهوة كافيه كوڤي ستايل آيس لاتيه coffee cafe latte", "c": "cafe drink", "cat": "photo", "kind2": "cut", "st": ["editorial", "luxury", "coquette"], "grp": "photo_cutout", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-singer-female-film_scrapbook", "w": 293, "h": 292, "ar": "مغنية خيالية على المسرح", "en": "Fictional woman singer on stage", "kw": "مطربة مغنية فنانة حفلة فن غناء singer concert show artist", "c": "singer concert mic", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-singer-male-film_scrapbook", "w": 287, "h": 286, "ar": "مغنٍ خيالي مع غيتار", "en": "Fictional male singer with guitar", "kw": "مغني مطرب فنان حفلة غيتار singer musician concert", "c": "singer concert music", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-birthday-friends-film_scrapbook", "w": 294, "h": 288, "ar": "عيد ميلاد مع الصديقات", "en": "Birthday dinner with friends", "kw": "حفلة عيد ميلاد صديقات بنات تجمع birthday friends party", "c": "birthday friends party memories", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-interior-film_scrapbook", "w": 296, "h": 287, "ar": "داخلية سيارة فاخرة", "en": "Luxury car interior", "kw": "سيارة سياره عربية ستيرن سياقة داخلية car interior driving", "c": "drive car luxcar", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-villa-pool-film_scrapbook", "w": 294, "h": 290, "ar": "فيلا بمسبح وحديقة", "en": "Villa with pool and garden", "kw": "فيلا بيت دار شقة بيت العمر منزل مسبح house villa pool", "c": "villa home garden lux", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-bedroom-film_scrapbook", "w": 293, "h": 289, "ar": "غرفة نوم هادئة", "en": "Cozy bedroom", "kw": "غرفة نوم ترتيب بيت ديكور bedroom interior home", "c": "bedroom decor sleep", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-wedding-venue-film_scrapbook", "w": 297, "h": 288, "ar": "قاعة زفاف بالزهور", "en": "Wedding venue", "kw": "عرس زواج قاعة حفله كوشة زفاف engage wedding venue", "c": "hall wedding", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-bride-back-film_scrapbook", "w": 296, "h": 290, "ar": "عروس بإطلالة محتشمة", "en": "Bride with elegant modest gown", "kw": "عروس عرس زواج فستان طرحة bride wedding", "c": "wedding wdress bouquet", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-boutique-interior-film_scrapbook", "w": 289, "h": 289, "ar": "بوتيك أزياء أنيق", "en": "Fashion boutique", "kw": "مشروع بوتيك ملابس متجر business boutique fashion", "c": "boutique project fashion shopping", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-jewelry-studio-film_scrapbook", "w": 289, "h": 293, "ar": "ورشة صناعة المجوهرات", "en": "Handmade jewelry studio", "kw": "مشروع خاص اكسسوارات مجوهرات خرز صنع يدوي jewelry business handmade", "c": "jewelry project art", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-cafe-business-film_scrapbook", "w": 300, "h": 288, "ar": "مشروع كافيه", "en": "Cafe business", "kw": "مشروع كافيه مقهى قهوة كهوة coffee cafe startup business", "c": "cafe project", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-graduation-film_scrapbook", "w": 298, "h": 290, "ar": "تخرج جامعي", "en": "University graduation", "kw": "تخرج جامعة نجاح قبعة شهادة كلية graduation university", "c": "graduation study", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-paris-cafe-film_scrapbook", "w": 294, "h": 282, "ar": "مقهى في باريس وبرج إيفل", "en": "Paris Eiffel Tower cafe", "kw": "باريس فرنسا برج ايفل سفر Paris France Eiffel", "c": "paris travel cafe", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-istanbul-film_scrapbook", "w": 289, "h": 281, "ar": "اسطنبول والبوسفور", "en": "Istanbul Bosphorus", "kw": "اسطنبول تركيا البوسفور رحلة بحر سفر Istanbul Turkey", "c": "istanbul travel city", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-makeup-vanity-film_scrapbook", "w": 302, "h": 282, "ar": "ركن المكياج والعطور", "en": "Makeup vanity and perfume", "kw": "مكياج عطر ميكب تسريحة تجميل makeup vanity perfume", "c": "makeup beauty perfume", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-garden-picnic-film_scrapbook", "w": 299, "h": 283, "ar": "نزهة في الحديقة", "en": "Garden picnic", "kw": "نزهة طلعة صديقات حديقة سفرة picnic garden friends", "c": "picnic friends nature", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "academia"], "grp": "film_scrapbook", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-grad-bouquet-study_selfcare", "w": 343, "h": 349, "ar": "تخرج جامعي وباقة ورد", "en": "University graduation bouquet", "kw": "تخرج جامعة قبعة طالبات شهادة graduation", "c": "graduation study", "cat": "photo", "kind2": "cut", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-library-desk-study_selfcare", "w": 343, "h": 309, "ar": "مكتب دراسة في مكتبة", "en": "Sunlit study library", "kw": "دراسة كتب مكتبة مذاكرة study books", "c": "library study reading", "cat": "photo", "kind2": "pic", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-acceptance-study_selfcare", "w": 351, "h": 282, "ar": "ظرف قبول جامعي", "en": "Blank university acceptance envelope", "kw": "قبول جامعة دراسة كلية acceptance", "c": "study letters language", "cat": "photo", "kind2": "cut", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-cafe-study-study_selfcare", "w": 339, "h": 338, "ar": "دراسة في مقهى", "en": "Studying at cafe", "kw": "دراسة قهوة كافيه لابتوب مذاكرة cafe study", "c": "study cafe laptop", "cat": "photo", "kind2": "pic", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-journal-study_selfcare", "w": 345, "h": 347, "ar": "دفتر يوميات وشاي", "en": "Morning journal and tea", "kw": "دفتر يوميات عادات شاي راحة journal", "c": "journal tea calm", "cat": "photo", "kind2": "pic", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-reading-study_selfcare", "w": 349, "h": 341, "ar": "قراءة بجوار النافذة", "en": "Reading at window", "kw": "قراءة كتب رواية book read", "c": "reading calm", "cat": "photo", "kind2": "pic", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-pilates-study_selfcare", "w": 340, "h": 340, "ar": "استوديو بيلاتس", "en": "Pilates reformer studio", "kw": "رياضة بيلاتس يوغا pilates", "c": "yoga gym", "cat": "photo", "kind2": "cut", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-shoes-study_selfcare", "w": 355, "h": 282, "ar": "حذاء رياضي وقنينة ماء", "en": "Running shoes and water", "kw": "رياضة جري مشي running fitness", "c": "running shoes gym health", "cat": "photo", "kind2": "cut", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-strength-study_selfcare", "w": 347, "h": 340, "ar": "تمارين قوة في النادي", "en": "Woman strength training", "kw": "رياضة جيم حديد gym workout", "c": "gym", "cat": "photo", "kind2": "pic", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-makeup-study_selfcare", "w": 345, "h": 332, "ar": "عناية ومكياج", "en": "Skincare and makeup vanity", "kw": "مكياج ميكب عناية سكين كير skincare makeup", "c": "skincare makeup beauty", "cat": "photo", "kind2": "cut", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-breakfast-study_selfcare", "w": 324, "h": 339, "ar": "فطور متوازن", "en": "Healthy balanced breakfast", "kw": "طعام فطور اكل صحي breakfast", "c": "health", "cat": "photo", "kind2": "cut", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-prayer-study_selfcare", "w": 348, "h": 323, "ar": "سجادة صلاة وضوء النافذة", "en": "Prayer mat with sunlight", "kw": "صلاة قرآن دعاء سجادة روحانيات prayer", "c": "faith calm", "cat": "photo", "kind2": "pic", "st": ["clean", "pastel", "academia"], "grp": "study_selfcare", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-woman-laptop-business_clean", "w": 346, "h": 335, "ar": "صاحبة مشروع تعمل من المنزل", "en": "Woman entrepreneur working from home", "kw": "مشروع عمل شغل لابتوب بزنس business freelance", "c": "project freelance laptop office", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-boutique-business_clean", "w": 348, "h": 342, "ar": "بوتيك أزياء", "en": "Chic fashion boutique", "kw": "مشروع ملابس بوتيك متجر ازياء boutique", "c": "boutique project fashion", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-jewelry-atelier-business_clean", "w": 354, "h": 338, "ar": "ورشة مجوهرات صغيرة", "en": "Jewelry atelier", "kw": "اكسسوارات مجوهرات حرفة مشروع handmade jewelry", "c": "project jewelry art", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-skincare-business-business_clean", "w": 346, "h": 340, "ar": "مشروع منتجات العناية", "en": "Skin-care brand founder", "kw": "سكن كير عناية تجميل مكياج packaging skincare", "c": "project skincare onlineshop packaging", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-coffee-counter-business_clean", "w": 350, "h": 344, "ar": "كونتر مشروع كافيه", "en": "Cafe coffee counter", "kw": "مشروع كافيه مقهى قهوة coffee shop", "c": "cafe project", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-content-creator-business_clean", "w": 353, "h": 334, "ar": "صانعة محتوى مع كاميرا", "en": "Creative content studio", "kw": "تصوير كاميرا صانعة محتوى مونتاج creator", "c": "content photography project", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-home-bakery-business_clean", "w": 349, "h": 344, "ar": "مشروع مخبوزات منزلي", "en": "Home bakery packaging", "kw": "كيك حلويات كب كيك مشروع bakery", "c": "kitchen project packaging", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-ecommerce-pack-business_clean", "w": 348, "h": 348, "ar": "تجهيز طلبات متجر إلكتروني", "en": "E-commerce parcel packaging", "kw": "متجر الكتروني اونلاين تغليف طلبات package", "c": "onlineshop packaging project", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-designer-business_clean", "w": 352, "h": 340, "ar": "مصممة تعمل على تابلت", "en": "Creative design workspace", "kw": "تصميم ديزاين تابلت مصممة designer", "c": "design freelance office art", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-ceramics-business_clean", "w": 345, "h": 340, "ar": "صناعة أكواب فخار", "en": "Ceramics craft studio", "kw": "فخار خزف صناعة يدوية مشروع ceramics", "c": "art project", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-meeting-business_clean", "w": 350, "h": 339, "ar": "فريق سيدات في اجتماع", "en": "Women brainstorming teamwork", "kw": "اجتماع فريق مشروع عمل meeting", "c": "office project", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-savings-desk-business_clean", "w": 352, "h": 344, "ar": "دفتر ادخار ونقود", "en": "Savings planner and cash", "kw": "فلوس نقود ادخار ميزانية راتب savings money", "c": "savings money journal", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "scrapbook"], "grp": "business_clean", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-modest-bride-wedding_coquette", "w": 350, "h": 352, "ar": "عروس بإطلالة محتشمة", "en": "Modest elegant bride", "kw": "عروس زواج عرس فستان طرحة bride", "c": "wedding wdress bouquet", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-silk-rings-wedding_coquette", "w": 352, "h": 273, "ar": "خاتمان على حرير", "en": "Wedding rings on silk", "kw": "خطوبة زواج محبس خاتم rings", "c": "ring wedding engagement jewelry", "cat": "photo", "kind2": "pic", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-gown-lace-wedding_coquette", "w": 346, "h": 348, "ar": "فستان عرس دانتيل", "en": "Lace wedding gown", "kw": "فستان عروس عرس طرحة wedding dress", "c": "wdress wedding dress", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-floral-venue-wedding_coquette", "w": 344, "h": 346, "ar": "قاعة عرس بالزهور", "en": "Candlelit floral wedding venue", "kw": "عرس قاعة كوشة زفاف wedding venue", "c": "hall wedding flowers", "cat": "photo", "kind2": "pic", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-arch-wedding_coquette", "w": 355, "h": 353, "ar": "قوس زفاف في الحديقة", "en": "Outdoor wedding arch", "kw": "زفاف حديقة ورد كوشة arch", "c": "hall wedding garden", "cat": "photo", "kind2": "pic", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-wedding-couple-wedding_coquette", "w": 348, "h": 351, "ar": "ثنائي في حفل الزفاف", "en": "Wedding couple", "kw": "حب زواج عرس ثنائي couple", "c": "wedding love", "cat": "photo", "kind2": "pic", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-invitation-wedding_coquette", "w": 334, "h": 344, "ar": "دعوة عرس فارغة", "en": "Blank wedding invitation", "kw": "بطاقة دعوة عرس خطوبة invitation", "c": "hall wedding letters", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-white-roses-wedding_coquette", "w": 344, "h": 344, "ar": "باقة ورد أبيض", "en": "White bridal bouquet", "kw": "ورد باقة بوكيه عروس flowers bouquet", "c": "bouquet flowers wedding", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-pearls-wedding_coquette", "w": 351, "h": 334, "ar": "لؤلؤ واكسسوارات شعر", "en": "Pearl bridal hair accessory", "kw": "لؤلؤ اكسسوارات شعر عروس jewelry", "c": "jewelry wedding hair", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-henna-wedding_coquette", "w": 353, "h": 353, "ar": "نقش حناء وخاتم", "en": "Henna decorated hands and ring", "kw": "حنة حناء عروس خطوبة henna", "c": "engagement wedding ring", "cat": "photo", "kind2": "pic", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-wedding-cake-wedding_coquette", "w": 314, "h": 360, "ar": "كيكة زفاف", "en": "Wedding cake", "kw": "كيكة كيك عرس عيد حفلة cake", "c": "weddingcake wedding", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-engagement-table-wedding_coquette", "w": 355, "h": 348, "ar": "طاولة حفلة خطوبة", "en": "Engagement flower table", "kw": "خطوبة حفلة محبس ورد engagement", "c": "engagement hall love", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "luxury"], "grp": "wedding_coquette", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-suv-pearl-luxe_cars", "w": 339, "h": 214, "ar": "سيارة SUV لؤلؤية", "en": "White pearl luxury SUV", "kw": "سيارة سياره دفع رباعي جيب SUV luxury white", "c": "suv car", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-pink-coupe-luxe_cars", "w": 345, "h": 167, "ar": "سيارة كوبيه وردية", "en": "Pink sports coupe", "kw": "سيارة سياره وردية رياضية coupe pink", "c": "luxcar car", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-black-sedan-luxe_cars", "w": 352, "h": 172, "ar": "سيارة سيدان سوداء", "en": "Black luxury sedan", "kw": "سيارة سيدان سوداء sedan black", "c": "car luxcar", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-offroad-luxe_cars", "w": 343, "h": 230, "ar": "سيارة أوف رود كريمية", "en": "Cream off-road SUV", "kw": "سيارة جيب اوف رود رنج دفع رباعي offroad", "c": "suv car", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-blue-sport-luxe_cars", "w": 352, "h": 167, "ar": "سيارة رياضية زرقاء", "en": "Blue metallic sports car", "kw": "سيارة سبورت رياضية زرقاء sports", "c": "luxcar car", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-convertible-luxe_cars", "w": 359, "h": 177, "ar": "سيارة كشف حمراء", "en": "Red convertible car", "kw": "سيارة كشف مكشوفة حمراء convertible", "c": "luxcar car", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-beige-interior-luxe_cars", "w": 358, "h": 334, "ar": "داخلية سيارة بيج", "en": "Beige luxury car interior", "kw": "داخلية سيارة جلد ستيرن مقود interior", "c": "drive car luxcar", "cat": "photo", "kind2": "pic", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-night-interior-luxe_cars", "w": 339, "h": 339, "ar": "داخل سيارة في الليل", "en": "Night car interior", "kw": "داخلية ليل سيارة luxury night driving", "c": "drive luxcar car city", "cat": "photo", "kind2": "pic", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-key-luxe_cars", "w": 327, "h": 338, "ar": "مفتاح سيارة", "en": "Car key", "kw": "مفتاح سيارة سياقة رخصة key fob", "c": "carkey car", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-green-crossover-luxe_cars", "w": 349, "h": 216, "ar": "سيارة كروس أوفر خضراء", "en": "Green crossover", "kw": "سيارة خضراء كروس اوفر crossover", "c": "suv car", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-electric-luxe_cars", "w": 355, "h": 206, "ar": "سيارة كهربائية بيضاء", "en": "White electric car", "kw": "سيارة كهربائية electric EV", "c": "car luxcar", "cat": "photo", "kind2": "cut", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-car-roadtrip-luxe_cars", "w": 351, "h": 309, "ar": "رحلة سيارة عند الغروب", "en": "Sunset road trip", "kw": "سيارة طريق سفر رحلة road trip", "c": "drive travel car", "cat": "photo", "kind2": "pic", "st": ["luxury", "editorial", "collage"], "grp": "luxe_cars", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-birthday-social_y2k", "w": 341, "h": 314, "ar": "كيكة عيد ميلاد", "en": "Birthday cake", "kw": "عيد ميلاد حفلة كيكة birthday party", "c": "birthday party", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-dinner-friends-social_y2k", "w": 413, "h": 295, "ar": "عشاء مع الصديقات", "en": "Girlfriends candlelit dinner", "kw": "صديقات بنات طلعة عشاء friends girls night", "c": "friends party memories", "cat": "photo", "kind2": "pic", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-disco-social_y2k", "w": 327, "h": 317, "ar": "كرة ديسكو عاكسة", "en": "Mirrored disco ball", "kw": "حفلة ديسكو زينة party disco", "c": "disco party concert", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-tulips-social_y2k", "w": 340, "h": 327, "ar": "باقة تيوليب وردي", "en": "Pink tulip bouquet", "kw": "ورد باقة تيوليب flowers", "c": "flowers", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-shopping-social_y2k", "w": 386, "h": 327, "ar": "أكياس تسوق", "en": "Shopping bags", "kw": "تسوق شوبنغ ملابس shopping", "c": "shopping handbag fashion", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-makeup-kit-social_y2k", "w": 378, "h": 319, "ar": "مجموعة مكياج وعطر", "en": "Makeup kit and perfume", "kw": "مكياج عطر ميكب makeup perfume", "c": "makeup perfume beauty", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-digital-camera-social_y2k", "w": 353, "h": 283, "ar": "كاميرا رقمية فضية", "en": "Silver digital camera", "kw": "كاميرا كامرة تصوير digital camera", "c": "photography memories content", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-pastel-bag-social_y2k", "w": 369, "h": 294, "ar": "حقيبة باستيل أنيقة", "en": "Pastel fashion bag", "kw": "شنطة جنطة حقيبة موضة bag fashion", "c": "handbag fashion", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-cat-social_y2k", "w": 370, "h": 300, "ar": "قط لطيف بفيونكة", "en": "Cat with ribbon", "kw": "قط قطة بزون حيوان اليف cat pet", "c": "pet", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-butterfly-social_y2k", "w": 365, "h": 336, "ar": "فراشة فويل", "en": "Foil butterfly charm", "kw": "فراشة زينة ستيكر butterfly", "c": "nature halfyear", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-hearts-stars-social_y2k", "w": 391, "h": 316, "ar": "قلوب ونجوم كروم", "en": "Chrome hearts and stars", "kw": "قلوب نجوم زينة لامع hearts stars", "c": "love halfyear", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-heart-frame-social_y2k", "w": 379, "h": 346, "ar": "إطار صورة بشكل قلب", "en": "Heart photo frame", "kw": "إطار فريم صورة قلب heart frame", "c": "love memories halfyear", "cat": "photo", "kind2": "cut", "st": ["coquette", "pastel", "collage"], "grp": "social_y2k", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-villa-exterior-home_editorial", "w": 340, "h": 342, "ar": "واجهة فيلا حديثة", "en": "Modern villa exterior", "kw": "بيت دار فيلا منزل villa house", "c": "villa home", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-apartment-balcony-home_editorial", "w": 341, "h": 333, "ar": "بلكونة شقة أنيقة", "en": "Chic apartment balcony", "kw": "شقة بلكونة بيت سكن apartment balcony", "c": "apartment garden home city", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-villa-pool-home_editorial", "w": 346, "h": 345, "ar": "فيلا بمسبح وحديقة", "en": "Villa pool and garden", "kw": "فيلا منزل مسبح حديقة pool garden", "c": "villa home garden lux", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-cream-bedroom-home_editorial", "w": 342, "h": 335, "ar": "غرفة نوم كريمية", "en": "Cream linen bedroom", "kw": "بيت غرفة نوم ديكور bedroom", "c": "bedroom decor home", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-living-sofa-home_editorial", "w": 342, "h": 336, "ar": "غرفة معيشة وقنفة", "en": "Cozy living room", "kw": "صالة معيشة قنفة ديكور living room", "c": "living decor home", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-kitchen-marble-home_editorial", "w": 346, "h": 339, "ar": "مطبخ رخامي حديث", "en": "Modern marble kitchen", "kw": "مطبخ بيت طبخ kitchen", "c": "kitchen home decor", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-home-office-home_editorial", "w": 343, "h": 336, "ar": "مكتب منزلي أنيق", "en": "Home office", "kw": "مكتب بيت لابتوب شغل دراسة home office", "c": "office laptop decor home", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-closet-home_editorial", "w": 342, "h": 341, "ar": "غرفة ملابس", "en": "Wardrobe walk-in closet", "kw": "ملابس دولاب خزانة wardrobe closet", "c": "fashion decor home lux", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-dressing-mirror-home_editorial", "w": 345, "h": 341, "ar": "تسريحة ومراية", "en": "Dressing vanity mirror", "kw": "تسريحة مراية غرفة ديكور vanity", "c": "decor beauty makeup bedroom", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-plant-balcony-home_editorial", "w": 345, "h": 339, "ar": "شرفة نباتات", "en": "Plant balcony", "kw": "بلكونة شرفة نباتات حديقة plants", "c": "garden plant home", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-reading-corner-home_editorial", "w": 346, "h": 341, "ar": "ركن قراءة هادئ", "en": "Cozy reading corner", "kw": "قراءة مكتبة كتب كرسي reading", "c": "reading living decor", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-house-keys-home_editorial", "w": 350, "h": 344, "ar": "مفاتيح البيت الجديد", "en": "New home keys", "kw": "مفتاح مفاتيح بيت دار شراء شقة keys", "c": "housekey home apartment", "cat": "photo", "kind2": "pic", "st": ["clean", "editorial", "luxury"], "grp": "home_editorial", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-female-stage-concert_neon", "w": 352, "h": 323, "ar": "مطربة خيالية على المسرح", "en": "Fictional pop performer on stage", "kw": "مطربة مغنية فنانة حفلات مسرح singer performer concert", "c": "singer concert mic", "cat": "photo", "kind2": "cut", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-male-stage-concert_neon", "w": 342, "h": 342, "ar": "مغنٍ خيالي مع مايك", "en": "Fictional male vocalist", "kw": "مغني مطرب فنان حفلة singer artist", "c": "singer concert mic", "cat": "photo", "kind2": "cut", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-phone-crowd-concert_neon", "w": 355, "h": 323, "ar": "جمهور الحفلة واضواء الهاتف", "en": "Concert crowd phone lights", "kw": "حفلات جمهور موسيقى مهرجان concert festival", "c": "concert party", "cat": "photo", "kind2": "pic", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-orchestra-concert_neon", "w": 353, "h": 329, "ar": "مسرح أوركسترا", "en": "Live orchestra stage", "kw": "موسيقى حفلة مسرح أوركسترا orchestra", "c": "concert music", "cat": "photo", "kind2": "pic", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-festival-front-concert_neon", "w": 345, "h": 332, "ar": "الصف الأول للحفلة", "en": "Front row music festival", "kw": "حفلة حضور مهرجان جمهور front row", "c": "concert friends party", "cat": "photo", "kind2": "pic", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-ticket-concert_neon", "w": 345, "h": 269, "ar": "تذاكر حفلة فارغة", "en": "Blank concert tickets", "kw": "تذكرة تكت حفلات حجز ticket concert", "c": "ticket concert", "cat": "photo", "kind2": "cut", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-vinyl-concert_neon", "w": 359, "h": 256, "ar": "أسطوانة موسيقية", "en": "Vinyl record and blank sleeve", "kw": "اسطوانة موسيقى اغاني غلاف vinyl", "c": "music", "cat": "photo", "kind2": "cut", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-glitter-mic-concert_neon", "w": 281, "h": 361, "ar": "مايكروفون لامع", "en": "Glitter stage microphone", "kw": "مايك ميكروفون مغنية غناء microphone", "c": "mic singer concert", "cat": "photo", "kind2": "cut", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-earphones-concert_neon", "w": 338, "h": 345, "ar": "سماعات ومشغل أغاني", "en": "Headphones and music player", "kw": "سماعات اغاني موسيقى مشغل headphones", "c": "music", "cat": "photo", "kind2": "cut", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-recording-concert_neon", "w": 352, "h": 329, "ar": "مغنية خيالية في الاستوديو", "en": "Fictional singer recording", "kw": "مطربة مغنية استوديو تسجيل recording singer", "c": "singer mic music podcast", "cat": "photo", "kind2": "pic", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-friends-show-concert_neon", "w": 346, "h": 330, "ar": "صديقات في حفلة", "en": "Friends at concert", "kw": "صديقات حفلة طلعة كونسر트 friends concert", "c": "concert friends memories", "cat": "photo", "kind2": "pic", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-stage-lights-concert_neon", "w": 357, "h": 346, "ar": "إضاءة المسرح وأيادي الجمهور", "en": "Stage lights and audience", "kw": "حفلة أضواء مسرح جمهور lights stage", "c": "concert party disco", "cat": "photo", "kind2": "pic", "st": ["collage", "film", "editorial"], "grp": "concert_neon", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-paris-travel_film", "w": 338, "h": 338, "ar": "باريس وبرج إيفل", "en": "Paris Eiffel Tower travel", "kw": "باريس فرنسا برج ايفل باريس Paris France Eiffel", "c": "paris travel cafe", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-istanbul-travel_film", "w": 337, "h": 338, "ar": "إسطنبول والبوسفور", "en": "Istanbul Bosphorus", "kw": "اسطنبول تركيا غلاطة سياحة Istanbul Turkey", "c": "istanbul travel city", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-dubai-travel_film", "w": 337, "h": 338, "ar": "دبي من السطح", "en": "Dubai skyline", "kw": "دبي الامارات سفر برج Dubai UAE", "c": "dubai travel city lux", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-london-travel_film", "w": 338, "h": 336, "ar": "شارع لندن", "en": "London street travel", "kw": "لندن بريطانيا سفر London UK", "c": "city travel", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-santorini-travel_film", "w": 337, "h": 336, "ar": "سانتوريني والبحر", "en": "Santorini seaside", "kw": "اليونان سانتوريني بحر سفر Greece Santorini", "c": "city beach travel sun", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-maldives-travel_film", "w": 338, "h": 337, "ar": "فيلا شاطئية المالديف", "en": "Maldives beach villa", "kw": "مالديف المالديف بحر جزيرة سفر Maldives", "c": "beach honeymoon travel sun", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-switzerland-travel_film", "w": 337, "h": 336, "ar": "جبال سويسرا والقطار", "en": "Swiss mountains and train", "kw": "سويسرا جبال ثلج قطار Switzerland", "c": "snow travel nature", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-rome-travel_film", "w": 337, "h": 338, "ar": "ساحة روما", "en": "Rome piazza", "kw": "روما ايطاليا سفر Rome Italy", "c": "city travel", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-japan-travel_film", "w": 336, "h": 338, "ar": "زهر الكرز الياباني", "en": "Japan cherry blossom street", "kw": "اليابان طوكيو ساكورا سفر Japan Tokyo", "c": "city travel nature flowers", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-airplane-window-travel_film", "w": 338, "h": 335, "ar": "شباك الطائرة فوق الغيوم", "en": "Airplane window", "kw": "طيارة طائرة سفر غيم airplane window", "c": "travel", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-airport-travel_film", "w": 338, "h": 336, "ar": "صالة مطار وسفر", "en": "Airport departures", "kw": "مطار سفر حقيبة رحلة airport", "c": "travel", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }, { "id": "cg-mountain-road-travel_film", "w": 336, "h": 334, "ar": "طريق رحلة جبلي", "en": "Mountain road trip", "kw": "جبال طريق سفر رحلة road trip", "c": "drive travel nature", "cat": "photo", "kind2": "pic", "st": ["film", "scrapbook", "clean"], "grp": "travel_film", "pack": "chatgpt-128", "origin": "Generated image (ChatGPT ImageGen, 31 Dec 2026). Not a photograph of a real person or place.", "license": "Supplied by the SPACE EYE team as original generated artwork" }];

  // src/library/colors.js
  var colors_default = { "cg-car-suv-photo_cutout": "dark", "cg-villa-modern-photo_cutout": "brown", "cg-bridal-gown-photo_cutout": "brown", "cg-engagement-ring-photo_cutout": "red", "cg-concert-stage-photo_cutout": "dark", "cg-microphone-photo_cutout": "brown", "cg-concert-tickets-photo_cutout": "light", "cg-vinyl-headphones-photo_cutout": "dark", "cg-beauty-brand-photo_cutout": "brown", "cg-creative-desk-photo_cutout": "brown", "cg-boutique-front-photo_cutout": "brown", "cg-camera-photo_cutout": "dark", "cg-travel-luggage-photo_cutout": "brown", "cg-bridal-bouquet-photo_cutout": "brown", "cg-perfume-photo_cutout": "brown", "cg-iced-latte-photo_cutout": "brown", "cg-singer-female-film_scrapbook": "dark", "cg-singer-male-film_scrapbook": "blue", "cg-birthday-friends-film_scrapbook": "brown", "cg-car-interior-film_scrapbook": "brown", "cg-villa-pool-film_scrapbook": "brown", "cg-bedroom-film_scrapbook": "brown", "cg-wedding-venue-film_scrapbook": "brown", "cg-bride-back-film_scrapbook": "brown", "cg-boutique-interior-film_scrapbook": "brown", "cg-jewelry-studio-film_scrapbook": "brown", "cg-cafe-business-film_scrapbook": "brown", "cg-graduation-film_scrapbook": "brown", "cg-paris-cafe-film_scrapbook": "brown", "cg-istanbul-film_scrapbook": "red", "cg-makeup-vanity-film_scrapbook": "brown", "cg-garden-picnic-film_scrapbook": "brown", "cg-grad-bouquet-study_selfcare": "dark", "cg-library-desk-study_selfcare": "brown", "cg-acceptance-study_selfcare": "light", "cg-cafe-study-study_selfcare": "light", "cg-journal-study_selfcare": "brown", "cg-reading-study_selfcare": "brown", "cg-pilates-study_selfcare": "brown", "cg-shoes-study_selfcare": "brown", "cg-strength-study_selfcare": "dark", "cg-makeup-study_selfcare": "brown", "cg-breakfast-study_selfcare": "brown", "cg-prayer-study_selfcare": "brown", "cg-woman-laptop-business_clean": "brown", "cg-boutique-business_clean": "brown", "cg-jewelry-atelier-business_clean": "brown", "cg-skincare-business-business_clean": "brown", "cg-coffee-counter-business_clean": "brown", "cg-content-creator-business_clean": "light", "cg-home-bakery-business_clean": "brown", "cg-ecommerce-pack-business_clean": "brown", "cg-designer-business_clean": "brown", "cg-ceramics-business_clean": "brown", "cg-meeting-business_clean": "brown", "cg-savings-desk-business_clean": "brown", "cg-modest-bride-wedding_coquette": "brown", "cg-silk-rings-wedding_coquette": "brown", "cg-gown-lace-wedding_coquette": "brown", "cg-floral-venue-wedding_coquette": "brown", "cg-arch-wedding_coquette": "brown", "cg-wedding-couple-wedding_coquette": "brown", "cg-invitation-wedding_coquette": "brown", "cg-white-roses-wedding_coquette": "brown", "cg-pearls-wedding_coquette": "brown", "cg-henna-wedding_coquette": "brown", "cg-wedding-cake-wedding_coquette": "brown", "cg-engagement-table-wedding_coquette": "brown", "cg-car-suv-pearl-luxe_cars": "dark", "cg-car-pink-coupe-luxe_cars": "red", "cg-car-black-sedan-luxe_cars": "dark", "cg-car-offroad-luxe_cars": "dark", "cg-car-blue-sport-luxe_cars": "dark", "cg-car-convertible-luxe_cars": "red", "cg-car-beige-interior-luxe_cars": "brown", "cg-car-night-interior-luxe_cars": "dark", "cg-car-key-luxe_cars": "brown", "cg-car-green-crossover-luxe_cars": "dark", "cg-car-electric-luxe_cars": "light", "cg-car-roadtrip-luxe_cars": "brown", "cg-birthday-social_y2k": "brown", "cg-dinner-friends-social_y2k": "brown", "cg-disco-social_y2k": "light", "cg-tulips-social_y2k": "pink", "cg-shopping-social_y2k": "light", "cg-makeup-kit-social_y2k": "red", "cg-digital-camera-social_y2k": "light", "cg-pastel-bag-social_y2k": "red", "cg-cat-social_y2k": "light", "cg-butterfly-social_y2k": "light", "cg-hearts-stars-social_y2k": "red", "cg-heart-frame-social_y2k": "red", "cg-villa-exterior-home_editorial": "brown", "cg-apartment-balcony-home_editorial": "brown", "cg-villa-pool-home_editorial": "brown", "cg-cream-bedroom-home_editorial": "brown", "cg-living-sofa-home_editorial": "brown", "cg-kitchen-marble-home_editorial": "brown", "cg-home-office-home_editorial": "brown", "cg-closet-home_editorial": "brown", "cg-dressing-mirror-home_editorial": "brown", "cg-plant-balcony-home_editorial": "brown", "cg-reading-corner-home_editorial": "brown", "cg-house-keys-home_editorial": "brown", "cg-female-stage-concert_neon": "pink", "cg-male-stage-concert_neon": "dark", "cg-phone-crowd-concert_neon": "dark", "cg-orchestra-concert_neon": "dark", "cg-festival-front-concert_neon": "dark", "cg-ticket-concert_neon": "pink", "cg-vinyl-concert_neon": "pink", "cg-glitter-mic-concert_neon": "pink", "cg-earphones-concert_neon": "pink", "cg-recording-concert_neon": "red", "cg-friends-show-concert_neon": "dark", "cg-stage-lights-concert_neon": "pink", "cg-paris-travel_film": "brown", "cg-istanbul-travel_film": "light", "cg-dubai-travel_film": "light", "cg-london-travel_film": "brown", "cg-santorini-travel_film": "blue", "cg-maldives-travel_film": "blue", "cg-switzerland-travel_film": "blue", "cg-rome-travel_film": "brown", "cg-japan-travel_film": "pink", "cg-airplane-window-travel_film": "brown", "cg-airport-travel_film": "brown", "cg-mountain-road-travel_film": "light", "g-phone": "pink", "g-phones": "light", "g-laptop": "pink", "g-tablet": "light", "g-watch": "brown", "g-earbuds": "pink", "g-headphones": "brown", "g-gamepad": "light", "g-screen": "brown", "g-speaker": "brown", "g-ereader": "light", "i-singer": "red", "i-mic": "blue", "i-guitar": "brown", "i-vinyl": "red", "i-disco": "blue", "i-toast": "yellow", "i-cake": "pink", "i-balloons": "pink", "i-gift": "light", "i-friends": "blue", "i-gown": "red", "i-dress-day": "light", "i-abaya": "dark", "i-hijab": "blue", "i-heels": "red", "i-handbag": "red", "i-shades": "dark", "i-lipstick": "dark", "i-palette": "light", "i-perfume": "yellow", "i-serum": "pink", "i-nails": "pink", "i-mirror": "blue", "i-hair": "brown", "i-suv": "light", "i-sedan": "blue", "i-convertible": "pink", "i-carkey": "dark", "i-steering": "yellow", "i-villa": "light", "i-apartment": "pink", "i-armchair": "light", "i-lamp": "yellow", "i-pot": "red", "i-window": "blue", "i-housekey": "brown", "i-bride": "pink", "i-ring": "brown", "i-bouquet": "dark", "i-wcake": "light", "i-couple": "yellow", "i-invite": "pink", "i-shop": "light", "i-bags": "pink", "i-parcel": "brown", "i-laptop": "blue", "i-coffee": "light", "i-camera": "dark", "i-ringlight": "yellow", "i-design": "red", "i-gradcap": "dark", "i-books": "red", "i-stetho": "dark", "i-blueprint": "blue", "i-plane": "light", "i-suitcase": "brown", "i-paris": "pink", "i-istanbul": "blue", "i-tower-city": "pink", "i-beach": "blue", "i-mountain": "blue", "i-coins": "blue", "i-goldset": "brown", "i-dumbbell": "pink", "i-yoga": "yellow", "i-sneaker": "light", "i-padel": "blue", "i-bowl": "light", "i-tea": "red", "i-journal": "light", "i-lantern": "yellow", "i-sleep": "purple", "i-polaroids": "pink", "i-letter": "pink", "i-flowers": "blue", "i-cat": "brown", "i-telescope": "blue", "i-saturn": "yellow", "i-football": "light", "i-medal": "yellow", "i-tent": "blue", "i-scales": "red", "i-sprout": "brown", "i-lightstick": "purple", "i-scarves": "blue", "i-quill": "light", "i-phone": "pink", "i-phones": "purple", "i-notebook-pc": "light", "i-tablet-pen": "light", "i-smartwatch": "red", "i-earbuds": "purple", "i-overear": "pink", "i-gamepad": "light", "i-desk-setup": "pink", "i-speaker": "red", "i-ereader": "light", "c-concert": "dark", "c-concert-en": "light", "c-playlist": "light", "c-birthday": "light", "c-party-inv": "dark", "c-car-saving": "light", "c-car-day": "light", "c-car-cover": "brown", "c-home-list": "light", "c-home-pin": "light", "c-home-cover": "light", "c-wedding": "light", "c-wedding-day": "light", "c-wedding-list": "light", "c-shop-cover": "light", "c-order": "light", "c-opening": "light", "c-biz-list": "light", "c-beauty": "light", "c-beauty-cover": "pink", "c-fashion": "brown", "c-grad": "light", "c-grad-inv": "light", "c-study-list": "light", "c-exam": "light", "c-paris": "light", "c-istanbul": "light", "c-dubai": "dark", "c-travel-post": "brown", "c-travel-pin": "light", "c-saving": "light", "c-money-list": "light", "c-gym": "light", "c-friends": "dark", "c-friends-day": "light", "c-love": "pink", "c-calm": "light", "c-habits": "light", "r-key": "brown", "r-rings": "brown", "r-istikan": "red", "r-coffee": "light", "r-books": "brown", "r-y27-foil": "brown", "r-y27-blocks": "brown", "r-heart-balloon": "red", "r-star": "yellow", "r-pearls": "light", "r-gift": "light", "r-suitcase": "red", "r-coins": "brown", "r-piggy": "pink", "r-candle": "light", "r-succulent": "brown", "r-tulips": "pink", "r-rose": "red", "r-gradcap": "light", "r-diploma": "brown", "r-camera": "dark", "r-dumbbell": "dark", "r-headphones": "brown", "r-car": "red", "r-house": "red", "r-plane": "blue", "r-lantern": "brown", "r-misbaha": "brown", "r-dallah": "brown", "r-pushpins": "blue", "r-clips": "brown", "r-pencils": "red", "r-bulb": "dark", "r-dates": "brown", "r-apple": "brown", "r-football": "light", "r-alarm": "light", "r-perfume": "red", "r-sunglasses": "dark", "r-satin-bow": "pink", "r-moon-cloud": "light", "gradcap": "dark", "diploma": "light", "books": "light", "notebook": "blue", "pencilcup": "red", "flask": "green", "microscope": "blue", "laptop": "blue", "lamp": "green", "backpack": "red", "globe": "blue", "compassset": "yellow", "stethoscope": "dark", "hardhat": "yellow", "labcoat": "light", "briefcase": "brown", "growth": "light", "trophy": "yellow", "medal": "yellow", "coffee": "light", "bulb": "yellow", "piggy": "pink", "coins": "brown", "wallet": "brown", "jar": "yellow", "shoppingbag": "pink", "house": "red", "key": "brown", "sofa": "green", "plantpot": "green", "bed": "purple", "window": "pink", "kitchen": "red", "car": "red", "steering": "dark", "license": "blue", "bicycle": "red", "plane": "blue", "suitcase": "yellow", "passport": "green", "camera": "light", "mappin": "light", "boarding": "light", "balloon": "red", "beach": "red", "tent": "brown", "malwiya": "brown", "ishtar": "blue", "shanasheel": "brown", "mudhif": "brown", "palm": "green", "istikan": "brown", "dallah": "brown", "mashhoof": "brown", "samoon": "brown", "oud": "brown", "fanous": "brown", "shoe": "blue", "dumbbell": "red", "water": "blue", "salad": "red", "apple": "red", "sleep": "yellow", "lotus": "pink", "heartbeat": "red", "family": "brown", "rings": "light", "gift": "pink", "letter": "pink", "picnic": "brown", "hands": "brown", "palette": "brown", "headphones": "purple", "gamepad": "light", "mic": "light", "clapper": "dark", "football": "light", "yarn": "purple", "chess": "dark", "gardening": "green", "kaaba": "dark", "mosque": "blue", "prayerrug": "red", "misbaha": "blue", "mushaf": "brown", "crescent": "brown", "sun": "yellow", "wave": "blue", "mountain": "blue", "sunflower": "yellow", "rainbow": "red", "tree": "green", "sc-tigris": "red", "sc-marsh": "blue", "sc-kurdistan": "blue", "sc-beach": "blue", "sc-airplane": "light", "sc-city": "blue", "sc-desk": "pink", "sc-road": "brown", "sc-room": "light", "sc-stars": "blue", "sc-garden": "blue", "sc-cap": "yellow", "hb-water": "blue", "hb-read": "purple", "hb-sleep": "blue", "hb-walk": "green", "hb-phone": "red", "hb-save": "brown", "hb-pray": "blue", "hb-family": "pink", "hb-gym": "light", "hb-food": "green", "hb-language": "blue", "hb-journal": "brown", "hb-wake": "yellow", "hb-study": "red", "hb-clean": "green", "hb-kind": "red", "y27-magazine": "yellow", "y27-balloon": "pink", "y27-gold": "dark", "y27-stamp": "red", "y27-varsity": "blue", "cal-jan": "light", "tracker30": "light", "month-strip": "blue", "num-1": "red", "num-2": "blue", "num-3": "yellow", "bow-satin": "pink", "bow-gingham": "pink", "bow-velvet": "dark", "banner": "red", "rosette": "blue", "daisy": "light", "rose": "red", "tulips": "brown", "lavender": "purple", "poppy": "red", "jasmine": "green", "eucalyptus": "green", "fern": "green", "star-gold": "brown", "stars-garland": "pink", "sparkles": "yellow", "heart-stitched": "red", "heart-doily": "pink", "hearts-trio": "pink", "butterfly-blue": "blue", "butterfly-monarch": "yellow", "dove": "light", "paperclip": "blue", "binderclip": "dark", "clothespin": "brown", "pushpin": "red", "pearl-pin": "light", "pearls": "light", "button-trio": "blue", "waxseal": "red", "crown": "yellow", "washi-corner": "dark", "lace": "light", "arrow-loop": "dark", "arrow-brush": "red", "arrow-dashed": "blue", "check": "green", "scribble-circle": "red", "underline": "yellow", "highlight": "yellow", "burst": "red", "squiggle": "red", "cloud": "light", "bubble": "light", "bolt": "brown", "smile": "yellow", "tape-gingham": "pink", "tape-dots": "green", "tape-stripes": "yellow", "tape-floral": "pink", "tape-gold": "brown", "tape-kilim": "red", "tape-kraft": "brown", "tape-ruler": "light", "torn-ruled": "light", "torn-news": "light", "torn-kraft": "brown", "torn-graph": "light", "torn-pink": "pink", "sticky": "yellow", "tag-kraft": "brown", "ticket": "red", "ticket-blank": "pink", "stamp-palm": "red", "stamp-moon": "blue", "postmark": "dark", "polaroid": "blue", "filmstrip": "blue", "envelope": "brown", "index-card": "light", "label-vintage": "light", "scallop-label": "light", "book-page": "brown" };

  // src/library/bounds.js
  var bounds_default = { "gradcap": [9, 47.5, 182, 128.33], "diploma": [11.5, 44.83, 176.83, 114.17], "books": [25.5, 36.83, 152.67, 141], "notebook": [21.5, 16.33, 150.33, 170.5], "pencilcup": [48.5, 3.5, 141.67, 186.33], "flask": [35.33, 17.5, 131, 170], "microscope": [35.5, 8.5, 129.5, 177.33], "laptop": [13.17, 43.5, 173.67, 120.33], "lamp": [18, 22.67, 161, 167.17], "backpack": [29.5, 16.5, 141.5, 167.33], "globe": [33.5, 27.5, 152, 162.33], "compassset": [22.33, 7.5, 170.67, 177], "stethoscope": [41, 17.5, 129, 153.83], "hardhat": [13, 37.5, 174.5, 118.33], "labcoat": [15.5, 23.5, 169.5, 162.33], "briefcase": [19.5, 31.5, 162.67, 142.33], "growth": [19.5, 23.5, 161.5, 154.33], "trophy": [29.17, 25.5, 141.67, 158.33], "medal": [47.83, 13.5, 104.83, 169.83], "coffee": [19.5, 5.5, 159.17, 180.33], "bulb": [5, -11, 190, 190.17], "piggy": [14.83, 12.5, 169.17, 163.33], "coins": [19.5, 20.67, 168.67, 168.17], "wallet": [21.5, 26.33, 158.67, 151.5], "jar": [31.5, 29.5, 137.5, 154.33], "shoppingbag": [21.5, 46, 155.5, 139.83], "house": [10.67, 19.33, 178.67, 169.83], "key": [20, 41, 162.5, 146.17], "sofa": [13.5, 59.5, 173.5, 118.33], "plantpot": [35.17, 31.5, 129.67, 154.33], "bed": [23.5, 46, 154.67, 135.83], "window": [18.5, 17.5, 163, 162.33], "kitchen": [11.5, 9.5, 177.5, 168.33], "car": [7.5, 47.5, 187.5, 115.17], "steering": [13.5, 13.5, 173.5, 174.33], "license": [6, 8.67, 188.83, 125.83], "bicycle": [9, 36.5, 182, 118.5], "plane": [-3.67, 49.33, 194.67, 133.67], "suitcase": [29.5, 14, 141.5, 172.83], "passport": [33.33, 8.17, 140.5, 184.17], "camera": [15.5, 27.5, 170.67, 136.33], "mappin": [13.5, 13.5, 173.5, 178.17], "boarding": [3.33, -1, 214, 112.83], "balloon": [31.83, 11.5, 136.83, 176.33], "beach": [13.5, 17.67, 173.67, 174.17], "tent": [11.17, 12, 177.83, 167], "malwiya": [21.5, 9.5, 157.5, 178], "ishtar": [17.5, 39.5, 165.5, 146], "shanasheel": [19.5, 13.5, 161.5, 174], "mudhif": [7.5, 19, 185.5, 166.83], "palm": [20.17, -1.83, 159.83, 189.67], "istikan": [25.5, 5.5, 155.67, 181.33], "dallah": [19, 4.5, 157.83, 179.33], "mashhoof": [3.5, 27.5, 213.5, 124.33], "samoon": [11, 63.5, 175.33, 104.33], "oud": [28.17, 13, 140.83, 172.5], "fanous": [50, 7, 100, 174.83], "shoe": [9.5, 39.5, 185.67, 104.33], "dumbbell": [6.83, 30.67, 187.5, 139.33], "water": [32.83, 11.5, 130.5, 176], "salad": [16.67, 29.83, 167, 144], "apple": [29.5, 19, 141.5, 163], "sleep": [31.17, 20.17, 147, 154.17], "lotus": [15.33, 31.33, 169.33, 142], "heartbeat": [24, 36.17, 152, 135.33], "family": [27.5, 25.5, 155.5, 159.5], "rings": [23, 11.5, 161.5, 165.5], "gift": [23.5, 26.67, 153.5, 158.83], "letter": [16, 12.5, 174.67, 157.33], "picnic": [19.5, 28.5, 161.5, 149.33], "hands": [3.5, 24.5, 193.5, 120.67], "palette": [13.5, 25.5, 176, 156.33], "headphones": [17.5, 38, 165.5, 135.83], "gamepad": [13, 57.17, 174.5, 112.83], "mic": [51, 20.17, 107.67, 167], "clapper": [16.33, 14.17, 163.83, 165.67], "football": [17.5, 17.5, 165.5, 166.33], "yarn": [37.33, 12.17, 142.5, 181.83], "chess": [41.5, 13, 117.5, 172.83], "gardening": [2.33, 25.67, 158.67, 146.17], "kaaba": [11.5, 29.33, 177.5, 158.5], "mosque": [21.5, 14.17, 154.5, 171.33], "prayerrug": [39.5, 6.67, 121.5, 224.67], "misbaha": [29.5, 13.5, 141.5, 180.33], "mushaf": [23.5, 33.33, 153.5, 152.5], "crescent": [33.5, 3, 137.67, 172.17], "sun": [7.83, 7.67, 184.33, 184.67], "wave": [9.5, 22.5, 182.67, 161.33], "mountain": [2.5, 27, 193.5, 148.67], "sunflower": [16.17, -1.83, 167.67, 220.33], "rainbow": [-2.5, 43.5, 210.5, 109.33], "tree": [27.5, 13.5, 145.5, 174], "bow-satin": [15.17, 37.83, 170.33, 151.83], "bow-gingham": [15.17, 37.83, 170.33, 151.83], "bow-velvet": [15.17, 37.83, 170.33, 151.83], "banner": [3.17, 15.5, 253.67, 68.33], "rosette": [28.67, 10.17, 143.17, 185.5], "daisy": [5.83, 6, 188.17, 188], "rose": [39.5, 12.5, 121.5, 187], "tulips": [14.5, 11, 171, 186.83], "lavender": [-3, 9.5, 120.33, 188.17], "poppy": [19, 13, 122.5, 189], "jasmine": [12, 19.5, 196, 121.17], "eucalyptus": [18.33, 1.5, 79.33, 210.33], "fern": [6.67, 14.17, 86.67, 193.67], "star-gold": [7.67, 9, 184.67, 176.33], "stars-garland": [2.67, 12.67, 254.67, 89.83], "sparkles": [4, 6, 192.33, 173], "heart-stitched": [20.5, 40.5, 159.5, 138.33], "heart-doily": [9.83, 24.5, 180.83, 169.5], "hearts-trio": [14, 34.67, 171, 149], "butterfly-blue": [8.83, 25.83, 182.33, 144], "butterfly-monarch": [8.83, 25.83, 182.33, 144], "dove": [8.5, 7.17, 217.67, 137], "paperclip": [17.5, 11.5, 63, 176], "binderclip": [3.5, 9, 133.5, 139.83], "clothespin": [3.5, 7.5, 57.5, 172.33], "pushpin": [27.33, 15.67, 62.5, 103.33], "pearl-pin": [11.5, 9.5, 78.5, 142.5], "pearls": [4.5, 10.5, 253.17, 64.17], "button-trio": [11.5, 19.5, 171.5, 166.33], "waxseal": [11.5, 10.33, 179.33, 180.67], "crown": [2.5, 4.5, 195.5, 129.33], "washi-corner": [9.5, 9.5, 181.5, 182.33], "lace": [5.5, 9.5, 250.5, 45.33], "arrow-loop": [8.5, 31, 191, 68.5], "arrow-brush": [7.5, 13, 199.33, 84.5], "arrow-dashed": [4.5, 6.5, 194.5, 110.33], "check": [9.5, 5.17, 138, 131.33], "scribble-circle": [11, 10.33, 207.5, 108.83], "underline": [4, 3, 232, 31], "highlight": [2, 8, 250, 46], "burst": [3.5, 19.67, 193, 89.33], "squiggle": [7, 6.5, 204, 55], "cloud": [15.17, 20.5, 151.67, 85.67], "bubble": [9.5, 9.5, 181.5, 131.83], "bolt": [13.17, 5.5, 103.67, 185.67], "smile": [7.33, 7.17, 145.67, 146.67], "tape-gingham": [2.67, 6, 255, 44], "tape-dots": [2.17, 6, 255.17, 44], "tape-stripes": [3.17, 6, 254.83, 44], "tape-floral": [3, 6, 253.83, 44], "tape-gold": [3.33, 6, 254.17, 44], "tape-kilim": [3.33, 6, 254.67, 44], "tape-kraft": [2.17, 6, 254, 44], "tape-ruler": [3.5, 5, 253.83, 45], "torn-ruled": [9.5, 9.5, 225.83, 157.17], "torn-news": [5, 4.5, 230.33, 152], "torn-kraft": [2.17, 3.33, 236.33, 144], "torn-graph": [9.5, 9.5, 201.5, 167.83], "torn-pink": [1.5, 3.5, 236.67, 138.17], "sticky": [11.5, 11.5, 177.5, 178.33], "tag-kraft": [0.5, 8.5, 196.5, 111.33], "ticket": [9.5, 11.5, 221.5, 98.33], "ticket-blank": [9.5, 11.5, 221.5, 98.33], "stamp-palm": [7.5, 7.5, 145.5, 182.33], "stamp-moon": [7.5, 7.5, 181.5, 146.33], "postmark": [10, 9.83, 231.83, 128.33], "polaroid": [9.5, 9.5, 161.5, 194.33], "filmstrip": [7.5, 7.5, 265.5, 94.33], "envelope": [8.67, 19.5, 203.5, 130], "index-card": [6.83, 7.5, 226.5, 138.33], "label-vintage": [9.5, 9.5, 221.5, 102.33], "scallop-label": [7.67, 7.67, 185.33, 186], "book-page": [9.5, 9.5, 157.33, 202.33], "sc-tigris": [0, 0, 240, 180], "sc-marsh": [0, 0, 240, 180], "sc-kurdistan": [0, 0, 240, 180], "sc-beach": [0, 0, 240, 180], "sc-airplane": [0, 0, 240, 180], "sc-city": [0, 0, 240, 180], "sc-desk": [0, 0, 240, 180], "sc-road": [0, 0, 240, 180], "sc-room": [0, 0, 240, 180], "sc-stars": [0, 0, 240, 180], "sc-garden": [0, 0, 240, 180], "sc-cap": [0, 0, 240, 180], "hb-water": [9, 9, 182.5, 183.17], "hb-read": [9, 9, 182.5, 183.17], "hb-sleep": [9, 9, 182.5, 183.17], "hb-walk": [9, 9, 182.5, 183.17], "hb-phone": [9, 9, 182.5, 183.17], "hb-save": [9, 9, 182.5, 183.17], "hb-pray": [9, 9, 182.5, 183.17], "hb-family": [9, 9, 182.5, 183.17], "hb-gym": [9, 9, 182.5, 183.17], "hb-food": [9, 9, 182.5, 183.17], "hb-language": [9, 9, 182.5, 183.17], "hb-journal": [9, 9, 182.5, 183.17], "hb-wake": [9, 9, 182.5, 183.17], "hb-study": [9, 9, 182.5, 183.17], "hb-clean": [9, 9, 182.5, 183.17], "hb-kind": [9, 9, 182.5, 183.17], "y27-magazine": [3.17, 10.5, 258, 103.17], "y27-balloon": [9.67, 20, 246, 127], "y27-gold": [7.5, 7.5, 245.5, 106.33], "y27-stamp": [4.67, -1.83, 210.67, 113.67], "y27-varsity": [19.5, 12, 221.5, 110.83], "cal-jan": [7.5, 2, 186.67, 193.83], "tracker30": [7.5, 7.5, 226.67, 186.33], "month-strip": [5.5, 7.5, 309.5, 62.33], "num-1": [8.17, 6.83, 124.17, 127.67], "num-2": [7.83, 6.83, 125, 126.17], "num-3": [8.17, 6.83, 124.17, 127.67], "i-singer": [18, 18, 162, 199.5], "i-mic": [25.83, 16.33, 145.17, 189], "i-guitar": [29, 7.5, 128.33, 183.33], "i-vinyl": [18, 38.67, 168, 137.33], "i-disco": [17.17, -1.33, 168.67, 180.17], "i-toast": [20.17, 6.67, 161.67, 174], "i-cake": [18.67, 36.5, 162.67, 174.83], "i-balloons": [31.67, 0.67, 140, 214.33], "i-gift": [22, 27.5, 153.33, 172.5], "i-friends": [13, 18, 174, 183], "i-gown": [24, 16.67, 149.33, 198.33], "i-dress-day": [44, 14.67, 109.33, 188.33], "i-abaya": [22, 18.67, 153.33, 197.33], "i-hijab": [22, 26, 160, 164], "i-heels": [18, 44.67, 155.5, 117.33], "i-handbag": [18, 33.5, 161.33, 153.5], "i-shades": [10, 30, 176, 70], "i-lipstick": [20, 10.67, 159, 197.33], "i-palette": [16.33, 17.67, 175.5, 170.17], "i-perfume": [32, 15, 151, 185], "i-serum": [42, 18.67, 146.67, 177.83], "i-nails": [40, 28.17, 125.33, 163.33], "i-mirror": [40, 12.67, 117.33, 201.33], "i-hair": [40.5, 14, 118.83, 198.5], "i-suv": [-1, 16.83, 264, 144.17], "i-sedan": [-1, 34.67, 268, 106.33], "i-convertible": [-1, 32.5, 268, 102.5], "i-carkey": [26.67, 12, 141.67, 171.67], "i-steering": [-4, 28.83, 245.5, 211.17], "i-villa": [-1.17, 20.67, 268.5, 163.83], "i-apartment": [18.83, 16.5, 164.33, 189.5], "i-armchair": [29.83, 34.67, 177.5, 162.83], "i-lamp": [7, 22.83, 170.33, 183], "i-pot": [18.67, 24.67, 178.67, 165.33], "i-window": [22, 14.5, 153.33, 157.5], "i-housekey": [38.33, 26, 144.33, 165.83], "i-bride": [10, 21.5, 174.83, 197], "i-ring": [38, -1.33, 121.33, 199.33], "i-bouquet": [-10.67, 13.83, 222.67, 197.67], "i-wcake": [16.5, 9, 167, 198.5], "i-couple": [9, 20, 182, 189], "i-invite": [16, 28.67, 165.33, 161.33], "i-shop": [6.83, 16.67, 208.33, 181.33], "i-bags": [20, 33.5, 159.33, 170.5], "i-parcel": [20, 8.67, 157.33, 197.33], "i-laptop": [0, 34.67, 233.33, 133.33], "i-coffee": [16, 20.67, 153.33, 169.33], "i-camera": [12, 8.33, 173.33, 163.67], "i-ringlight": [10.67, 12.67, 178.67, 195], "i-design": [-12, 22.67, 224, 190.17], "i-gradcap": [8, 20.17, 181.33, 154.83], "i-books": [16, 22.83, 159.33, 169.17], "i-stetho": [18.83, 8, 151.5, 165.33], "i-blueprint": [14, 10.67, 171.33, 177], "i-plane": [7, 20, 185, 146], "i-suitcase": [24, 19.5, 149.33, 158.5], "i-paris": [22, 4.5, 149.33, 200.83], "i-istanbul": [-4, 15, 215.17, 183], "i-tower-city": [7, -0.83, 186, 202.83], "i-beach": [-4, 0, 215.17, 208], "i-mountain": [2.83, 48.67, 198.33, 128.33], "i-coins": [40, -0.33, 117.33, 196.33], "i-goldset": [14, 12.5, 169, 183], "i-dumbbell": [17.33, 14.67, 184.17, 140.83], "i-yoga": [6, 18, 185.33, 174], "i-sneaker": [-12, 46.67, 193.33, 105.33], "i-padel": [13, 14.33, 154.83, 181], "i-bowl": [20, 33.67, 165.33, 132.33], "i-tea": [20, 2.67, 166, 180.83], "i-journal": [18, 27.83, 188, 159.33], "i-lantern": [8.67, 0.5, 182.5, 177.5], "i-sleep": [10, 12.67, 181.33, 170.5], "i-polaroids": [8.67, 27, 180.33, 165.67], "i-letter": [18, 13.5, 161.33, 168.5], "i-flowers": [36.67, 11.33, 124.67, 188.67], "i-cat": [22.83, 40.67, 164.67, 140.83], "i-telescope": [17.17, 18.17, 167.67, 187.83], "i-saturn": [7.5, 18.33, 189.5, 175.5], "i-football": [4.83, 24.5, 171.17, 168.67], "i-medal": [48, 4.67, 101.33, 185.33], "i-tent": [0, 18.17, 197.33, 175.83], "i-scales": [4, 13.67, 191.33, 192.33], "i-sprout": [8, 21, 183.33, 169], "i-lightstick": [12.83, 12.5, 174.33, 189.5], "i-scarves": [6, 34.67, 181.33, 160.33], "i-quill": [12.5, 16.33, 188.5, 186.5], "i-phone": [13.17, 11.67, 176.67, 219.83], "i-phones": [8.5, 21.17, 191.17, 169.67], "i-notebook-pc": [7.17, 30.67, 223, 145.33], "i-tablet-pen": [10, 18.67, 204.5, 176.67], "i-smartwatch": [42, 6.67, 122, 199.33], "i-earbuds": [16.17, 16, 170.83, 178], "i-overear": [7.5, 15.5, 184.17, 164.83], "i-gamepad": [3.83, 41.17, 205.67, 112.67], "i-desk-setup": [8, 20.67, 233.33, 177.33], "i-speaker": [24, 28, 184.83, 152], "i-ereader": [16.17, 12.5, 179.5, 187.5] };

  // src/library/tags.js
  var t2 = `mic mic singer concert podcast|headphones music podcast|r-headphones music podcast|oud music iraq|rings ring wedding engagement|r-rings ring wedding engagement|gift gift birthday|r-gift gift birthday|r-heart-balloon balloon love party birthday|r-y27-foil newyear balloon party|y27-balloon newyear balloon|y27-magazine newyear|y27-gold newyear|y27-stamp newyear|y27-varsity newyear|num-1 calendar|num-2 calendar|num-3 calendar|cal-jan calendar newyear|tracker30 journal calendar|month-strip calendar newyear
car car drive|r-car car drive|steering drive car|license drive car|bicycle running health|r-key housekey|key housekey|house home|r-house home|sofa living decor|bed bedroom sleep|kitchen kitchen|window decor home|plantpot plant decor|r-succulent plant decor|lamp decor study|r-candle decor calm spa
r-istikan tea iraq|istikan tea iraq|r-dallah cafe iraq|dallah cafe iraq|r-coffee cafe|coffee cafe|r-dates iraq faith|samoon iraq|mashhoof iraq|mudhif iraq|shanasheel iraq|malwiya iraq travel|ishtar iraq travel|palm iraq nature|fanous faith|r-lantern faith decor|r-misbaha faith|misbaha faith|prayerrug faith|mosque faith|kaaba faith travel|mushaf faith|crescent faith
gradcap graduation study|r-gradcap graduation study|diploma graduation study|r-diploma graduation study|books study reading library language|r-books study reading library language|notebook journal study language|pencilcup study art|r-pencils study art|flask study|microscope study medicine|compassset engineering study|backpack study|globe travel study language|stethoscope medicine|labcoat medicine|hardhat engineering|laptop laptop office freelance|briefcase office|growth project money office|trophy trophy|medal trophy|bulb project design|r-bulb project design|r-alarm calendar sleep
coins money savings gold|r-coins money savings gold|r-piggy savings money|piggy savings money|wallet money savings|jar savings money|shoppingbag shopping packaging
r-suitcase travel|suitcase travel|r-plane travel|plane travel|passport travel|boarding travel|mappin travel|balloon travel|beach beach sun travel|tent snow nature|mountain snow nature travel|wave beach nature|camera photography content memories|r-camera photography content memories
shoe running shoes gym|dumbbell gym|r-dumbbell gym|water health|salad health|apple health|r-apple health|sleep sleep|lotus calm yoga|heartbeat health|football padel|r-football padel
family family love|letter letters love|picnic picnic friends|hands love|r-tulips flowers|r-rose flowers love|sunflower flowers nature|r-perfume perfume beauty|r-sunglasses sun fashion beach|r-moon-cloud nature sleep
palette art design|gamepad hobbygame|clapper cinema content|yarn art|chess hobbygame|gardening garden plant|sun sun|rainbow nature|tree nature
sc-tigris iraq city|sc-marsh iraq nature|sc-kurdistan snow nature travel|sc-beach beach travel sun|sc-airplane travel|sc-city city travel|sc-desk study office|sc-road drive travel|sc-room living decor bedroom|sc-stars nature calm|sc-garden garden home|sc-cap graduation study
hb-water health journal|hb-read reading journal|hb-sleep sleep journal|hb-walk running journal|hb-phone calm journal|hb-save savings journal|hb-pray faith journal|hb-family family journal|hb-gym gym journal|hb-food health journal|hb-language language journal|hb-journal journal|hb-wake calendar sleep journal|hb-study study journal|hb-clean journal home|hb-kind journal
ticket ticket|ticket-blank ticket|ticket-pink ticket|envelope letters|polaroid polaroid memories|filmstrip polaroid memories cinema|book-page reading halfyear|r-pearls jewelry|pearls jewelry halfyear|bow-satin halfyear|r-satin-bow halfyear hair|r-star balloon party halfyear`;
  var tags_default = Object.fromEntries(t2.split(/[|\n]/).map((l) => {
    const [id, ...c2] = l.trim().split(" ");
    return [id, c2.join(" ")];
  }));
  var UNTAGGED = "halfyear";

  // src/library/concepts.js
  var CONCEPTS = {
    concert: ["حفلات غنائية", "Concerts", "حفله, حفلات, حفله غنائيه, حفله مغنيه, حفله مغني, كونسرت, كونسيرت, مهرجان, مسرح, جمهور, سهره طرب, طرب, concert, concerts, gig, live music, festival, stage, crowd, live show, front row", { singer: 0.8, ticket: 0.75, mic: 0.7, party: 0.55, music: 0.45, disco: 0.5 }],
    singer: ["مغنين وفنانين", "Singers", "مغني, مغنيه, مغنين, مطرب, مطربه, مطربين, فنان, فنانه, فنانين, نجم, نجمه غناء, singer, singers, artist, popstar, pop star, performer, diva, idol", { concert: 0.9, mic: 0.85, music: 0.6, ticket: 0.5 }],
    mic: ["مايكروفون", "Microphone", "مايك, مايكات, مايكروفون, ميكروفون, لاقط, غناء, اغني, microphone, mic, karaoke, كاريوكي, singing", { singer: 0.6, podcast: 0.55, concert: 0.45 }],
    ticket: ["تذاكر", "Tickets", "تذكره, تذاكر, تيكت, تكت, بطاقه حفله, ticket, tickets, pass, entry", { concert: 0.7, travel: 0.3, cinema: 0.5 }],
    music: ["موسيقى", "Music", "موسيقى, موسيقه, اغاني, اغنيه, اغنيات, عزف, كيتار, جيتار, عود, بيانو, بلاي ليست, music, song, songs, playlist, guitar, oud, vinyl, instrument, spotify, سبوتيفاي, انغامي, anghami", { mic: 0.5, concert: 0.45, singer: 0.4, earbuds: 0.5 }],
    party: ["سهرات ومناسبات", "Parties", "حفله, حفلات, بارتي, سهره, سهرات, طلعه, طلعات, احتفال, مناسبه, نايت, party, parties, night out, celebration, girls night, celebrate", { birthday: 0.65, balloon: 0.7, concert: 0.6, disco: 0.7, newyear: 0.55, friends: 0.45, drink: 0.35 }],
    disco: ["أجواء رقص", "Dance floor", "ديسكو, رقص, دبكه, كره مرايا, disco, dance, dancing, disco ball, mirror ball", { party: 0.6, concert: 0.35 }],
    birthday: ["عيد ميلاد", "Birthday", "عيد ميلاد, ميلاد, ميلادي, عيد ميلادي, كيك, كيكه, كيكه ميلاد, شموع ميلاد, birthday, bday, cake, birthday cake, my birthday, turning", { balloon: 0.7, gift: 0.7, party: 0.45 }],
    balloon: ["بالونات", "Balloons", "بالون, بالونات, نفاخه, نفاخات, balloon, balloons", { birthday: 0.5, party: 0.45 }],
    gift: ["هدايا", "Gifts", "هديه, هدايا, مفاجاه, كفت, gift, gifts, present, surprise", { birthday: 0.35 }],
    newyear: ["2027", "2027", "2027, ٢٠٢٧, سنه جديده, راس السنه, السنه الجديده, سنتي, new year, nye, happy new year, this year", { party: 0.3, calendar: 0.55 }],
    friends: ["صديقات", "Girlfriends", "صديقه, صديقات, صديقاتي, رفيقاتي, رفيجه, رفيقه, اصدقاء, صداقه, ربع, بنات, جمعه بنات, لمه, friends, friend, friendship, girlfriends, besties, bestie, bff, squad, تطوع, متطوعه, متطوع, volunteering", { memories: 0.45, cafe: 0.3, picnic: 0.5, drink: 0.3 }],
    drink: ["مشروبات", "Drinks", "عصير, مشروب, مشروبات, موكتيل, كوكتيل, ليمونادا, juice, drink, drinks, mocktail, lemonade", { friends: 0.2 }],
    picnic: ["كشتة ونزهة", "Picnic", "كشته, نزهه, سفره, شوي, picnic, barbecue, outing", { friends: 0.4, nature: 0.4 }],
    car: ["سيارات", "Cars", "سياره, سيارات, سيارتي, عربيه, موتر, اوتو, سواره, car, cars, vehicle, auto, ride, my car, first car, اول سياره, تويوتا, كيا, هيونداي, نيسان, شوفرليت, دودج, تشارجر, toyota, kia, hyundai, nissan, chevrolet, dodge, camry, كامري, كورولا, corolla, النترا, elantra", { suv: 0.95, luxcar: 0.95, carkey: 0.75, drive: 0.7 }],
    suv: ["سيارات عائلية SUV", "SUV", "جيب, جكساره, جكسارات, سوف, دفع رباعي, سياره عائليه, عاليه, suv, jeep, 4x4, off road, crossover, رنج, رنج روفر, range rover, لاند كروزر, land cruiser, تاهو, tahoe, باترول, patrol, prado, برادو, جي كلاس, g class, g wagon", { car: 0.55, carkey: 0.4, drive: 0.35 }],
    luxcar: ["سيارات فخمة", "Luxury cars", "سياره فخمه, سياره رياضيه, كوبيه, مكشوفه, كشف, سبورت, sports car, luxury car, supercar, coupe, convertible, cabrio, مرسيدس, مارسيدس, mercedes, benz, بي ام, بي ام دبليو, bmw, اودي, audi, بورش, porsche, فيراري, ferrari, لامبورغيني, lamborghini, تسلا, tesla, لكزس, lexus, بنتلي, bentley, رولز, rolls royce, موستنج, mustang", { car: 0.6, carkey: 0.45, drive: 0.35, lux: 0.35 }],
    carkey: ["مفتاح سيارة", "Car key", "مفتاح سياره, سويج, سويچ, سويج سياره, car key, car keys, key fob, keys", { car: 0.4 }],
    drive: ["سياقة وإجازة", "Driving", "سياقه, سواقه, اسوق, تعلم السياقه, اجازه سوق, اجازه سياقه, رخصه, رخصه قياده, قياده, ستيرن, مقود, driving, drive, licence, license, driving licence, drivers license, steering, steering wheel, road trip, طريق", { car: 0.55, carkey: 0.5 }],
    home: ["بيت الأحلام", "Dream home", "بيت, بيوت, بيتي, دار, سكن, منزل, بيت الاحلام, بيت جديد, اشتري بيت, كراج, home, house, my house, dream home, dream house, new home", { villa: 0.9, apartment: 0.85, housekey: 0.8, living: 0.6, kitchen: 0.45, bedroom: 0.45, garden: 0.4, decor: 0.4 }],
    villa: ["فيلا", "Villa", "فيلا, فيله, فلل, فيلات, قصر, مسبح, بيت حديث, villa, villas, mansion, pool, modern house", { home: 0.55, garden: 0.45, lux: 0.35, housekey: 0.4 }],
    apartment: ["شقة", "Apartment", "شقه, شقق, شقتي, عماره, مجمع سكني, برج سكني, apartment, flat, condo, my own place, studio apartment", { home: 0.55, living: 0.6, housekey: 0.6, bedroom: 0.4, kitchen: 0.4 }],
    housekey: ["مفتاح البيت", "House key", "مفتاح, مفاتيح, مفتاح بيت, استلام مفتاح, key, keys, house key, house keys", { home: 0.45, carkey: 0.4 }],
    living: ["غرفة جلوس", "Living room", "صاله, هول, غرفه جلوس, استقبال, كنبه, قنفه, قنفات, تخم, صوفا, كرسي, living room, sofa, couch, armchair, lounge", { decor: 0.6, home: 0.35 }],
    bedroom: ["غرفة نوم", "Bedroom", "غرفه نوم, غرفه, غرفتي, سرير, جرباي, تخت, نوم, bedroom, my room, room, bed", { decor: 0.45, home: 0.3, sleep: 0.5 }],
    kitchen: ["مطبخ", "Kitchen", "مطبخ, مطبخي, طبخ, اطبخ, طباخ, خلاط, عجانه, حلويات, خبز, مطعم, اكل, kitchen, cooking, baking, cook, bake, mixer, chef", { home: 0.3, decor: 0.3 }],
    decor: ["ديكور وأثاث", "Decor", "ديكور, اثاث, ترتيب البيت, تصميم داخلي, مزهريه, مصباح, ثريا, لمبه, اناره, شمعه, شموع, decor, interior, interior design, furniture, vase, lamp, lighting, candle, candles, home decor, ikea, ايكيا", { living: 0.7, bedroom: 0.55, kitchen: 0.4, plant: 0.35 }],
    garden: ["حديقة", "Garden", "حديقه, حدائق, بستان, بالكون, بلكون, garden, backyard, patio, balcony, terrace", { flowers: 0.45, plant: 0.6, nature: 0.35 }],
    plant: ["نباتات", "Plants", "نبته, نباتات, زرع, سندانه, شتله, صبار, plant, plants, houseplant, succulent, greenery, زراعه, ازرع, تشجير, بذور, gardening, planting", { garden: 0.35 }],
    flowers: ["ورد", "Flowers", "ورد, ورده, ورود, زهور, زهره, زهر, باقه, باقه ورد, جوري, تيوليب, توليب, بيبي روز, flower, flowers, rose, roses, tulip, tulips, bouquet, peony, daisy", { bouquet: 0.8, garden: 0.35 }],
    wedding: ["زواج", "Wedding", "زواج, زواجي, زفاف, عرس, عرسي, عريس, عروس, عروسه, نيشان, زفه, اتزوج, مشيه, wedding, bride, bridal, groom, marriage, married, get married, big day", { ring: 0.85, wdress: 0.95, bouquet: 0.85, hall: 0.9, engagement: 0.7, weddingcake: 0.85, jewelry: 0.6, honeymoon: 0.5 }],
    engagement: ["خطوبة", "Engagement", "خطوبه, خطبه, خطبتي, خطيبي, خطيبتي, مهر, عقد قران, مخطوبه, engagement, engaged, proposal, fiance", { ring: 0.95, wedding: 0.5, jewelry: 0.6, bouquet: 0.55 }],
    ring: ["خواتم ومحابس", "Rings", "خاتم, خواتم, محبس, محابس, دبله, الماس, سوليتير, ring, rings, diamond, wedding ring, engagement ring", { engagement: 0.35, wedding: 0.35, jewelry: 0.5 }],
    wdress: ["فستان زفاف", "Wedding dress", "فستان عرس, فستان زفاف, فستان ابيض, بدله عرس, بدله العرس, طرحه, تاج عروس, wedding dress, wedding gown, bridal gown, veil, tiara", { wedding: 0.45, dress: 0.4 }],
    bouquet: ["مسكة عروس", "Bridal bouquet", "مسكه, مسكه ورد, مسكه عروس, باقه عروس, bouquet, bridal bouquet, wedding flowers", { flowers: 0.6, wedding: 0.35 }],
    hall: ["قاعة وتصوير", "Venue", "قاعه, قاعه اعراس, كوشه, صاله اعراس, سيشن, سيشن عرس, تصوير عرس, دعوه, بطاقه دعوه, كارت عرس, venue, wedding hall, ceremony, reception, invitation, save the date, wedding photography", { wedding: 0.55, weddingcake: 0.4 }],
    weddingcake: ["كيكة العرس", "Wedding cake", "كيكه عرس, كيك عرس, كيكه زفاف, wedding cake", { wedding: 0.4 }],
    honeymoon: ["شهر العسل", "Honeymoon", "شهر عسل, شهر العسل, honeymoon", { travel: 0.45, beach: 0.75, wedding: 0.4, paris: 0.5 }],
    gold: ["ذهب ومجوهرات", "Gold", "ذهب, ذهبات, نيشان ذهب, كلاده, قلاده, اسوار, اسواره, مثقال, ليره, ليرات, سبيكه, سبائك, gold, gold set, bullion, gold bars", { jewelry: 0.8, savings: 0.4 }],
    jewelry: ["مجوهرات", "Jewellery", "مجوهرات, اكسسوارات, اكسسوار, تراجي, حلق, اقراط, لولو, لؤلؤ, سلسله, ساعه يد, ساعه ذهبيه, jewelry, jewellery, necklace, earrings, pearls, watch, bracelet, accessories, cartier, كارتير, rolex, رولكس", { gold: 0.5, ring: 0.6, fashion: 0.4 }],
    project: ["مشروعي", "My business", "مشروع, مشروعي, مشاريع, مشروع صغير, بزنس, شركه, شركتي, عمل حر, افتح مشروع, ريادي, رياديه, business, my business, startup, small business, entrepreneur, project, ceo, brand, براند, علامه تجاريه", { boutique: 0.75, onlineshop: 0.85, cafe: 0.55, office: 0.55, packaging: 0.75, design: 0.45, freelance: 0.55, makeupbiz: 0.45, perfume: 0.35, photography: 0.4 }],
    boutique: ["بوتيك", "Boutique", "بوتيك, محل, محلي, محل ملابس, محل الملابس, دكان, معرض, افتتاح, boutique, shop, store, my shop, clothing store, storefront, fashion store, showroom", { project: 0.4, fashion: 0.5, packaging: 0.35 }],
    onlineshop: ["متجر إلكتروني", "Online shop", "متجر, متجر الكتروني, متجر اونلاين, اونلاين, بيع اونلاين, بيج, بيجي, صفحه بيع, طلبات, توصيل, online, online shop, online store, ecommerce, e-commerce, orders, shopify, شوبيفاي, instagram shop, انستغرام, تيك توك, tiktok", { packaging: 0.8, project: 0.4, content: 0.45 }],
    packaging: ["تغليف ومنتجات", "Packaging", "تغليف, تعبئه, علب, كارتون, بوكس, بوكسات, منتج, منتجات, اكياس, باكجنك, packaging, package, parcel, parcels, box, boxes, products, product, shopping bags, bags", { onlineshop: 0.45, project: 0.3, shopping: 0.45 }],
    cafe: ["كافيه", "Café", "كافيه, كافيهات, كوفي شوب, كوفي, مقهى, كهوه, قهوه, قهوتي, باريستا, لاتيه, كابتشينو, ماتشا, cafe, café, coffee, coffee shop, latte, cappuccino, barista, matcha, espresso, starbucks, ستاربكس", { drink: 0.2, project: 0.25, tea: 0.35 }],
    tea: ["چاي", "Tea", "چاي, جاي, شاي, استكان, قوري, tea, teacup, iraqi tea", { cafe: 0.3, iraq: 0.3 }],
    makeup: ["مكياج", "Makeup", "مكياج, ميكاج, ميك اب, مكياجي, حمره, روج, احمر شفاه, ايشادو, ظلال, كحل, فرش مكياج, فاونديشن, makeup, make up, lipstick, eyeshadow, blush, mascara, cosmetics, sephora, سيفورا, huda beauty, هدى بيوتي, fenty, mac, dior, ديور", { beauty: 0.55, makeupbiz: 0.85, skincare: 0.35 }],
    makeupbiz: ["خبيرة تجميل", "Makeup artist", "خبيره تجميل, مكياج ارتست, ميك اب ارتست, ارتست, صالون, صالون تجميل, سنتر تجميل, makeup artist, mua, beauty salon, salon", { makeup: 0.85, beauty: 0.5, project: 0.35 }],
    beauty: ["عناية وجمال", "Beauty", "جمال, عنايه, عنايه بنفسي, عنايه بالجمال, تجميل, كلو, جلو, beauty, glow, glow up, self care, selfcare, pamper", { skincare: 0.9, makeup: 0.7, nails: 0.75, hair: 0.7, spa: 0.8, perfume: 0.5 }],
    skincare: ["عناية بالبشرة", "Skincare", "بشره, عنايه بالبشره, روتين, كريم, سيروم, سكن كير, غسول, واقي شمس, skincare, skin care, serum, cream, moisturizer, sunscreen, routine", { beauty: 0.5, makeup: 0.35, spa: 0.45 }],
    nails: ["أظافر", "Nails", "اظافر, اضافر, مناكير, منكير, بديكير, صبغ اظافر, nails, manicure, nail polish, pedicure", { beauty: 0.4, makeup: 0.3 }],
    hair: ["شعر", "Hair", "شعر, شعري, شعر طويل, صبغ شعر, سشوار, hair, long hair, hairstyle, haircut, haircare", { beauty: 0.45 }],
    spa: ["سبا وراحة", "Spa", "سبا, حمام, مساج, استرخاء, spa, massage, bath, bubble bath, sauna", { calm: 0.7, beauty: 0.4 }],
    perfume: ["عطور", "Perfume", "عطر, عطور, عطري, ريحه, بخور, عود بخور, perfume, perfumes, fragrance, scent, oud perfume, chanel, شانيل", { beauty: 0.35 }],
    fashion: ["أزياء", "Fashion", "ازياء, موضه, ملابس, ملابسي, ستايل, لبس, ستايلي, كنزه, fashion, clothes, outfit, outfits, wardrobe, style, ootd, closet, zara, زارا, shein, شي ان", { dress: 0.8, shoes: 0.75, handbag: 0.8, abaya: 0.75, shopping: 0.6, jewelry: 0.4 }],
    dress: ["فستان", "Dress", "فستان, فساتين, فستان سهره, نفنوف, تنوره, dress, dresses, gown, evening dress, prom dress, skirt", { fashion: 0.35, wdress: 0.75 }],
    abaya: ["عباية وحجاب", "Abaya & hijab", "عبايه, عبايات, عبي, حجاب, حجابات, شال, شيله, ربطه, ملابس محجبات, abaya, hijab, scarf, scarves, modest, modest fashion", { fashion: 0.4 }],
    shoes: ["أحذية", "Shoes", "حذاء, احذيه, جزمه, كعب, كعب عالي, سنيكر, سنيكرز, بوت, قندره, shoes, heels, high heels, sneakers, sneaker, boots, nike, نايك, adidas, اديداس, louboutin", { fashion: 0.35 }],
    handbag: ["حقائب", "Handbags", "جنطه, جنط, جنطه يد, شنطه, شنط, حقيبه يد, bag, bags, handbag, handbags, purse, birkin, بيركن, هيرميس, hermes, louis vuitton, لويس فيتون, gucci, غوتشي, prada, برادا", { fashion: 0.35, shopping: 0.4 }],
    shopping: ["تسوق", "Shopping", "تسوق, شوبنك, شوبينغ, مول, سوق, اشتري, shopping, mall, shop till, haul", { handbag: 0.6, fashion: 0.55, packaging: 0.5 }],
    lux: ["حياة فخمة", "Luxury", "فخامه, فخم, فخمه, رفاهيه, ترف, غنيه, luxury, luxurious, rich, wealthy, old money, اولد موني", { luxcar: 0.7, gold: 0.7, villa: 0.7, jewelry: 0.65, handbag: 0.5, perfume: 0.4 }],
    photography: ["تصوير", "Photography", "تصوير, مصور, مصوره, كاميرا, كامره, صور, فوتوغراف, ستوديو, استوديو, جلسه تصوير, photography, photographer, camera, photo, photos, photoshoot, studio, canon, كانون, sony, polaroid, بولارويد, معرض صور, معرض تصوير, photo exhibition, gallery", { content: 0.5, memories: 0.35 }],
    content: ["صناعة محتوى", "Content creation", "محتوى, صانعه محتوى, صانع محتوى, يوتيوب, بلوكر, بلوغر, مؤثره, انفلونسر, فلوكات, فيديو, رنك لايت, content, content creator, youtube, youtuber, influencer, blogger, vlog, vlogger, creator, ring light, followers, متابعين", { photography: 0.6, podcast: 0.7, onlineshop: 0.35, laptop: 0.35 }],
    podcast: ["بودكاست", "Podcast", "بودكاست, بودكست, اذاعه, راديو, podcast, podcasting, radio", { mic: 0.6, content: 0.45 }],
    design: ["تصميم", "Design", "تصميم, مصمم, مصممه, كرافيك, كرافك, جرافيك, لوكو, هويه بصريه, ديزاين, design, designer, graphic design, graphic designer, logo, illustrator, canva, كانفا", { art: 0.5, laptop: 0.6, freelance: 0.45, office: 0.35 }],
    art: ["رسم وفن", "Art", "رسم, رسامه, رسام, فن, فنون, لوحه, لوحات, الوان, صبغ, فرشاه, art, painting, paint, drawing, artist palette, canvas, sketch, crochet, كروشيه, حياكه, خياطه, هوايه, هوايات, hobby, hobbies", { design: 0.3 }],
    freelance: ["فريلانسر", "Freelance", "فريلانسر, فريلانس, عمل عن بعد, شغل من البيت, اونلاين جوب, freelance, freelancer, remote, remote work, work from home, digital nomad", { laptop: 0.9, office: 0.75, design: 0.4, cafe: 0.25 }],
    laptop: ["لابتوب", "Laptop", "لابتوب, لابتوبات, حاسبه, حاسبات, كومبيوتر, ماك بوك, ماكبوك, ماك, ماك بوك برو, ماك بوك اير, laptop, laptops, computer, pc, macbook, macbook pro, macbook air, mac, notebook computer, programming, برمجه, coding", { office: 0.55, freelance: 0.35, monitor: 0.6 }],
    office: ["مكتب ووظيفة", "Office & job", "مكتب, مكتبي, شغل, وظيفه, وظيفتي, تعيين, دوام, ترقيه, راتب, موظفه, مديره, نجاح, انجاز, هدف, كارير, office, desk, job, work, career, promotion, dream job, boss, success, goal, goals, achievement, meeting, تدريب, تدريب صيفي, متدربه, متدرب, مقابله, internship, intern, interview, promotion", { laptop: 0.7, trophy: 0.6, freelance: 0.35 }],
    trophy: ["فوز وإنجاز", "Awards", "كاس, ميداليه, جائزه, فوز, تكريم, الاولى, الاول, trophy, medal, award, win, winner, first place", { office: 0.2 }],
    study: ["دراسة", "Study", "دراسه, ادرس, قرايه, مذاكره, كتاب, كتب, ملزمه, ملازم, سادس, السادس, بكالوريا, وزاري, معدل, امتحان, امتحانات, درجات, تفوق, جامعه, كليه, قبول, دوره, كورس, study, studying, school, university, college, exam, exams, grades, books, book, notes, student, a+, gpa", { graduation: 0.6, library: 0.75, reading: 0.4, language: 0.45, medicine: 0.3 }],
    graduation: ["تخرج", "Graduation", "تخرج, تخرجي, حفله تخرج, خريجه, خريج, شهاده, شهادتي, قبعه تخرج, روب تخرج, graduation, graduate, grad, diploma, degree, certificate, class of, مشروع تخرج, ماجستير, دكتوراه, دراسات عليا, باجلر, master, masters, phd, thesis", { study: 0.35, trophy: 0.35 }],
    library: ["مكتبة", "Library", "مكتبه, رفوف كتب, library, bookshelf, dark academia", { reading: 0.7, study: 0.5 }],
    reading: ["قراءة", "Reading", "قراءه, اقره, اقرا, روايه, روايات, مطالعه, reading, read, novel, novels, read more, bookworm, goodreads, تاليف, كاتبه, كاتب", { library: 0.7, study: 0.35, calm: 0.25 }],
    medicine: ["طب", "Medicine", "طب, طبيبه, طبيب, دكتوره, دكتور, كليه الطب, طب اسنان, صيدله, تمريض, سماعه طبيه, doctor, medicine, medical, med school, nurse, dentist, pharmacy, stethoscope", { study: 0.3 }],
    engineering: ["هندسة", "Engineering", "هندسه, مهندسه, مهندس, معماري, معماريه, خوذه, مخططات, engineering, engineer, architect, architecture, blueprint, hard hat", { study: 0.3 }],
    language: ["لغات", "Languages", "لغه, لغات, انكليزي, انجليزي, الماني, تركي, فرنسي, ايلتس, توفل, دولينجو, language, languages, english, german, turkish, ielts, toefl, duolingo", { study: 0.3, travel: 0.25 }],
    travel: ["سفر", "Travel", "سفر, اسافر, سفره, سفرات, رحله, رحلات, سياحه, مطار, طياره, طائره, جنطه سفر, حقيبه سفر, جواز, جواز سفر, فيزا, هجره, خارج, travel, trip, trips, travelling, vacation, holiday, plane, flight, airport, passport, suitcase, visa, wanderlust, abroad, world, explore, اجازه, عطله, vacation, holiday, holidays, getaway", { paris: 0.65, istanbul: 0.65, dubai: 0.6, beach: 0.6, honeymoon: 0.3, snow: 0.4, city: 0.55 }],
    paris: ["باريس", "Paris", "باريس, فرنسا, برج ايفل, ايفل, paris, france, eiffel, eiffel tower", { travel: 0.36, city: 0.4 }],
    istanbul: ["إسطنبول", "Istanbul", "اسطنبول, تركيا, غلطه, بوسفور, istanbul, turkey, turkiye, galata, bosphorus", { travel: 0.36, city: 0.4 }],
    dubai: ["دبي", "Dubai", "دبي, الامارات, ابو ظبي, برج خليفه, dubai, uae, abu dhabi, skyscraper, burj", { travel: 0.36, city: 0.5, lux: 0.25 }],
    city: ["مدن", "Cities", "مدينه, مدن, لندن, نيويورك, روما, ايطاليا, طوكيو, اليابان, اوربا, اوروبا, city, cities, skyline, london, new york, nyc, rome, italy, seoul, korea, tokyo, japan, europe", { paris: 0.75, istanbul: 0.75, dubai: 0.75, travel: 0.6 }],
    beach: ["بحر", "Beach", "بحر, شاطئ, شط, صيف, سباحه, رمل, مالديف, انطاليا, beach, sea, ocean, summer, swim, maldives, antalya, bali, بالي, island, جزيره, عطله, اجازه صيف", { travel: 0.4, sun: 0.4 }],
    sun: ["شمس", "Sun", "شمس, شروق, غروب, نظاره شمسيه, sun, sunset, sunrise, sunglasses, sunshine", { beach: 0.35 }],
    snow: ["ثلج وجبال", "Snow & mountains", "ثلج, ثلوج, شتاء, جبل, جبال, كردستان, اربيل, سليمانيه, كوخ, تزلج, هايكنك, سويسرا, snow, winter, mountain, mountains, cabin, ski, hiking, kurdistan, switzerland, camping, تخييم, كامب", { travel: 0.3, nature: 0.45 }],
    nature: ["طبيعة", "Nature", "طبيعه, شجره, شجر, غابه, نهر, بحيره, فراشه, سما, غيم, nature, tree, trees, forest, lake, river, butterfly, sky, clouds", { flowers: 0.45, garden: 0.4, snow: 0.35, beach: 0.3 }],
    iraq: ["العراق", "Iraq", "عراق, العراق, عراقي, بغداد, دجله, الفرات, البصره, الاهوار, اهوار, بابل, نخله, نخل, تراث, تمر, كاردينيا, iraq, iraqi, baghdad, tigris, basra, marshes, babylon, palm, palm tree, dates, heritage", { tea: 0.35 }],
    savings: ["ادخار وفلوس", "Savings", "ادخار, توفير, اوفر, اجمع فلوس, حصاله, جمعيه, سلفه, دفتر توفير, savings, saving, save money, piggy bank, emergency fund, budget, ميزانيه, no spend", { money: 0.75, gold: 0.4 }],
    money: ["فلوس", "Money", "فلوس, فلوسي, نقود, مال, دولار, دنانير, دينار, مليون, مليونيره, غنى, دخل, استثمار, محفظه, كارت بنك, خزنه, money, cash, rich, income, investment, invest, millionaire, wallet, bank, financial freedom, wealth, safe, coins", { savings: 0.75, gold: 0.55 }],
    gym: ["جم ورياضة", "Gym", "جم, جيم, رياضه, نادي, تمرين, تمارين, لياقه, رشاقه, دمبل, كارديو, gym, fitness, workout, exercise, training, weights, dumbbell, strong, fit, kettlebell, cardio", { yoga: 0.6, padel: 0.45, running: 0.65, health: 0.4 }],
    yoga: ["يوغا", "Yoga", "يوغا, يوكا, بيلاتس, تمدد, yoga, pilates, stretching, mat, علاج طبيعي, تاهيل, physiotherapy, physical therapy, rehab", { gym: 0.35, calm: 0.4 }],
    running: ["مشي وركض", "Walking & running", "ركض, مشي, امشي, ماراثون, خطوات, 10 الاف خطوه, running, run, walk, walking, marathon, steps, 10k steps", { gym: 0.4, shoes: 0.3, health: 0.3 }],
    padel: ["بادل وألعاب", "Padel & sport", "بادل, باديل, تنس, مضرب, ملعب, padel, paddle, tennis, racket, sport, sports", { gym: 0.35 }],
    health: ["أكل صحي", "Healthy food", "صحه, صحي, اكل صحي, سلطه, فواكه, خضار, سموذي, سموثي, مي, ماء, اشرب مي, health, healthy, healthy food, eat healthy, salad, fruit, smoothie, water, drink water, hydration, wellness, avocado", { gym: 0.3, yoga: 0.25 }],
    sleep: ["نوم", "Sleep", "نوم, نوم مبكر, انام, نوم كافي, sleep, sleep early, sleep well, rest, bedtime", { bedroom: 0.6, calm: 0.35 }],
    family: ["عائلة", "Family", "عائله, عائلتي, اهل, اهلي, امي, ابوي, ام, اب, طفل, اطفال, بيبي, نونو, family, my family, mom, mum, dad, parents, kids, baby, children, احفاد, احفادي, حفيد, حفيده, جده, جدو, بيبيتي, خوات, اخوان, ولدي, بنتي, grandchildren, grandkids, grandma, siblings", { love: 0.4, memories: 0.4 }],
    love: ["حب", "Love", "حب, احب, حبيبي, حبيبتي, قلب, قلوب, رومانسيه, رومانسي, علاقه, علاقات, love, heart, hearts, romance, romantic, relationship, couple, valentine, soulmate, date night", { flowers: 0.4, letters: 0.45 }],
    memories: ["ذكريات", "Memories", "ذكريات, ذكرى, البوم, البوم صور, لحظات, صور قديمه, memories, memory, moments, album, scrapbook, film photos", { photography: 0.55, letters: 0.55, friends: 0.3, polaroid: 0.8 }],
    polaroid: ["صور فورية", "Instant photos", "بولارويد, صور فوريه, polaroid, instant photo", { photography: 0.45, memories: 0.45 }],
    letters: ["رسائل", "Letters", "رساله, رسائل, رساله لنفسي, ظرف, letter, letters, envelope, note to self", { love: 0.25, memories: 0.3 }],
    pet: ["حيوان أليف", "Pets", "قطه, بزونه, كلب, حيوان, طير, عصفور, cat, kitten, dog, puppy, pet, pets, bird", {}],
    calm: ["راحة وهدوء", "Calm", "راحه, هدوء, سلام, سلام داخلي, صحه نفسيه, تامل, استرخاء, راحه بال, calm, peace, inner peace, relax, relaxation, mental health, meditation, slow living, balance, توازن", { spa: 0.7, yoga: 0.5, sleep: 0.5, reading: 0.45, faith: 0.4, journal: 0.55 }],
    journal: ["يوميات وتخطيط", "Journaling", "يوميات, دفتر, دفتر يوميات, تخطيط, مخطط, بلانر, تنظيم, تنظيم وقت, عادات, عاده, journal, journaling, diary, planner, planning, notebook, organize, organised, habits, habit, to do, bullet journal, كتابه, اكتب, كاتبه, كاتب, قلم, تاليف, writing, writer, author, pen", { calendar: 0.55, study: 0.25 }],
    calendar: ["تقويم ووقت", "Calendar", "تقويم, روزنامه, موعد, مواعيد, وقت, ساعه, منبه, كعده الصبح, calendar, date, time, clock, alarm, schedule, wake up early, morning", { journal: 0.4 }],
    faith: ["روحانيات", "Faith", "روحانيات, صلاه, اصلي, دعاء, ايمان, قران, القران, رمضان, عمره, حج, مكه, الكعبه, مسجد, جامع, سبحه, سجاده, ذكر, عيد, زياره, كربلاء, النجف, faith, prayer, pray, quran, ramadan, umrah, hajj, mecca, kaaba, mosque, eid, dua, spiritual, islam", { calm: 0.3 }],
    cinema: ["سينما", "Cinema", "سينما, فلم, افلام, مسلسل, فشار, نتفلكس, cinema, movie, movies, film night, netflix, popcorn", { friends: 0.3 }],
    hobbygame: ["ألعاب", "Games", "لعبه, العاب, بلايستيشن, بليستيشن, سوني, نينتندو, سويج العاب, يد العاب, شطرنج, كيمر, كيمنك, game, games, gaming, gamer, playstation, ps5, nintendo, switch, controller, console, chess, xbox", {}],
    space: ["فضاء وفلك", "Space", "فضاء, فلك, كواكب, كوكب, زحل, مريخ, تلسكوب, تليسكوب, نجوم, قمر, رائده فضاء, رائد فضاء, مجره, space, astronomy, planet, planets, saturn, telescope, stars, moon, astronaut, galaxy, nasa", { study: 0.3, nature: 0.3 }],
    football: ["كرة قدم", "Football", "كره, كره قدم, طوبه, مباراه, مباريات, هدف كره, دوري, بطوله, منتخب, football, soccer, ball, match, goal, league, team", { trophy: 0.75, gym: 0.5, padel: 0.4 }],
    camping: ["تخييم وجبال", "Camping", "تخييم, خيمه, مخيم, كشته بر, هايكنك, تسلق, قمه, camping, camp, tent, hiking, hike, climbing, summit", { snow: 0.7, nature: 0.6, picnic: 0.5 }],
    law: ["محاماة وقانون", "Law", "محاماه, محاميه, محامي, قانون, كليه القانون, محكمه, عداله, قاضيه, قاضي, law, lawyer, attorney, court, justice, judge, legal", { office: 0.6, study: 0.4 }],
    volunteer: ["تطوع وبيئة", "Volunteering", "تطوع, متطوعه, متطوع, مساعده, عمل خيري, خير, بيئه, تبرع, volunteer, volunteering, charity, help, environment, donate", { plant: 0.55, friends: 0.5, nature: 0.4 }],
    kpop: ["كيبوب وكوريا", "K-pop & Korea", "كيبوب, كوريا, سيول, لايت ستك, kpop, k-pop, korea, korean, seoul, lightstick, light stick", { concert: 0.75, ticket: 0.5, city: 0.4 }],
    phone: ["تلفون", "Phone", "تلفون, تلفونات, موبايل, موبايلات, موبايلي, جوال, هاتف, هواتف, نقال, ايفون, ايفوني, ابل, سامسونج, سامسونك, كلاكسي, بيكسل, هواوي, شاومي, phone, phones, mobile, smartphone, cell phone, new phone, iphone, iphone pro, apple, samsung, galaxy, pixel, اجهزه, جهاز, الكترونيات, device, devices, gadget, gadgets, electronics, tech", { laptop: 0.6, tablet: 0.6, watch: 0.55, earbuds: 0.55, monitor: 0.4 }],
    tablet: ["تابلت", "Tablet", "تابلت, تابلتات, ايباد, ايباد برو, كندل, قارئ كتب, tablet, ipad, ipad pro, ipad air, kindle, e-reader, ereader, stylus, apple pencil", { laptop: 0.55, phone: 0.4 }],
    watch: ["ساعة ذكية", "Smart watch", "ساعه ذكيه, ساعات ذكيه, ساعه ابل, ابل ووج, smart watch, smartwatch, apple watch, galaxy watch, fitness tracker", { running: 0.4, health: 0.3, phone: 0.3 }],
    earbuds: ["سماعات", "Earphones", "سماعات, سماعه, سماعات لاسلكيه, سماعات بلوتوث, هيدفون, ايربودز, اير بودز, earbuds, earphones, headphones, headset, airpods, airpods max, wireless earbuds, bluetooth", { music: 0.6, speaker: 0.45, podcast: 0.3 }],
    speaker: ["سبيكر", "Speaker", "سبيكر, سبيكرات, مكبر صوت, speaker, bluetooth speaker, soundbar", { music: 0.5, party: 0.4, earbuds: 0.3 }],
    monitor: ["شاشة ومكتب", "Screen and desk", "شاشه, شاشات, تلفزيون, سيت اب, اي ماك, screen, monitor, tv, television, imac, desk setup, setup", { office: 0.6, laptop: 0.55, decor: 0.4 }],
    halfyear: ["زينة وإطارات", "Decoration", "زينه, ستيكر, فيونكه, فيونكات, شريطه, شريط, واشي, اطار, اطارات, ورق, قصاصات, نجمه, sticker, stickers, bow, bows, ribbon, washi, tape, frame, paper, scrap, star, sparkle, decoration, aesthetic", { love: 0.15 }]
  };
  var STOP = new Set("اريد اريده اريدها احب اشتري عندي الي اللي في من على عن الى مع و او هذا هذه هاي هذي صوره صور ستكر ستكرات ملصق ملصقات جديد جديده حلو حلوه حلم احلام احلامي حلمي هدف هدفي my the a an of in to for and or with i want dream new some picture pictures photo sticker stickers get have be own ال يا سوي اسوي افتح ازور اروح اتعلم تعلم learn go visit open buy".split(" "));
  var POPULAR = ["حفلة", "فستان", "سيارة", "مشروعي", "زواج", "شقة", "باريس", "مكياج", "تخرج", "جم", "ادخار", "صديقاتي"];
  var POPULAR_EN = ["concert", "dress", "car", "my business", "wedding", "apartment", "paris", "makeup", "graduation", "gym", "savings", "friends"];

  // src/library/search.js
  var fold = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[\u064b-\u065f\u0670\u0640\u0300-\u036f]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "").replace(/[گ]/g, "ك").replace(/چ/g, "ج").replace(/پ/g, "ب").replace(/ڤ/g, "ف").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\p{L}\p{N}+]+/gu, " ").trim();
  var stem = (w) => {
    if (/^[a-z]/.test(w)) return w.length > 4 ? w.replace(/ies$/, "y").replace(/(ches|shes|sses|xes)$/, (m) => m.slice(0, -2)).replace(/([^s])s$/, "$1").replace(/ing$/, (m, o) => o > 3 ? "" : m) : w.length === 4 ? w.replace(/([^s])s$/, "$1") : w;
    let s = w;
    const cut2 = (re) => {
      const q = s.replace(re, "");
      if (q.length >= 3) s = q;
    };
    cut2(/^(وال|بال|فال|كال|لل|ال)/);
    if (s.length > 4) cut2(new RegExp("^[وبل](?=\\p{L}{4})", "u"));
    if (s.length > 4) cut2(/(هم|هن|نا|ها|ين|ون|ات|ان|يه)$/);
    cut2(/[هيك]$/);
    return s;
  };
  function dist(a, b2, max) {
    if (Math.abs(a.length - b2.length) > max) return 9;
    let p2 = null, p3 = Array.from({ length: b2.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c2 = [i];
      let lo = i;
      for (let j = 1; j <= b2.length; j++) {
        let v = Math.min(p3[j] + 1, c2[j - 1] + 1, p3[j - 1] + (a[i - 1] === b2[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b2[j - 2] && a[i - 2] === b2[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c2[j] = v;
        lo = Math.min(lo, v);
      }
      if (lo > max) return 9;
      p2 = p3;
      p3 = c2;
    }
    return p3[b2.length];
  }
  var WORDS = /* @__PURE__ */ new Map();
  var PHR = /* @__PURE__ */ new Map();
  var add = (m, k2, id) => {
    if (!m.has(k2)) m.set(k2, /* @__PURE__ */ new Set());
    m.get(k2).add(id);
  };
  for (const [id, [ar, en, list]] of Object.entries(CONCEPTS)) for (const raw of [ar, en, ...list.split(",")]) {
    const p2 = fold(raw);
    if (!p2) continue;
    add(p2.includes(" ") ? PHR : WORDS, p2, id);
  }
  var STEMS = /* @__PURE__ */ new Map();
  for (const [w, s] of WORDS) for (const id of s) add(STEMS, stem(w), id);
  var PSTEM = /* @__PURE__ */ new Map();
  for (const [p2, s] of PHR) for (const id of s) add(PSTEM, p2.split(" ").map(stem).join(" "), id);
  var KEYS = [...WORDS.keys()];
  function wordConcepts(w) {
    const out = /* @__PURE__ */ new Map(), put3 = (ids, v) => ids?.forEach((i) => out.set(i, Math.max(out.get(i) || 0, v)));
    put3(WORDS.get(w), 1);
    put3(STEMS.get(stem(w)), 0.94);
    if (out.size) return { m: out, how: "word" };
    if (w.length >= 3) {
      for (const k2 of KEYS) if (k2.length > w.length && k2.startsWith(w)) put3(WORDS.get(k2), 0.8);
    }
    if (out.size) return { m: out, how: "prefix" };
    if (w.length >= 4) {
      const max = w.length >= 7 ? 2 : 1;
      let best = 9;
      const c2 = [];
      for (const k2 of KEYS) {
        if (k2.length < 4) continue;
        const d = dist(w, k2, max);
        if (d <= max) {
          c2.push([d, k2]);
          best = Math.min(best, d);
        }
      }
      const slip = c2.some(([d, k2]) => d === best && k2.length !== w.length);
      for (const [d, k2] of c2) if (d === best && !(slip && k2.length === w.length && d === 1 && [...k2].sort().join() !== [...w].sort().join())) put3(WORDS.get(k2), d === 1 ? 0.72 : 0.55);
    }
    return { m: out, how: out.size ? "typo" : "none" };
  }
  function parse(q) {
    const all2 = fold(q).split(" ").filter(Boolean), units = [];
    for (let i = 0; i < all2.length; ) {
      let hit = 0;
      for (let n = Math.min(4, all2.length - i); n > 1; n--) {
        const p2 = all2.slice(i, i + n).join(" "), ids = PHR.get(p2) || PSTEM.get(all2.slice(i, i + n).map(stem).join(" "));
        if (ids) {
          units.push({ t: p2, w: all2.slice(i, i + n), c: new Map([...ids].map((x) => [x, 1])), how: "word" });
          i += n;
          hit = 1;
          break;
        }
      }
      if (hit) continue;
      const w = all2[i++];
      if (STOP.has(w) && all2.length > 1) continue;
      if (STOP.has(w) && !WORDS.has(w)) {
        units.push({ t: w, w: [w], c: /* @__PURE__ */ new Map(), how: "stop" });
        continue;
      }
      const r = wordConcepts(w);
      units.push({ t: w, w: [w], c: r.m, how: r.how });
    }
    return units;
  }
  var expand = (c2) => {
    const o = new Map(c2);
    for (const [id, v] of c2) for (const [r, k2] of Object.entries(CONCEPTS[id][3])) o.set(r, Math.max(o.get(r) || 0, v * k2));
    return o;
  };
  function makeIndex(list) {
    const rows = list.map((a) => {
      const T6 = /* @__PURE__ */ new Map(), tok = (s, v) => fold(s || "").split(" ").forEach((w) => {
        if (w.length > 1) {
          T6.set(w, Math.max(T6.get(w) || 0, v));
          const s2 = stem(w);
          T6.set(s2, Math.max(T6.get(s2) || 0, v * 0.96));
        }
      });
      tok(a.kw, a.kwv || 0.72);
      tok(a.en, 0.95);
      tok(a.ar, 1);
      tok(a.text, 0.9);
      const C2 = /* @__PURE__ */ new Map();
      (a.c || "").split(" ").filter((x) => CONCEPTS[x]).forEach((id, n) => C2.set(id, Math.max(0.6, 1 - n * 0.09)));
      if (!C2.size) {
        const seen = [];
        for (const s of [a.ar, a.kw]) {
          const f3 = fold(s || "");
          for (const [p2, ids] of PHR) if (` ${f3} `.includes(` ${p2} `)) ids.forEach((i) => seen.push([i, s === a.ar ? 0.95 : 0.8]));
          f3.split(" ").forEach((w) => {
            if (STOP.has(w)) return;
            (WORDS.get(w) || STEMS.get(stem(w)))?.forEach((i) => seen.push([i, s === a.ar ? 0.9 : 0.68]));
          });
        }
        seen.forEach(([i, v]) => C2.set(i, Math.max(C2.get(i) || 0, v)));
      }
      return { a, T: T6, C: C2 };
    });
    const concepts = new Map(rows.map((r) => [r.a.id, r.C]));
    return {
      concepts,
      /** @returns {{list, partial, units, suggest}} best first; only results close to the best one are kept */
      find(q, { keep: keep2 = () => true, floor = 0.5, boost = () => 0 } = {}) {
        const units = parse(q).filter((u) => u.how !== "stop");
        if (!units.length) return { list: rows.filter((r) => keep2(r.a)).map((r) => r.a), partial: false, units };
        const U2 = units.map((u) => ({ ...u, x: expand(u.c) })), sc = [];
        for (const r of rows) {
          if (!keep2(r.a)) continue;
          const s = U2.map((u) => {
            let v = 0;
            for (const [id, k2] of u.x) {
              const w = r.C.get(id);
              if (w) v = Math.max(v, k2 * w);
            }
            let t3 = 1;
            for (const w of u.w) {
              let b2 = r.T.get(w) || (r.T.get(stem(w)) || 0) * 0.98;
              if (!b2 && w.length >= 3) {
                for (const [k2, z] of r.T) if (k2.startsWith(w)) b2 = Math.max(b2, z * 0.8);
              }
              if (!b2 && !u.c.size && w.length >= 4) {
                for (const [k2, z] of r.T) if (k2.length >= 4 && dist(w, k2, 1) === 1) b2 = Math.max(b2, z * 0.6);
              }
              t3 = Math.min(t3, b2);
            }
            const both = Math.max(v, t3 * 0.97);
            return both + (v > 0.5 && t3 > 0.6 ? 0.12 : 0);
          });
          const hit = s.filter((v) => v > 0.28).length;
          if (hit) {
            const q2 = s.reduce((x, y) => x + y, 0) / s.length;
            sc.push({ a: r.a, hit, q: q2, s: q2 + boost(r.a) });
          }
        }
        const full = sc.filter((r) => r.hit === U2.length), use = full.length ? full : sc, top = Math.max(0, ...use.map((r) => r.q));
        return { list: use.filter((r) => r.q >= top * floor).sort((a, b2) => b2.s - a.s).map((r) => r.a), partial: !full.length && !!sc.length, units, scores: new Map(use.map((r) => [r.a.id, r.s])) };
      }
    };
  }
  function suggest(q) {
    const w = fold(q).split(" ").filter((x) => x.length > 2), out = [];
    for (const x of w) for (const k2 of KEYS) {
      if (x.length < 4 || k2.length < 4) continue;
      const d = dist(x, k2, x.length >= 6 ? 2 : 1);
      if (d <= (x.length >= 6 ? 2 : 1)) out.push([d - Math.min(k2.length, 9) * 0.05, k2]);
    }
    const ids = /* @__PURE__ */ new Set();
    out.sort((a, b2) => a[0] - b2[0]).forEach(([, k2]) => WORDS.get(k2).forEach((i) => ids.size < 4 && ids.add(i)));
    return [...ids];
  }

  // src/library/artists.data.js
  var T3 = `
majid|iq|ماجد المهندس|Majid Al Mohandis|ماجد مهندس, مجد المهندس, المهندس ماجد, majed al mohandes, majid almohandis, majed almohandis, majid mohandis|ماجد, المهندس, majid, majed
kadim|iq|كاظم الساهر|Kadim Al Sahir|كاظم, كاضم الساهر, كاظم الساهير, كاظم ساهر, القيصر كاظم, الساهر, kadim al saher, kazem al saher, kathem al saher, kadhim al sahir, kazim al sahir, kadim, kazem el saher, kathim alsaher|القيصر, kazem, kadhim
aseel|iq|أصيل هميم|Aseel Hameem|اصيل هميم, اصيل حميم, أصيل همیم, aseel hamim, aseel hameem, asil hameem, aseel hmeem|اصيل, هميم, aseel
rahma|iq|رحمة رياض|Rahma Riad|رحمه رياض, رحمة رياض احمد, رحمه رياظ, rahma riyad, rahma reyad, rahma riad ahmed, rahmah riad|رحمه, rahma
saifnabeel|iq|سيف نبيل|Saif Nabeel|سيف النبيل, سيف نبيل العراقي, saif nabil, seif nabil, saif nabeel, sayf nabeel|سيف, saif
turky|iq|محمود التركي|Mahmoud Al Turky|محمود تركي, محمود الترکي, mahmoud el turki, mahmoud al turki, mahmood alturky, mahmood al turki, mahmoud turky|محمود, التركي, mahmoud
rassam|iq|حسام الرسام|Husam Al Rassam|حسام رسام, حسام الرصام, hussam al rassam, husam alrassam, hossam al rassam, hussam alrasam|حسام, الرسام, husam, hussam
salim|iq|محمد السالم|Mohamed Alsalim|محمد سالم, محمد السالم العراقي, mohammed al salim, mohamed al salem, mohammed alsalem, muhammad al salim|محمد, السالم, mohamed, mohammed
hatem|iq|حاتم العراقي|Hatem Al Iraqi|حاتم عراقي, حاتم العراگي, hatem aliraqi, hatim al iraqi, hatem el iraqi|حاتم, hatem
saifamer|iq|سيف عامر|Saif Amer|سيف عمر, سيف عامر العراقي, saif amir, saif aamer, seif amer|سيف, saif
shami|iq|وليد الشامي|Waleed Al Shami|وليد شامي, waleed alshami, walid al shami, waleed el shami|وليد, الشامي, waleed, walid
dalia|ar|داليا مبارك|Dalia Mubarak|دالية مبارك, داليه مبارك, dalia mobarak, dalia mubarek, daliah mubarak|داليا, dalia
ahlam|ar|أحلام|Ahlam|احلام الشامسي, احلام علي الشامسي, الملكة احلام, ahlam alshamsi, ahlam al shamsi|احلام, ahlam
nawal|ar|نوال الكويتية|Nawal El Kuwaitia|نوال الكويتيه, نوال كويتيه, nawal al kuwaitia, nawal alkuwaitiya, nawal kuwaiti, nawal el kuwaitiya|نوال, nawal
nancy|ar|نانسي عجرم|Nancy Ajram|نانسي, نانسى عجرم, نانسي عقرم, نانسي عگرم, nancy agram, nansy ajram|nancy
elissa|ar|إليسا|Elissa|اليسا, اليسه, اليسا خوري, ايليسا, elisa khoury, elissa khoury, elissar|elisa
sherine|ar|شيرين|Sherine|شيرين عبد الوهاب, شيرين عبدالوهاب, شرين عبد الوهاب, شرين, شيرن, شيرين عبدالوهب, sherine abdel wahab, sherin abdelwahab, shereen abdel wahab, sherine abdelwahab|sherin, shereen
angham|ar|أنغام|Angham|انغام, انغام محمد علي, انگام, angham mohamed ali, anghaam|
assala|ar|أصالة|Assala|اصاله نصري, اصالة نصري, اصاله, اصالا, assala nasri, asala nasri, assalah nasri|asala, asalah
tamer|ar|تامر حسني|Tamer Hosny|تامر حسنى, تامر حسنيي, tamer hosni, tamer husny, tamer housny|تامر, tamer
amr|ar|عمرو دياب|Amr Diab|عمر دياب, عمرو ذياب, الهضبة عمرو دياب, amro diab, amr diyab, omar diab|عمرو, الهضبه, دياب, amr
wael|ar|وائل كفوري|Wael Kfoury|وايل كفوري, وائل كافوري, وائل الكفوري, wael kfouri, wael kafoury, wael kfory|وائل, كفوري, wael
jassmi|ar|حسين الجسمي|Hussain Al Jassmi|حسين جسمي, الجسمي, حسين الجسمى, hussain aljasmi, hussein al jasmi, hussain al jasmi, hussein el jasmi|حسين, hussain, hussein
abdo|ar|محمد عبده|Mohammed Abdo|محمد عبدو, فنان العرب محمد عبده, mohamed abdo, mohammed abdu, mohamed abdou, muhammad abdu|عبده, فنان العرب, محمد, mohammed, mohamed
majeed|ar|عبدالمجيد عبدالله|Abdul Majeed Abdullah|عبد المجيد عبد الله, عبد المجيد عبدالله, عبدالمجيد, abdulmajeed abdullah, abdul majid abdullah, abdel majeed abdallah, abdulmajeed|ابو سارة
ramy|ar|رامي صبري|Ramy Sabry|رامي صبرى, rami sabry, ramy sabri, rami sabri|رامي, ramy, rami
maha|ar|مها فتوني|Maha Ftouni|مهى فتوني, مها فتونى, مها الفتوني, maha fatouni, maha fattouni, maha ftouny, maha fetouni|مها, maha
adham|ar|أدهم نابلسي|Adham Nabulsi|ادهم النابلسي, ادهم نابلسى, adham nabulsy, adham al nabulsi, adham nabolsi|ادهم, adham
taylor|en|تايلور سويفت|Taylor Swift|تايلور, تيلور سويفت, تايلر سويفت, تيلر سويفت, تايلور سوفت, تايلور سويفتي, taylor, tayler swift, taylor swfit, tailor swift, taylorswift|swift, swiftie, سويفت
billie|en|بيلي آيليش|Billie Eilish|بيلي ايلش, بيلي ايليش, بيلي ايلي, بيلي ايليتش, بلي ايليش, billie, billy eilish, bilie eilish, billie elish, billie eilis|بيلي, billy
ariana|en|أريانا غراندي|Ariana Grande|اريانا, اريانا جراندي, اريانا كراندي, اريانا گراندي, اريانا قراندي, ariana, arianna grande, ariana grandi|
selena|en|سيلينا غوميز|Selena Gomez|سيلينا, سيلينا جوميز, سيلينا كوميز, سيلينا گوميز, سلينا غوميز, سلينا كوميز, selena, selina gomez, selena gomes|selina, سلينا
olivia|en|أوليفيا رودريغو|Olivia Rodrigo|اوليفيا رودريجو, اوليفيا رودريكو, اوليڤيا رودريغو, اوليفيا رودريقو, olivia rodrigoo, olivia rodriguez|اوليفيا, olivia
sabrina|en|سابرينا كاربنتر|Sabrina Carpenter|صابرينا كاربنتر, سبرينا كاربنتر, سابرينا كاربنتير, سابرينا كاربينتر, sabrina, sabrina carpentar, sabrina carpinter|سابرينا, صابرينا
dualipa|en|دوا ليبا|Dua Lipa|دوا ليپا, دوى ليبا, دعاء ليبا, دوا ليب, dualipa, dua leepa, dua lippa|ليبا, lipa
weeknd|en|ذا ويكند|The Weeknd|ذا ويكيند, ذه ويكند, ذا ويكاند, ذا ويك اند, the weekend singer, theweeknd, weeknd, the weekand|ويكند, ويكيند, the weekend, weekend, abel
sheeran|en|إد شيران|Ed Sheeran|ايد شيران, اد شيرن, اد شيرين, شيران, ed sheran, ed shiran, ed sheeren, sheeran|ed
bruno|en|برونو مارس|Bruno Mars|برونو مارز, برونو مارص, برونومارس, bruno marz|برونو, bruno
bieber|en|جاستن بيبر|Justin Bieber|جستن بيبر, جاستين بيبر, جستين بيبر, جاستن بايبر, بيبر, justin beiber, justin biber, bieber, justen bieber|جاستن, justin
harry|en|هاري ستايلز|Harry Styles|هاري ستايلس, هاري ستايل, هاري ستيلز, harry style, harry stiles|هاري, harry
rihanna|en|ريهانا|Rihanna|ريانا, ريحانا, رهانا, ريهانه, rihana, rhianna, riri|
beyonce|en|بيونسيه|Beyoncé|بيونسي, بيونصيه, بيونسية, بيانسيه, beyonce knowles, beyonse, beyoncee|queen b
adele|en|أديل|Adele|اديل, اديل ادكنز, adele adkins|adel, ادل
onedirection|en|ون دايركشن|One Direction|ون دايركشين, ون ديركشن, وان دايركشن, ون دريكشن, one direction, 1direction, onedirection|1d
bts|en|بي تي إس|BTS|بي تي اس, بتس, بي تي ايس, فرقة بي تي اس, bangtan, bangtan boys, bts army|army
jungkook|en|جونغكوك|Jungkook|جونكوك, جونغ كوك, جون كوك, جنكوك, جونقكوك, جيون جونغكوك, jung kook, jeon jungkook, jungkok, jongkook|jk
blackpink|en|بلاك بينك|BLACKPINK|بلاكبينك, بلاك بنك, بلك بينك, بلاك پينك, black pink, blackpnk, blinks|blink
lisa|en|ليسا|Lisa|ليسا بلاك بينك, ليزا بلاك بينك, لاليسا, lisa blackpink, lalisa, lalisa manobal|ليزا, liza
jennie|en|جيني|Jennie|جيني كيم, جيني بلاك بينك, جني بلاك بينك, jennie kim, jennie blackpink, jenny kim|jenny
`;
  var cut = (s) => s.split(",").map((q) => q.trim()).filter(Boolean);
  var GROUPS = [["iq", "عراقيين", "Iraqi"], ["ar", "عرب", "Arab"], ["en", "أجانب", "International"]];
  var artists_data_default = T3.trim().split("\n").map((l) => {
    const [id, grp, ar, en, sure, loose] = l.split("|");
    return { id, grp, ar, en, sure: [ar, en, ...cut(sure)], loose: cut(loose || "") };
  });

  // src/library/artists.js
  var BY = new Map(artists_data_default.map((a) => [a.id, a]));
  var artist = (id) => BY.get(id);
  var word2 = (w) => {
    w = w.replace(/ض/g, "ظ").replace(/ذ/g, "د").replace(/([a-z])\1+/g, "$1");
    return /^ال.{3}/.test(w) ? w.slice(2) : w;
  };
  var words = (s) => fold(s).split(" ").filter((w) => w && !["ال", "al", "el", "the"].includes(w)).map(word2);
  var key = (s) => words(s).join("");
  var FAN = new Set("فنان فنانه مطرب مطربه مغني مغنيه فرقه نجم نجمه حفله حفلات كونسرت كونسيرت تذكره تذاكر تكت اغنيه اغاني البوم جمهور فان معجبه singer artist band concert concerts gig show ticket tickets song songs album fan fans tour".split(" ").map((w) => word2(fold(w))));
  var FILL = new Set([..."صوره صور ستكر ستكرات بوستر اسم خلفيه photo photos picture pictures pic poster sticker name wallpaper".split(" "), ...STOP].map((w) => word2(fold(w))));
  var put = (m, k2, a) => {
    if (!k2) return;
    if (!m.has(k2)) m.set(k2, []);
    if (!m.get(k2).includes(a)) m.get(k2).push(a);
  };
  var SURE = /* @__PURE__ */ new Map();
  var LOOSE = /* @__PURE__ */ new Map();
  for (const a of artists_data_default) {
    a.sure.forEach((s) => put(SURE, key(s), a));
    a.loose.forEach((s) => put(LOOSE, key(s), a));
  }
  var EVERYDAY = new Set(["احلام", "ahlam", "ويكند", "ويكيند", "weekend", "army", "blink", "swift", "المهندس", "الرسام", "التركي", "القيصر"].map(key));
  for (const k2 of EVERYDAY) {
    SURE.get(k2)?.forEach((a) => put(LOOSE, k2, a));
    SURE.delete(k2);
  }
  for (const [k2, l] of SURE) if (l.length > 1) throw new Error("artist spelling used twice: " + k2);
  function matchArtist(q) {
    const none = { hits: [], sure: false, how: "" }, raw = words(q);
    if (!raw.length) return none;
    const whole = raw.join("");
    if (SURE.has(whole)) return { hits: SURE.get(whole), sure: true, how: "exact" };
    if (EVERYDAY.has(whole)) return { hits: LOOSE.get(whole), sure: false, how: "loose" };
    let fan = false;
    const w = raw.filter((x) => {
      if (FAN.has(x)) {
        fan = true;
        return false;
      }
      return !FILL.has(x);
    }), kept = w.length ? w : raw.filter((x) => EVERYDAY.has(x)), s = kept.join("");
    if (!s) return none;
    const bare = raw.filter((x) => !FAN.has(x)).join("");
    if (SURE.has(bare)) return { hits: SURE.get(bare), sure: true, how: "exact" };
    if (SURE.has(s)) return { hits: SURE.get(s), sure: true, how: "exact" };
    if (LOOSE.has(s)) {
      const hits = LOOSE.get(s), known = fold(q).split(" ").some((x) => wordConcepts(x).how === "word" && !FAN.has(word2(x)));
      return { hits, sure: fan || !known && !EVERYDAY.has(s), how: "loose" };
    }
    const found = [];
    for (let i = 0; i < kept.length; ) {
      let n = Math.min(4, kept.length - i);
      for (; n > 0; n--) {
        const h2 = SURE.get(kept.slice(i, i + n).join(""));
        if (h2) {
          h2.forEach((a) => found.includes(a) || found.push(a));
          break;
        }
      }
      i += Math.max(1, n);
    }
    if (found.length) return { hits: found, sure: true, how: "inside" };
    if (s.length >= 5 && !kept.some((x) => wordConcepts(x).how === "word")) {
      let best = 9, hits = [];
      for (const [k2, l] of SURE) {
        if (k2.length < 5) continue;
        const max = Math.min(k2.length, s.length) >= 9 ? 2 : 1, d = dist(s, k2, max);
        if (d > max) continue;
        if (d < best) {
          best = d;
          hits = [];
        }
        if (d === best) l.forEach((a) => hits.includes(a) || hits.push(a));
      }
      if (hits.length) return { hits, sure: hits.length === 1, how: "typo" };
    }
    if (s.length >= 3 && kept.length === raw.length && !kept.some((x) => wordConcepts(x).how === "word")) {
      const hits = [];
      for (const [k2, l] of SURE) if (k2.startsWith(s)) l.forEach((a) => hits.includes(a) || hits.push(a));
      if (hits.length) return { hits: hits.slice(0, 6), sure: false, how: "typing" };
    }
    return none;
  }
  var PAL2 = [["#f6ead0", "#241a2c", "#d6a549"], ["#f6ead0", "#5a2230", "#e0b45c"], ["#1f3338", "#e6eff0", "#3f6f78"], ["#fbf3ec", "#6b2430", "#e8cf9a"], ["#33284a", "#ece6f5", "#7a5fa0"], ["#3b2f1c", "#f8edc9", "#b4642d"], ["#f4f2f0", "#1d1a20", "#e9a9b8"], ["#2f3a30", "#eef0e4", "#5f7b58"], ["#5a2338", "#fae5e6", "#c2577a"]];
  var make = (a, n) => {
    const rtl = a.grp !== "en", nm = rtl ? a.ar : a.en, P3 = (k2) => {
      const [ink, paper, acc] = PAL2[(n + k2) % PAL2.length];
      return { ink, paper, acc };
    }, card2 = (id, ar, en, tpl, k2, o) => ({ id: `a-${a.id}-${id}`, artist: a.id, kind: "sticker", src: "card", look: "card", cat: "artists", st: [], c: "", kw: "", color: "", short: [ar, en], ar: `${ar}: ${a.ar}`, en: `${en}: ${a.en}`, make: { tpl, n: 0, art: "", a: nm, b: "", c: "", ...P3(k2), ...o } });
    return [card2("sign", "لوحة مسرح", "Stage sign", "sign", 0, { b: rtl ? "حفلة أحلامي" : "my dream concert" }), card2("scarf", "وشاح جمهور", "Fan scarf", "scarf", 3, { b: "2027" }), card2("wish", "أمنية حفلة", "Concert wish", "ticket", 5, { b: rtl ? "حفلة أتمنى أحضرها" : "a concert I wish to see", c: rtl ? "هدفي 2027" : "my 2027 goal" }), card2("songs", "أغانيّ المفضلة", "My favourite songs", "playlist", 2, { b: rtl ? "أغانيّ المفضلة" : "my favourite songs", c: rtl ? "أغنيتي الأولى، أغنية الطريق، أغنية السهرة، أغنية الفرح" : "my first song, the road song, the late song, the happy song", art: "i-vinyl" })];
  };
  var ARTIST_CARDS = artists_data_default.flatMap(make);

  // src/library/catalog.js
  var TAG = { magazine: "collage", bold: "collage", kraft: "scrapbook", corkboard: "scrapbook", vintage: "film", minimal: "clean", luxe: "luxury", student: "academia" };
  var styles = (s) => [...new Set((Array.isArray(s) ? s : String(s || "").split(",")).map((q) => TAG[q] || q).filter(Boolean))];
  var OLD = { work: "business", family: "friends", hobby: "art" };
  var vec = (a, look) => a.map((x) => {
    const b2 = bounds_default[x.id];
    return { ...x, ...b2 ? { bx: b2[0], by: b2[1], w: b2[2], h: b2[3] } : {}, kind: "sticker", look, src: "svg" };
  });
  var flat = (x) => ({ ...x, kind: "sticker", src: "card", w: 100, h: 100 / CARD_AR[x.make.tpl], text: [x.make.a, x.make.b].join(" ") });
  var deck = cards_default.map(flat);
  var ASSETS = [...photos_default.filter((a) => !a.artist).map((a) => ({ ...a, kind: "sticker", look: "photo", src: "raster" })), ...vec(gloss_default, "gloss"), ...vec(ink_default, "ink"), ...deck, ...raster_default, ...vec(goals_default, "paper"), ...vec(marks_default, "paper"), ...vec(decor_default, "paper")].map((a) => ({ ...a, cat: OLD[a.cat] || a.cat, st: styles(a.st), c: a.c || tags_default[a.id] || (["decor", "tape", "doodle", "paper"].includes(a.cat) ? UNTAGGED : ""), color: colors_default[a.id] || "", kwv: tags_default[a.id] || a.look === "photo" && a.c ? 0.34 : 0.72 }));
  var PHRASES = phrases_default.map((p2) => ({ ...p2, cat: "phrase" }));
  var ARTIST_ASSETS = [...photos_default.filter((a) => a.artist && artist(a.artist) && a.credit).map((a) => ({ ...a, kind: "sticker", look: "photo", src: "raster", cat: "artists", st: a.st || [], c: "", kw: "", color: "" })), ...ARTIST_CARDS.map(flat)];
  var FIGURES = /* @__PURE__ */ new Set(["cg-singer-female-film_scrapbook", "cg-singer-male-film_scrapbook", "cg-female-stage-concert_neon", "cg-male-stage-concert_neon", "cg-recording-concert_neon", "cg-orchestra-concert_neon", "i-singer", "p-singer-back"]);
  var ALL = [...ASSETS, ...ARTIST_ASSETS, ...PHRASES];
  var map = new Map(ALL.map((a) => [a.id, a]));
  var artistAssets = (id) => ARTIST_ASSETS.filter((a) => a.artist === id);
  var creditsOf = (doc) => [...new Map(doc.items.filter((i) => i.type === "sticker").map((i) => asset(i.asset)).filter((a) => a?.credit).map((a) => [a.id, a])).values()];
  var creditLine = ({ en, ar, credit: c2 }) => `${c2.drawing ? "[رسم / Drawing" + (c2.drawing === "ai" ? ", AI" : "") + "] " : ""}${c2.title || en || ar} © ${c2.author}, ${c2.license}${c2.license_url ? " " + c2.license_url : ""}. ${c2.changes}`;
  var CREDITED = photos_default.filter((a) => a.credit);
  var asset = (id) => map.get(id);
  var IDX = makeIndex(ASSETS);
  var PIDX = makeIndex(PHRASES.map((p2) => ({ ...p2, kw: p2.areas.join(" "), c: "" })));
  var conceptsOf = (id) => IDX.concepts.get(id) || /* @__PURE__ */ new Map();
  var CATS = [
    ["artists", "فنانين بالاسم", "Artists by name", "a-kadim-sign", ""],
    ["party", "حفلات وأجواء", "Concerts and parties", "cg-phone-crowd-concert_neon", "concert singer mic ticket music party disco birthday balloon newyear drink"],
    ["car", "سيارات", "Cars", "cg-car-suv-pearl-luxe_cars", "car suv luxcar carkey drive"],
    ["home", "بيت وديكور", "Homes", "cg-villa-exterior-home_editorial", "home villa apartment housekey living bedroom kitchen decor garden plant"],
    ["wedding", "خطوبة وزواج", "Wedding", "cg-bride-back-film_scrapbook", "wedding engagement ring wdress bouquet hall weddingcake honeymoon"],
    ["business", "مشروعي وشغلي", "My business", "cg-boutique-business_clean", "project boutique onlineshop packaging cafe makeupbiz content podcast design freelance laptop office trophy photography"],
    ["style", "ستايل وملابس", "Fashion", "cg-pastel-bag-social_y2k", "fashion dress abaya shoes handbag shopping jewelry lux"],
    ["tech", "أجهزة", "Devices", "g-phone", "phone laptop tablet watch earbuds speaker monitor"],
    ["beauty", "مكياج وعناية", "Beauty", "cg-makeup-kit-social_y2k", "makeup beauty skincare nails hair spa perfume makeupbiz"],
    ["study", "دراسة وتخرج", "Study", "cg-graduation-film_scrapbook", "study graduation library reading medicine engineering language"],
    ["travel", "سفر ومدن", "Travel", "cg-paris-travel_film", "travel paris istanbul dubai city beach sun snow honeymoon"],
    ["money", "فلوس وذهب", "Money and gold", "cg-savings-desk-business_clean", "savings money gold"],
    ["health", "رياضة وصحة", "Health", "cg-pilates-study_selfcare", "gym yoga running padel health"],
    ["friends", "صديقات وذكريات", "Friends and memories", "cg-dinner-friends-social_y2k", "friends memories polaroid letters love family picnic gift"],
    ["calm", "راحة وروحانيات", "Calm and faith", "cg-reading-study_selfcare", "calm sleep journal faith tea spa reading"],
    ["iraq", "عراقي وطبيعة", "Iraq and nature", "palm", "iraq nature flowers plant pet snow"],
    ["art", "هوايات", "Hobbies", "cg-ceramics-business_clean", "art music padel photography cinema hobbygame"],
    ["cards", "بطاقات تكتبيها", "Cards to fill in", "c-concert", ""],
    ["decor", "زينة وأشرطة", "Trims and tape", "bow-satin", "halfyear"],
    ["paper", "ورق وتذاكر", "Papers", "torn-ruled", ""],
    ["habit", "عادات", "Habits", "hb-water", ""],
    ["date", "2027 وتقويم", "2027 and dates", "y27-magazine", "newyear calendar"],
    ["scene", "مشاهد مرسومة", "Painted scenes", "sc-tigris", ""]
  ];
  var MEM = Object.fromEntries(CATS.map(([id, , , , c2]) => [id, new Set(c2.split(" ").filter(Boolean))]));
  var inCat = (a, cat) => {
    if (cat === "artists") return a.cat === "artists";
    if (cat === "cards") return a.look === "card";
    if (cat === "decor") return ["decor", "tape", "doodle"].includes(a.cat);
    if (["paper", "habit", "scene"].includes(cat)) return a.cat === cat;
    if (cat === "date") return a.cat === "date";
    if (["decor", "tape", "doodle", "paper", "habit", "date"].includes(a.cat)) return false;
    if (a.cat === cat) return true;
    for (const [c2, w] of conceptsOf(a.id)) if (w >= 0.72 && MEM[cat]?.has(c2)) return true;
    return false;
  };
  var MEMBERS = Object.fromEntries(CATS.map(([id]) => [id, (id === "artists" ? ARTIST_ASSETS : ASSETS).filter((a) => inCat(a, id))]));
  var members = (cat) => MEMBERS[cat] || [];
  var LOOKS = [["photo", "صور", "Pictures"], ["gloss", "أجهزة واقعية", "Realistic devices"], ["ink", "رسم أزياء", "Fashion sketch"], ["card", "بطاقات", "Cards"], ["real", "مجسّم 3D", "3D"], ["paper", "ورق مقصوص", "Cut paper"]].filter(([id]) => ASSETS.some((a) => a.look === id));
  var RANK = { photo: 0.16, gloss: 0.3, ink: 0.06, card: 0.03, real: 0.02, paper: 0 };
  var DEC = /* @__PURE__ */ new Set(["decor", "tape", "doodle", "paper", "habit", "date", "scene"]);
  function search(q, { scope = "all", cat = "", color = "", look = "", style = "", fav = [], recent = [], mine = [] } = {}) {
    const S7 = scope === "fav" ? new Set(fav) : scope === "recent" ? new Set(recent) : null, words3 = fold(q || "");
    if (scope === "mine") {
      const I2 = makeIndex(mine.map((m) => ({ ...m, ar: m.ar || "", en: m.en || "", kw: [m.kw, ...artist(m.artist)?.sure || []].filter(Boolean).join(" ") }))), r2 = words3 ? I2.find(q) : { list: mine };
      return { list: r2.list, partial: !!r2.partial, tips: [], outside: words3 && !r2.list.length ? search(q, { cat }).list.length : 0 };
    }
    const stage = !words3 || parse(q).some((u) => ["word", "prefix"].includes(u.how) && ["singer", "mic", "concert", "music", "podcast"].some((c2) => u.c.has(c2)));
    const keep2 = (a) => (stage || S7 || !FIGURES.has(a.id)) && (!S7 || S7.has(a.id)) && (!cat || inCat(a, cat)) && (!look || a.look === look) && (!color || a.color === color) && (!style || a.st.includes(style));
    const A7 = words3 ? matchArtist(q) : { hits: [], sure: false };
    const named = () => {
      const ids = new Set(A7.hits.map((a) => a.id)), own2 = A7.hits.flatMap((a) => artistAssets(a.id)).filter((a) => (!S7 || S7.has(a.id)) && (!look || a.look === look)), general = S7 || look ? [] : IDX.find("concert", { keep: (a) => !FIGURES.has(a.id) && !DEC.has(a.cat) && a.look !== "card" && (!color || a.color === color) && (!style || a.st.includes(style)), floor: 0.7, boost: (a) => RANK[a.look] }).list.slice(0, 9);
      return { list: own2, partial: false, tips: [], outside: S7 && !own2.length ? A7.hits.flatMap((a) => artistAssets(a.id)).length : 0, artists: A7.hits, sure: true, general, photos: S7 ? [] : mine.filter((m) => ids.has(m.artist)) };
    };
    if (A7.sure && (!cat || cat === "artists" || cat === "party")) return named();
    if (!words3) {
      let l = S7 ? [...S7].map(asset).filter((a) => a && a.kind !== "phrase" && keep2(a)) : (cat ? members(cat) : ASSETS).filter(cat === "artists" ? (a) => !look || a.look === look : keep2);
      if (!S7) l = [...l].sort((a, b2) => DEC.has(a.cat) - DEC.has(b2.cat) || RANK[b2.look] - RANK[a.look]);
      return { list: l, partial: false, tips: [], outside: 0 };
    }
    const r = IDX.find(q, { keep: keep2, boost: (a) => RANK[a.look] + (DEC.has(a.cat) ? -0.12 : 0) - (FIGURES.has(a.id) ? 0.6 : 0) });
    let tips = [], outside2 = 0;
    if (!r.list.length) {
      if (S7 || cat || look || color || style) outside2 = IDX.find(q).list.length;
      if (!outside2 && A7.hits.length && ["loose", "typing", "typo"].includes(A7.how)) return named();
      if (!outside2) tips = suggest(q).map((id) => ({ id, ar: CONCEPTS[id][0], en: CONCEPTS[id][1] }));
    }
    return { list: r.list, partial: r.partial, tips, outside: outside2, device: words3 && parse(q).some((u) => ["word", "prefix"].includes(u.how) && ["phone", "laptop", "tablet", "watch", "earbuds", "hobbygame"].some((c2) => u.c.get(c2) >= 0.9)), artists: S7 || look || color || style ? [] : A7.hits };
  }
  var searchPhrases = (q, lang = "all") => {
    const l = PHRASES.filter((p2) => lang === "all" || p2.lang === lang), w = fold(q || "");
    if (!w) return l;
    const plain = l.filter((p2) => fold(p2.text).includes(w)), ids = new Set(PIDX.find(q).list.map((p2) => p2.id));
    return [...plain, ...l.filter((p2) => ids.has(p2.id) && !plain.includes(p2))];
  };
  var catsFor = (q) => {
    const c2 = new Set(parse(q).flatMap((u) => [...u.c.keys()]));
    return CATS.filter(([id]) => [...c2].some((x) => MEM[id].has(x))).slice(0, 3);
  };
  var GOALS = [
    ["concert", "حفلة مغنيتي", "A concert", "cg-festival-front-concert_neon"],
    ["car", "سيارتي", "My car", "cg-car-pink-coupe-luxe_cars"],
    ["project", "مشروعي", "My business", "cg-ecommerce-pack-business_clean"],
    ["wedding", "زواج", "Wedding", "cg-bridal-gown-photo_cutout"],
    ["home", "بيت الأحلام", "Dream home", "cg-villa-pool-home_editorial"],
    ["travel", "سفر", "Travel", "cg-airplane-window-travel_film"],
    ["graduation", "تخرج", "Graduation", "cg-grad-bouquet-study_selfcare"],
    ["fashion", "ستايلي", "My style", "i-gown"],
    ["beauty", "جمال وعناية", "Beauty", "cg-makeup-study_selfcare"],
    ["friends", "صديقاتي", "Friends", "cg-birthday-friends-film_scrapbook"],
    ["study", "دراسة", "Study", "cg-library-desk-study_selfcare"],
    ["gym", "رياضة", "Fitness", "cg-strength-study_selfcare"],
    ["savings", "ادخار", "Savings", "cg-savings-desk-business_clean"],
    ["engagement", "خطوبة", "Engagement", "cg-engagement-ring-photo_cutout"],
    ["paris", "باريس", "Paris", "cg-paris-cafe-film_scrapbook"],
    ["istanbul", "إسطنبول", "Istanbul", "cg-istanbul-travel_film"],
    ["dubai", "دبي", "Dubai", "cg-dubai-travel_film"],
    ["beach", "بحر", "Beach", "cg-maldives-travel_film"],
    ["apartment", "شقتي", "My flat", "cg-apartment-balcony-home_editorial"],
    ["cafe", "كافيه", "Café", "cg-coffee-counter-business_clean"],
    ["content", "محتوى", "Content", "cg-content-creator-business_clean"],
    ["freelance", "فريلانسر", "Freelance", "cg-woman-laptop-business_clean"],
    ["makeup", "مكياج", "Makeup", "cg-makeup-vanity-film_scrapbook"],
    ["gold", "ذهب", "Gold", "i-goldset"],
    ["birthday", "ميلادي", "Birthday", "cg-birthday-social_y2k"],
    ["reading", "قراءة", "Reading", "cg-reading-study_selfcare"],
    ["calm", "هدوء وراحة", "Calm", "cg-journal-study_selfcare"],
    ["faith", "روحانيات", "Faith", "cg-prayer-study_selfcare"],
    ["family", "عائلتي", "Family", "family"],
    ["medicine", "طب", "Medicine", "i-stetho"],
    ["art", "رسم وفن", "Art", "cg-designer-business_clean"],
    ["health", "أكل صحي", "Healthy food", "cg-breakfast-study_selfcare"]
  ].filter((g2) => asset(g2[3]));
  var AREA_ALIAS = { work: "office", hobby: "art", nature: "nature" };

  // src/core/store.js
  var store_exports = {};
  __export(store_exports, {
    all: () => all,
    decode: () => decode,
    del: () => del,
    dropProject: () => dropProject,
    get: () => get,
    image: () => image,
    init: () => init,
    keys: () => keys,
    put: () => put2,
    saveBlob: () => saveBlob,
    volatile: () => volatile
  });
  var db = null;
  var volatile = false;
  var mem = { projects: /* @__PURE__ */ new Map(), blobs: /* @__PURE__ */ new Map(), prefs: /* @__PURE__ */ new Map() };
  var open = () => new Promise((ok, no) => {
    const r = indexedDB.open("vision-board-studio", 1);
    r.onupgradeneeded = () => {
      for (const s of ["projects", "blobs", "prefs"]) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s);
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error("blocked"));
  });
  async function init() {
    try {
      db = await Promise.race([open(), new Promise((_, n) => setTimeout(() => n(new Error("idb-timeout")), 4e3))]);
    } catch {
      volatile = true;
    }
    return !volatile;
  }
  var run2 = (store, mode, fn) => {
    if (!db) return Promise.resolve(fn(null, mem[store]));
    return new Promise((ok, no) => {
      const t3 = db.transaction(store, mode), q = fn(t3.objectStore(store));
      t3.oncomplete = () => ok(q?.result);
      t3.onerror = () => no(t3.error);
      t3.onabort = () => no(t3.error || new Error("abort"));
    });
  };
  var put2 = (s, k2, v) => run2(s, "readwrite", (o, m) => o ? o.put(v, k2) : m.set(k2, v));
  var get = (s, k2) => run2(s, "readonly", (o, m) => o ? o.get(k2) : m.get(k2));
  var del = (s, k2) => run2(s, "readwrite", (o, m) => o ? o.delete(k2) : m.delete(k2));
  var all = (s) => run2(s, "readonly", (o, m) => o ? o.getAll() : [...m.values()]);
  var keys = (s) => run2(s, "readonly", (o, m) => o ? o.getAllKeys() : [...m.keys()]);
  var bmp = /* @__PURE__ */ new Map();
  async function image(id) {
    if (bmp.has(id)) return bmp.get(id);
    const p2 = (async () => {
      const r = await get("blobs", id);
      if (!r) return null;
      const blob = new Blob([r.buf], { type: r.type });
      return decode(blob);
    })();
    bmp.set(id, p2);
    p2.catch(() => bmp.delete(id));
    return p2;
  }
  async function decode(blob) {
    if (self.createImageBitmap) {
      try {
        return await createImageBitmap(blob);
      } catch {
      }
    }
    const u = URL.createObjectURL(blob);
    try {
      const i = new Image();
      i.src = u;
      await i.decode();
      return i;
    } finally {
      setTimeout(() => URL.revokeObjectURL(u), 2e3);
    }
  }
  async function saveBlob(id, blob, w, h2) {
    await put2("blobs", id, { id, type: blob.type, buf: await blob.arrayBuffer(), w, h: h2, at: Date.now() });
    return id;
  }
  async function dropProject(id, docIds, keep2) {
    await del("projects", id);
    const used = new Set(keep2);
    for (const p2 of await all("projects")) for (const b2 of docIds(p2.doc)) used.add(b2);
    for (const k2 of await keys("blobs")) if (!used.has(k2)) {
      await del("blobs", k2);
      bmp.delete(k2);
    }
  }

  // src/render/sprite.js
  var MAX_SIDE = 4096;
  var svgCache = /* @__PURE__ */ new Map();
  var rasterURL = (id) => `raster/${id}.webp`;
  var setRasterURL = (f3) => rasterURL = f3;
  var loadImg = async (src) => {
    const i = new Image();
    i.decoding = "async";
    i.src = src;
    await i.decode();
    return i;
  };
  var svgOf = (a, px = 0) => {
    const s = wrap(a.w, a.h, [a.art()], a.bx, a.by);
    return px ? s.replace(/width="[^"]+" height="[^"]+"/, `width="${Math.round(px)}" height="${Math.round(px * a.h / a.w)}"`) : s;
  };
  var url = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  var cached = (k2, f3) => {
    if (!svgCache.has(k2)) {
      const p2 = f3();
      svgCache.set(k2, p2);
      p2.catch(() => svgCache.delete(k2));
      if (svgCache.size > 260) svgCache.delete(svgCache.keys().next().value);
    }
    return svgCache.get(k2);
  };
  var assetImage = (a, px, full = false) => a.src === "raster" ? cached(a.id, () => loadImg(rasterURL(a.id))).catch((e) => {
    if (full || small(a.id) === rasterURL(a.id)) throw Object.assign(new Error("picture not available: " + a.id), { name: "PictureError", cause: e });
    return loadImg(small(a.id));
  }) : (px = Math.min(2600, Math.ceil(Math.max(64, px) / 160) * 160), cached(a.id + "@" + px, () => loadImg(url(svgOf(a, px)))));
  var small = (id) => rasterURL(id);
  var setThumbURL = (f3) => small = f3;
  var cardThumbs = /* @__PURE__ */ new Map();
  var thumbURL = (a) => a.src === "raster" ? small(a.id) : a.src === "card" ? cardThumbs.get(V.g + a.id) || "" : url(svgOf(a));
  async function thumb(a) {
    if (a.src !== "card" || cardThumbs.has(V.g + a.id)) return thumbURL(a);
    const w = CARD_AR[a.make.tpl] >= 1 ? 260 : 190, p2 = a.make.art && asset(a.make.art), c2 = drawCard({ ...a.make, a: own(a.make.a), b: own(a.make.b), c: own(a.make.c) }, w, w / CARD_AR[a.make.tpl], p2 ? await assetImage(p2, w) : null);
    cardThumbs.set(V.g + a.id, c2.toDataURL("image/webp", 0.85));
    free(c2);
    return cardThumbs.get(V.g + a.id);
  }
  var contentAr = (i) => i.type === "image" ? i.crop ? i.ar * i.crop.w / i.crop.h : i.ar : i.type === "sticker" ? (asset(i.asset)?.w || 1) / (asset(i.asset)?.h || 1) : i.w / i.h;
  function fit(i) {
    if (i.type === "text") {
      const l = layout(i);
      i.w = l.w * i.size;
      i.h = l.h * i.size;
      return i;
    }
    if (i.type === "card") {
      i.h = i.w / CARD_AR[i.tpl];
      return i;
    }
    if (i.type === "shape") return i;
    const r = contentAr(i);
    if (i.frame === "polaroid") i.h = i.w * (0.88 / r + 0.06 + 0.21);
    else if (i.frame === "film") i.h = i.w * (0.84 / r + 0.06);
    else if (i.frame === "stamp") i.h = i.w * (0.86 / r + 0.14);
    else if (i.frame === "circle" || i.frame === "heart") i.h = i.frame === "heart" ? i.w * 0.94 : i.w;
    else i.h = i.w / r;
    return i;
  }
  var cover = (x, s, sw, sh2, sx, sy, dx, dy, dw, dh) => {
    const k2 = Math.max(dw / sw, dh / sh2), cw = dw / k2, ch = dh / k2;
    x.drawImage(s, sx + (sw - cw) / 2, sy + (sh2 - ch) / 2, cw, ch, dx, dy, dw, dh);
  };
  var TAPE = { gingham: "tape-gingham", kraft: "tape-kraft", floral: "tape-floral", dots: "tape-dots", stripes: "tape-stripes", gold: "tape-gold", kilim: "tape-kilim" };
  async function content(i, W3, H, full) {
    if (i.type === "text") {
      const c3 = drawText(i, W3 / layout(i).w);
      return c3;
    }
    if (i.type === "card") {
      const a = i.art && asset(i.art);
      return drawCard(i, W3, H, a && a.src !== "card" ? await assetImage(a, W3 * 0.8, full) : null);
    }
    const c2 = mk(W3, H), x = c2.getContext("2d");
    x.imageSmoothingQuality = "high";
    if (i.type === "shape") {
      x.drawImage(await cached("shape" + JSON.stringify([i.shape, i.color, i.pat, i.seed, Math.round(i.h / i.w * 1e3), Math.ceil(W3 / 200)]), () => loadImg(url(shapeSvg(i).replace(/width="[^"]+" height="[^"]+"/, `width="${Math.ceil(W3)}" height="${Math.ceil(H)}"`)))), 0, 0, W3, H);
      return c2;
    }
    let s, sw, sh2, sx = 0, sy = 0;
    if (i.type === "sticker") {
      const a = asset(i.asset);
      if (!a) return missing(c2, x);
      s = await assetImage(a, W3, full);
      sw = s.naturalWidth || s.width;
      sh2 = s.naturalHeight || s.height;
    } else {
      s = await image(i.img);
      if (!s) return missing(c2, x);
      sw = s.width;
      sh2 = s.height;
      if (i.crop) {
        sx = i.crop.x * sw;
        sy = i.crop.y * sh2;
        sw *= i.crop.w;
        sh2 *= i.crop.h;
      }
    }
    const f3 = i.frame || "none";
    x.save();
    if (i.flip) {
      x.translate(W3, 0);
      x.scale(-1, 1);
    }
    if (f3 === "none") x.drawImage(s, sx, sy, sw, sh2, 0, 0, W3, H);
    else if (f3 === "polaroid") {
      x.fillStyle = i.framec;
      x.fillRect(0, 0, W3, H);
      const m = W3 * 0.06, h2 = H - W3 * 0.27;
      x.fillStyle = "#d9dbe0";
      x.fillRect(m, m, W3 - 2 * m, h2);
      cover(x, s, sw, sh2, sx, sy, m, m, W3 - 2 * m, h2);
      x.strokeStyle = "rgba(0,0,0,.14)";
      x.lineWidth = Math.max(1, W3 * 4e-3);
      x.strokeRect(m, m, W3 - 2 * m, h2);
    } else if (f3 === "film") {
      x.fillStyle = "#17161c";
      x.fillRect(0, 0, W3, H);
      const m = W3 * 0.08;
      cover(x, s, sw, sh2, sx, sy, m, W3 * 0.03, W3 - 2 * m, H - W3 * 0.06);
      x.fillStyle = "#f4f2ea";
      const n = Math.max(3, Math.round(H / (W3 * 0.09)));
      for (let k2 = 0; k2 < n; k2++) for (const q of [W3 * 0.02, W3 * 0.94]) x.fillRect(q, (k2 + 0.28) * H / n, W3 * 0.04, H / n * 0.44);
    } else if (f3 === "stamp") {
      x.fillStyle = i.framec;
      x.fillRect(0, 0, W3, H);
      x.globalCompositeOperation = "destination-out";
      const r = W3 * 0.018, st = W3 * 0.058, a = Math.round(W3 / st), b2 = Math.round(H / st);
      for (let k2 = 0; k2 <= a; k2++) for (const y of [0, H]) {
        x.beginPath();
        x.arc(k2 * W3 / a, y, r, 0, 7);
        x.fill();
      }
      for (let k2 = 0; k2 <= b2; k2++) for (const z of [0, W3]) {
        x.beginPath();
        x.arc(z, k2 * H / b2, r, 0, 7);
        x.fill();
      }
      x.globalCompositeOperation = "source-over";
      const m = W3 * 0.07;
      cover(x, s, sw, sh2, sx, sy, m, m, W3 - 2 * m, H - 2 * m);
    } else {
      x.save();
      if (f3 === "torn") {
        x.fillStyle = "#fffdf8";
        x.fill(framePath("torn", W3, H, 11));
        const m = W3 * 0.022;
        x.translate(m, m);
        x.clip(framePath("torn", W3 - 2 * m, H - 2 * m, 5));
        cover(x, s, sw, sh2, sx, sy, 0, 0, W3 - 2 * m, H - 2 * m);
      } else {
        x.clip(framePath(f3, W3, H));
        cover(x, s, sw, sh2, sx, sy, 0, 0, W3, H);
      }
      x.restore();
    }
    x.restore();
    if (i.cap && f3 === "polaroid") {
      x.font = css("Playpen Sans Arabic", W3 * 0.085);
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillStyle = "#2a2d3c";
      x.direction = "rtl";
      x.fillText(i.cap, W3 / 2, H - W3 * 0.1, W3 * 0.88);
    }
    return c2;
  }
  function missing(c2, x) {
    x.fillStyle = "#e4e7ee";
    x.fillRect(0, 0, c2.width, c2.height);
    x.strokeStyle = "#98a2b6";
    x.lineWidth = 2;
    x.strokeRect(1, 1, c2.width - 2, c2.height - 2);
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(c2.width, c2.height);
    x.moveTo(c2.width, 0);
    x.lineTo(0, c2.height);
    x.stroke();
    return c2;
  }
  function finish(i, c2, ppc) {
    let f3 = i.fin;
    if (f3 === "auto") f3 = i.type === "image" ? "none" : i.type === "text" ? i.treat === "plain" || i.treat === "stamp" ? "none" : "paper" : i.type === "shape" || i.type === "card" ? "paper" : asset(i.asset)?.look === "paper" ? "paper" : "none";
    const W3 = c2.width, H = c2.height, s = Math.min(W3, H);
    if (f3 === "paper" || f3 === "vintage") texture(c2, (x) => {
      const k2 = Math.max(0.35, ppc / 118);
      x.scale(k2, k2);
      x.fillStyle = x.createPattern(grainTile(), "repeat");
      x.fillRect(0, 0, W3 / k2, H / k2);
    }, "multiply", Math.min(0.85, ppc / 90));
    if (f3 === "vintage") {
      texture(c2, (x) => {
        x.fillStyle = "#e9cf9c";
        x.fillRect(0, 0, W3, H);
      }, "multiply", 0.55);
      texture(c2, (x) => {
        x.fillStyle = "#5a4630";
        x.fillRect(0, 0, W3, H);
      }, "lighten", 0.35);
    }
    if (f3 === "print") texture(c2, (x) => {
      x.fillStyle = "#fff";
      x.fillRect(0, 0, W3, H);
      const p2 = Math.max(2.5, ppc * 0.055);
      x.fillStyle = "rgba(20,16,50,.42)";
      x.rotate(0.6);
      for (let a = 0; a < W3 + H; a += p2) for (let b2 = -H; b2 < W3 + H; b2 += p2) {
        x.beginPath();
        x.arc(a, b2, p2 * 0.24, 0, 7);
        x.fill();
      }
    });
    if (f3 === "gloss") texture(c2, (x) => {
      const g2 = x.createLinearGradient(0, 0, W3 * 0.7, H);
      g2.addColorStop(0, "rgba(255,255,255,.55)");
      g2.addColorStop(0.32, "rgba(255,255,255,.16)");
      g2.addColorStop(0.34, "rgba(255,255,255,0)");
      g2.addColorStop(0.62, "rgba(255,255,255,0)");
      g2.addColorStop(0.64, "rgba(255,255,255,.20)");
      g2.addColorStop(0.72, "rgba(255,255,255,0)");
      x.fillStyle = g2;
      x.fillRect(0, 0, W3, H);
    }, "source-over");
    if (f3 === "puffy") {
      const edge = (dx, dy, col, a) => {
        const t3 = mk(W3, H), x = t3.getContext("2d");
        x.fillStyle = col;
        x.fillRect(0, 0, W3, H);
        x.globalCompositeOperation = "destination-out";
        const q = s * 0.045;
        for (let k2 = 1; k2 <= 4; k2++) {
          x.globalAlpha = 0.55;
          x.drawImage(c2, dx * q * k2 * 0.5, dy * q * k2 * 0.5);
        }
        texture(c2, (y) => y.drawImage(t3, 0, 0), "source-over", a);
        free(t3);
      };
      edge(-1, -1, "#1a0f38", 0.5);
      edge(1, 1, "#ffffff", 0.72);
      texture(c2, (x) => {
        const g2 = x.createRadialGradient(W3 * 0.34, H * 0.26, 0, W3 * 0.34, H * 0.26, s * 0.5);
        g2.addColorStop(0, "rgba(255,255,255,.42)");
        g2.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g2;
        x.fillRect(0, 0, W3, H);
      }, "source-over");
    }
  }
  async function render(i, ppc, { print = false, bleed = 0, shadow: shadow2 = !print, max = MAX_SIDE, full = print } = {}) {
    const big = Math.max(i.w, i.h) * ppc;
    if (big > max) ppc *= max / big;
    const W3 = Math.max(2, Math.round(i.w * ppc)), H = Math.max(2, Math.round(i.h * ppc));
    let c2 = await content(i, W3, H, full);
    finish(i, c2, ppc);
    let ax = c2.width / 2, ay = c2.height / 2;
    if (i.tape && i.tape !== "none" && i.type !== "text" && i.type !== "shape") {
      const a = asset(TAPE[i.tape]), tw = Math.min(W3 * 0.46, H * 0.8), th = tw * a.h / a.w, up = Math.ceil(th * 0.62), o = mk(W3, H + up), x = o.getContext("2d");
      x.drawImage(c2, 0, up);
      const im = await assetImage(a, tw);
      x.save();
      x.translate(W3 / 2, up * 0.82);
      x.rotate(-0.05);
      x.globalAlpha = 0.93;
      x.drawImage(im, -tw / 2, -th / 2, tw, th);
      x.restore();
      free(c2);
      c2 = o;
      ay += up;
    }
    if (i.out > 0) {
      const r = i.out * ppc, p2 = Math.ceil(r) + 1, hard = i.type === "image" && (!i.frame || i.frame === "none") ? solid(c2) : null, o = dilate(hard || c2, r, i.outc, p2);
      hard && free(hard);
      o.getContext("2d").drawImage(c2, p2, p2);
      free(c2);
      c2 = o;
      ax += p2;
      ay += p2;
    }
    if (bleed > 0) {
      const r = bleed * ppc, p2 = Math.ceil(r) + 1, o = dilate(c2, r, i.out > 0 ? i.outc : null, p2);
      o.getContext("2d").drawImage(c2, p2, p2);
      free(c2);
      c2 = o;
      ax += p2;
      ay += p2;
    }
    if (shadow2 && i.sh > 0 && !(i.type === "text" && i.treat === "plain") && !(i.type === "text" && i.treat === "stamp")) {
      const u = ppc * Math.min(1, Math.max(0.35, Math.sqrt(i.w * i.h) / 7)), a = -i.rot * Math.PI / 180, b2 = 0.26 * u * (0.5 + i.sh), dx = 0.03 * u, dy = 0.13 * u * (0.4 + i.sh), p2 = Math.ceil(b2 * 2 + dy + 2), o = mk(c2.width + 2 * p2, c2.height + 2 * p2), x = o.getContext("2d");
      x.shadowColor = `rgba(22,14,44,${0.22 + 0.36 * i.sh})`;
      x.shadowBlur = b2;
      x.shadowOffsetX = dx * Math.cos(a) - dy * Math.sin(a);
      x.shadowOffsetY = dx * Math.sin(a) + dy * Math.cos(a);
      x.drawImage(c2, p2, p2);
      x.shadowColor = `rgba(22,14,44,${0.2 * i.sh + 0.1})`;
      x.shadowBlur = b2 * 0.25;
      x.shadowOffsetX *= 0.25;
      x.shadowOffsetY *= 0.25;
      x.drawImage(c2, p2, p2);
      free(c2);
      c2 = o;
      ax += p2;
      ay += p2;
    }
    return { canvas: c2, ax, ay, ppc };
  }
  function solid(c2) {
    const o = mk(c2.width, c2.height), x = o.getContext("2d"), s = c2.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c2.width, c2.height), d = s.data;
    for (let k2 = 3; k2 < d.length; k2 += 4) d[k2] = Math.max(0, Math.min(255, (d[k2] - 70) * 3));
    x.putImageData(s, 0, 0);
    return o;
  }
  var lookKey = (i) => {
    const { x, y, op, lock, group, id, hidden, pw, role, name, base, fs, hand, cutok, apart, was, ...r } = i;
    r.rot = Math.round(i.rot / 12);
    return JSON.stringify(r);
  };
  async function sourcePPC(i) {
    if (i.type === "image") {
      const s = await image(i.img);
      if (!s) return 0;
      return (i.crop ? i.crop.w : 1) * s.width / (i.w * (i.frame === "polaroid" ? 0.88 : 1));
    }
    if (i.type === "sticker") {
      const a = asset(i.asset);
      if (a?.src === "raster") return a.w / i.w;
    }
    return Infinity;
  }

  // src/render/board.js
  var BG_META = { paper: ["ورق فني", "Art paper"], cork: ["فلين", "Cork"], kraft: ["كرافت", "Kraft"], linen: ["كتان", "Linen"], grid: ["مربعات", "Grid"], ruled: ["دفتر", "Notebook"], dots: ["منقط", "Dotted"], gingham: ["كاروهات", "Gingham"], news: ["جريدة", "Newsprint"], clouds: ["غيوم ناعمة", "Soft clouds"], velvet: ["مخمل", "Velvet"], wood: ["خشب", "Wood"], chalk: ["سبورة", "Chalkboard"], plain: ["لون سادة", "Plain"] };
  var T4 = 1024;
  var TCM = 12;
  var tiles = /* @__PURE__ */ new Map();
  var wrapDot = (x, a, b2, r) => {
    for (const i of [0, -T4, T4]) for (const j of [0, -T4, T4]) if (a + i > -r && a + i < T4 + r && b2 + j > -r && b2 + j < T4 + r) {
      x.beginPath();
      x.arc(a + i, b2 + j, r, 0, 7);
      x.fill();
    }
  };
  var mix = (h2, k2, t3) => {
    const f3 = (s) => [1, 3, 5].map((n) => parseInt(s.slice(n, n + 2), 16)), a = f3(h2), b2 = f3(k2);
    return `rgb(${a.map((v, n) => Math.round(v + (b2[n] - v) * t3)).join(",")})`;
  };
  function tile(kind, col) {
    const key2 = kind + col;
    if (tiles.has(key2)) return tiles.get(key2);
    const c2 = mk(T4, T4), x = c2.getContext("2d"), r = rng(kind.length * 77 + 3);
    x.fillStyle = col;
    x.fillRect(0, 0, T4, T4);
    const d = "#000000", w = "#ffffff";
    if (kind === "cork") {
      for (let i = 0; i < 5200; i++) {
        x.fillStyle = [mix(col, "#5a3312", 0.55), mix(col, "#f7d9a4", 0.6), mix(col, "#8a5526", 0.5), mix(col, "#3d200a", 0.6)][i % 4];
        x.globalAlpha = 0.16 + r() * 0.36;
        wrapDot(x, r() * T4, r() * T4, 1.5 + r() ** 3 * 11);
      }
    }
    if (kind === "kraft") {
      x.lineWidth = 1.1;
      for (let i = 0; i < 3400; i++) {
        x.strokeStyle = i % 2 ? mix(col, "#4a2a0d", 0.7) : mix(col, w, 0.7);
        x.globalAlpha = 0.13 + r() * 0.16;
        const a = r() * T4, b2 = r() * T4, q = r() * 6.28, l = 5 + r() * 18;
        x.beginPath();
        x.moveTo(a, b2);
        x.lineTo(a + Math.cos(q) * l, b2 + Math.sin(q) * l);
        x.stroke();
      }
    }
    if (kind === "linen" || kind === "velvet") {
      for (let i = 0; i < T4; i += 4) {
        x.globalAlpha = 0.05 + r() * (kind === "linen" ? 0.1 : 0.05);
        x.fillStyle = r() > 0.5 ? d : w;
        x.fillRect(i, 0, 2, T4);
        x.globalAlpha = 0.05 + r() * (kind === "linen" ? 0.1 : 0.05);
        x.fillStyle = r() > 0.5 ? d : w;
        x.fillRect(0, i, T4, 2);
      }
    }
    if (kind === "wood") {
      for (let p2 = 0; p2 < 4; p2++) {
        const y0 = p2 * 256;
        x.globalAlpha = 0.12;
        x.fillStyle = p2 % 2 ? d : w;
        x.fillRect(0, y0, T4, 256);
        for (let i = 0; i < 46; i++) {
          x.globalAlpha = 0.07 + r() * 0.13;
          x.strokeStyle = mix(col, "#2b1405", 0.8);
          x.lineWidth = 0.8 + r() * 2.4;
          const y = y0 + r() * 256, k2 = r() * 6;
          x.beginPath();
          for (let a = 0; a <= T4; a += 32) x.lineTo(a, y + Math.sin(a / T4 * 6.283 * (1 + i % 3) + k2) * 4);
          x.stroke();
        }
        x.globalAlpha = 0.5;
        x.fillStyle = mix(col, "#1b0c02", 0.85);
        x.fillRect(0, y0, T4, 3);
      }
    }
    if (kind === "chalk") {
      for (let i = 0; i < 60; i++) {
        x.globalAlpha = 0.012 + r() * 0.02;
        x.fillStyle = w;
        wrapDot(x, r() * T4, r() * T4, 60 + r() * 150);
      }
    }
    if (kind === "news") {
      x.fillStyle = "#4a4744";
      const cw = T4 / 4;
      for (let q = 0; q < 4; q++) {
        let y = 14;
        while (y < T4 - 12) {
          if (r() < 0.06 && y < T4 - 90) {
            x.globalAlpha = 0.3;
            x.fillRect(q * cw + 14, y, cw * (0.45 + r() * 0.4), 12);
            y += 26;
            continue;
          }
          if (r() < 0.012 && y < T4 - 170) {
            x.globalAlpha = 0.13;
            x.fillRect(q * cw + 14, y, cw - 28, 120);
            y += 134;
            continue;
          }
          let a = q * cw + 14;
          const end = q * cw + cw - 14 - (r() < 0.1 ? r() * 90 : 0);
          x.globalAlpha = 0.24;
          while (a < end) {
            const l = Math.min(end - a, 6 + r() * 26);
            x.fillRect(a, y, l, 4);
            a += l + 5;
          }
          y += 10;
        }
      }
    }
    if (kind === "clouds") {
      for (let i = 0; i < 46; i++) {
        const a = r() * T4, b2 = r() * T4, q = 110 + r() * 210;
        for (const u of [0, -T4, T4]) for (const v of [0, -T4, T4]) {
          const g2 = x.createRadialGradient(a + u, b2 + v, 0, a + u, b2 + v, q), k2 = i % 3 ? "255,255,255" : i % 2 ? "255,196,222" : "190,214,255";
          g2.addColorStop(0, `rgba(${k2},.34)`);
          g2.addColorStop(1, `rgba(${k2},0)`);
          x.fillStyle = g2;
          x.fillRect(0, 0, T4, T4);
        }
      }
    }
    if (kind === "grid") {
      x.strokeStyle = mix(col, "#3a6ea8", 0.5);
      x.lineWidth = 1.6;
      x.globalAlpha = 0.55;
      for (let i = 0; i < 24; i++) {
        const p2 = i * T4 / 24 + 1;
        x.beginPath();
        x.moveTo(p2, 0);
        x.lineTo(p2, T4);
        x.moveTo(0, p2);
        x.lineTo(T4, p2);
        x.stroke();
      }
    }
    if (kind === "ruled") {
      x.strokeStyle = mix(col, "#3a6ea8", 0.55);
      x.lineWidth = 2;
      x.globalAlpha = 0.6;
      for (let i = 0; i < 15; i++) {
        const p2 = i * T4 / 15 + 2;
        x.beginPath();
        x.moveTo(0, p2);
        x.lineTo(T4, p2);
        x.stroke();
      }
    }
    if (kind === "dots") {
      x.fillStyle = mix(col, "#26304a", 0.45);
      x.globalAlpha = 0.6;
      for (let a = 0; a < 24; a++) for (let b2 = 0; b2 < 24; b2++) {
        x.beginPath();
        x.arc((a + 0.5) * T4 / 24, (b2 + 0.5) * T4 / 24, 2.7, 0, 7);
        x.fill();
      }
    }
    if (kind === "gingham") {
      x.fillStyle = "#ffffff";
      x.globalAlpha = 0.42;
      const s = T4 / 16;
      for (let i = 0; i < 16; i += 2) {
        x.fillRect(i * s, 0, s, T4);
        x.fillRect(0, i * s, T4, s);
      }
    }
    x.globalAlpha = kind === "clouds" ? 0.25 : 0.55;
    x.globalCompositeOperation = "multiply";
    x.fillStyle = x.createPattern(grainTile(), "repeat");
    x.fillRect(0, 0, T4, T4);
    tiles.set(key2, c2);
    if (tiles.size > 6) {
      const k2 = tiles.keys().next().value;
      tiles.delete(k2);
    }
    return c2;
  }
  function drawBg(x, bg, wcm, hcm, ppc) {
    const c2 = tile(bg.kind, bg.color), k2 = TCM * ppc / T4;
    x.save();
    x.imageSmoothingQuality = "high";
    for (let a = 0; a * TCM < wcm; a++) for (let b2 = 0; b2 * TCM < hcm; b2++) x.drawImage(c2, Math.floor(a * T4 * k2), Math.floor(b2 * T4 * k2), Math.ceil(T4 * k2) + 1, Math.ceil(T4 * k2) + 1);
    if (bg.kind !== "plain") {
      const W3 = wcm * ppc, H = hcm * ppc, g2 = x.createRadialGradient(W3 / 2, H * 0.42, Math.min(W3, H) * 0.3, W3 / 2, H / 2, Math.hypot(W3, H) * 0.62);
      g2.addColorStop(0, "rgba(255,255,255,.05)");
      g2.addColorStop(1, `rgba(20,10,40,${bg.kind === "velvet" || bg.kind === "chalk" ? 0.4 : 0.13})`);
      x.fillStyle = g2;
      x.fillRect(0, 0, W3, H);
    }
    x.restore();
  }
  async function drawBoard(x, doc, ppc, { bg = true, ox = 0, oy = 0, vw, vh, onItem, full = false } = {}) {
    x.save();
    x.translate(-ox, -oy);
    if (bg) drawBg(x, doc.bg, doc.board.w, doc.board.h, ppc);
    let n = 0;
    for (const i of doc.items) {
      n++;
      if (i.hidden) continue;
      const R2 = (Math.hypot(i.w, i.h) / 2 + 2) * ppc, cx = i.x * ppc, cy = i.y * ppc;
      if (vw && (cx + R2 < ox || cx - R2 > ox + vw || cy + R2 < oy || cy - R2 > oy + vh)) continue;
      const s = await render(i, ppc, { full });
      const k2 = ppc / s.ppc;
      x.save();
      x.globalAlpha = i.op;
      x.translate(cx, cy);
      x.rotate(i.rot * Math.PI / 180);
      x.imageSmoothingQuality = "high";
      x.drawImage(s.canvas, -s.ax * k2, -s.ay * k2, s.canvas.width * k2, s.canvas.height * k2);
      x.restore();
      free(s.canvas);
      onItem?.(n, doc.items.length);
    }
    x.restore();
  }

  // src/core/model.js
  var VERSION = 2;
  var uid2 = (p2 = "i") => p2 + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  var PRESETS = [
    // id, ar, en, w cm, h cm, export px (null = 300 dpi of the physical size), physical?
    ["a4", "A4", "A4", 21, 29.7, null, true],
    ["a3", "A3", "A3", 29.7, 42, null, true],
    ["p3040", "لوح 30×40", "30×40 cm", 30, 40, null, true],
    ["p5070", "لوح 50×70", "50×70 cm", 50, 70, null, true],
    ["wall", "خلفية موبايل", "Phone wallpaper", 13, 28.17, [1290, 2796], false],
    ["story", "ستوري 9:16", "Story 9:16", 13.5, 24, [1080, 1920], false],
    ["sq", "مربع 1:1", "Square 1:1", 21, 21, [2160, 2160], false],
    ["p45", "بوست 4:5", "Post 4:5", 20, 25, [2160, 2700], false],
    ["desk", "شاشة 16:9", "Desktop 16:9", 32, 18, [3840, 2160], false]
  ];
  var BGS = ["paper", "cork", "kraft", "linen", "grid", "ruled", "dots", "gingham", "news", "clouds", "velvet", "wood", "chalk", "plain"];
  var num2 = (v, a, b2, d) => {
    v = Number(v);
    return Number.isFinite(v) ? Math.min(b2, Math.max(a, v)) : d;
  };
  var str = (v, n, d = "") => typeof v === "string" ? v.slice(0, n) : d;
  var hex = (v, d) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : d;
  var one = (v, list, d) => list.includes(v) ? v : d;
  var idOk = (v) => typeof v === "string" && /^[\w-]{1,64}$/.test(v);
  var newDoc = (o = {}) => sanitize({ v: VERSION, id: uid2("p"), name: "لوحة 2027", board: { w: 21, h: 29.7, preset: "a4" }, bg: { kind: "paper", color: "#fffaf0" }, items: [], goals: { word: "", list: [] }, created: Date.now(), updated: Date.now(), ...o });
  var FRAMES = ["none", "polaroid", "round", "circle", "torn", "stamp", "arch", "heart", "film"];
  var TAPES = ["none", "gingham", "kraft", "floral", "dots", "stripes", "gold", "kilim"];
  var FINISHES = ["auto", "none", "paper", "gloss", "puffy", "print", "vintage"];
  var TEXT_FX = ["none", "soft", "hard", "glow", "echo"];
  var CARDS = ["ticket", "playlist", "cover", "day", "saving", "boarding", "note", "list", "invite", "booth", "postcard", "pin", "sign", "scarf"];
  var SHAPES = ["torn", "rect", "circle", "scallop", "arch", "tag", "heart"];
  var PATTERNS = ["none", "dots", "stripes", "gingham", "grid", "ruled", "news"];
  function sanitizeItem(r) {
    if (!r || typeof r !== "object") return null;
    const type = one(r.type, ["sticker", "image", "text", "shape", "card"], null);
    if (!type) return null;
    const i = { id: idOk(r.id) ? r.id : uid2(), type, x: num2(r.x, -500, 1e3, 5), y: num2(r.y, -500, 1e3, 5), w: num2(r.w, 0.3, 400, 5), h: num2(r.h, 0.1, 400, 5), rot: num2(r.rot, -1e5, 1e5, 0) % 360, op: num2(r.op, 0.05, 1, 1), flip: !!r.flip, lock: !!r.lock, group: idOk(r.group) ? r.group : "", out: num2(r.out, 0, 1, 0), outc: hex(r.outc, "#ffffff"), sh: num2(r.sh, 0, 1, 0.5), role: one(r.role, ["", "decor"], ""), fin: one(r.fin, FINISHES, "auto") };
    if (r.pw) i.pw = num2(r.pw, 0.5, 200, 0) || void 0;
    if (r.hidden) i.hidden = true;
    if (r.cutok) i.cutok = true;
    if (typeof r.name === "string" && r.name.trim()) i.name = r.name.trim().slice(0, 60);
    if (type === "sticker") {
      if (!idOk(r.asset)) return null;
      i.asset = r.asset;
    }
    if (type === "image") {
      if (!idOk(r.img)) return null;
      i.img = r.img;
      if (idOk(r.orig)) i.orig = r.orig;
      if (idOk(r.mask)) i.mask = r.mask;
      if (FRAMES.includes(r.was)) i.was = r.was;
      i.crop = r.crop && typeof r.crop === "object" ? { x: num2(r.crop.x, 0, 0.98, 0), y: num2(r.crop.y, 0, 0.98, 0), w: num2(r.crop.w, 0.02, 1, 1), h: num2(r.crop.h, 0.02, 1, 1) } : null;
      i.ar = num2(r.ar, 0.02, 50, 1);
    }
    if (type === "image" || type === "sticker") {
      i.frame = one(r.frame, FRAMES, "none");
      i.framec = hex(r.framec, "#fdfdfb");
      i.tape = one(r.tape, TAPES, "none");
      i.cap = str(r.cap, 60);
    }
    if (type === "text") Object.assign(i, { text: str(r.text, 600, "نص"), font: str(r.font, 40, "Lalezar"), size: num2(r.size, 0.15, 60, 1.6), ink: hex(r.ink, "#1d2238"), paper: hex(r.paper, "#fffdf8"), treat: str(r.treat, 20, "plain"), align: one(r.align, ["center", "start", "end"], "center"), lh: num2(r.lh, 0.8, 2.5, 1.25), wrap: num2(r.wrap, 0, 400, 0), digits: one(r.digits, ["keep", "latin", "arabic"], "keep"), seed: num2(r.seed, 0, 1e6, 1) | 0, ls: num2(r.ls, -0.05, 1, 0), sw: num2(r.sw, 0, 0.3, 0), sc: hex(r.sc, "#ffffff"), fx: one(r.fx, TEXT_FX, "none"), fc: hex(r.fc, "#1d2238"), cv: num2(r.cv, -100, 100, 0) }, r.base ? { base: num2(r.base, 0.15, 60, 1.6) } : {}, r.fs ? { fs: num2(r.fs, 0.15, 60, 1.6) } : {}, r.hand ? { hand: true } : {}, r.apart ? { apart: true } : {});
    if (type === "card") Object.assign(i, { tpl: one(r.tpl, CARDS, "ticket"), a: str(r.a, 80), b: str(r.b, 80), c: str(r.c, 160), n: num2(r.n, 0, 100, 0), art: idOk(r.art) ? r.art : "", ink: hex(r.ink, "#2b1b2e"), paper: hex(r.paper, "#fbf3ec"), acc: hex(r.acc, "#9b2347") });
    if (type === "shape") Object.assign(i, { shape: one(r.shape, SHAPES, "torn"), color: hex(r.color, "#f59ab8"), pat: one(r.pat, PATTERNS, "none"), seed: num2(r.seed, 0, 1e6, 1) | 0 });
    return i;
  }
  function sanitize(r) {
    if (!r || typeof r !== "object" || !r.board || !Array.isArray(r.items)) throw new Error("bad-doc");
    if (Number(r.v) > VERSION) throw new Error("newer-version");
    const g2 = r.goals && typeof r.goals === "object" ? r.goals : {};
    return {
      v: VERSION,
      id: idOk(r.id) ? r.id : uid2("p"),
      name: str(r.name, 80, "لوحة") || "لوحة",
      board: { w: num2(r.board.w, 3, 200, 21), h: num2(r.board.h, 3, 200, 29.7), preset: str(r.board.preset, 12, "custom") },
      bg: { kind: one(r.bg?.kind, BGS, "paper"), color: hex(r.bg?.color, "#fffaf0") },
      real: r.real && typeof r.real === "object" ? { w: num2(r.real.w, 5, 300, 50), h: num2(r.real.h, 5, 300, 70) } : null,
      items: r.items.slice(0, 600).map(sanitizeItem).filter(Boolean),
      goals: { word: str(g2.word, 40), list: (Array.isArray(g2.list) ? g2.list : []).slice(0, 3).map((q) => ({ t: str(q?.t, 120), step: str(q?.step, 160), date: /^\d{4}-\d\d-\d\d$/.test(q?.date) ? q.date : "" })) },
      areas: (Array.isArray(r.areas) ? r.areas : []).filter((x) => typeof x === "string").slice(0, 12),
      style: str(r.style, 20),
      created: num2(r.created, 0, 1e14, Date.now()),
      updated: num2(r.updated, 0, 1e14, Date.now())
    };
  }
  var presetOf = (doc) => PRESETS.find((p2) => p2[0] === doc.board.preset);
  var isPhysical = (doc) => {
    const p2 = presetOf(doc);
    return !p2 || p2[6];
  };
  var blobIds = (doc) => [...new Set(doc.items.flatMap((i) => i.type === "image" ? [i.img, i.orig, i.mask] : []).filter(Boolean))];
  var aabb = (w, h2, deg) => {
    const a = deg * Math.PI / 180, c2 = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    return [w * c2 + h2 * s, w * s + h2 * c2];
  };
  var History = class {
    constructor(limit = 120) {
      this.limit = limit;
      this.reset("{}");
    }
    reset(s) {
      this.stack = [s];
      this.i = 0;
    }
    push(s) {
      if (s === this.stack[this.i]) return false;
      this.stack.length = this.i + 1;
      this.stack.push(s);
      if (this.stack.length > this.limit) this.stack.shift();
      this.i = this.stack.length - 1;
      return true;
    }
    undo() {
      return this.i > 0 ? this.stack[--this.i] : null;
    }
    redo() {
      return this.i < this.stack.length - 1 ? this.stack[++this.i] : null;
    }
    get canUndo() {
      return this.i > 0;
    }
    get canRedo() {
      return this.i < this.stack.length - 1;
    }
  };

  // src/ui/stage.js
  var U = 20;
  var DPR = () => Math.min(2.5, self.devicePixelRatio || 1);
  var clamp = (v, a, b2) => Math.min(b2, Math.max(a, v));
  var nameOf = (i) => i.name ? i.name : i.type === "card" ? (i.a || i.b || t("بطاقة", "Card")).slice(0, 40) : i.type === "sticker" ? t(asset(i.asset)?.ar, asset(i.asset)?.en) || i.asset : i.type === "text" ? i.text.replace(/\n/g, " ").slice(0, 40) : i.type === "image" ? i.cap || t("صورتي", "My photo") : t("ورقة ملونة", "Coloured paper");
  var Stage = class {
    constructor(host2, hooks) {
      this.host = host2;
      this.k = hooks;
      this.nodes = /* @__PURE__ */ new Map();
      this.sel = /* @__PURE__ */ new Set();
      this.v = { x: 0, y: 0, z: 1 };
      this.pts = /* @__PURE__ */ new Map();
      this.queue = /* @__PURE__ */ new Map();
      this.busy = 0;
      this.snap = true;
      this.multi = false;
      this.stats = { frames: [] };
      this.bg = h("canvas", { class: "bg" });
      this.items = h("div", { class: "items" });
      this.board = h("div", { class: "board" }, this.bg, this.items);
      this.world = h("div", { class: "world" }, this.board);
      this.box = h("div", { class: "selbox", hidden: true }, ["nw", "ne", "sw", "se"].map((c2) => h("i", { class: "hd " + c2, "data-h": c2 })), h("i", { class: "hd rot", "data-h": "rot" }, icon("rotate", 18)));
      this.gx = h("div", { class: "guide gx", hidden: true });
      this.gy = h("div", { class: "guide gy", hidden: true });
      this.mq = h("div", { class: "marq", hidden: true });
      host2.append(this.world, this.gx, this.gy, this.mq, this.box);
      const on = (e, f3, o) => host2.addEventListener(e, f3, o);
      on("pointerdown", (e) => this.down(e));
      on("pointermove", (e) => this.move(e));
      on("pointerup", (e) => this.up(e));
      on("pointercancel", (e) => this.cancel(e));
      on("wheel", (e) => this.wheel(e), { passive: false });
      on("dblclick", () => this.sel.size === 1 && this.k.edit());
      on("contextmenu", (e) => e.preventDefault());
      this.items.addEventListener("focusin", (e) => {
        const id = e.target.dataset?.id;
        if (id && !this.g && !this.sel.has(id) && e.target.matches(":focus-visible")) this.select([id]);
      });
      new ResizeObserver(() => {
        if (this.doc && host2.clientWidth) {
          this.auto ? this.fitView() : this.apply();
        }
      }).observe(host2);
    }
    setDoc(doc) {
      const re = !this.doc || this.doc.id !== doc.id || this.doc.board.w !== doc.board.w || this.doc.board.h !== doc.board.h;
      this.doc = doc;
      for (const id of [...this.sel]) if (!doc.items.some((i) => i.id === id)) this.sel.delete(id);
      this.board.style.width = doc.board.w * U + "px";
      this.board.style.height = doc.board.h * U + "px";
      if (re) this.fitView();
      this.paintBg();
      this.sync();
      this.drawSel();
    }
    paintBg() {
      const b2 = this.doc.board, key2 = JSON.stringify([this.doc.bg, b2.w, b2.h]);
      if (key2 === this.bgKey) return;
      this.bgKey = key2;
      const p2 = Math.min(60, 1500 / Math.max(b2.w, b2.h));
      this.bg.width = Math.round(b2.w * p2);
      this.bg.height = Math.round(b2.h * p2);
      drawBg(this.bg.getContext("2d"), this.doc.bg, b2.w, b2.h, p2);
    }
    /* ---- view ---- */
    fitView() {
      const { clientWidth: W3, clientHeight: H0 } = this.host, H = H0 - (H0 > 260 ? 62 : 0), b2 = this.doc.board, m = Math.min(26, W3 * 0.045), z = Math.min((W3 - 2 * m) / (b2.w * U), (H - 2 * m) / (b2.h * U));
      this.v = { z, x: (W3 - b2.w * U * z) / 2, y: Math.max((H - b2.h * U * z) / 2, W3 < 700 && (H - b2.h * U * z) / 2 > 26 ? Math.min(58, H - b2.h * U * z) : 0) };
      this.auto = true;
      this.host.parentElement.classList.toggle("flat", (H - b2.h * U * z) / 2 > 26 && W3 < 700);
      this.apply();
    }
    apply() {
      const { x, y, z } = this.v;
      this.world.style.transform = `translate(${x}px,${y}px) scale(${z})`;
      this.host.style.setProperty("--cm", U * z + "px");
      this.host.style.setProperty("--ox", x + "px");
      this.host.style.setProperty("--oy", y + "px");
      this.drawSel();
      clearTimeout(this.rz);
      this.rz = setTimeout(() => this.sync(), 180);
      this.k.view?.(z);
    }
    zoomAt(px, py, k2) {
      const z = clamp(this.v.z * k2, 0.08, 8), q = z / this.v.z;
      this.v = { z, x: px - (px - this.v.x) * q, y: py - (py - this.v.y) * q };
      this.auto = false;
      this.apply();
    }
    toCm(px, py) {
      return [(px - this.v.x) / (U * this.v.z), (py - this.v.y) / (U * this.v.z)];
    }
    center() {
      const c2 = this.toCm(this.host.clientWidth / 2, this.host.clientHeight / 2), b2 = this.doc.board;
      return [clamp(c2[0], b2.w * 0.1, b2.w * 0.9), clamp(c2[1], b2.h * 0.1, b2.h * 0.9)];
    }
    wheel(e) {
      e.preventDefault();
      const r = this.host.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) this.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01));
      else {
        this.v.x -= e.shiftKey ? e.deltaY : e.deltaX;
        this.v.y -= e.shiftKey ? 0 : e.deltaY;
        this.auto = false;
        this.apply();
      }
    }
    /* ---- items ---- */
    res() {
      const p2 = U * this.v.z * DPR();
      return clamp(2 ** (Math.ceil(Math.log2(p2) * 2) / 2), 6, 150);
    }
    sync(only) {
      const seen = /* @__PURE__ */ new Set(), res = this.res();
      this.doc.items.forEach((i, z) => {
        seen.add(i.id);
        if (only && !only.has(i.id)) return;
        let n = this.nodes.get(i.id);
        if (!n) {
          const el = h("div", { class: "it", role: "button", tabindex: "0", "data-id": i.id });
          this.items.append(el);
          n = { el, key: "", w: 1 };
          this.nodes.set(i.id, n);
        }
        this.pose(i, n);
        n.el.style.zIndex = z + 1;
        n.el.style.opacity = i.op;
        n.el.style.display = i.hidden ? "none" : "";
        n.el.setAttribute("aria-label", nameOf(i));
        const key2 = lookKey(i) + "@" + res;
        if (n.key !== key2 && n.want !== key2) {
          n.want = key2;
          this.queue.set(i.id, key2);
        }
      });
      if (!only) {
        for (const [id, n] of this.nodes) if (!seen.has(id)) {
          n.el.remove();
          free(n.cv);
          this.nodes.delete(id);
          this.queue.delete(id);
        }
      }
      if (!only) {
        const ord = this.doc.items.map((i) => this.nodes.get(i.id).el);
        ord.forEach((e, n) => {
          if (this.items.children[n] !== e) this.items.insertBefore(e, this.items.children[n] || null);
        });
      }
      this.pump();
    }
    pose(i, n = this.nodes.get(i.id)) {
      if (n) n.el.style.transform = `translate(${i.x * U}px,${i.y * U}px) rotate(${i.rot}deg) scale(${n.w > 1 || n.cv ? i.w / n.w : 1})`;
    }
    pump() {
      while (this.busy < 2 && this.queue.size) {
        const [id, key2] = this.queue.entries().next().value;
        this.queue.delete(id);
        const i = this.doc.items.find((q) => q.id === id), n = this.nodes.get(id);
        if (!i || !n) continue;
        this.busy++;
        const w = i.w, res = +key2.slice(key2.lastIndexOf("@") + 1);
        render({ ...i }, res, { max: 1800 }).then((s) => {
          if (n.want !== key2 || !n.el.isConnected) return free(s.canvas);
          const k2 = U / s.ppc, c2 = s.canvas;
          c2.style.cssText = `left:${-s.ax * k2}px;top:${-s.ay * k2}px;width:${c2.width * k2}px;height:${c2.height * k2}px`;
          const old = n.cv;
          n.el.replaceChildren(c2);
          free(old);
          n.cv = c2;
          n.w = w;
          n.key = key2;
          const m = 56 / Math.max(c2.width, c2.height), q = mk(c2.width * m, c2.height * m);
          q.getContext("2d").drawImage(c2, 0, 0, q.width, q.height);
          n.hit = { d: q.getContext("2d").getImageData(0, 0, q.width, q.height).data, w: q.width, h: q.height, k: s.ppc * m, ax: s.ax * m, ay: s.ay * m };
          const cur = this.doc.items.find((z) => z.id === id);
          if (cur) this.pose(cur, n);
        }).catch((e) => {
          console.error("render", e);
          n.want = "";
        }).finally(() => {
          this.busy--;
          this.pump();
          if (!this.busy && !this.queue.size) this.idle?.forEach((f3) => f3()), this.idle = null;
        });
      }
    }
    whenIdle() {
      return !this.busy && !this.queue.size ? Promise.resolve() : new Promise((r) => (this.idle ||= []).push(r));
    }
    /** is this item painted at the point? soft: its box is enough */
    touches(i, px, py, pad = 0, soft = false) {
      const [x, y] = this.toCm(px, py), n = this.nodes.get(i.id);
      if (!n) return false;
      const a = -i.rot * Math.PI / 180, dx = x - i.x, dy = y - i.y, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a), g2 = pad / (U * this.v.z);
      if (Math.abs(lx) > i.w / 2 + i.out + g2 || Math.abs(ly) > i.h / 2 + i.out + g2 + (i.tape && i.tape !== "none" ? 1 : 0)) return false;
      if (soft || !n.hit || Math.min(i.w, i.h) * U * this.v.z < 34) return true;
      const s = n.w / i.w, m = n.hit, u = Math.round(m.ax + lx * s * m.k), v = Math.round(m.ay + ly * s * m.k);
      for (let b2 = -1; b2 <= 1; b2++) for (let c2 = -1; c2 <= 1; c2++) if ((m.d[((v + b2) * m.w + u + c2) * 4 + 3] || 0) > 110) return true;
      return false;
    }
    /** topmost painted item at a point; a selected item stays under the finger even when something covers it */
    hit(px, py, pad = 0) {
      const L3 = this.doc.items, on = L3.filter((i) => this.sel.has(i.id) && !i.hidden);
      if (this.sel.size && !this.multi) {
        for (const i of on) if (this.touches(i, px, py, 0, true) && this.pinned) return i;
      }
      for (let q = L3.length - 1; q >= 0; q--) if (!L3[q].hidden && this.touches(L3[q], px, py, pad)) return L3[q];
      return null;
    }
    /** everything at a point, top first; hidden items included so they can be found again */
    stack(px, py) {
      return [...this.doc.items].reverse().filter((i) => this.touches(i, px, py, 4, i.hidden || i.type === "text"));
    }
    /* ---- selection ---- */
    selected() {
      return this.doc.items.filter((i) => this.sel.has(i.id));
    }
    /** pinned: chosen from a list, so dragging moves it even though another piece lies on top */
    select(ids, quiet, pinned = false) {
      this.pinned = pinned;
      const all2 = new Set(ids);
      for (const i of this.doc.items) if (i.group && all2.has(i.id)) {
        for (const j of this.doc.items) if (j.group === i.group) all2.add(j.id);
      }
      this.sel = all2;
      for (const [id, n] of this.nodes) n.el.setAttribute("aria-pressed", String(all2.has(id)));
      this.drawSel();
      if (!quiet) this.k.select();
    }
    bounds(list = this.selected()) {
      if (!list.length) return null;
      if (list.length === 1) {
        const i = list[0];
        return { x: i.x, y: i.y, w: i.w + 2 * i.out, h: i.h + 2 * i.out, rot: i.rot };
      }
      let a = 1e9, b2 = 1e9, c2 = -1e9, d = -1e9;
      for (const i of list) {
        const [w, q] = aabb(i.w, i.h, i.rot);
        a = Math.min(a, i.x - w / 2);
        c2 = Math.max(c2, i.x + w / 2);
        b2 = Math.min(b2, i.y - q / 2);
        d = Math.max(d, i.y + q / 2);
      }
      return { x: (a + c2) / 2, y: (b2 + d) / 2, w: c2 - a, h: d - b2, rot: 0 };
    }
    drawSel() {
      const s = this.doc ? this.selected() : [], b2 = this.bounds(s);
      this.box.hidden = !b2;
      if (!b2) return;
      const k2 = U * this.v.z, w = Math.max(b2.w * k2, 26), q = Math.max(b2.h * k2, 26);
      this.box.style.cssText = `width:${w}px;height:${q}px;transform:translate(${b2.x * k2 + this.v.x - w / 2}px,${b2.y * k2 + this.v.y - q / 2}px) rotate(${b2.rot + (this.g?.spin || 0)}deg)`;
      this.box.classList.toggle("locked", s.every((i) => i.lock));
      this.box.classList.toggle("tiny", Math.min(w, q) < 70);
      this.box.classList.toggle("low", b2.y * k2 + this.v.y + q / 2 > this.host.clientHeight - 64);
    }
    /** the part of the board on screen, cm */
    view() {
      const [x0, y0] = this.toCm(0, 0), [x1, y1] = this.toCm(this.host.clientWidth, this.host.clientHeight), B = this.doc.board;
      return { x0: Math.max(0, x0), y0: Math.max(0, y0), x1: Math.min(B.w, x1), y1: Math.min(B.h, y1) };
    }
    /** is a screen point inside the frame of these pieces? pad in px */
    inside(list, px, py, pad = 0) {
      const c2 = this.bounds(list);
      if (!c2) return false;
      const [u, v] = this.toCm(px, py), q = -c2.rot * Math.PI / 180, dx = u - c2.x, dy = v - c2.y, g2 = pad / (U * this.v.z);
      return Math.abs(dx * Math.cos(q) - dy * Math.sin(q)) < c2.w / 2 + g2 && Math.abs(dx * Math.sin(q) + dy * Math.cos(q)) < c2.h / 2 + g2;
    }
    /* ---- gestures ---- */
    snapState() {
      return this.selected().filter((i) => !i.lock).map((i) => ({ i, s: { x: i.x, y: i.y, w: i.w, h: i.h, rot: i.rot, size: i.size, wrap: i.wrap } }));
    }
    begin(type, extra) {
      const st = this.snapState(), b2 = this.bounds();
      this.g = { type, st, b: b2, t0: performance.now(), ...extra };
      this.last = 0;
    }
    down(e) {
      if (e.button === 2) return;
      this.host.focus({ preventScroll: true });
      const r = this.host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      try {
        this.host.setPointerCapture(e.pointerId);
      } catch {
      }
      this.pts.set(e.pointerId, { x, y, sx: x, sy: y });
      if (e.cancelable) e.preventDefault();
      if (this.pts.size === 2) {
        const [a, b2] = [...this.pts.values()];
        if (this.g) this.revert();
        if (this.held?.size) {
          const L3 = this.doc.items.filter((i2) => this.held.has(i2.id));
          if (L3.length && !this.selected().some((i2) => this.held.has(i2.id)) && [[a.sx, a.sy], [b2.x, b2.y], [(a.sx + b2.x) / 2, (a.sy + b2.y) / 2]].some(([x2, y2]) => this.inside(L3, x2, y2, 14))) this.select([...this.held], true);
        }
        const onSel = this.sel.size && this.selected().some((i2) => !i2.lock) && [a, b2, { x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2 }].some((p2) => {
          const c2 = this.bounds(), [u, v] = this.toCm(p2.x, p2.y), q = -c2.rot * Math.PI / 180, dx = u - c2.x, dy = v - c2.y;
          return Math.abs(dx * Math.cos(q) - dy * Math.sin(q)) < c2.w / 2 && Math.abs(dx * Math.sin(q) + dy * Math.cos(q)) < c2.h / 2;
        });
        this.begin(onSel ? "pinch" : "zoom", { d: Math.hypot(a.x - b2.x, a.y - b2.y) || 1, a: Math.atan2(b2.y - a.y, b2.x - a.x), mx: (a.x + b2.x) / 2, my: (a.y + b2.y) / 2, v0: { ...this.v } });
        return;
      }
      if (this.pts.size > 2) return;
      const hd = e.target.closest?.("[data-h]")?.dataset.h;
      if (hd && this.selected().some((i2) => !i2.lock)) {
        const b2 = this.bounds(), k2 = U * this.v.z, cx = b2.x * k2 + this.v.x, cy = b2.y * k2 + this.v.y;
        return this.begin(hd === "rot" ? "rotate" : "scale", { cx, cy, r0: Math.hypot(x - cx, y - cy) || 1, a0: Math.atan2(y - cy, x - cx) });
      }
      this.tap = { x, y };
      this.held = new Set(this.sel);
      clearTimeout(this.lp);
      this.lp = setTimeout(() => {
        if (this.g && !this.g.moved && this.pts.size === 1 && this.stack(x, y).length > 1) {
          this.revert();
          this.pts.clear();
          this.k.under?.(x, y, true);
        }
      }, 520);
      const i = this.hit(x, y, e.pointerType === "touch" ? 6 : 0), add2 = e.shiftKey || this.multi;
      if (i) {
        const was = this.sel.has(i.id);
        if (add2) {
          const s = new Set(this.sel);
          was ? s.delete(i.id) : s.add(i.id);
          this.select(s);
          this.begin("tap");
          if (!was && !i.lock) this.g.type = "move";
          return;
        }
        const own2 = !was && this.sel.size && !i.group ? this.selected() : null;
        if (own2?.length && own2.every((q) => !q.lock && this.doc.items.indexOf(q) > this.doc.items.indexOf(i)) && this.inside(own2, x, y)) {
          this.begin("move", { v0: { ...this.v }, x, y, was: true, swap: i.id });
          return;
        }
        if (!was) this.select([i.id]);
        this.begin(i.lock ? this.auto ? "tap" : "pan" : "move", { v0: { ...this.v }, x, y, was });
        return;
      }
      if (e.pointerType === "mouse" || this.multi) this.begin("marquee", { x, y, base: add2 ? new Set(this.sel) : /* @__PURE__ */ new Set() });
      else this.begin("pan", { v0: { ...this.v }, x, y });
    }
    move(e) {
      const p2 = this.pts.get(e.pointerId);
      if (!p2) {
        return;
      }
      const r = this.host.getBoundingClientRect();
      p2.x = e.clientX - r.left;
      p2.y = e.clientY - r.top;
      if (!this.raf) this.raf = requestAnimationFrame(() => {
        this.raf = 0;
        this.step(e);
      });
    }
    step(e) {
      const g2 = this.g;
      if (!g2) return;
      const T6 = performance.now(), k2 = U * this.v.z, P3 = [...this.pts.values()], p2 = P3[0];
      if (!p2) return;
      const dx = p2.x - p2.sx, dy = p2.y - p2.sy;
      if (!g2.moved && !["pinch", "zoom"].includes(g2.type)) {
        if (Math.hypot(dx, dy) < 5) return;
        g2.moved = true;
        clearTimeout(this.lp);
        this.host.classList.add("drag");
      }
      if (g2.type === "move") {
        let ax = dx / k2, ay = dy / k2;
        this.guides(null);
        if (this.snap && !e.altKey && g2.b) {
          const s = this.snapTo(g2.b.x + ax, g2.b.y + ay, g2.b, 7 / k2);
          ax += s.dx;
          ay += s.dy;
          this.guides(s);
        }
        for (const { i, s } of g2.st) {
          i.x = s.x + ax;
          i.y = s.y + ay;
          this.pose(i);
        }
      } else if (g2.type === "scale") this.xform(clamp(Math.hypot(p2.x - g2.cx, p2.y - g2.cy) / g2.r0, 0.05, 20), 0, 0, 0);
      else if (g2.type === "rotate") {
        let a = (Math.atan2(p2.y - g2.cy, p2.x - g2.cx) - g2.a0) * 180 / Math.PI;
        const base = g2.b.rot + a, near = Math.round(base / 45) * 45;
        if (e.shiftKey) a = Math.round(base / 15) * 15 - g2.b.rot;
        else if (Math.abs(base - near) < 3) a = near - g2.b.rot;
        this.xform(1, a, 0, 0);
      } else if (g2.type === "pinch" && P3[1]) {
        g2.moved = true;
        const q = P3[1], d = Math.hypot(q.x - p2.x, q.y - p2.y), a = Math.atan2(q.y - p2.y, q.x - p2.x);
        this.xform(clamp(d / g2.d, 0.05, 20), (a - g2.a) * 180 / Math.PI, ((p2.x + q.x) / 2 - g2.mx) / k2, ((p2.y + q.y) / 2 - g2.my) / k2);
      } else if (g2.type === "zoom" && P3[1]) {
        g2.moved = true;
        const q = P3[1], z = clamp(g2.v0.z * Math.hypot(q.x - p2.x, q.y - p2.y) / g2.d, 0.08, 8), s = z / g2.v0.z, mx = (p2.x + q.x) / 2, my = (p2.y + q.y) / 2;
        this.v = { z, x: mx - (g2.mx - g2.v0.x) * s, y: my - (g2.my - g2.v0.y) * s };
        this.auto = false;
        this.apply();
      } else if (g2.type === "pan") {
        this.v = { ...this.v, x: g2.v0.x + dx, y: g2.v0.y + dy };
        this.auto = false;
        this.apply();
      } else if (g2.type === "marquee") {
        const a = Math.min(g2.x, p2.x), b2 = Math.min(g2.y, p2.y), w = Math.abs(p2.x - g2.x), q = Math.abs(p2.y - g2.y);
        this.mq.hidden = false;
        this.mq.style.cssText = `transform:translate(${a}px,${b2}px);width:${w}px;height:${q}px`;
        const [x0, y0] = this.toCm(a, b2), [x1, y1] = this.toCm(a + w, b2 + q);
        this.select([...g2.base, ...this.doc.items.filter((i) => !i.lock && !i.hidden && i.x > x0 && i.x < x1 && i.y > y0 && i.y < y1).map((i) => i.id)], true);
      }
      this.drawSel();
      if (this.last) this.stats.frames.push(T6 - this.last);
      this.last = T6;
      if (this.stats.frames.length > 2e3) this.stats.frames.shift();
    }
    /** scale k, rotate a (deg), then move (dx, dy) cm: applied to the whole selection around its centre */
    xform(k2, a, dx, dy) {
      const g2 = this.g, q = a * Math.PI / 180, c2 = Math.cos(q), s = Math.sin(q), lo = Math.max(...g2.st.map(({ s: s2 }) => 0.6 / Math.max(s2.w, s2.h))), hi = Math.min(...g2.st.map(({ s: s2 }) => 260 / Math.max(s2.w, s2.h)));
      k2 = clamp(k2, lo, hi);
      if (g2.st.length > 1) g2.spin = a;
      for (const { i, s: o } of g2.st) {
        const ux = (o.x - g2.b.x) * k2, uy = (o.y - g2.b.y) * k2;
        i.x = g2.b.x + ux * c2 - uy * s + dx;
        i.y = g2.b.y + ux * s + uy * c2 + dy;
        i.w = o.w * k2;
        i.h = o.h * k2;
        if (o.size) {
          i.size = o.size * k2;
          if (o.wrap) i.wrap = o.wrap * k2;
        }
        i.rot = ((o.rot + a) % 360 + 540) % 360 - 180;
        this.pose(i);
      }
    }
    snapTo(x, y, b2, tol) {
      const [w, q] = aabb(b2.w, b2.h, b2.rot), B = this.doc.board, ids = this.sel, xs = [0, B.w / 2, B.w], ys = [0, B.h / 2, B.h];
      for (const i of this.doc.items) if (!ids.has(i.id) && !i.hidden) {
        xs.push(i.x);
        ys.push(i.y);
      }
      const best = (c3, half, L3) => {
        let r = null;
        for (const l of L3) for (const o of [0, -half, half]) {
          const d = l - (c3 + o);
          if (Math.abs(d) < tol && (!r || Math.abs(d) < Math.abs(r.d))) r = { d, l };
        }
        return r;
      }, a = best(x, w / 2, xs), c2 = best(y, q / 2, ys);
      return { dx: a?.d || 0, dy: c2?.d || 0, gx: a?.l, gy: c2?.l };
    }
    guides(s) {
      const k2 = U * this.v.z;
      this.gx.hidden = s?.gx == null;
      this.gy.hidden = s?.gy == null;
      if (s?.gx != null) this.gx.style.transform = `translateX(${s.gx * k2 + this.v.x}px)`;
      if (s?.gy != null) this.gy.style.transform = `translateY(${s.gy * k2 + this.v.y}px)`;
    }
    revert() {
      const g2 = this.g;
      if (!g2) return;
      for (const { i, s } of g2.st || []) {
        Object.assign(i, s);
        this.pose(i);
      }
      if (g2.v0 && ["pan", "zoom"].includes(g2.type)) {
        this.v = g2.v0;
        this.apply();
      }
      this.end();
    }
    end() {
      this.g = null;
      this.guides(null);
      this.mq.hidden = true;
      this.host.classList.remove("drag");
      this.drawSel();
    }
    cancel(e) {
      clearTimeout(this.lp);
      this.pts.delete(e.pointerId);
      this.revert();
      this.pts.clear();
    }
    up(e) {
      clearTimeout(this.lp);
      if (!this.pts.has(e.pointerId)) return;
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
        this.step(e);
      }
      const g2 = this.g;
      this.pts.delete(e.pointerId);
      if (!g2) return;
      const mv = g2.moved && ["move", "scale", "rotate", "pinch"].includes(g2.type) && g2.st.length;
      if (["pan", "marquee"].includes(g2.type) && !g2.moved && !this.multi) this.select([]);
      if (g2.type === "marquee" && g2.moved) this.k.select();
      if (g2.type === "zoom" && this.pts.size) return;
      this.end();
      if (g2.swap && !g2.moved) {
        this.pts.clear();
        return this.select([g2.swap]);
      }
      if (mv) {
        for (const { i } of g2.st) fit(i);
        this.k.commit();
      } else if (g2.type === "move" && g2.was && !g2.moved && e.pointerType === "touch") this.k.tapSelected?.();
      if (this.pts.size) this.pts.clear();
    }
  };

  // src/core/quality.js
  var SHARP = 300;
  var OKAY = 150;
  var CM = 2.54;
  var pxOf = (i) => i.type === "sticker" && asset(i.asset)?.src === "raster" ? asset(i.asset).w / (i.frame === "polaroid" ? 1 / 0.88 : 1) : 0;
  var cmAt = (px, dpi) => px / dpi * CM;
  var dpiOf = (i) => {
    const p2 = pxOf(i);
    return p2 ? Math.round(p2 / i.w * CM) : null;
  };
  var need = (doc) => {
    const q = presetOf(doc);
    return isPhysical(doc) ? OKAY / CM : q?.[5] ? 0.7 * q[5][0] / doc.board.w : OKAY / CM;
  };
  var widest = (a, doc) => a?.src === "raster" ? a.w / need(doc) : Infinity;

  // src/library/compose.js
  var STYLES = [
    { id: "editorial", ar: "تصوير مجلات", en: "Editorial", mode: "mag", bg: ["plain", "#e9e4e6"], fam: { photo: 3, ink: 2, card: 1.6, real: 0.7, paper: 0 }, shapes: [["#8a2f43", "none"], ["#d9c7c4", "none"], ["#2b1b2e", "none"]], shape: "rect", frames: ["none", "none", "arch", "none"], tapes: ["none"], out: 0, tilt: 0, title: ["plain", "El Messiri", "#8a2f43", ""], treats: ["plain"], y27: [], decor: ["eucalyptus"], recolor: [["#2b1b2e", "#ffffff"]], card: ["#2b1b2e", "#ffffff", "#8a2f43"] },
    { id: "coquette", ar: "كوكيت وردي", en: "Coquette", mode: "collage", bg: ["gingham", "#f6dbe0"], fam: { photo: 3, ink: 2, card: 1.5, real: 1.4, paper: 0 }, shapes: [["#fffaf7", "none"], ["#e9a9b8", "dots"], ["#f7dde2", "none"]], shape: "scallop", frames: ["polaroid", "arch", "heart", "polaroid"], tapes: ["floral", "none", "none", "gingham"], out: 0.13, tilt: 6, title: ["plain", "Aref Ruqaa", "#a8325a", ""], fx: { sw: 0.07, sc: "#fffaf7", fx: "soft", fc: "#a8325a" }, treats: ["label", "torn", "ticket"], y27: ["y27-balloon"], decor: ["r-satin-bow", "bow-satin", "r-pearls", "heart-doily", "lace", "jasmine", "bow-gingham"], recolor: [["#a8325a", "#fff4f3"], ["#fffaf7", "#c2577a"], ["#7a2a48", "#f7d5dc"]], card: ["#5a2338", "#fdecec", "#c2577a"] },
    { id: "clean", ar: "هادئ ونظيف", en: "Clean girl", mode: "mosaic", bg: ["linen", "#f0eeea"], fam: { photo: 3, ink: 2, card: 1.4, real: 0.9, paper: 0 }, shapes: [["#d9ddd0", "none"], ["#e8d5c8", "none"], ["#c9d6d8", "none"], ["#fbf9f5", "none"]], shape: "rect", frames: ["none"], tapes: ["none"], out: 0, tilt: 0, title: ["plain", "Mirza", "#3b443c", ""], treats: ["plain"], y27: [], decor: ["eucalyptus"], recolor: [["#3b443c", "#ffffff"]], card: ["#3b443c", "#fbf9f5", "#8a9a80"] },
    { id: "luxury", ar: "فخامة هادئة", en: "Quiet luxury", mode: "gallery", bg: ["velvet", "#2a1a22"], fam: { photo: 3, ink: 1.5, card: 1.8, real: 2, paper: 0 }, shapes: [["#c9a45c", "none"], ["#efe2cf", "none"], ["#b98f63", "none"]], shape: "arch", frames: ["arch", "none", "none", "none"], tapes: ["none"], out: 0, tilt: 0, title: ["plain", "Katibeh", "#ecd29a", ""], treats: ["plain"], y27: ["r-y27-foil"], decor: ["r-pearls", "r-lantern"], recolor: [["#ecd29a", "#2a1a22"]], card: ["#f3e3c0", "#3a1d28", "#d2a955"] },
    { id: "film", ar: "فلم قديم", en: "Vintage film", mode: "collage", bg: ["paper", "#e6d7bd"], fam: { photo: 3, ink: 2, card: 1.8, real: 1.2, paper: 0 }, shapes: [["#b4642d", "none"], ["#f4ead2", "none"], ["#3f5a56", "none"], ["#d6a549", "none"]], shape: "rect", frames: ["film", "polaroid", "stamp", "polaroid"], tapes: ["kraft", "none", "none", "none"], out: 0.09, outc: "#fbf3e2", tilt: 5, title: ["plain", "Rakkas", "#a3431f", ""], fx: { fx: "hard", fc: "#e9c987" }, treats: ["torn", "label", "strip", "ticket"], y27: ["y27-stamp"], decor: ["postmark", "stamp-palm", "waxseal", "r-rose", "film-strip", "book-page"], fin: "vintage", recolor: [["#5b2d14", "#f4ead2"], ["#f4ead2", "#3f5a56"], ["#f4ead2", "#a3431f"]], card: ["#4a2c1a", "#f6ecd4", "#a3431f"] },
    { id: "scrapbook", ar: "سكراب بوك", en: "Paper scrapbook", mode: "pinned", bg: ["kraft", "#cfae82"], fam: { photo: 2, ink: 1.2, card: 1.6, real: 1, paper: 2 }, shapes: [["#fffaf0", "ruled"], ["#e8cf72", "none"], ["#cfdde0", "grid"]], frames: ["polaroid", "polaroid", "torn", "stamp"], tapes: ["none", "gingham", "stripes", "kraft"], out: 0.13, tilt: 6, title: ["torn", "Lalezar", "#3b2a22", "#fffaf0"], treats: ["sticky", "torn", "kraft", "dymo"], y27: ["r-y27-blocks", "cal-jan"], decor: ["r-pushpins", "torn-ruled", "paperclip", "tag-kraft", "button-trio", "fern", "clothespin"], recolor: [["#3b2a22", "#e8cf72"], ["#3b2a22", "#f3cdd3"], ["#5b2d14", "#d9b28c"], ["#ffffff", "#3f6f78"]], card: ["#3b2a22", "#fbf3e2", "#b4642d"] },
    { id: "pastel", ar: "باستيل حالم", en: "Pastel", mode: "collage", bg: ["clouds", "#d8d0ec"], fam: { photo: 2, ink: 2, card: 1.4, real: 1, paper: 0.8 }, shapes: [["#fffdf8", "none"], ["#bfe0d4", "none"], ["#f7e3a8", "none"], ["#bcd9ee", "none"]], shape: "circle", frames: ["circle", "round", "polaroid", "arch"], tapes: ["none", "dots", "none", "floral"], out: 0.15, tilt: 6, title: ["plain", "Lemonada", "#5a3f8f", ""], fx: { sw: 0.09, sc: "#ffffff", fx: "soft", fc: "#5a3f8f" }, treats: ["bubble", "marker", "torn"], y27: ["y27-balloon"], decor: ["cloud", "butterfly-blue", "sparkles", "r-moon-cloud", "daisy", "scallop-label"], recolor: [["#5a3f8f", "#fffdf8"], ["#2f4a73", "#d5ecf7"], ["#8a2f52", "#fbdfe8"]], card: ["#33284a", "#fbf9ff", "#8a6fb8"] },
    { id: "academia", ar: "أكاديميا داكنة", en: "Dark academia", mode: "collage", bg: ["wood", "#4b3424"], fam: { photo: 3, ink: 2, card: 1.8, real: 1.2, paper: 0 }, shapes: [["#efe2c6", "news"], ["#33483d", "none"], ["#6b2430", "none"], ["#e2cfa6", "none"]], shape: "rect", frames: ["stamp", "torn", "polaroid", "none"], tapes: ["none", "kraft", "none", "none"], out: 0.09, outc: "#f2e6cb", tilt: 5, title: ["label", "Katibeh", "#4a2c1a", "#efe2c6"], treats: ["torn", "label", "kraft"], y27: ["y27-varsity"], decor: ["book-page", "waxseal", "fern", "label-vintage", "postmark", "r-key", "r-books"], fin: "vintage", recolor: [["#4a2c1a", "#efe2c6"], ["#efe2c6", "#33483d"], ["#efe2c6", "#6b2430"]], card: ["#33241a", "#efe2c6", "#6b2430"] },
    { id: "collage", ar: "كولاج جريء", en: "Bold collage", mode: "type", bg: ["plain", "#e6b93f"], fam: { photo: 3, ink: 2, card: 1.4, real: 1.2, paper: 0 }, shapes: [["#b8293d", "none"], ["#241a2c", "none"], ["#fffaf0", "dots"]], shape: "rect", frames: ["none", "circle", "none"], tapes: ["none"], out: 0.19, tilt: 5, title: ["plain", "Rakkas", "#241a2c", ""], treats: ["strip", "dymo", "strip"], y27: ["y27-magazine"], decor: ["burst", "arrow-brush", "squiggle", "scribble-circle", "torn-news"], fin: "print", recolor: [["#fffaf0", "#241a2c"], ["#fffaf0", "#b8293d"], ["#241a2c", "#fffaf0"]], card: ["#241a2c", "#fffaf0", "#b8293d"] }
  ];
  var OLD_STYLE = { magazine: "collage", kraft: "film", minimal: "clean", bold: "collage", cork: "scrapbook", luxe: "luxury", student: "academia" };
  var styleOf = (id) => STYLES.find((s) => s.id === (OLD_STYLE[id] || id)) || STYLES[0];
  var shuffle = (a, r) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  var turn = (lists) => {
    const o = [], seen = /* @__PURE__ */ new Set();
    for (let k2 = 0; lists.some((l) => l[k2]); k2++) for (const l of lists) if (l[k2] && !seen.has(l[k2])) {
      seen.add(l[k2]);
      o.push(l[k2]);
    }
    return o;
  };
  var mkItem = (o) => fit(sanitizeItem({ id: uid2(), w: 5, h: 5, sh: 0.5, ...o }));
  var stickerItem = (id, o = {}) => {
    const a = asset(id), dec2 = ["decor", "tape", "paper", "doodle"].includes(a.cat);
    if (a.src === "card") {
      const { out, fin, frame, tape, outc, ...q } = o;
      return mkItem({ type: "card", ...a.make, a: own(a.make.a), b: own(a.make.b), c: own(a.make.c), sh: 0.45, ...q });
    }
    return mkItem({ type: "sticker", asset: id, role: dec2 ? "decor" : "", sh: a.cat === "doodle" ? 0.2 : 0.5, ...o });
  };
  var phraseItem = (p2, o = {}) => mkItem({ type: "text", text: own(p2.text), font: p2.font, ink: p2.ink, paper: p2.paper, treat: p2.treat, size: 1.4, seed: p2.id.length * 7 + p2.text.length, sh: 0.4, ...o });
  function place(i, cx, cy, bw, bh, rot = 0) {
    fit(i);
    const [aw, ah] = aabb(i.w, i.h, rot), k2 = Math.min(bw / aw, bh / ah);
    i.w *= k2;
    i.h *= k2;
    if (i.size) i.size *= k2;
    i.x = cx;
    i.y = cy;
    i.rot = rot;
    return i;
  }
  for (const s of STYLES) {
    s.y27 = s.y27.filter(asset);
    s.decor = s.decor.filter(asset);
    s.st = s.id;
  }
  var DEC2 = /* @__PURE__ */ new Set(["decor", "tape", "doodle", "paper", "habit", "date"]);
  var isPic = (a) => a.kind2 === "pic" || a.cat === "scene";
  var PHRASE_AREA = { concert: "party", singer: "party", birthday: "party", party: "party", project: "business", cafe: "business", content: "business", freelance: "business", office: "business", engagement: "wedding", apartment: "home", villa: "home", paris: "travel", istanbul: "travel", dubai: "travel", beach: "travel", graduation: "study", reading: "study", medicine: "study", makeup: "beauty", gym: "health", savings: "money", gold: "money" };
  var serves = (id, goal) => {
    const C2 = conceptsOf(id);
    let v = C2.get(goal) || 0;
    for (const [r, k2] of Object.entries(CONCEPTS[goal]?.[3] || {})) v = Math.max(v, (C2.get(r) || 0) * k2 * 0.85);
    return v;
  };
  var FILL2 = ["i-flowers", "i-coffee", "i-camera", "i-polaroids", "i-books", "i-lamp", "i-tea", "r-candle", "r-coffee", "r-tulips", "r-succulent", "i-perfume", "r-sunglasses", "i-window"];
  function pools(areas, style, r, lang = "ar") {
    const S7 = styleOf(style), A7 = (areas.length ? areas : ["concert", "car", "project"]).map((x) => AREA_ALIAS[x] || x).filter((x) => CONCEPTS[x]), score = (a, g2) => {
      const v = serves(a.id, g2), f3 = S7.fam[a.look] ?? 0;
      return v < 0.33 || !f3 ? 0 : v * 2 + f3 * 0.7 + (a.st.includes(S7.id) ? 0.9 : 0) + r() * 0.7;
    };
    const pick = (test) => A7.map((g2) => {
      const l = ASSETS.filter((a) => !DEC2.has(a.cat) && !FIGURES.has(a.id) && test(a)).map((a) => [score(a, g2), a]).filter((q) => q[0] > 0).sort((x, y) => y[0] - x[0]), o = [], seen = {};
      while (l.length) {
        let n = l.findIndex(([, a2]) => (seen[a2.look] || 0) <= Math.min(...Object.values({ x: 9, ...Object.fromEntries([...new Set(l.map((q) => q[1].look))].map((k2) => [k2, seen[k2] || 0])) })));
        if (n < 0) n = 0;
        const [, a] = l.splice(n, 1)[0];
        seen[a.look] = (seen[a.look] || 0) + (a.look === "photo" ? 0.28 : S7.fam[a.look] >= 2 ? 0.7 : 1);
        o.push(a.id);
      }
      return o;
    });
    const twin = /* @__PURE__ */ new Set(), once = (id) => {
      const k0 = id.replace(/^(r|i|p|c)-/, ""), k2 = { stethoscope: "stetho", shopping: "bags", rings: "ring", cup: "coffee", gift2: "gift", sneaker: "shoe", palette: "paints", house: "villa", "heart-balloon": "balloons", piggy: "coins", jar: "coins", suitcase2: "suitcase", plane: "airplane", istikan: "tea", candle: "candle" }[k0] || k0;
      if (twin.has(k2)) return false;
      twin.add(k2);
      return true;
    };
    const pics = turn(pick(isPic)), cards = turn(pick((a) => a.src === "card")).filter(once), drawn = cards.slice(0, 2).map((c2) => asset(c2).make.art).filter(Boolean).forEach(once), goals2 = turn(pick((a) => a.src !== "card" && !isPic(a))).filter(once), P22 = A7.map((x) => PHRASE_AREA[x] || x);
    const have = /* @__PURE__ */ new Set([...goals2, ...cards]), calm = shuffle(FILL2.filter((x) => asset(x) && !have.has(x) && (S7.fam[asset(x).look] ?? 0) > 0), r);
    for (const x of calm) if (goals2.length < 9 && once(x)) goals2.push(x);
    const ph = turn(P22.map((x) => shuffle(PHRASES.filter((p2) => p2.lang === lang && p2.areas.includes(x)), r))), gen = shuffle(PHRASES.filter((p2) => p2.lang === lang && !p2.areas.length), r);
    return { S: S7, goals: goals2, cards, pics, scenes: pics, phrases: turn([ph, gen]), decor: shuffle(S7.decor, r) };
  }
  function honest(items, board, P3) {
    const doc = { board }, spare = [.../* @__PURE__ */ new Set([...P3.goals, ...P3.cards, ...FILL2])].filter((id) => asset(id).look !== "photo" && widest(asset(id), doc) > board.w * 0.4 && !items.some((q) => q.asset === id || q.art && q.art === id));
    return items.map((i) => {
      const a = i.type === "sticker" && asset(i.asset), m = a ? widest(a, doc) : Infinity;
      if (i.w <= m) return i;
      const k2 = m / i.w, id = k2 < 0.6 && spare.shift();
      if (!id) {
        i.w = m;
        fit(i);
        return i;
      }
      return place(stickerItem(id, asset(id).src === "card" ? { ink: P3.S.card[0], paper: P3.S.card[1], acc: P3.S.card[2] } : { out: i.out || 0.08 }), i.x, i.y, i.w, i.h, 0);
    });
  }
  var compose = (o) => honest(arrange(o), { preset: "custom", ...o.board }, pools(o.areas || [], o.style || "editorial", rng((o.seed || 1) * 7919 + 11), o.lang || "ar"));
  function arrange({ areas = [], style = "editorial", board, word: word3 = "", lang = "ar", seed = 1, photos: photos2 = [] }) {
    const r = rng(seed * 7919 + 11), P3 = pools(areas, style, r, lang), { S: S7 } = P3, W3 = board.w, H = board.h, u = Math.sqrt(W3 * H) / 24.97, items = [], ar = W3 / H, j = (v) => (r() - 0.5) * 2 * v, out = S7.out * u;
    const pics = [...P3.pics], cset = [...P3.cards], card2 = (id, o = {}) => stickerItem(id, { ink: S7.card[0], paper: S7.card[1], acc: S7.card[2], ...o });
    const pic = (n, extra = {}) => {
      const f3 = S7.frames[n % S7.frames.length], t3 = S7.tapes[n % S7.tapes.length], o = { frame: f3, tape: t3, out: f3 === "none" && S7.outpic ? S7.outpic * u : f3 === "round" || f3 === "arch" || f3 === "circle" || f3 === "heart" ? S7.mode === "gallery" ? 0 : out : 0, fin: S7.fin === "vintage" ? "vintage" : "auto", ...extra };
      if (photos2[n]) return mkItem({ type: "image", img: photos2[n].id, ar: photos2[n].w / photos2[n].h, ...o });
      const id = pics.shift();
      if (id) return stickerItem(id, asset(id).look === "photo" && asset(id).grp !== "astra" ? { ...o, frame: "none", tape: "none", out: 0, fin: "auto" } : o);
      const k3 = n % 2 === 0 || n < 2 ? cset.shift() : null;
      return k3 ? card2(k3) : stk(next() || "eucalyptus");
    };
    const stk = (id, o = {}) => asset(id).src === "card" ? card2(id) : stickerItem(id, { out: asset(id).cat === "scene" ? 0 : out, outc: S7.outc || "#ffffff", fin: S7.fin === "print" && asset(id).look !== "real" ? "print" : "auto", ...o });
    let tn = 0;
    const say = (p2, o = {}) => {
      const t3 = S7.treats[tn % S7.treats.length], [ink, paper] = S7.recolor ? S7.recolor[tn % S7.recolor.length] : [p2.ink, p2.paper];
      tn++;
      const mk1 = t3 === "marker" && !["#ffe08a", "#fbd3de", "#a5dcc4", "#ffd9e6", "#cdeefb"].includes(paper);
      return phraseItem(p2, { treat: t3, ink: t3 === "marker" ? "#1d2238" : ink, paper: mk1 ? "#ffe08a" : paper, ...S7.mode === "gallery" ? { font: S7.title[1] } : {}, ...o });
    };
    const sh2 = (n, x, y, w, h2, rot = 0) => {
      const [c2, pat2] = S7.shapes[n % S7.shapes.length];
      items.push(mkItem({ type: "shape", shape: S7.shape && n % 2 ? S7.shape : S7.mode === "gallery" ? S7.shape : S7.shape === "rect" ? "rect" : "torn", color: c2, pat: pat2, x, y, w, h: h2, rot, sh: 0.35, seed: seed * 10 + n, role: "decor" }));
    };
    const T6 = lang === "ar" ? word3 || { editorial: "سنتي 2027", coquette: "أحلامي الحلوة", clean: "سنة أهدأ", luxury: "سنة تليق بي", film: "حكاية سنتي", scrapbook: "خطة 2027", pastel: "أحلم وأوصل", academia: "فصل جديد", collage: "هاي سنتي" }[S7.id] : word3 || { editorial: "My 2027", coquette: "my sweet year", clean: "a calmer year", luxury: "a golden year", film: "the story of my year", scrapbook: "the 2027 plan", pastel: "dream it, do it", academia: "a new chapter", collage: "THIS IS MY YEAR" }[S7.id];
    const EN = { editorial: "Playfair Display", coquette: "Dancing Script", clean: "Cormorant Garamond", luxury: "Playfair Display", film: "Abril Fatface", scrapbook: "Special Elite", pastel: "Pacifico", academia: "Playfair Display", collage: "Bebas Neue" }, title = (o = {}) => mkItem({ type: "text", text: T6, treat: S7.title[0], font: lang === "ar" ? S7.title[1] : EN[S7.id], ink: S7.title[2] || "#1d2238", paper: S7.title[3] || "#fffdf8", size: 2.6 * u, seed: seed + 4, sh: 0.55, ...S7.fx || {}, ...o });
    const gset = [...P3.goals];
    let gn = 0;
    const next = () => ++gn % 5 === 0 && cset.length ? cset.shift() : gset.shift() || cset.shift(), nextPh = () => P3.phrases.shift(), dc = () => P3.decor.shift();
    const rect = (x, y, w, h2, col, pat2 = "none") => mkItem({ type: "shape", shape: "rect", color: col, pat: pat2, x, y, w, h: h2, sh: 0, seed: 3, role: "decor" });
    if (S7.mode === "mag") {
      const pf = { cover: 0, playlist: 1, invite: 2, day: 3 };
      cset.sort((a, b2) => (pf[asset(a).make.tpl] ?? 9) - (pf[asset(b2).make.tpl] ?? 9));
      const tight = pics[0] && widest(asset(pics[0]), { board: { preset: "custom", ...board } }) < W3 * 0.45, wide2 = ar > 1.05, X = (a) => a * W3, Y = (b2) => b2 * H, [c0, c1, c2] = S7.shapes.map((q2) => q2[0]), put3 = (i, x, y, w, h2, rot = 0) => i && items.push(place(i, X(x), Y(y), X(w), Y(h2), rot)), T1 = (o) => title({ sh: 0, ...o }), big = photos2.length || pics.length && !tight, hero = () => photos2.length || !tight ? pic(0, { frame: "none" }) : cset.length ? (() => {
        const c3 = cset.shift(), art = asset(c3).make.art, at = gset.indexOf(art);
        if (at >= 0) gset.splice(at, 1);
        return card2(c3);
      })() : pic(0, { frame: "none" });
      if (wide2) {
        items.push(rect(X(0.2), Y(0.5), X(0.36), Y(1.02), c0));
        put3(hero(), 0.21, 0.55, 0.3, 0.78);
        put3(T1({ ink: "#ffffff" }), 0.2, 0.11, 0.33, 0.17);
        items.push(rect(X(0.545), Y(0.25), X(0.25), Y(0.44), c1));
        put3(stk(next()), 0.545, 0.25, 0.2, 0.38);
        put3(stk(next()), 0.8, 0.25, 0.2, 0.4);
        put3(pic(1, { frame: "arch" }), 0.51, 0.73, 0.2, 0.42);
        put3(stk(next()), 0.71, 0.74, 0.19, 0.4);
        items.push(rect(X(0.93), Y(0.5), X(0.09), Y(1.02), c2));
        put3(stk(next()), 0.88, 0.76, 0.17, 0.36);
        put3(mkItem({ type: "text", text: "2027", font: "Playfair Display", ink: "#ffffff", treat: "plain", size: 3, ls: 0.04, sh: 0 }), 0.93, 0.27, 0.2, 0.12, 90);
        const p3 = nextPh();
        if (p3) put3(say(p3, { font: S7.title[1] }), 0.79, 0.475, 0.2, 0.06);
        return items;
      }
      items.push(rect(X(0.36), Y(0.4), X(0.76), Y(0.5), c0), rect(X(0.84), Y(0.72), X(0.34), Y(0.3), c1), rect(X(0.5), Y(0.965), W3 * 1.02, Y(0.075), c2));
      put3(T1({ size: 3 }), 0.5, 0.078, 0.9, 0.125);
      put3(hero(), 0.36, 0.4, big ? 0.66 : 0.6, big ? 0.46 : 0.42);
      put3(stk(next()), 0.86, 0.245, 0.22, 0.17);
      put3(stk(next()), 0.86, 0.45, 0.22, 0.19);
      put3(pic(1, { frame: "arch" }), 0.19, 0.795, 0.31, 0.24);
      put3(stk(next()), 0.5, 0.785, 0.27, 0.2);
      put3(stk(next()), 0.835, 0.72, 0.27, 0.25);
      const p2 = nextPh(), q = nextPh();
      if (p2) put3(say(p2, { font: lang === "ar" ? "El Messiri" : "Playfair Display", ink: "#ffffff" }), 0.36, 0.966, 0.6, 0.045);
      put3(mkItem({ type: "text", text: "2027", font: "Playfair Display", ink: "#ffffff", treat: "plain", size: 3, ls: 0.06, sh: 0 }), 0.86, 0.966, 0.2, 0.045);
      if (q) put3(say(q, { font: lang === "ar" ? "El Messiri" : "Cormorant Garamond" }), 0.5, 0.668, 0.3, 0.034);
      return items;
    }
    if (S7.mode === "mosaic") {
      const wide2 = ar > 1.05, cols2 = wide2 ? 4 : 3, g2 = 0.012 * Math.min(W3, H), cw2 = (W3 - g2 * (cols2 + 1)) / cols2, plan = wide2 ? [[0.62, 0.38], [0.4, 0.6], [0.6, 0.4], [0.45, 0.55]] : ar < 0.62 ? [[0.24, 0.3, 0.2, 0.26], [0.32, 0.18, 0.28, 0.22], [0.2, 0.3, 0.26, 0.24]] : [[0.3, 0.42, 0.28], [0.44, 0.22, 0.34], [0.26, 0.36, 0.38]];
      let n = 0, pn2 = 0;
      const tc = wide2 ? 1 : 1, tr2 = wide2 ? 0 : 1;
      plan.forEach((col, x) => {
        let y0 = g2;
        const total = H - g2 * (col.length + 1);
        col.forEach((f3, y) => {
          const h0 = total * f3, cx = g2 + cw2 / 2 + x * (cw2 + g2), cy = y0 + h0 / 2;
          y0 += h0 + g2;
          const colr = S7.shapes[n % S7.shapes.length][0];
          items.push(rect(cx, cy, cw2, h0, x === tc && y === tr2 ? "#3b443c" : colr));
          if (x === tc && y === tr2) {
            items.push(place(title({ ink: "#ffffff", sh: 0, wrap: 0 }), cx, cy - h0 * 0.08, cw2 * 0.86, h0 * 0.5));
            items.push(place(mkItem({ type: "text", text: "2027", font: "Cormorant Garamond", ink: "#ffffff", treat: "plain", size: 1.5, ls: 0.2, sh: 0 }), cx, cy + h0 * 0.3, cw2 * 0.4, h0 * 0.16));
          } else if (n % 2 === 0 && (pics.length || photos2[pn2])) {
            const i = pic(pn2, { frame: "none" });
            pn2++;
            items.push(place(i, cx, cy, cw2, h0));
          } else {
            const a = next();
            if (a) items.push(place(stk(a, { sh: 0.25 }), cx, cy, cw2 * (asset(a).src === "card" ? 0.86 : 0.7), h0 * (asset(a).src === "card" ? 0.86 : 0.7)));
          }
          n++;
        });
      });
      return items;
    }
    if (S7.mode === "gallery") {
      const wide2 = ar > 1.05, m = 0.052 * Math.min(W3, H), cols2 = wide2 ? 4 : 2, rows2 = wide2 ? 2 : ar < 0.62 ? 4 : 3, th2 = wide2 ? H * 0.2 : H * 0.17, cw2 = (W3 - m * (cols2 + 1)) / cols2, ch = (H - th2 - m * (rows2 + 1)) / rows2;
      items.push(place(title(), W3 / 2, m * 0.6 + th2 * (wide2 || !S7.y27.length ? 0.5 : 0.4), W3 * 0.86, th2 * (wide2 || !S7.y27.length ? 0.86 : 0.7)));
      let n = 0, pn2 = 0;
      for (let y2 = 0; y2 < rows2; y2++) for (let x = 0; x < cols2; x++, n++) {
        const cx = m + cw2 / 2 + x * (cw2 + m), cy = th2 + m + ch / 2 + y2 * (ch + m) - m * 0.3, q = (x + y2) % 2;
        if (q === 0) {
          const f3 = pic(pn2, { frame: S7.frames[pn2 % S7.frames.length], sh: 0.3 });
          pn2++;
          items.push(place(f3, cx, cy - ch * 0.08, cw2, ch * 0.8));
          const p2 = nextPh();
          if (p2) items.push(place(say(p2, { treat: "plain", sh: 0 }), cx, f3.y + f3.h / 2 + ch * 0.1, cw2 * 0.98, ch * 0.23));
        } else {
          sh2(pn2, cx, cy, cw2 * 0.98, ch * 0.96);
          const a = next();
          if (a) items.push(place(stk(a, { sh: 0.55 }), cx, cy + ch * 0.05, cw2 * 0.78, ch * 0.7));
        }
      }
      const y = S7.y27[0];
      if (y) items.push(place(stk(y), W3 * (wide2 ? 0.13 : 0.5), m * 0.6 + th2 * (wide2 ? 0.5 : 0.92), W3 * (wide2 ? 0.17 : 0.3), th2 * (wide2 ? 0.6 : 0.36)));
      const d = dc();
      if (d && wide2) items.push(place(stk(d), W3 * 0.9, m * 0.6 + th2 / 2, W3 * 0.12, th2 * 0.7));
      return items;
    }
    if (S7.mode === "type") {
      const words3 = T6.split(" "), big = words3.length > 3 ? [words3.slice(0, 2).join(" "), words3.slice(2).join(" ")] : words3, wide2 = ar > 1.05, zone = wide2 ? { x: 0, y: 0, w: W3 * 0.52, h: H } : { x: 0, y: 0, w: W3, h: H * 0.42 };
      sh2(0, zone.w * 0.5, zone.h * 0.52, zone.w * 0.9, zone.h * 0.86, -2.5);
      sh2(2, wide2 ? W3 * 0.78 : W3 * 0.5, wide2 ? H * 0.5 : H * 0.73, wide2 ? W3 * 0.38 : W3 * 0.9, wide2 ? H * 0.84 : H * 0.44, 2);
      big.forEach((w, n2) => items.push(place(title({ text: w, seed: n2 + 2, ink: n2 % 2 ? S7.shapes[1][0] === "#241a2c" ? "#e6b93f" : "#1d2238" : "#fffdf8", sh: 0 }), zone.w * 0.5, zone.h * (0.14 + (n2 + 0.5) * 0.74 / big.length), zone.w * 0.86, zone.h * 0.74 / big.length * 1.45, -2.5)));
      const box = wide2 ? [W3 * 0.56, 0, W3 * 0.44, H] : [0, H * 0.46, W3, H * 0.54], C2 = wide2 ? 2 : 3, Rr = wide2 ? 3 : ar < 0.62 ? 3 : 2;
      let n = 0;
      for (let y2 = 0; y2 < Rr; y2++) for (let x = 0; x < C2; x++, n++) {
        const cx = box[0] + box[2] * (x + 0.5) / C2, cy = box[1] + box[3] * (y2 + 0.5) / Rr;
        if (n === 1 || n === 5) items.push(place(pic(n === 1 ? 0 : 1, { frame: "circle", out }), cx, cy, box[2] / C2 * 1.02, box[3] / Rr * 1, j(4)));
        else {
          const a = next();
          if (a) items.push(place(stk(a), cx + j(0.3 * u), cy, box[2] / C2 * 0.98, box[3] / Rr * 0.92, j(8)));
        }
      }
      for (const [x, y2] of wide2 ? [[0.52, 0.5], [0.78, 0.96], [0.24, 0.965]] : [[0.27, 0.455], [0.72, 0.725], [0.33, 0.955]]) {
        const p2 = nextPh();
        if (p2) items.push(place(say(p2, { font: lang === "ar" ? "Lalezar" : "Anton" }), W3 * x, H * y2, W3 * (wide2 ? 0.24 : 0.46), H * 0.06, j(3)));
      }
      const y = S7.y27[0];
      if (y) items.push(place(stk(y), W3 * (wide2 ? 0.5 : 0.8), H * (wide2 ? 0.1 : 0.427), W3 * (wide2 ? 0.2 : 0.3), H * (wide2 ? 0.13 : 0.08), 5));
      [[0.93, 0.05], [0.06, 0.44]].forEach(([x, y2]) => {
        const d = dc();
        if (d) items.push(place(stk(d, { fin: "auto" }), W3 * x, H * y2, 3.2 * u, 2.6 * u, j(10)));
      });
      return items;
    }
    const cols = ar < 0.9 ? 3 : ar < 1.25 ? 4 : 5, rows = Math.max(2, Math.round(cols / ar * (ar < 0.62 ? 0.72 : 0.94))), tr = Math.floor(rows / 2) - (rows % 2 ? 0 : 1) + (ar > 1.05 ? 1 : 0), th = H * (ar > 1.05 ? 0.24 : ar < 0.62 ? 0.14 : 0.17), mg = 0.022 * Math.min(W3, H), chh = (H - th - 2 * mg) / rows, cw = (W3 - 2 * mg) / cols, k2 = 0.93, low = [], mid = [], top = [];
    let pn = 0, sn = 0;
    const yOf = (row) => mg + (row < tr ? row * chh : row * chh + th) + chh / 2;
    if (S7.mode === "collage") {
      sh2(0, W3 * 0.24, H * 0.2, W3 * 0.5, H * 0.3, -5);
      sh2(1, W3 * 0.8, H * 0.78, W3 * 0.44, S7.shape === "circle" || S7.shape === "scallop" ? W3 * 0.44 : H * 0.3, 6);
      sh2(2, W3 * 0.22, H * 0.83, W3 * 0.42, H * 0.22, 4);
      sh2(3, W3 * 0.8, H * 0.2, W3 * 0.4, H * 0.2, -3);
    } else {
      sh2(0, W3 * 0.2, H * 0.16, W3 * 0.36, W3 * 0.4, -4);
      sh2(2, W3 * 0.82, H * 0.84, W3 * 0.34, W3 * 0.4, 5);
    }
    const small2 = ar < 0.62;
    const fitIn = (i) => {
      const [aw, ah] = aabb(i.w, i.h, i.rot);
      i.x = Math.min(W3 - mg - aw / 2, Math.max(mg + aw / 2, i.x));
      i.y = Math.min(H - mg - ah / 2, Math.max(mg + ah / 2, i.y));
      return i;
    }, quote = rows * cols - 2;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const cx = mg + cw * (x + 0.5) + j(cw * 0.03), cy = yOf(y) + j(chh * 0.03) + (x % 2 ? chh * 0.02 : -chh * 0.02), isPic2 = (x + y) % 2 === 0 && pn < Math.max(4, photos2.length);
      if (y * cols + x === quote && !small2) {
        const p2 = nextPh();
        if (p2) {
          mid.push(fitIn(place(say(p2, { wrap: 0 }), cx, cy, cw * 1, chh * 0.62, j(S7.tilt))));
          continue;
        }
      }
      if (isPic2) {
        const i = pic(pn++);
        low.push(fitIn(place(i, cx, cy, cw * k2, chh * k2, S7.tilt ? j(S7.tilt * 0.6) : 0)));
        if (S7.mode === "pinned" && i.tape === "none") top.push(place(stk("pushpin", { out: 0 }), i.x + 0.1 * u, i.y - i.h * 0.46, 1.5 * u, 1.7 * u, 0));
      } else {
        const a = next();
        sn++;
        if (!a) {
          const p2 = nextPh();
          if (p2) mid.push(fitIn(place(say(p2), cx, cy, cw * 0.95, chh * 0.6, j(S7.tilt))));
        } else mid.push(fitIn(place(stk(a), cx, cy, cw * 0.92, chh * 0.92, j(S7.tilt * 0.8))));
      }
    }
    const ty = mg + tr * chh + th / 2, y27 = S7.y27[Math.floor(r() * S7.y27.length)], wide = ar > 1.05, side = lang === "ar" ? 1 : -1;
    top.push(place(title(), W3 * (0.5 + (y27 ? side * (wide ? 0.09 : 0.16) : 0)), ty, W3 * (y27 ? wide ? 0.5 : 0.6 : 0.84), th * 0.84, S7.title[0] === "magazine" ? 0 : -2));
    if (y27) top.push(place(stk(y27), W3 * (0.5 - side * (wide ? 0.31 : 0.325)), ty, W3 * (wide ? 0.24 : 0.3), th * 0.8, side * -4));
    const inBand = (y, hh) => y + hh / 2 > ty - th * 0.42 && y - hh / 2 < ty + th * 0.42;
    low.filter((i) => i.type === "image" || i.type === "sticker" && !["card"].includes(asset(i.asset)?.src)).slice(0, 2).forEach((q, n) => {
      const p2 = nextPh();
      if (!p2) return;
      const i = place(say(p2), q.x + (n % 2 ? -1 : 1) * cw * 0.12, q.y + q.h * 0.42, cw * 0.96, chh * (p2.treat && S7.treats[(tn - 1) % S7.treats.length] === "sticky" ? 0.5 : 0.38), j(S7.tilt * 0.6));
      if (inBand(i.y, i.h)) i.y = q.y - q.h * 0.36;
      i.x = Math.min(W3 - i.w * 0.5 - 0.02 * W3, Math.max(i.w * 0.5 + 0.02 * W3, i.x));
      i.y = Math.max(i.h * 0.6, Math.min(H - i.h * 0.62, i.y));
      if (!inBand(i.y, i.h * 0.7)) top.push(i);
    });
    const holes = ar > 1.05 ? [[0.96, 0.08], [0.04, 0.6], [0.62, 0.08], [0.93, 0.94]] : [[0.93, 0.03], [0.05, 0.5], [0.95, 0.56], [0.05, 0.8], [0.5, 0.03]];
    holes.forEach(([x, y]) => {
      const d = dc();
      if (!d) return;
      const a = asset(d), big = a.cat === "paper" || a.cat === "date";
      const i = place(stk(d, { out: a.cat === "doodle" || a.cat === "tape" ? 0 : out * 0.7 }), W3 * x, H * y, (big ? 4.6 : 3.4) * u, (big ? 4 : 3.4) * u, j(12));
      const [aw, ah] = aabb(i.w, i.h, i.rot);
      i.x = Math.min(W3 - aw * 0.45, Math.max(aw * 0.45, i.x));
      i.y = Math.min(H - ah * 0.45, Math.max(ah * 0.45, i.y));
      (big ? low : mid).push(i);
    });
    return [...items, ...low, ...mid, ...top];
  }
  function freeSpot(doc, it, view) {
    const { w: W3, h: H } = doc.board, N3 = 30, c2 = W3 / N3, M2 = Math.max(4, Math.round(H / c2)), occ = new Float32Array(N3 * M2), L3 = doc.items.filter((i) => !i.hidden);
    if (!L3.length) return null;
    for (const i of L3) {
      const [a, b2] = aabb(i.w, i.h, i.rot), v = i.type === "shape" ? i.w * i.h > W3 * H * 0.06 ? 0.08 : 0.3 : i.type === "text" ? 1.7 : i.role === "decor" ? 0.5 : 1;
      for (let y = Math.max(0, Math.floor((i.y - b2 / 2) / c2)); y < Math.min(M2, (i.y + b2 / 2) / c2); y++) for (let x = Math.max(0, Math.floor((i.x - a / 2) / c2)); x < Math.min(N3, (i.x + a / 2) / c2); x++) occ[y * N3 + x] += v;
    }
    const [aw, ah] = aabb(it.w, it.h, it.rot), bw = Math.min(N3, Math.max(1, Math.round(aw / c2))), bh = Math.min(M2, Math.max(1, Math.round(ah / c2))), cost = (x, y) => {
      let s = 0;
      for (let b2 = 0; b2 < bh; b2++) for (let a = 0; a < bw; a++) s += occ[(y + b2) * N3 + x + a];
      return s / (bw * bh);
    }, V2 = view || { x0: 0, y0: 0, x1: W3, y1: H }, mx = Math.round(it.x / c2 - bw / 2), my = Math.round(it.y / c2 - bh / 2), cl = (v, hi) => Math.max(0, Math.min(hi, v));
    if (cost(cl(mx, N3 - bw), cl(my, M2 - bh)) < 0.22) return null;
    let best = null;
    for (let y = 0; y <= M2 - bh; y++) for (let x = 0; x <= N3 - bw; x++) {
      const px = (x + bw / 2) * c2, py = (y + bh / 2) * c2;
      if (px < V2.x0 || px > V2.x1 || py < V2.y0 || py > V2.y1) continue;
      const s = cost(x, y) + 0.12 * Math.hypot((px - it.x) / W3, (py - it.y) / H);
      if (!best || s < best.s) best = { s, x: px, y: py };
    }
    return best && { x: Math.min(W3 - Math.min(W3, aw) / 2, Math.max(Math.min(W3, aw) / 2, best.x)), y: Math.min(H - Math.min(H, ah) / 2, Math.max(Math.min(H, ah) / 2, best.y)) };
  }
  function inspire(doc, { n = 3, lang = "ar", seed = Date.now() % 1e6 } = {}) {
    const r = rng(seed), P3 = pools(doc.areas, doc.style || "editorial", r, lang), used = new Set(doc.items.map((i) => i.asset || i.text)), { w: W3, h: H } = doc.board, N3 = 26, M2 = Math.max(4, Math.round(N3 * H / W3)), occ = new Float32Array(N3 * M2), c2 = W3 / N3;
    const mark = (i, v) => {
      const [aw, ah] = aabb(i.w, i.h, i.rot);
      for (let y = 0; y < M2; y++) for (let x = 0; x < N3; x++) if (Math.abs((x + 0.5) * c2 - i.x) < aw / 2 && Math.abs((y + 0.5) * c2 - i.y) < ah / 2) occ[y * N3 + x] += v;
    };
    doc.items.forEach((i) => !i.hidden && mark(i, i.type === "shape" ? 0.25 : i.type === "text" ? 1.6 : 1));
    const u = Math.sqrt(W3 * H) / 24.97, S7 = P3.S, cand = turn([turn([P3.goals, P3.cards]).filter((g2) => !used.has(g2)).map((g2) => ["s", g2]), P3.phrases.filter((p2) => !used.has(p2.text)).map((p2) => ["p", p2]), P3.goals.filter((g2) => !used.has(g2)).slice(6).map((g2) => ["s", g2]), P3.decor.filter((d) => !used.has(d)).map((d) => ["s", d])]), out = [];
    for (const [t3, v] of cand.slice(0, n)) {
      let best = null;
      const bw = Math.max(3, Math.round(5 * u / c2));
      for (let y = 0; y <= M2 - bw; y++) for (let x = 0; x <= N3 - bw; x++) {
        let s = 0;
        for (let b2 = 0; b2 < bw; b2++) for (let a = 0; a < bw; a++) s += occ[(y + b2) * N3 + x + a];
        s += r() * 0.4;
        if (!best || s < best[0]) best = [s, x, y];
      }
      const cx = (best[1] + bw / 2) * c2, cy = (best[2] + bw / 2) * c2, sz = bw * c2 * 0.92, i = t3 === "s" ? place(stickerItem(v, { out: S7.out * u, outc: S7.outc || "#ffffff" }), cx, cy, sz, sz, (r() - 0.5) * S7.tilt) : place(phraseItem(v, { treat: S7.treats[0], ...S7.recolor ? { ink: S7.recolor[0][0], paper: S7.recolor[0][1] } : {} }), cx, cy, sz, sz * 0.5, (r() - 0.5) * S7.tilt);
      mark(i, 2);
      out.push(i);
    }
    return out;
  }

  // src/core/photos.js
  var maxSide = () => (navigator.deviceMemory || 4) <= 2 ? 2e3 : 3e3;
  var toBlob = (c2, type, q) => new Promise((ok, no) => c2.toBlob((b2) => b2 ? ok(b2) : no(new Error("encode")), type, q));
  var magic = async (f3) => {
    const b2 = new Uint8Array(await f3.slice(0, 16).arrayBuffer()), s = String.fromCharCode(...b2);
    if (b2[0] === 255 && b2[1] === 216) return "jpeg";
    if (s.startsWith("PNG")) return "png";
    if (s.startsWith("RIFF") && s.slice(8, 12) === "WEBP") return "webp";
    if (s.slice(4, 8) === "ftyp" && /hei|hev|mif1|msf1/.test(s.slice(8, 12))) return "heic";
    return "";
  };
  var cutShort = async (f3, k2) => {
    if (k2 !== "jpeg" && k2 !== "png") return false;
    const u = new Uint8Array(await f3.slice(Math.floor(f3.size / 2)).arrayBuffer());
    for (let i = u.length - 2; i >= 0; i--) if (k2 === "jpeg" ? u[i] === 255 && u[i + 1] === 217 : u[i] === 73 && u[i + 1] === 69 && u[i + 2] === 78 && u[i + 3] === 68) return false;
    return true;
  };
  var PhotoError = class extends Error {
    constructor(code) {
      super(code);
      this.code = code;
    }
  };
  async function readPhoto(file) {
    if (file.size > 6e7) throw new PhotoError("too-big");
    const kind = await magic(file);
    if (!kind) throw new PhotoError("type");
    if (await cutShort(file, kind)) throw new PhotoError("broken");
    let src;
    try {
      src = await decode(file);
    } catch {
      throw new PhotoError(kind === "heic" ? "heic" : "broken");
    }
    const w = src.width || src.naturalWidth, h2 = src.height || src.naturalHeight;
    if (!w || !h2) throw new PhotoError("broken");
    const k2 = Math.min(1, maxSide() / Math.max(w, h2)), c2 = mk(w * k2, h2 * k2), x = c2.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high";
    x.drawImage(src, 0, 0, c2.width, c2.height);
    src.close?.();
    let alpha = false;
    if (kind !== "jpeg") {
      const q = mk(64, 64), y = q.getContext("2d");
      y.drawImage(c2, 0, 0, 64, 64);
      const d = y.getImageData(0, 0, 64, 64).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 250) {
        alpha = true;
        break;
      }
    }
    return { canvas: c2, alpha, kind, resized: k2 < 1 };
  }
  async function storeCanvas(c2, alpha, p2 = "b") {
    const b2 = await toBlob(c2, alpha ? "image/png" : "image/jpeg", 0.92), id = uid2(p2), r = { id, w: c2.width, h: c2.height };
    await saveBlob(id, b2, c2.width, c2.height);
    return r;
  }
  async function importPhoto(file) {
    const p2 = await readPhoto(file), r = await storeCanvas(p2.canvas, p2.alpha);
    free(p2.canvas);
    return { ...r, alpha: p2.alpha };
  }
  function floodErase(px, mask, w, h2, tol, from = null) {
    const seen = new Uint8Array(w * h2), st = [], T6 = tol * tol * 3, push = (i) => {
      if (!seen[i]) {
        seen[i] = 1;
        st.push(i);
      }
    };
    let refs;
    if (from) {
      const i = from.y * w + from.x;
      refs = [[px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]];
      push(i);
    } else {
      const b2 = [];
      for (let x = 0; x < w; x += 3) b2.push(x, (h2 - 1) * w + x);
      for (let y = 0; y < h2; y += 3) b2.push(y * w, y * w + w - 1);
      const bins = /* @__PURE__ */ new Map();
      for (const i of b2) {
        if (px[i * 4 + 3] < 20) continue;
        const k2 = (px[i * 4] >> 5) + "," + (px[i * 4 + 1] >> 5) + "," + (px[i * 4 + 2] >> 5), q = bins.get(k2) || [0, 0, 0, 0];
        q[0]++;
        q[1] += px[i * 4];
        q[2] += px[i * 4 + 1];
        q[3] += px[i * 4 + 2];
        bins.set(k2, q);
      }
      refs = [...bins.values()].sort((a, c2) => c2[0] - a[0]).slice(0, 4).filter((q) => q[0] > b2.length * 0.06).map((q) => [q[1] / q[0], q[2] / q[0], q[3] / q[0]]);
      if (!refs.length) refs = [[255, 255, 255]];
      b2.forEach((i) => ok(i) && push(i));
    }
    function ok(i) {
      const o = i * 4;
      if (px[o + 3] < 20) return true;
      for (const r of refs) {
        const a = px[o] - r[0], b2 = px[o + 1] - r[1], c2 = px[o + 2] - r[2];
        if (a * a + b2 * b2 + c2 * c2 <= T6) return true;
      }
      return false;
    }
    let n = 0;
    const grow = () => {
      while (st.length) {
        const i = st.pop();
        if (!ok(i)) continue;
        mask[i] = 0;
        n++;
        const x = i % w;
        if (x) push(i - 1);
        if (x < w - 1) push(i + 1);
        if (i >= w) push(i - w);
        if (i < w * (h2 - 1)) push(i + w);
      }
    };
    grow();
    if (!from && n > w * h2 * 0.05) {
      const no = new Uint8Array(w * h2);
      for (let s = 0; s < w * h2; s += 1) {
        if (seen[s] || no[s] || !ok(s)) continue;
        const q = [s], r = [];
        no[s] = 1;
        while (q.length) {
          const i = q.pop();
          r.push(i);
          const x = i % w;
          for (const k2 of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (k2 >= 0 && k2 < w * h2 && !no[k2] && !seen[k2] && ok(k2)) {
            no[k2] = 1;
            q.push(k2);
          }
        }
        if (r.length > w * h2 * 4e-3) for (const i of r) {
          mask[i] = 0;
          seen[i] = 1;
          n++;
        }
      }
      shade(px, mask, w, h2, refs[0]);
    }
    return n;
  }
  function shade(px, mask, w, h2, g2) {
    const L3 = new Uint8ClampedArray(w * h2);
    for (let i = 0; i < w * h2; i++) L3[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
    const B = blurMask(L3, w, h2, 2), lg = g2[0] * 0.3 + g2[1] * 0.59 + g2[2] * 0.11;
    if (lg < 150) return;
    const st = [], hue = (i) => {
      const o = i * 4, k2 = L3[i] / lg || 1;
      return Math.max(Math.abs(px[o] - g2[0] * k2), Math.abs(px[o + 1] - g2[1] * k2), Math.abs(px[o + 2] - g2[2] * k2));
    };
    for (let i = w; i < w * (h2 - 1); i++) if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - w] || mask[i + w])) st.push(i);
    const cap = w * h2 * 0.12, done = [];
    while (st.length && done.length < cap) {
      const i = st.pop(), x = i % w;
      for (const k2 of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (k2 < 0 || k2 >= w * h2 || !mask[k2]) continue;
        if (B[k2] < lg * 0.55 || Math.abs(B[k2] - B[i]) > 3 || Math.abs(L3[k2] - B[k2]) > 9 || hue(k2) > 13) continue;
        mask[k2] = 0;
        done.push(k2);
        st.push(k2);
      }
    }
    if (done.length >= cap) for (const i of done) mask[i] = 255;
  }
  function tidy(mask, w, h2, share = 2e-3) {
    const run3 = (on) => {
      const lab2 = new Int32Array(w * h2), size2 = [0];
      for (let s = 0; s < w * h2; s++) {
        if (lab2[s] || mask[s] > 127 !== on) continue;
        const id = size2.length, st = [s];
        let n = 0;
        lab2[s] = id;
        while (st.length) {
          const i = st.pop(), x = i % w;
          n++;
          for (const k2 of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (k2 >= 0 && k2 < w * h2 && !lab2[k2] && mask[k2] > 127 === on) {
            lab2[k2] = id;
            st.push(k2);
          }
        }
        size2.push(n);
      }
      return [lab2, size2];
    };
    let [lab, size] = run3(true);
    const big = Math.max(...size);
    if (!big) return 0;
    const crumb = size.map((n) => n < big * share), parts = size.filter((n) => n >= big * share).length;
    let crumbs = 0;
    size.forEach((n, k2) => k2 && crumb[k2] && crumbs++);
    for (let i = 0; i < w * h2; i++) if (lab[i] && crumb[lab[i]]) mask[i] = 0;
    [lab, size] = run3(false);
    const pin = size.map((n) => n < big * share * 0.25);
    for (let i = 0; i < w * h2; i++) if (lab[i] && pin[lab[i]]) mask[i] = 255;
    return { parts, crumbs };
  }
  function cleanEdge(px, mask, w, h2) {
    const R2 = Math.max(2, Math.round(Math.max(w, h2) / 240)), ch = [0, 1, 2].map((c2) => {
      const a = new Uint8ClampedArray(w * h2);
      for (let i = 0; i < w * h2; i++) a[i] = mask[i] > 246 ? px[i * 4 + c2] : 0;
      return a;
    }), on = new Uint8ClampedArray(w * h2);
    for (let i = 0; i < w * h2; i++) on[i] = mask[i] > 246 ? 255 : 0;
    const W3 = blurMask(on, w, h2, R2), C2 = ch.map((a) => blurMask(a, w, h2, R2)), o = mk(w, h2), y = o.getContext("2d"), d = y.createImageData(w, h2);
    for (let i = 0; i < w * h2; i++) {
      const a = mask[i];
      if (a > 246 || a < 6 || W3[i] < 6) continue;
      for (let c2 = 0; c2 < 3; c2++) d.data[i * 4 + c2] = Math.min(255, C2[c2][i] * 255 / W3[i]);
      d.data[i * 4 + 3] = Math.min(255, (255 - a) * 1.5) * Math.min(1, W3[i] / 40);
    }
    y.putImageData(d, 0, 0);
    return o;
  }
  function blurMask(m, w, h2, r) {
    if (r < 1) return m;
    r = Math.round(r);
    const pass = (a, W3, H, sx, sy) => {
      const o = new Uint8ClampedArray(a.length);
      for (let y = 0; y < H; y++) {
        let s = 0;
        const b2 = y * sy;
        for (let x = -r; x <= r; x++) s += a[b2 + Math.min(W3 - 1, Math.max(0, x)) * sx];
        for (let x = 0; x < W3; x++) {
          o[b2 + x * sx] = s / (2 * r + 1);
          s += a[b2 + Math.min(W3 - 1, x + r + 1) * sx] - a[b2 + Math.max(0, x - r) * sx];
        }
      }
      return o;
    };
    return pass(pass(pass(pass(m, w, h2, 1, w), h2, w, w, 1), w, h2, 1, w), h2, w, w, 1);
  }
  function guided(px, m, w, h2, r = 8, eps = 1e-3) {
    const n = w * h2, I2 = new Float32Array(n), p2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      I2[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255;
      p2[i] = m[i] / 255;
    }
    const box = (a2) => {
      const t3 = new Float32Array(n), o2 = new Float32Array(n);
      for (let y = 0; y < h2; y++) {
        let s = 0;
        for (let x = 0; x <= Math.min(r, w - 1); x++) s += a2[y * w + x];
        for (let x = 0; x < w; x++) {
          const lo = Math.max(0, x - r), hi = Math.min(w - 1, x + r);
          t3[y * w + x] = s / (hi - lo + 1);
          if (x + r + 1 < w) s += a2[y * w + x + r + 1];
          if (x - r >= 0) s -= a2[y * w + x - r];
        }
      }
      for (let x = 0; x < w; x++) {
        let s = 0;
        for (let y = 0; y <= Math.min(r, h2 - 1); y++) s += t3[y * w + x];
        for (let y = 0; y < h2; y++) {
          const lo = Math.max(0, y - r), hi = Math.min(h2 - 1, y + r);
          o2[y * w + x] = s / (hi - lo + 1);
          if (y + r + 1 < h2) s += t3[(y + r + 1) * w + x];
          if (y - r >= 0) s -= t3[(y - r) * w + x];
        }
      }
      return o2;
    };
    const mul = (a2, b3) => a2.map((v, i) => v * b3[i]), mI = box(I2), mp = box(p2), cI = box(mul(I2, I2)), cp = box(mul(I2, p2)), a = new Float32Array(n), b2 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      a[i] = (cp[i] - mI[i] * mp[i]) / (cI[i] - mI[i] * mI[i] + eps);
      b2[i] = mp[i] - a[i] * mI[i];
    }
    const A7 = box(a), B = box(b2), o = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i++) {
      const v = A7[i] * I2[i] + B[i];
      o[i] = Math.min(1, Math.max(0, (v - 0.12) / 0.76)) * 255;
    }
    return o;
  }
  function splitSheet(c2, { tol = 26, gap = 8e-3, min = 12e-4 } = {}) {
    const w = c2.width, h2 = c2.height, x = c2.getContext("2d", { willReadFrequently: true }), im = x.getImageData(0, 0, w, h2), px = im.data, m = new Uint8ClampedArray(w * h2).fill(255);
    let clear = 0;
    for (let i = 0; i < w * h2; i++) if (px[i * 4 + 3] < 20) {
      m[i] = 0;
      clear++;
    }
    if (clear < w * h2 * 0.02) floodErase(px, m, w, h2, tol);
    const k2 = Math.min(1, 700 / Math.max(w, h2)), W3 = Math.ceil(w * k2), H = Math.ceil(h2 * k2), s = new Uint8Array(W3 * H);
    for (let i = 0; i < w * h2; i++) if (m[i] > 127) s[Math.min(H - 1, Math.floor((i / w | 0) * k2)) * W3 + Math.min(W3 - 1, Math.floor(i % w * k2))] = 1;
    const g2 = Math.max(1, Math.round(gap * Math.max(W3, H))), fat = blurMask(Uint8ClampedArray.from(s, (v) => v * 255), W3, H, g2).map((v) => v > 6 ? 1 : 0), lab = new Int32Array(W3 * H), boxes = [null];
    for (let i = 0; i < W3 * H; i++) {
      if (!fat[i] || lab[i]) continue;
      const id = boxes.length, b2 = { a: 0 }, st = [i];
      lab[i] = id;
      while (st.length) {
        const q = st.pop(), X = q % W3;
        if (s[q]) b2.a++;
        for (const n of [X ? q - 1 : -1, X < W3 - 1 ? q + 1 : -1, q - W3, q + W3]) if (n >= 0 && n < W3 * H && fat[n] && !lab[n]) {
          lab[n] = id;
          st.push(n);
        }
      }
      boxes.push(b2);
    }
    const soft = blurMask(m, w, h2, 1), out = [];
    for (let id = 1; id < boxes.length; id++) {
      if (boxes[id].a < min * W3 * H) continue;
      const o = mk(w, h2), y = o.getContext("2d", { willReadFrequently: true }), d = y.createImageData(w, h2);
      for (let i = 0; i < w * h2; i++) {
        const l = lab[Math.min(H - 1, Math.floor((i / w | 0) * k2)) * W3 + Math.min(W3 - 1, Math.floor(i % w * k2))];
        if (l !== id) continue;
        const a = i * 4;
        d.data[a] = px[a];
        d.data[a + 1] = px[a + 1];
        d.data[a + 2] = px[a + 2];
        d.data[a + 3] = Math.min(px[a + 3], Math.max(0, (soft[i] - 90) * 1.55));
      }
      y.putImageData(d, 0, 0);
      const b2 = alphaBox(o, 30);
      if (b2) {
        const q = mk(b2.w + 4, b2.h + 4);
        q.getContext("2d").drawImage(o, 2 - b2.x, 2 - b2.y);
        q._y = b2.y + b2.h / 2;
        q._x = b2.x;
        out.push(q);
      }
      free(o);
      if (out.length >= 60) break;
    }
    return out.sort((a, b2) => a._y - b2._y || a._x - b2._x);
  }

  // src/ai/smart.js
  var cfg = () => self.VBS_AI || null;
  var cache = null;
  var available = () => !!cfg() && typeof Worker !== "undefined" && typeof WebAssembly !== "undefined" && (!cfg().gz || typeof DecompressionStream !== "undefined");
  var builtIn = () => !!cfg()?.inline;
  var gunzip = async (u) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  var unb64 = (t3) => {
    const r = atob(t3), o = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
    return o;
  };
  var tag = (url2) => new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = url2;
    s.onload = ok;
    s.onerror = () => no(new Error("model-script"));
    document.head.append(s);
  });
  async function b64(url2, key2, total, on, signal) {
    let t3;
    try {
      t3 = new TextDecoder().decode(await bytes(url2, total, on, signal));
      t3 = t3.slice(t3.indexOf('="') + 2, t3.lastIndexOf('"'));
    } catch (e) {
      if (e.name === "AbortError") throw e;
      await tag(url2);
      t3 = self.VBS_BIN?.[key2];
      if (!t3) throw e;
    }
    on(1);
    const r = atob(t3), o = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
    if (self.VBS_BIN) delete self.VBS_BIN[key2];
    return o;
  }
  var grab = async (c2, k2, on, signal) => {
    if (c2.inline) {
      const e = document.getElementById(c2[k2]);
      if (!e) throw new Error("model-inline");
      on(0.5);
      return gunzip(unb64(e.textContent.trim()));
    }
    const u = await grab1(c2, k2, on, signal);
    return c2.gz ? gunzip(u) : u;
  };
  var grab1 = (c2, k2, on, signal) => c2.text ? b64(c2[k2], k2, c2[k2 + "Size"], on, signal) : bytes(c2[k2], c2[k2 + "Size"], on, signal);
  async function bytes(url2, total, on, signal) {
    const r = await fetch(url2, { signal });
    if (!r.ok) throw new Error("model-" + r.status);
    if (!r.body) return new Uint8Array(await r.arrayBuffer());
    const rd = r.body.getReader(), parts = [];
    let n = 0;
    for (; ; ) {
      const { done, value } = await rd.read();
      if (done) break;
      parts.push(value);
      n += value.length;
      on(Math.min(1, n / total));
    }
    const o = new Uint8Array(n);
    let p2 = 0;
    for (const q of parts) {
      o.set(q, p2);
      p2 += q.length;
    }
    return o;
  }
  async function segment(canvas, { signal, onProgress }) {
    const c2 = cfg();
    if (!c2) throw new Error("unavailable");
    if (!cache) {
      const m2 = await grab(c2, "model", (v) => onProgress("load", v * 0.3), signal), w = await grab(c2, "wasm", (v) => onProgress("load", 0.3 + v * 0.7), signal), js = c2.inline ? document.getElementById(c2.worker).textContent.replace(/<\\\/script/gi, "<\/script") : await bytes(c2.worker, 1e6, () => {
      }, signal);
      cache = { m: m2, w, u: URL.createObjectURL(new Blob([js], { type: "text/javascript" })) };
    }
    const N3 = 320, s = mk(N3, N3), x = s.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff";
    x.fillRect(0, 0, N3, N3);
    x.imageSmoothingQuality = "high";
    x.drawImage(canvas, 0, 0, N3, N3);
    const rgb = x.getImageData(0, 0, N3, N3).data;
    free(s);
    const mask = await new Promise((ok, no) => {
      const w = new Worker(cache.u), stop = () => {
        w.terminate();
        no(new DOMException("aborted", "AbortError"));
      };
      if (signal?.aborted) return stop();
      signal?.addEventListener("abort", stop, { once: true });
      w.onmessage = ({ data }) => {
        if (data.step) return onProgress(data.step, 1);
        signal?.removeEventListener("abort", stop);
        w.terminate();
        data.error ? no(new Error(data.error)) : ok(data.mask);
      };
      w.onerror = (e) => {
        w.terminate();
        no(new Error(e.message || "worker"));
      };
      w.postMessage({ base: "https://localhost/", rgb, model: cache.m.slice(), wasm: cache.w.slice() });
    });
    const a = mk(N3, N3), y = a.getContext("2d"), d = y.createImageData(N3, N3);
    for (let i = 0; i < N3 * N3; i++) {
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = mask[i];
      d.data[i * 4 + 3] = 255;
    }
    y.putImageData(d, 0, 0);
    const W3 = canvas.width, H = canvas.height, b2 = mk(W3, H), z = b2.getContext("2d", { willReadFrequently: true });
    z.imageSmoothingQuality = "high";
    z.drawImage(a, 0, 0, W3, H);
    const q = z.getImageData(0, 0, W3, H).data, m = new Uint8ClampedArray(W3 * H);
    for (let i = 0; i < m.length; i++) m[i] = q[i * 4];
    free(a);
    free(b2);
    const G2 = guided(canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W3, H).data, m, W3, H, Math.max(4, Math.round(Math.max(W3, H) / 130)));
    for (let i = 0; i < G2.length; i++) G2[i] = Math.max(0, Math.min(255, (G2[i] - 84) * 2.2));
    return G2;
  }

  // src/render/textfit.js
  var EDGE = 0.04;
  var minSize = (board, physical = true) => physical ? 0.45 : board.h * 0.016;
  function outside(i, B) {
    const [w, h2] = aabb(i.w, i.h, i.rot), o = { l: Math.max(0, w / 2 - i.x), r: Math.max(0, i.x + w / 2 - B.w), t: Math.max(0, h2 / 2 - i.y), b: Math.max(0, i.y + h2 / 2 - B.h) };
    o.max = Math.max(o.l, o.r, o.t, o.b);
    o.share = 1 - Math.max(0, Math.min(B.w, i.x + w / 2) - Math.max(0, i.x - w / 2)) * Math.max(0, Math.min(B.h, i.y + h2 / 2) - Math.max(0, i.y - h2 / 2)) / (w * h2);
    return o;
  }
  var cropped = (doc) => doc.items.filter((i) => !i.hidden && !i.cutok && i.role !== "decor" && i.type !== "shape").map((i) => ({ i, o: outside(i, doc.board) })).filter(({ i, o }) => i.type === "text" ? o.max > 0.12 && o.share > 4e-3 : o.share > 0.125);
  function slideIn(i, B) {
    const [w, h2] = aabb(i.w, i.h, i.rot);
    if (w <= B.w) i.x = Math.min(B.w - w / 2, Math.max(w / 2, i.x));
    else i.x = B.w / 2;
    if (h2 <= B.h) i.y = Math.min(B.h - h2 / 2, Math.max(h2 / 2, i.y));
    else i.y = B.h / 2;
    return w <= B.w + 1e-6 && h2 <= B.h + 1e-6;
  }
  function fitText(i, B, { physical = true, tall = 0.46, keepWrap = false } = {}) {
    if (!i.base || i.fs && Math.abs(i.size - i.fs) > 5e-3 || !i.fs) i.base = i.size;
    const from = i.size, w0 = i.wrap, lo = Math.min(i.base, minSize(B, physical)), sq = (r) => {
      const a = r * Math.PI / 180;
      return [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
    }, [c2, s] = sq(i.rot), W3 = B.w * (1 - 2 * EDGE), H = B.h * (1 - 2 * EDGE);
    const box = (size, wrap2) => {
      const l = layout({ ...i, size, wrap: wrap2 }), w = l.w * size, h2 = l.h * size;
      return { w: w * c2 + h2 * s, h: w * s + h2 * c2, n: (l.lines || l.rows || [1]).length };
    };
    const L3 = s > c2 ? H : W3, wraps = keepWrap && w0 ? [w0] : [0, 0.94, 0.86, 0.78, 0.7, 0.62, 0.54, 0.46].map((k2) => k2 * L3);
    let got = null;
    for (const lim of [tall, 1]) for (let z = i.base; z && !got; z = z > lo * 1.0001 ? Math.max(lo, z * 0.94) : 0) {
      for (const q of wraps) {
        const b2 = box(z, q);
        if (b2.w > W3 || b2.h > H * lim) continue;
        if (!got || got.q && (b2.n < got.n || b2.n === got.n && q < got.q)) got = { z, q, n: b2.n };
        if (!q) break;
      }
    }
    if (!got) got = { z: lo, q: wraps[1] || wraps[0], n: 0 };
    i.size = got.z;
    i.wrap = got.q;
    i.fs = got.z;
    fit(i);
    const ok = slideIn(i, B);
    return { changed: Math.abs(from - i.size) > 5e-3 || w0 !== i.wrap, shrunk: i.size < i.base - 5e-3, ok, from: i.base, to: i.size };
  }
  function shrinkIn(i, B) {
    const [w, h2] = aabb(i.w, i.h, i.rot), k2 = Math.min(1, B.w * (1 - EDGE) / w, B.h * (1 - EDGE) / h2);
    i.w *= k2;
    i.h *= k2;
    if (i.size) {
      i.size *= k2;
      if (i.wrap) i.wrap *= k2;
    }
    fit(i);
    return slideIn(i, B);
  }

  // src/ui/panels.js
  var io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && e.target._draw) {
      const f3 = e.target._draw;
      e.target._draw = null;
      io.unobserve(e.target);
      f3();
    }
  }), { rootMargin: "240px" });
  var lazy = (el, f3) => {
    el._draw = f3;
    io.observe(el);
    return el;
  };
  var PANELS = { stickers: library, photos, words: words2, papers, goals, layers, props };
  var COL = [["red", "#b8293d", "أحمر", "Red"], ["pink", "#e9a9b8", "وردي", "Pink"], ["yellow", "#e6b93f", "أصفر", "Yellow"], ["green", "#6f8f6a", "أخضر", "Green"], ["blue", "#3f6f9a", "أزرق", "Blue"], ["purple", "#8a6fb8", "بنفسجي", "Purple"], ["brown", "#9c6b3f", "بني", "Brown"], ["dark", "#241a2c", "غامق", "Dark"], ["light", "#fbf6ee", "فاتح", "Light"]];
  var into = (cv, g2, m = 150) => {
    const k2 = m / Math.max(g2.width, g2.height);
    cv.width = Math.max(1, g2.width * k2);
    cv.height = Math.max(1, g2.height * k2);
    cv.getContext("2d").drawImage(g2, 0, 0, cv.width, cv.height);
  };
  var pickFile = (accept, multiple, on, act, cap) => {
    document.querySelectorAll(".pickf").forEach((e) => e.remove());
    const i = h("input", { type: "file", class: "pickf", accept, multiple, capture: cap ? "environment" : null, "data-act": act, tabindex: "-1", "aria-hidden": "true" });
    i.onchange = () => {
      const f3 = [...i.files];
      i.remove();
      f3.length && on(f3);
    };
    document.body.append(i);
    i.click();
  };
  var IMG = "image/jpeg,image/png,image/webp,image/heic,image/heif";
  var seg = (label, list, cur, on, cls = "") => h("div", { class: "seg " + cls, role: "group", "aria-label": label }, list.map(([id, name, act]) => h("button", { type: "button", "aria-pressed": String(id === cur), "data-act": act || null, onclick: () => on(id) }, name)));
  function tile2(app2, a, after) {
    const fav = app2.prefs.fav.includes(a.id), im = h("img", { alt: "", draggable: "true", loading: "lazy", decoding: "async" });
    im.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/x-sticker", a.id);
      e.dataTransfer.effectAllowed = "copy";
    });
    const name = t(a.ar, a.en), b2 = h("button", { type: "button", class: "stk " + (a.look || "") + (a.kind2 === "pic" || a.cat === "scene" ? " pic" : ""), "data-sticker": a.id, "aria-label": name, title: name, onclick: () => {
      app2.used(a.id);
      app2.add(stickerItem(a.id, { out: ["doodle", "tape", "scene"].includes(a.cat) || a.kind2 === "pic" ? 0 : a.look === "photo" ? 0.06 : 0.1 }));
    } }, im, h("span", { class: "cap" }, a.short ? t(...a.short) : name), a.look === "photo" && app2.physical() ? h("small", { class: "res", title: t("أكبر عرض بطباعة مقبولة", "Widest good print") }, t(`لحد ${cmAt(a.w, OKAY).toFixed(1)} سم`, `to ${cmAt(a.w, OKAY).toFixed(1)} cm`)) : "", a.credit ? h("small", { class: "crd", dir: "auto" }, (a.credit.drawing ? t("رسم، ", "Drawing, ") : "") + a.credit.author + ", " + a.credit.license) : "");
    lazy(b2, async () => {
      if (a.src === "card") await app2.fonts();
      im.src = await thumb(a);
    });
    const f3 = h("button", { type: "button", class: "fav" + (fav ? " on" : ""), "aria-pressed": String(fav), "aria-label": t("مفضلة: ", "Favourite: ") + name, onclick: () => {
      const on = app2.toggleFav(a.id);
      f3.classList.toggle("on", on);
      f3.setAttribute("aria-pressed", String(on));
      after?.(on);
    } }, icon("star", 17));
    return h("div", { class: "cell", role: "listitem" }, b2, f3);
  }
  function mineTile(app2, q, again) {
    const c2 = h("canvas", {}), name = t(q.ar, q.en) || q.ar || t("بلا اسم", "No name"), b2 = h("button", { type: "button", class: "stk", "data-mine": q.id, "aria-label": name, onclick: () => app2.add(sanitizeItem({ id: uid2(), type: "image", img: q.id, ar: q.w / q.h, name: q.ar, out: q.pic ? 0 : 0.1, x: 0, y: 0, w: 5, h: 5 })) }, c2, h("span", { class: "cap" }, name));
    lazy(b2, async () => {
      const g2 = await image(q.id);
      g2 && into(c2, g2);
    });
    return h("div", { class: "cell", role: "listitem" }, b2, h("button", { type: "button", class: "fav", "aria-label": t("تسمية أو حذف: ", "Rename or remove: ") + name, onclick: async () => {
      const r = await prompt(t("اسم الستكر", "Sticker name"), q.ar || "", t("الاسم يخليه يطلع بالبحث.", "A name makes it show up in search."), t("حذفه من ستكراتي", "Remove from my stickers"));
      if (r === null) return;
      if (r === false) app2.prefs.mine = app2.prefs.mine.filter((x) => x.id !== q.id);
      else q.ar = r.slice(0, 40);
      app2.savePrefs();
      again();
    } }, icon("edit", 16)));
  }
  function library(app2) {
    const s = app2.ui.st, body = h("div", { class: "lib" }), scopes = [["all", t("الكل", "All"), "scope-all"], ["fav", t("مفضلتي", "Favourites"), "scope-fav"], ["mine", t("ستكراتي", "My stickers"), "scope-mine"], ["recent", t("الأخيرة", "Recent"), "scope-recent"]], cat = CATS.find((c2) => c2[0] === s.cat), reset = (o) => {
      Object.assign(s, o);
      s.open = "";
      app2.panel(true);
    };
    const go = (q2) => {
      s.q = q2;
      s.open = "";
      app2.panel(true);
    };
    const index = () => {
      const d = app2.doc, P3 = pools(d.areas, d.style, rng(7), "ar"), sug = [];
      for (let k2 = 0; k2 < 8; k2++) for (const l of [P3.pics, P3.goals, P3.cards]) if (l[k2] && !sug.includes(l[k2])) sug.push(l[k2]);
      const S7 = styleOf(d.style);
      body.replaceChildren(h("h3", {}, t("الأقسام", "Sections")), h("div", { class: "cats" }, CATS.map(([id, a, e, cv]) => {
        const im = h("img", { alt: "", decoding: "async" }), b2 = h("button", { type: "button", class: "catb", "data-cat": id, onclick: () => reset({ cat: id }) }, im, h("b", {}, t(a, e)), h("small", {}, id === "artists" ? t(`${artists_data_default.length} اسم`, `${artists_data_default.length} names`) : String(members(id).length)));
        lazy(b2, async () => {
          const q2 = asset(cv) || members(id)[0];
          if (!q2) return;
          if (q2.src === "card") await app2.fonts();
          im.src = await thumb(q2);
        });
        return b2;
      })), sug.length ? h("h3", {}, t(`يناسب هدفك و«${S7.ar}»`, `For your goals in ${S7.en}`)) : "", h("div", { class: "grid", role: "list" }, sug.slice(0, 18).map((id) => tile2(app2, asset(id)))), h("h3", {}, t("ينطلب هواية", "Often searched")), h("div", { class: "wrap" }, (t("a", "b") === "a" ? POPULAR : POPULAR_EN).map((q2) => h("button", { type: "button", class: "chip", onclick: () => go(q2) }, q2))));
    };
    const nameBtn = (a) => h("button", { type: "button", class: "artb", "data-artist": a.id, onclick: () => go(t(a.ar, a.en)) }, h("b", { dir: "auto" }, t(a.ar, a.en)), h("small", { dir: "auto" }, t(a.en, a.ar)));
    const roll = () => body.replaceChildren(...GROUPS.flatMap(([g2, ar, en]) => [h("h3", {}, t(ar, en)), h("div", { class: "arts" }, artists_data_default.filter((a) => a.grp === g2).map(nameBtn))]), h("p", { class: "hint" }, t("ماكو اسم فنانتك؟ اكتبي أي اسم من «نص»، أو ارفعي صورتك من «صوري».", "Not on the list? Write any name from Text, or add your own picture from Photos.")));
    const page = (r) => {
      const one2 = r.artists.length === 1 ? r.artists[0] : null, nm2 = one2 ? t(one2.ar, one2.en) : "", pics = r.list.filter((a) => a.look === "photo"), paper = r.list.filter((a) => a.look !== "photo"), grid = (l, f3) => h("div", { class: "grid", role: "list" }, l.map(f3)), out = [];
      for (const a of r.artists) {
        const own2 = r.photos.filter((m) => m.artist === a.id), pp = pics.filter((x) => x.artist === a.id), cd = paper.filter((x) => x.artist === a.id), n = t(a.ar, a.en);
        out.push(h("section", { class: "artp", "data-page": a.id }, h("h3", { class: "artn", dir: "auto" }, n, h("small", { dir: "auto" }, t(a.en, a.ar))), pp.length ? grid(pp, (x) => tile2(app2, x)) : "", own2.length ? [h("h4", {}, t("صورك إنتِ", "Your pictures")), grid(own2, (x) => mineTile(app2, x, fill))] : "", s.scope === "all" ? h("div", { class: "artup" }, pp.length ? "" : h("p", {}, t(`ما عدنا صورة مرخصة لـ${n} بعد.`, `We have no licensed picture of ${n} yet.`)), h("button", { type: "button", class: "btn", "data-act": "artist-photo", onclick: () => pickFile(IMG, true, (f3) => app2.addArtist(f3, a.id), "file") }, icon("image"), t("حطي صورة من جهازك", "Add a picture from your device")), h("p", { class: "hint" }, t("تبقى على جهازك وتنحفظ باسم الفنان. للوحتك الشخصية، مو للبيع.", "It stays on your device under this name. For your own board, not for sale."))) : "", cd.length ? [h("h4", {}, t("قطع بالاسم", "Pieces with the name")), grid(cd, (x) => tile2(app2, x))] : ""));
      }
      if (r.general.length) out.push(h("section", { class: "artg" }, h("h3", {}, t("أجواء حفلات عامة", "General concert scenes")), h("p", { class: "hint" }, one2 ? t(`هاي صور مولّدة، وماكو بيها ${nm2}.`, `These pictures are generated. ${nm2} is not in them.`) : t("هاي صور مولّدة، وماكو بيها أي فنان حقيقي.", "These pictures are generated. No real artist is in them.")), grid(r.general, (x) => tile2(app2, x))));
      if (s.scope === "all") out.push(h("p", { class: "hint" }, t("الاسم للبحث والكتابة على لوحتك. ما يعني إن الفنان يتعاون ويانا أو يدعم التطبيق.", "Names are for searching and writing on your board. They do not mean the artist works with us or endorses this app.")));
      return out;
    };
    const fill = () => {
      if (s.scope === "all" && s.cat === "artists" && !s.q.trim() && !s.look) {
        foot.textContent = "";
        return roll();
      }
      if (s.scope === "all" && !s.q.trim() && !s.cat && !s.look && !s.color && !s.style) {
        foot.textContent = "";
        return index();
      }
      const r = search(s.q, { ...s, fav: app2.prefs.fav, recent: app2.prefs.recent, mine: app2.prefs.mine }), n = r.list.length, grid = h("div", { class: "grid", role: "list" }), out = [];
      foot.textContent = n ? r.partial ? t(`ماكو شي يجمع الكلمات كلها. هاي أقرب ${n} نتيجة.`, `Nothing matches every word. Here are the closest ${n}.`) : t(`${n} نتيجة`, `${n} results`) : "";
      if (r.sure && (n || r.photos.length)) {
        foot.textContent = "";
        return body.replaceChildren(...page(r));
      }
      if (r.artists?.length && s.scope === "all") out.push(h("div", { class: "wrap ask", "data-act": "artist-ask" }, h("span", {}, t("تقصدين فنان؟", "An artist?")), r.artists.map((a) => h("button", { type: "button", class: "chip", "data-artist": a.id, onclick: () => go(t("الفنان " + a.ar, "artist " + a.en)) }, t(a.ar, a.en)))));
      else if (s.scope === "all" && !s.cat && r.list.some((a) => FIGURES.has(a.id)) && s.q.trim()) out.push(h("button", { type: "button", class: "moreb arl", "data-act": "to-artists", onclick: () => reset({ cat: "artists", q: "" }) }, t("شوفي الفنانين بالاسم", "See artists by name")));
      const more = (from) => {
        for (const a of r.list.slice(from, from + 60)) grid.append(s.scope === "mine" ? mineTile(app2, a, fill) : tile2(app2, a, () => s.scope === "fav" && fill()));
        if (r.list.length > from + 60) {
          const m = h("span", { class: "cell" });
          grid.append(m);
          lazy(m, () => {
            m.remove();
            more(from + 60);
          });
        }
      };
      if (n) {
        more(0);
        out.push(grid);
        if (r.device && s.scope === "all") out.push(h("div", { class: "artup dev" }, h("p", {}, t("رسوماتنا للأجهزة عامة وبلا اسم شركة. تريدين موديل معيّن؟ حطي صورته من جهازك واضغطي «ستكر».", "Our devices are general drawings with no maker’s name. Want an exact model? Add its picture from your device and press Sticker.")), h("button", { type: "button", class: "btn", "data-act": "device-photo", onclick: () => pickFile(IMG, true, (f3) => app2.addFiles(f3), "file") }, icon("image"), t("حطي صورة من جهازك", "Add a picture from your device"))));
      } else {
        const none = { fav: t("ماكو شي بالمفضلة. اضغطي القلب على أي ستكر.", "No favourites yet. Tap the heart on any sticker."), recent: t("الستكرات اللي تستعملينها تطلع هنا.", "Stickers you use show up here."), mine: t("ماكو ستكرات منك لهسه.", "You have no stickers of your own yet.") }[s.scope], q2 = s.q.trim(), cs = q2 ? catsFor(q2) : [];
        out.push(h("div", { class: "none" }, h("p", {}, h("b", {}, q2 ? t(`ماكو نتيجة لـ«${q2}»`, `No results for "${q2}"`) + (s.scope !== "all" ? t(" هنا", " here") : "") : none || t("ماكو نتيجة بهذي الفلاتر.", "Nothing matches these filters."))), r.outside ? h("button", { type: "button", class: "btn pri", "data-act": "search-all", onclick: () => reset({ scope: "all", cat: "", look: "", color: "", style: "" }) }, t(`شوفي ${r.outside} نتيجة بكل المكتبة`, `See ${r.outside} in the whole library`)) : "", r.tips.length ? [h("p", { class: "hint" }, t("تقصدين:", "Did you mean:")), h("div", { class: "wrap" }, r.tips.map((x) => h("button", { type: "button", class: "chip", "data-act": "tip", onclick: () => go(t(x.ar, x.en)) }, t(x.ar, x.en))))] : "", cs.length ? h("div", { class: "wrap" }, cs.map((c2) => h("button", { type: "button", class: "chip", onclick: () => reset({ cat: c2[0], q: "" }) }, t(c2[1], c2[2])))) : "", h("button", { type: "button", class: "btn", "data-act": "none-upload", onclick: () => pickFile(IMG, true, (f3) => app2.addFiles(f3), "file") }, icon("image"), t("ارفعي صورتك بدالها", "Use your own picture"))));
      }
      if (s.scope === "mine") out.push(h("div", { class: "two" }, btn("cut", t("فصل شيت ستكرات", "Split a sticker sheet"), () => pickFile("image/jpeg,image/png,image/webp", false, (f3) => app2.sheet(f3[0]), "sheet-file"), { class: "big", act: "sheet" }), btn("folder", t("فتح حزمة صور ZIP", "Open a picture pack (ZIP)"), () => pickFile(".zip,application/zip", true, (f3) => app2.importPacks(f3), "pack-file"), { class: "big", act: "pack" })));
      body.replaceChildren(...out);
    };
    let tm;
    const q = h("input", { type: "search", id: "q", placeholder: { all: t("حفلة، سيارة، فستان، باريس…", "Concert, car, dress, Paris…"), fav: t("دوّري بمفضلتك", "Search favourites"), mine: t("دوّري بستكراتك", "Search my stickers"), recent: t("دوّري بالأخيرة", "Search recent") }[s.scope], "aria-label": t("دوّري بالمكتبة", "Search the library"), enterkeyhint: "search", autocomplete: "off", oninput: () => {
      clearTimeout(tm);
      tm = setTimeout(() => {
        s.q = q.value;
        fill();
        els2().scrollTop = 0;
      }, 120);
    }, onkeydown: (e) => e.key === "Enter" && q.blur() }), els2 = () => app2.els.panel.querySelector(".pbody");
    q.value = s.q;
    const foot = h("p", { class: "count", role: "status" }), drop = (k2, label, on, val) => h("button", { type: "button", class: "drop" + (on ? " on" : ""), "aria-expanded": String(s.open === k2), "data-act": "f-" + k2, onclick: () => {
      s.open = s.open === k2 ? "" : k2;
      app2.panel();
    } }, h("span", {}, on ? val : label), icon("down", 13));
    const opt = (id, cur, name, set, x) => h("button", { type: "button", class: "opt", "aria-pressed": String(id === cur), onclick: () => reset(set) }, x || null, name), menu2 = { cat: () => [opt("", s.cat, t("كل الأقسام", "All sections"), { cat: "" }), ...CATS.map(([id, a, e]) => opt(id, s.cat, t(a, e), { cat: id }))], style: () => [opt("", s.style, t("كل الستايلات", "Any style"), { style: "" }), ...STYLES.map((x) => opt(x.id, s.style, t(x.ar, x.en), { style: x.id }))], color: () => [opt("", s.color, t("كل الألوان", "Any colour"), { color: "" }), ...COL.map(([id, c2, a, e]) => opt(id, s.color, t(a, e), { color: id }, h("i", { class: "dot", style: { background: c2 } })))], look: () => [opt("", s.look, t("كل الأنواع", "Any kind"), { look: "" }), ...LOOKS.map(([id, a, e]) => opt(id, s.look, t(a, e), { look: id }))] };
    const nm = (l, id) => {
      const x = l.find((y) => (y.id || y[0]) === id);
      return x ? t(x.ar || (x.length > 3 ? x[2] : x[1]), x.en || (x.length > 3 ? x[3] : x[2])) : "";
    };
    fill();
    const clr = h("button", { type: "button", class: "clr", "data-act": "clear", "aria-label": t("مسح البحث والفلاتر", "Clear search and filters"), onclick: () => reset({ q: "", cat: "", look: "", color: "", style: "" }) }, icon("close", 16)), sync = () => clr.hidden = !(s.q || s.cat || s.look || s.color || s.style);
    q.addEventListener("input", () => {
      s.q = q.value;
      sync();
    });
    sync();
    return { top: h("div", { class: "find" }, icon("search"), q, clr), head: [seg(t("وين أدوّر", "Where to search"), scopes, s.scope, (v) => reset({ scope: v, ...v === "mine" ? { cat: "", look: "", color: "", style: "" } : {} })), s.scope === "mine" ? "" : h("div", { class: "drops" }, drop("cat", t("القسم", "Section"), s.cat, cat && t(cat[1], cat[2])), drop("style", t("الستايل", "Style"), s.style, nm(STYLES, s.style)), drop("color", t("اللون", "Colour"), s.color, nm(COL, s.color)), drop("look", t("النوع", "Kind"), s.look, nm(LOOKS, s.look))), s.open ? h("div", { class: "menu", role: "group" }, menu2[s.open]()) : ""], body: [foot, body] };
  }
  function photos(app2) {
    const s = app2.ui, all2 = app2.doc.items.filter((i) => i.type === "image"), ids = /* @__PURE__ */ new Map();
    for (const i of all2) {
      const k2 = i.orig || i.img;
      if (!ids.has(k2)) ids.set(k2, i.name || i.cap || "");
    }
    const grid = h("div", { class: "grid", role: "list" }), fill = () => {
      const q2 = (s.phq || "").trim(), l = [...ids].filter(([, n]) => !q2 || search(q2, { scope: "mine", mine: [{ id: "x", ar: n }] }).list.length);
      grid.replaceChildren(...l.map(([id, n]) => {
        const c2 = h("canvas", {}), name = n || t("صورة بلا اسم", "Untitled photo"), b2 = h("button", { type: "button", class: "stk ph", "aria-label": t("أضيفي مرة ثانية: ", "Add again: ") + name, onclick: async () => {
          const r = await get("blobs", id);
          if (r) app2.add(sanitizeItem({ id: uid2(), type: "image", img: id, ar: r.w / r.h, name: n, frame: "none", x: 0, y: 0, w: 6, h: 6 }));
        } }, c2, h("span", { class: "cap", dir: "auto" }, name));
        lazy(b2, async () => {
          const g2 = await image(id);
          g2 && into(c2, g2);
        });
        return h("div", { class: "cell", role: "listitem" }, b2, h("button", { type: "button", class: "fav", "aria-label": t("تسمية الصورة: ", "Rename photo: ") + name, onclick: async () => {
          const r = await prompt(t("اسم الصورة", "Photo name"), n, t("الاسم يساعدك تلكينها بالبحث.", "A name helps you find it."));
          if (typeof r !== "string") return;
          for (const i of all2) if ((i.orig || i.img) === id) r.trim() ? i.name = r.trim().slice(0, 60) : delete i.name;
          app2.commit();
          app2.panel();
        } }, icon("edit", 16)));
      }), ...l.length || !ids.size ? [] : [h("p", { class: "hint" }, t("ماكو صورة بهذا الاسم بصورك.", "None of your photos has that name."))]);
    };
    const q = h("input", { type: "search", "data-act": "photo-q", placeholder: t("دوّري بأسماء صورك", "Search your photos by name"), "aria-label": t("دوّري بصورك", "Search your photos"), oninput: () => {
      s.phq = q.value;
      fill();
    } });
    q.value = s.phq || "";
    fill();
    return { head: [h("div", { class: "two" }, btn("image", t("من المعرض", "From gallery"), () => pickFile(IMG, true, (f3) => app2.addFiles(f3), "file"), { class: "big", act: "gallery" }), btn("camera", t("الكاميرا", "Camera"), () => pickFile(IMG, false, (f3) => app2.addFiles(f3), "file", true), { class: "big", act: "camera" })), ids.size ? h("div", { class: "find" }, icon("search"), q) : ""], body: [ids.size ? h("h3", {}, t("صور هذا المشروع", "Photos in this project")) : "", grid, h("p", { class: "hint" }, t("صورك تبقى على جهازك وما تنرفع لأي مكان. نشيل منها الموقع وبيانات الكاميرا. تكدرين تلصقين أو تسحبين صورة على اللوحة.", "Your photos stay on this device and are never uploaded. Location and camera data are removed. You can also paste or drop a picture on the board."))] };
  }
  function words2(app2) {
    const s = app2.ui, grid = h("div", { class: "grid words", role: "list" }), own2 = (o = {}) => {
      app2.add(phraseItem({ id: "own", text: t("اكتبي هنا", "Type here"), font: "El Messiri", ink: "#2b1b2e", paper: "#fffdf8", treat: "plain" }, o));
      app2.ui.sec = "write";
      app2.open("props", "text");
    };
    const paint = (c2, i, w = 260, hh = 120) => {
      const l = layout(i), k2 = Math.min(w / l.w, hh / l.h), q2 = drawText(i, k2);
      c2.width = q2.width;
      c2.height = q2.height;
      c2.getContext("2d").drawImage(q2, 0, 0);
    };
    const fill = () => {
      const l = searchPhrases(s.wq || "", s.words);
      grid.replaceChildren(...l.length ? l.map((p2) => {
        const c2 = h("canvas", {}), b2 = h("button", { type: "button", class: "stk w", "data-phrase": p2.id, "aria-label": p2.text, onclick: () => app2.add(phraseItem(p2)) }, c2);
        lazy(b2, async () => {
          await app2.fonts();
          paint(c2, phraseItem(p2));
        });
        return h("div", { class: "cell", role: "listitem" }, b2);
      }) : [h("p", { class: "hint" }, t("ماكو عبارة بهذا المعنى. اكتبيها إنتِ من زر «اكتبي نصك».", "No phrase like that. Write your own with the button above."))]);
    };
    const themes = h("div", { class: "grid words" }, LETTERING.map(([id, a, e, o]) => {
      const c2 = h("canvas", {}), i = phraseItem({ id: "th" + id, text: t("سنتي الحلوة", "my year"), font: "El Messiri", ink: "#2b1b2e", paper: "#fffdf8", treat: "plain" }, theme(o, t("ا", "a"))), b2 = h("button", { type: "button", class: "stk w" + (id === "neon" || id === "poster" ? " dk" : ""), "data-theme": id, "aria-label": t(a, e), onclick: () => own2(theme(o, t("ا", "a"))) }, c2, h("span", { class: "cap" }, t(a, e)));
      lazy(b2, async () => {
        await app2.fonts();
        paint(c2, i, 260, 90);
      });
      return h("div", { class: "cell" }, b2);
    }));
    const q = h("input", { type: "search", "data-act": "word-q", placeholder: t("دوّري بالعبارات: زواج، سفر، نجاح…", "Search phrases: wedding, travel…"), "aria-label": t("دوّري بالعبارات", "Search phrases"), oninput: () => {
      s.wq = q.value;
      fill();
    } });
    q.value = s.wq || "";
    fill();
    return { head: [h("div", { class: "two" }, btn("edit", t("اكتبي نصك", "Write your own"), () => own2(), { class: "big", act: "own-text" }), btn("target", t("أهدافي وخطواتي", "My goals and steps"), () => app2.open("goals"), { class: "big", act: "goals" })), h("div", { class: "find" }, icon("search"), q)], body: [s.wq ? "" : [h("h3", {}, t("ستايل جاهز للكتابة", "Ready lettering")), themes, h("h3", {}, t("عبارات تكدرين تعدلينها", "Phrases you can edit"))], seg(t("اللغة", "Language"), [["all", t("الكل", "All")], ["ar", "عربي"], ["en", "English"]], s.words, (v) => {
      s.words = v;
      app2.panel();
    }), grid] };
  }
  var theme = (o, text) => {
    const { en, ...r } = o;
    return { ls: 0, sw: 0, fx: "none", cv: 0, paper: "#fffdf8", ...r, font: dirOf(text) === "rtl" ? o.font : en };
  };
  var DC = { paper: "#fffaf0", cork: "#c8935a", kraft: "#c79f6e", linen: "#e6e8e6", grid: "#f2f7fd", ruled: "#fffef8", dots: "#fffaf5", gingham: "#f9c9d6", news: "#ece7dc", clouds: "#cfc4ee", velvet: "#241a3a", wood: "#a8703f", chalk: "#2b3b36", plain: "#e9e4e6" };
  function papers(app2) {
    const d = app2.doc, sec = app2.ui.bg || "style", pal = ["#b8293d", "#e9a9b8", "#e6b93f", "#bfe0d4", "#bcd9ee", "#c3b1ec", "#fffdf8", "#c99c69"], out = [];
    if (sec === "style") out.push(h("p", { class: "hint" }, t("الستايل يرتّب اقتراحات المكتبة. شغلك على اللوحة ما يتغير إلا إذا طلبتِ.", "A style reorders what the library suggests. Nothing on your board changes unless you ask.")), h("div", { class: "ids" }, STYLES.map((s) => h("button", { type: "button", class: "styl", "data-ident": s.id, "aria-pressed": String(s.id === styleOf(d.style).id), onclick: () => {
      d.style = s.id;
      app2.commit();
      app2.panel();
      toast(t(`المكتبة هسه تقترح «${s.ar}».`, `The library now suggests ${s.en}.`), [t("غيّري الخلفية هم", "Change background too"), () => {
        d.bg = { kind: s.bg[0], color: s.bg[1] };
        app2.commit();
      }]);
    } }, h("img", { alt: "", src: app2.styleThumb(s.id), width: "84", height: "119" }), t(s.ar, s.en)))), btn("magic", t("أضيفي 3 قطع من هذا الستايل", "Add 3 pieces in this style"), app2.inspire, { class: "big wide", act: "style-add" }));
    if (sec === "bg") {
      const bgs = h("div", { class: "grid bgs" });
      for (const k2 of BGS) {
        const c2 = h("canvas", { width: "110", height: "80" });
        lazy(c2, () => drawBg(c2.getContext("2d"), { kind: k2, color: DC[k2] }, 5.5, 4, 20));
        bgs.append(h("button", { type: "button", class: "bgb", "aria-pressed": String(d.bg.kind === k2), onclick: () => {
          d.bg = { kind: k2, color: DC[k2] };
          app2.commit();
          app2.panel();
        } }, c2, h("span", {}, t(...BG_META[k2]))));
      }
      out.push(bgs, colors(t("لون الخلفية", "Background colour"), d.bg.color, (c2, live2) => {
        d.bg = { ...d.bg, color: c2 };
        live2 ? app2.stage.paintBg() : (app2.commit(), app2.panel());
      }));
    }
    if (sec === "paper") {
      const g2 = h("div", { class: "grid" });
      [["torn", 0, "none"], ["rect", 4, "gingham"], ["circle", 2, "dots"], ["scallop", 1, "none"], ["arch", 3, "none"], ["torn", 6, "ruled"], ["tag", 7, "none"], ["heart", 1, "stripes"], ["torn", 5, "stripes"], ["rect", 6, "grid"], ["torn", 6, "news"], ["scallop", 2, "none"]].forEach(([shape, c2, pat2], n) => {
        const hh = ["circle", "scallop", "heart"].includes(shape) ? 7 : shape === "tag" ? 4 : 5.5, i = sanitizeItem({ id: uid2(), type: "shape", shape, color: pal[c2], pat: pat2, w: 7, h: hh, seed: n + 3, role: "decor" });
        g2.append(h("div", { class: "cell" }, h("button", { type: "button", class: "stk", "aria-label": t("ورقة ملونة", "Coloured paper"), onclick: () => app2.add({ ...i, id: uid2(), seed: Math.random() * 999 | 0 }, "low") }, h("img", { alt: "", src: url(shapeSvg(i)) }))));
      });
      out.push(g2);
    }
    if (sec === "size") {
      const num3 = (v, l, on) => h("input", { type: "number", min: "3", max: "200", step: "0.5", value: String(v), inputmode: "decimal", "aria-label": l, onchange: (e) => on(Math.min(200, Math.max(3, +e.target.value || v))) });
      out.push(h("div", { class: "wrap" }, PRESETS.map((p2) => h("button", { type: "button", class: "chip", "aria-pressed": String(d.board.preset === p2[0]), onclick: () => app2.resize(p2[3], p2[4], p2[0]) }, t(p2[1], p2[2])))), h("div", { class: "row" }, num3(d.board.w, t("العرض سم", "Width cm"), (v) => app2.resize(v, d.board.h, "custom")), h("span", {}, "×"), num3(d.board.h, t("الارتفاع سم", "Height cm"), (v) => app2.resize(d.board.w, v, "custom")), h("span", {}, t("سم", "cm")), btn("rotate", t("قلب الاتجاه", "Turn"), () => app2.resize(d.board.h, d.board.w, d.board.preset), { act: "orient" })));
    }
    return { head: [seg(t("الخلفية", "Background"), [["style", t("الستايل", "Style"), "sec-style"], ["bg", t("الخلفية", "Background"), "sec-bg"], ["paper", t("ورق ملون", "Papers"), "sec-paper"], ["size", t("القياس", "Size"), "sec-size"]], sec, (v) => {
      app2.ui.bg = v;
      app2.panel(true);
    })], body: out };
  }
  function goals(app2) {
    const g2 = app2.doc.goals;
    while (g2.list.length < 3) g2.list.push({ t: "", step: "", date: "" });
    const save = () => app2.commit(), f3 = (o, k2, ph, type = "text", max = 120) => {
      const i = h("input", { type, maxlength: String(max), placeholder: ph, "aria-label": ph, onchange: () => {
        o[k2] = i.value;
        save();
      } });
      i.value = o[k2];
      return i;
    }, on = new Set(app2.doc.areas);
    return { head: [], body: [h("h3", {}, t("أهداف هاي اللوحة", "Goals of this board")), h("p", { class: "hint" }, t("المكتبة و«ألهمني» يقترحون على أساسها.", 'The library and "Inspire me" follow these.')), h("div", { class: "wrap" }, GOALS.map(([id, a, e]) => h("button", { type: "button", class: "chip", "data-goal": id, "aria-pressed": String(on.has(id)), onclick: () => {
      on.has(id) ? on.delete(id) : on.add(id);
      app2.doc.areas = [...on].slice(0, 12);
      app2.commit();
      app2.panel();
    } }, t(a, e)))), h("h3", {}, t("اكتبي هدفك وأول خطوة", "Write a goal and its first step")), h("div", { class: "fld" }, h("span", { class: "fl" }, t("كلمة السنة", "Word of the year")), f3(g2, "word", t("مثلاً: تركيز", "e.g. focus"), "text", 40)), ...g2.list.map((q, n) => h("fieldset", { class: "goal" }, h("legend", {}, t(`الهدف ${n + 1}`, `Goal ${n + 1}`)), f3(q, "t", t("شنو تريدين توصلين له؟", "What do you want to reach?")), f3(q, "step", t("أول خطوة صغيرة", "First small step"), "text", 160), f3(q, "date", t("تاريخ أول خطوة", "Date of the first step"), "date"))), h("button", { type: "button", class: "btn pri", "data-act": "goals-add", onclick: () => app2.goalsToBoard() }, t("حطيها على اللوحة", "Put them on the board"))] };
  }
  function layers(app2) {
    const st = app2.stage, L3 = [...app2.doc.items].reverse(), n = st.sel.size, one2 = n === 1 ? st.selected()[0] : null, off = !n, list = h("ol", { class: "lay" }), act = (ic, label, f3, a, dis) => btn(ic, label, f3, { act: a, disabled: off || dis });
    L3.forEach((i) => {
      const c2 = h("canvas", { class: "lth" }), on = st.sel.has(i.id), cv = st.nodes.get(i.id)?.cv;
      if (cv) into(c2, cv, 72);
      const li = h("li", { class: (on ? "on " : "") + (i.hidden ? "hid" : ""), "data-layer": i.id }, h("button", { type: "button", class: "grip", "aria-label": t("اسحبي لتغيير الترتيب: ", "Drag to reorder: ") + nameOf(i), onkeydown: (e) => {
        const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        app2.order(d, [i.id], true);
        app2.els.panel.querySelector(`[data-layer="${i.id}"] .grip`)?.focus();
      } }, icon("grip", 20)), h("button", { type: "button", class: "nm", dir: "auto", "aria-pressed": String(on), onclick: (e) => {
        const add2 = e.shiftKey || st.multi;
        const s = new Set(st.sel);
        if (add2) {
          on ? s.delete(i.id) : s.add(i.id);
          st.select(s);
        } else st.select([i.id], false, true);
      } }, c2, h("span", {}, nameOf(i)), i.group ? icon("group", 14) : ""), btn(i.hidden ? "eyeoff" : "eye", i.hidden ? t("إظهار", "Show") : t("إخفاء", "Hide"), () => {
        i.hidden = !i.hidden;
        app2.commit();
      }, { show: false, act: "layer-eye" }), btn(i.lock ? "lock" : "unlock", i.lock ? t("فتح القفل", "Unlock") : t("قفل", "Lock"), () => {
        i.lock = !i.lock;
        app2.commit();
      }, { show: false, act: "layer-lock" }));
      list.append(li);
      drag(li, i);
    });
    function drag(li, i) {
      const g2 = li.querySelector(".grip");
      let y0 = 0, on = false, to = 0, from = 0, H = 1, sc, tm;
      g2.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        e.preventDefault();
        g2.setPointerCapture(e.pointerId);
        y0 = e.clientY;
        on = true;
        H = li.offsetHeight + 2;
        from = to = [...list.children].indexOf(li);
        sc = li.closest(".pbody");
        li._s = sc.scrollTop;
        li.classList.add("lift");
      });
      const mv = (y) => {
        const d = y - y0 + (sc.scrollTop - li._s);
        to = Math.max(0, Math.min(L3.length - 1, from + Math.round(d / H)));
        li.style.transform = `translateY(${d}px)`;
        [...list.children].forEach((k2, n2) => {
          if (k2 !== li) k2.style.transform = n2 > from && n2 <= to ? `translateY(${-H}px)` : n2 < from && n2 >= to ? `translateY(${H}px)` : "";
        });
      };
      g2.addEventListener("pointermove", (e) => {
        if (!on) return;
        mv(e.clientY);
        clearInterval(tm);
        const r = sc.getBoundingClientRect(), v = e.clientY > r.bottom - 36 ? 9 : e.clientY < r.top + 36 ? -9 : 0;
        if (v) tm = setInterval(() => {
          sc.scrollTop += v;
          mv(e.clientY);
        }, 16);
      });
      const end = (ok) => {
        if (!on) return;
        on = false;
        clearInterval(tm);
        if (ok && to !== from) {
          const a = app2.doc.items, x = a.splice(a.indexOf(i), 1)[0];
          a.splice(L3.length - 1 - to, 0, x);
          st.select([i.id], true);
          app2.commit();
        } else app2.panel();
      };
      g2.addEventListener("pointerup", () => end(true));
      g2.addEventListener("pointercancel", () => end(false));
    }
    return { head: [h("div", { class: "ltools" }, act("top", t("للأعلى", "To top"), () => app2.order(2), "l-top"), act("up", t("خطوة فوق", "Up one"), () => app2.order(1), "l-up"), act("down", t("خطوة تحت", "Down one"), () => app2.order(-1), "l-down"), act("bottom", t("للأسفل", "To bottom"), () => app2.order(-2), "l-bottom"), act("edit", t("تسمية", "Rename"), () => app2.rename(one2), "l-name", !one2), act("copy", t("نسخة", "Copy"), app2.dup, "l-dup"), act("group", n > 1 && st.selected().every((i) => i.group && i.group === st.selected()[0].group) ? t("فك", "Ungroup") : t("تجميع", "Group"), app2.group, "l-group", n < 2), act("trash", t("حذف", "Delete"), app2.del, "l-del")), h("label", { class: "swl" }, h("input", { type: "checkbox", checked: st.multi, "data-act": "l-multi", onchange: (e) => app2.setMulti(e.target.checked) }), h("span", {}, n > 1 ? t(`محدد ${n} قطع`, `${n} selected`) : t("تحديد أكثر من قطعة", "Select several")))], body: [L3.length ? h("p", { class: "hint" }, t("الأول بالقائمة هو الأعلى باللوحة. اسحبي من النقاط.", "First in the list is on top of the board. Drag by the dots.")) : h("p", { class: "hint" }, t("اللوحة فارغة. ابدي من المكتبة.", "The board is empty. Start from the library.")), list] };
  }
  var N2 = { frame: { none: ["بدون", "None"], polaroid: ["بولارويد", "Polaroid"], round: ["زوايا ناعمة", "Rounded"], circle: ["دائرة", "Circle"], torn: ["ممزق", "Torn"], stamp: ["طابع", "Stamp"], arch: ["قوس", "Arch"], heart: ["قلب", "Heart"], film: ["فلم", "Film"] }, tape: { none: ["بدون", "None"], gingham: ["كاروهات", "Gingham"], kraft: ["كرافت", "Kraft"], floral: ["ورود", "Floral"], dots: ["منقط", "Dots"], stripes: ["مخطط", "Stripes"], gold: ["ذهبي", "Gold"], kilim: ["سدو", "Kilim"] }, fin: { auto: ["طبيعي", "Natural"], none: ["صافي", "Clean"], paper: ["ورق", "Paper"], gloss: ["لامع", "Glossy"], puffy: ["منفوخ", "Puffy"], print: ["مطبوع", "Halftone"], vintage: ["قديم", "Vintage"] }, shape: { torn: ["ممزق", "Torn"], rect: ["مستطيل", "Rectangle"], circle: ["دائرة", "Circle"], scallop: ["وردة", "Scallop"], arch: ["قوس", "Arch"], tag: ["بطاقة", "Tag"], heart: ["قلب", "Heart"] }, pat: { none: ["سادة", "Plain"], dots: ["نقاط", "Dots"], stripes: ["خطوط", "Stripes"], gingham: ["كاروهات", "Gingham"], grid: ["مربعات", "Grid"], ruled: ["سطور", "Ruled"], news: ["جريدة", "News"] }, fx: { none: ["بدون", "None"], soft: ["ظل ناعم", "Soft shadow"], hard: ["ظل حاد", "Hard shadow"], glow: ["نيون", "Glow"], echo: ["صدى خطوط", "Echo lines"] } };
  function props(app2) {
    const s = app2.stage.selected();
    if (!s.length) return { head: [], body: [h("p", { class: "hint" }, t("اختاري عنصر من اللوحة حتى تعدّلينه.", "Select something on the board to edit it."))] };
    const i = s[0], one2 = s.length === 1, out = [];
    const set = (k2, v, live2) => {
      for (const q of s) if (k2 in q || ["out", "sh", "op", "fin"].includes(k2)) {
        q[k2] = v;
        if (q.type === "text" && ["font", "ls", "sw", "fx", "cv", "treat", "lh", "digits"].includes(k2)) app2.refit(q);
        else fit(q);
        if (k2 === "wrap") {
          q.hand = true;
          delete q.cutok;
          slideIn(q, app2.doc.board);
        }
      }
      app2.stage.sync(new Set(s.map((q) => q.id)));
      app2.stage.drawSel();
      if (!live2) app2.commit();
    }, wrap2 = (label, list, cur, on) => h("div", { class: "fld" }, h("span", { class: "fl" }, label), h("div", { class: "wrap", role: "group", "aria-label": label }, list.map(([id, name]) => h("button", { type: "button", class: "chip", "aria-pressed": String(id === cur), "data-v": id, onclick: () => on(id) }, name)))), pick = (label, key2, list) => wrap2(label, list.map((v) => [v, t(...N2[key2][v])]), i[key2], (v) => {
      set(key2, v);
      app2.panel();
    });
    const txt = one2 && i.type === "text", card2 = one2 && i.type === "card", framed = i.type === "image" || i.type === "sticker" && (asset(i.asset)?.cat === "scene" || asset(i.asset)?.kind2 === "pic"), secs = [...txt ? [["write", t("اكتبي", "Write")], ["theme", t("ستايل", "Style")], ["font", t("الخط", "Font")], ["color", t("لون", "Colour")], ["fx", t("تأثير", "Effects")]] : card2 ? [["write", t("اكتبي", "Write")], ["color", t("لون", "Colour")]] : framed ? [["frame", t("الإطار", "Frame")]] : one2 && i.type === "shape" ? [["form", t("الشكل", "Shape")]] : [], ["look", t("مظهر", "Look")], ["pos", t("الترتيب", "Arrange")]], sec = secs.some((q) => q[0] === app2.ui.sec) ? app2.ui.sec : secs[0][0];
    const area = (v, on, label, id, rows = 2) => {
      const a = h("textarea", { id, rows: String(rows), maxlength: "600", dir: "auto", "aria-label": label, oninput: () => {
        on(a.value);
        if (i.type === "text") {
          app2.refit(i);
          tell();
        } else fit(i);
        app2.stage.sync(/* @__PURE__ */ new Set([i.id]));
        app2.stage.drawSel();
      }, onchange: () => app2.commit() });
      a.value = v;
      return a;
    };
    let wsl = null;
    const note = h("div", { class: "fitn", role: "status", hidden: true }), tell = () => {
      const q = wsl?.querySelector("input");
      if (q && document.activeElement !== q) {
        q.value = i.wrap;
        const o = wsl.querySelector("output");
        if (o) o.textContent = i.wrap ? (+i.wrap).toFixed(1) + " cm" : t("سطر واحد", "One line");
      }
      const over = cropped({ ...app2.doc, items: [i] }).length;
      note.hidden = !over && !(i.base && i.fs && i.size < i.base - 5e-3);
      if (note.hidden) return;
      note.classList.toggle("bad", !!over);
      note.replaceChildren(h("span", {}, over ? t("النص طالع برّه اللوحة وراح ينقص بالتصدير.", "The text runs off the board and will be cropped in the export.") : t(`صغّرنا الخط من ${i.base.toFixed(1)} إلى ${i.size.toFixed(1)} سم حتى يكفي داخل اللوحة.`, `Reduced from ${i.base.toFixed(1)} to ${i.size.toFixed(1)} cm so it stays on the board.`)), over ? h("button", { type: "button", class: "btn pri", "data-act": "fit-in", onclick: () => app2.contain([i]) }, t("احتواء داخل اللوحة", "Fit inside the board")) : h("button", { type: "button", class: "lnk", "data-act": "fit-back", onclick: () => {
        i.size = i.base;
        i.hand = true;
        fit(i);
        app2.commit();
        app2.panel();
      } }, t("إرجاع الحجم", "Restore size")));
    };
    if (txt) tell();
    if (sec === "write" && txt) out.push(area(i.text, (v) => i.text = v || " ", t("النص", "Text"), "tx", 3), note, wrap2(t("المحاذاة", "Alignment"), [["start", t("بداية", "Start")], ["center", t("وسط", "Centre")], ["end", t("نهاية", "End")]], i.align, (v) => {
      set("align", v);
      app2.panel();
    }), wsl = slider(t("عرض السطر", "Line width"), i.wrap ? Math.round(i.wrap * 10) / 10 : 0, 0, Math.round(app2.doc.board.w), 0.5, (v) => {
      set("wrap", v, true);
      tell();
    }, () => app2.commit(), (v) => v ? v + " cm" : t("سطر واحد", "One line")), slider(t("تباعد السطور", "Line spacing"), i.lh, 0.8, 2.5, 0.05, (v) => set("lh", v, true), () => app2.commit(), (v) => (+v).toFixed(2)), wrap2(t("الأرقام", "Digits"), [["keep", t("مثل ما هي", "As typed")], ["latin", "123"], ["arabic", "١٢٣"]], i.digits, (v) => {
      set("digits", v);
      app2.panel();
    }));
    if (sec === "write" && card2) for (const [k2, a, e] of CARD_FIELDS[i.tpl]) out.push(k2 === "n" ? slider(t(a, e), Math.round(i.n), 0, 100, 5, (v) => set("n", v, true), () => app2.commit(), (v) => v + "%") : h("label", { class: "fld" }, h("span", { class: "fl" }, t(a, e)), area(i[k2], (v) => i[k2] = v, t(a, e), "cf-" + k2, k2 === "c" ? 2 : 1)));
    if (sec === "theme") {
      const g2 = h("div", { class: "grid words" }, LETTERING.map(([id, a, e, o]) => {
        const c2 = h("canvas", {}), st = theme(o, i.text), b2 = h("button", { type: "button", class: "stk w" + (id === "neon" || id === "poster" ? " dk" : ""), "data-theme": id, "aria-label": t(a, e), onclick: () => {
          Object.assign(i, sanitizeItem({ ...i, ...st, treat: st.treat }));
          app2.refit(i);
          app2.commit();
        } }, c2, h("span", { class: "cap" }, t(a, e)));
        lazy(b2, async () => {
          await app2.fonts();
          const q = { ...sanitizeItem({ ...i, ...st, wrap: 0, text: i.text.split("\n")[0].slice(0, 22) || " " }) }, l = layout(q), k2 = Math.min(260 / l.w, 90 / l.h), d = drawText(q, k2);
          c2.width = d.width;
          c2.height = d.height;
          c2.getContext("2d").drawImage(d, 0, 0);
        });
        return h("div", { class: "cell" }, b2);
      }));
      out.push(g2, wrap2(t("الورقة تحت النص", "Paper behind the text"), TREATS.map(([id, x, e]) => [id, t(x, e)]), i.treat, (v) => {
        set("treat", v);
        app2.panel();
      }));
      if (i.treat === "magazine") out.push(btn("magic", t("بدّلي القصاصات", "Shuffle the cuttings"), () => {
        set("seed", (i.seed + 1) % 9999);
      }, { act: "reseed" }));
    }
    if (sec === "font") {
      const sm = i.text.split("\n")[0].slice(0, 16) || "أبجد";
      for (const [l, n] of [["ar", t("عربي", "Arabic")], ["en", "English"]]) out.push(h("h3", {}, n), h("div", { class: "fontg" }, FONTS.filter((f3) => f3[2] === l).map(([f3, nm]) => h("button", { type: "button", class: "fontb", "data-font": f3, "aria-pressed": String(i.font === f3), onclick: () => {
        set("font", f3);
        app2.panel();
      } }, h("span", { style: { fontFamily: `"${f3}"` }, dir: "auto" }, l === "ar" ? dirOf(sm) === "rtl" ? sm : "أحلامي 2027" : dirOf(sm) === "ltr" ? sm : "My 2027"), h("small", {}, t(nm, f3))))));
    }
    if (sec === "color" && txt && i.treat !== "magazine") {
      out.push(colors(t("لون الكتابة", "Text colour"), i.ink, (c2, l) => {
        set("ink", c2, l);
        l || app2.panel();
      }));
      if (!["plain", "stamp"].includes(i.treat)) out.push(colors(t("لون الورقة", "Paper colour"), i.paper, (c2, l) => {
        set("paper", c2, l);
        l || app2.panel();
      }));
      if (i.sw) out.push(colors(t("لون الحد", "Outline colour"), i.sc, (c2, l) => {
        set("sc", c2, l);
        l || app2.panel();
      }));
      if (i.fx !== "none") out.push(colors(t("لون التأثير", "Effect colour"), i.fc, (c2, l) => {
        set("fc", c2, l);
        l || app2.panel();
      }));
    } else if (sec === "color" && txt) out.push(h("p", { class: "hint" }, t("القصاصات ألوانها جاية من الورق. بدّليها من «ستايل».", "Cuttings take their colours from the paper. Change them under Style.")));
    if (sec === "color" && card2) out.push(...[["paper", t("الورقة", "Paper")], ["ink", t("الكتابة", "Text")], ["acc", t("لون مميز", "Accent")]].map(([k2, l]) => colors(l, i[k2], (c2, live2) => {
      set(k2, c2, live2);
      live2 || app2.panel();
    })));
    if (sec === "fx") {
      out.push(slider(t("حد حول الحرف", "Outline"), Math.round(i.sw * 100), 0, 30, 1, (v) => set("sw", v / 100, true), () => {
        app2.commit();
        app2.panel();
      }), wrap2(t("ظل", "Shadow"), TEXT_FX.map((v) => [v, t(...N2.fx[v])]), i.fx, (v) => {
        set("fx", v);
        app2.panel();
      }), slider(t("تباعد", "Spacing"), Math.round(i.ls * 100), 0, 60, 2, (v) => set("ls", v / 100, true), () => app2.commit()), slider(t("تقويس", "Curve"), i.cv, -100, 100, 5, (v) => set("cv", v, true), () => app2.commit()));
      out.push(h("p", { class: "hint" }, i.treat !== "plain" ? t("التقويس يشتغل ويه «كتابة فقط» بدون ورقة.", "Curving works with plain lettering, without paper.") : t("العربي يتباعد بين الكلمات حتى تبقى الحروف متصلة.", "Arabic opens between words so letters stay joined.")));
    }
    if (sec === "look" || sec === "frame") {
      const px = one2 && pxOf(i);
      if (px) {
        const d = dpiOf(i), a = cmAt(px, SHARP), b2 = cmAt(px, OKAY), to = (v) => {
          i.w = Math.floor(v * 100) / 100;
          fit(i);
          app2.commit();
          app2.panel();
        };
        out.push(h("div", { class: "qual" + (d < OKAY ? " bad" : ""), "data-act": "quality" }, h("b", {}, t(`دقة الصورة بهذا الحجم: ${d} DPI`, `Sharpness at this size: ${d} DPI`)), h("span", {}, t(`حادة لحد ${a.toFixed(1)} سم، ومقبولة لحد ${b2.toFixed(1)} سم. الأصل ${asset(i.asset).w}×${asset(i.asset).h} نقطة.`, `Sharp up to ${a.toFixed(1)} cm, acceptable up to ${b2.toFixed(1)} cm. The original is ${asset(i.asset).w}×${asset(i.asset).h} px.`)), h("div", { class: "wrap" }, h("button", { type: "button", class: "chip", "data-act": "q-300", onclick: () => to(a) }, t(`الحجم الأصلي ${a.toFixed(1)} سم`, `Original size ${a.toFixed(1)} cm`)), h("button", { type: "button", class: "chip", "data-act": "q-150", onclick: () => to(b2) }, t(`أكبر حجم مقبول ${b2.toFixed(1)} سم`, `Largest good size ${b2.toFixed(1)} cm`)))));
      }
    }
    if (sec === "frame") {
      if (one2 && i.type === "image") out.push(h("div", { class: "two" }, available() && !i.orig ? btn("sticker", t("حوّليها ستكر", "Make it a sticker"), () => app2.cut(i, { run: true }), { class: "big pri", act: "make-sticker" }) : "", btn("cut", t("قص وتفريغ", "Cut out"), () => app2.cut(i), { class: "big", act: "cutout" })));
      out.push(pick(t("الإطار", "Frame"), "frame", FRAMES), pick(t("شريط لاصق", "Washi tape"), "tape", TAPES));
      if (i.frame === "polaroid") {
        const c2 = h("input", { type: "text", maxlength: "60", dir: "auto", placeholder: t("كتابة تحت الصورة", "Caption"), "aria-label": t("كتابة تحت الصورة", "Caption"), onchange: () => {
          set("cap", c2.value);
        } });
        c2.value = i.cap;
        out.push(c2);
      }
    }
    if (sec === "form") out.push(pick(t("الشكل", "Shape"), "shape", SHAPES), pick(t("النقشة", "Pattern"), "pat", PATTERNS), colors(t("اللون", "Colour"), i.color, (c2, l) => {
      set("color", c2, l);
      l || app2.panel();
    }), slider(t("الطول", "Height"), i.h, 1, Math.round(app2.doc.board.h), 0.5, (v) => set("h", v, true), () => app2.commit(), (v) => (+v).toFixed(1) + " cm"));
    if (sec === "look") {
      out.push(h("div", { class: "fld" }, h("span", { class: "fl" }, t("حافة بيضاء حول الشكل", "White edge around the shape")), h("div", { class: "chips", role: "group", "aria-label": t("سُمك الحافة", "Edge width") }, [0, 1.5, 2, 3].map((v) => h("button", { type: "button", class: "chip", "data-act": "edge-" + v, "aria-pressed": String(Math.abs(i.out * 10 - v) < 0.05), onclick: () => {
        set("out", v / 10);
        app2.panel();
      } }, v ? t(`${v} ملم`, `${v} mm`) : t("بدون", "None"))))), slider(t("مقاس ثاني", "Another width"), Math.round(i.out * 100) / 10, 0, 6, 0.5, (v) => set("out", v / 10, true), () => {
        app2.commit();
        app2.panel();
      }, (v) => v + " mm"), slider(t("ظل القطعة", "Piece shadow"), Math.round(i.sh * 100), 0, 100, 5, (v) => set("sh", v / 100, true), () => app2.commit(), (v) => v + "%"), slider(t("الشفافية", "Opacity"), Math.round(i.op * 100), 10, 100, 5, (v) => set("op", v / 100, true), () => app2.commit(), (v) => v + "%"));
      if (i.type !== "shape") out.push(pick(t("الملمس", "Finish"), "fin", FINISHES));
    }
    if (sec === "pos") {
      const A7 = (ic, l, f3, a, d) => btn(ic, l, f3, { act: a, disabled: d }), al = (k2, l) => A7("align-" + k2, l, () => app2.align(k2), "al-" + k2);
      out.push(h("div", { class: "ltools" }, A7("top", t("للأعلى", "To top"), () => app2.order(2), "p-top"), A7("up", t("خطوة فوق", "Up one"), () => app2.order(1), "p-up"), A7("down", t("خطوة تحت", "Down one"), () => app2.order(-1), "p-down"), A7("bottom", t("للأسفل", "To bottom"), () => app2.order(-2), "p-bottom"), A7("flip", t("عكس", "Flip"), () => app2.each((q) => q.type !== "text" && q.type !== "card" && (q.flip = !q.flip)), "p-flip", s.every((q) => ["text", "card"].includes(q.type))), A7("group", t("تجميع", "Group"), app2.group, "p-group", s.length < 2), A7("edit", t("تسمية", "Rename"), () => app2.rename(i), "p-name", !one2), A7("layers", t("الطبقات", "Layers"), () => app2.open("layers"), "p-layers")), h("h3", {}, one2 ? t("محاذاة على اللوحة", "Align to the board") : t("محاذاة القطع", "Align the pieces")), h("div", { class: "ltools six" }, al("l", t("يسار", "Left")), al("c", t("وسط", "Centre")), al("r", t("يمين", "Right")), al("t", t("فوق", "Top")), al("m", t("نص", "Middle")), al("b", t("تحت", "Bottom"))));
      if (one2) {
        const nm = (l, v, on, min, max, step) => h("label", { class: "nm2" }, h("span", {}, l), h("input", { type: "number", value: String(Math.round(v * 10) / 10), min: String(min), max: String(max), step: String(step), inputmode: "decimal", onchange: (e) => {
          const x = +e.target.value;
          if (Number.isFinite(x) && x >= min && x <= max) {
            on(x);
            app2.commit();
          }
          app2.panel();
        } }));
        out.push(h("div", { class: "row nums" }, nm(t("العرض سم", "Width cm"), i.w, (v) => {
          const k2 = v / i.w;
          i.w = v;
          if (i.type === "shape") i.h *= k2;
          if (i.size) {
            i.size *= k2;
            if (i.wrap) i.wrap *= k2;
          }
          fit(i);
        }, 0.5, 200, 0.1), nm(t("الدوران°", "Rotate°"), i.rot, (v) => i.rot = v, -180, 180, 1)));
      }
    }
    return { head: [seg(t("أدوات التعديل", "Edit tools"), secs.map(([a, b2]) => [a, b2, "sec-" + a]), sec, (v) => {
      app2.ui.sec = v;
      app2.panel(true);
    })], body: out };
  }

  // src/core/zip.js
  var TBL = (() => {
    const t3 = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c2 = n;
      for (let k2 = 0; k2 < 8; k2++) c2 = c2 & 1 ? 3988292384 ^ c2 >>> 1 : c2 >>> 1;
      t3[n] = c2 >>> 0;
    }
    return t3;
  })();
  var crc32 = (u8, c2 = 4294967295) => {
    for (let i = 0; i < u8.length; i++) c2 = TBL[(c2 ^ u8[i]) & 255] ^ c2 >>> 8;
    return (c2 ^ 4294967295) >>> 0;
  };
  var enc = new TextEncoder();
  var dec = new TextDecoder();
  function zip(files) {
    const parts = [], cd = [];
    let off = 0;
    for (const [name, data] of files) {
      const n = enc.encode(name), crc = crc32(data), h2 = new DataView(new ArrayBuffer(30));
      h2.setUint32(0, 67324752, true);
      h2.setUint16(4, 20, true);
      h2.setUint16(6, 2048, true);
      h2.setUint32(10, 1545666560, true);
      h2.setUint32(14, crc, true);
      h2.setUint32(18, data.length, true);
      h2.setUint32(22, data.length, true);
      h2.setUint16(26, n.length, true);
      const c2 = new DataView(new ArrayBuffer(46));
      c2.setUint32(0, 33639248, true);
      c2.setUint16(4, 20, true);
      c2.setUint16(6, 20, true);
      c2.setUint16(8, 2048, true);
      c2.setUint32(12, 1545666560, true);
      c2.setUint32(16, crc, true);
      c2.setUint32(20, data.length, true);
      c2.setUint32(24, data.length, true);
      c2.setUint16(28, n.length, true);
      c2.setUint32(42, off, true);
      parts.push(new Uint8Array(h2.buffer), n, data);
      cd.push(new Uint8Array(c2.buffer), n);
      off += 30 + n.length + data.length;
    }
    const size = cd.reduce((a, b2) => a + b2.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 101010256, true);
    e.setUint16(8, files.length, true);
    e.setUint16(10, files.length, true);
    e.setUint32(12, size, true);
    e.setUint32(16, off, true);
    const all2 = [...parts, ...cd, new Uint8Array(e.buffer)], out = new Uint8Array(all2.reduce((a, b2) => a + b2.length, 0));
    let p2 = 0;
    for (const a of all2) {
      out.set(a, p2);
      p2 += a.length;
    }
    return out;
  }
  function unzip(u8) {
    const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let e = u8.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 101010256) e--;
    if (e < 0) throw new Error("not-zip");
    const n = v.getUint16(e + 10, true);
    let p2 = v.getUint32(e + 16, true);
    const out = /* @__PURE__ */ new Map();
    if (n > 1e3) throw new Error("too-many-files");
    for (let i = 0; i < n; i++) {
      if (v.getUint32(p2, true) !== 33639248) throw new Error("bad-zip");
      const method = v.getUint16(p2 + 10, true), crc = v.getUint32(p2 + 16, true), size = v.getUint32(p2 + 20, true), nl = v.getUint16(p2 + 28, true), xl = v.getUint16(p2 + 30, true), cl = v.getUint16(p2 + 32, true), lo = v.getUint32(p2 + 42, true), name = dec.decode(u8.subarray(p2 + 46, p2 + 46 + nl));
      if (method !== 0) throw new Error("unsupported-compression");
      const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
      if (s + size > u8.length) throw new Error("truncated");
      const d = u8.slice(s, s + size);
      if (crc32(d) !== crc) throw new Error("crc");
      out.set(name, d);
      p2 += 46 + nl + xl + cl;
    }
    return out;
  }
  async function unzipAny(u8, keep2 = () => true) {
    const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let e = u8.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 101010256) e--;
    if (e < 0) throw new Error("not-zip");
    const n = v.getUint16(e + 10, true);
    let p2 = v.getUint32(e + 16, true);
    const out = /* @__PURE__ */ new Map();
    if (n > 1e3) throw new Error("too-many-files");
    for (let i = 0; i < n; i++) {
      if (v.getUint32(p2, true) !== 33639248) throw new Error("bad-zip");
      const method = v.getUint16(p2 + 10, true), cs = v.getUint32(p2 + 20, true), us = v.getUint32(p2 + 24, true), nl = v.getUint16(p2 + 28, true), xl = v.getUint16(p2 + 30, true), cl = v.getUint16(p2 + 32, true), lo = v.getUint32(p2 + 42, true), name = dec.decode(u8.subarray(p2 + 46, p2 + 46 + nl));
      p2 += 46 + nl + xl + cl;
      if (name.endsWith("/") || !keep2(name) || us > 8e7) continue;
      const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
      if (s + cs > u8.length) throw new Error("truncated");
      let d = u8.slice(s, s + cs);
      if (method === 8) d = new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
      else if (method !== 0) continue;
      out.set(name, d);
    }
    return out;
  }

  // packs/plan.mjs
  var T5 = `
1|p-stage|مسرح حفلة|Concert stage|concert singer party music|pic|film,bold|A sold-out arena concert seen from the crowd: raised hands in silhouette, warm golden and magenta light beams, haze, bright empty stage in the distance, no performer in view
1|p-crowd-confetti|كونفيتي بالحفلة|Confetti over the crowd|concert party disco|pic|collage,film|Gold confetti falling over a concert crowd, flash photography look, faces out of focus
1|p-mic|مايك كلاسيكي|Vintage microphone|mic singer concert podcast|cut|luxury,vintage|A chrome 1950s style stage microphone on a short stand
1|p-tickets|تذكرتين حفلة|Two concert tickets|ticket concert singer party|cut|editorial,film|Two blank paper concert tickets with perforated edges and foil trim, slightly bent, no text
1|p-vinyl|أسطوانة|Vinyl record|music singer|cut|vintage,film|A black vinyl record sliding out of a plain cream sleeve
1|p-headphones|سماعات|Headphones|music|cut|clean,editorial|Cream leather over-ear headphones
1|p-disco|كرة ديسكو|Disco ball|disco party concert|cut|collage,film|A mirrored disco ball with light sparkles
1|p-balloons|بالونات|Balloons|balloon birthday party|cut|coquette,pastel|A bunch of satin pearl, blush and gold balloons with ribbon
1|p-bday-cake|كيكة ميلاد|Birthday cake|birthday party|cut|coquette,scrapbook|A vintage piped heart-shaped birthday cake with cherries and lit candles, no text
1|p-bday-table|طاولة ميلاد|Birthday table|birthday party balloon gift|pic|coquette,pastel|A styled birthday table with cake, candles, ribbon bows, gifts and flowers, soft window light
1|p-party-dress|سهرة بنات|Girls night out|party friends dress|pic|film,collage|Three adult friends from behind walking into a night party, elegant modest evening dresses, direct flash film look, faces not visible
1|p-rooftop|سهرة على السطح|Rooftop evening|friends party city drink|pic|film,editorial|A rooftop dinner with string lights, cushions and city lights at dusk, no people close up
1|p-heels-gold|كعب سهرة|Evening heels|shoes fashion party|cut|luxury,editorial|A pair of champagne satin high heels
1|p-gown-red|فستان سهرة|Evening gown|dress fashion party|cut|luxury,editorial|A deep red satin long-sleeved evening gown on an invisible mannequin
1|p-mocktail|موكتيل|Mocktail|drink friends party|cut|clean,film|A tall citrus mocktail with ice and mint
1|p-camera-flash|كاميرا فلاش|Compact flash camera|photography memories friends|cut|film,collage|A silver early-2000s compact digital camera, no brand
1|p-sparklers|نجوم رأس السنة|New year sparklers|newyear party friends|pic|film,luxury|Hands holding sparklers at night, new year celebration, bokeh, faces not visible
2|p-suv-white|جيب أبيض|White SUV|suv car luxcar|cut|clean,luxury|An unbranded full-size white luxury SUV, three-quarter front view, no logos, blank plate
2|p-suv-black|جيب أسود|Black SUV|suv car luxcar|cut|luxury,editorial|An unbranded boxy black off-road luxury SUV, three-quarter front view, no logos, blank plate
2|p-sedan-silver|سيدان|Silver sedan|car|cut|clean,editorial|An unbranded modern silver family sedan, three-quarter front view, no logos, blank plate
2|p-sedan-pearl|سيارة بيضاء|Pearl white hatchback|car|cut|clean,pastel|An unbranded small pearl-white city car, three-quarter front view, no logos, blank plate
2|p-coupe-red|كوبيه حمراء|Red coupe|luxcar car|cut|collage,luxury|An unbranded low red sports coupe, side three-quarter view, no logos
2|p-convertible-pink|كشف وردية|Pink convertible|luxcar car|cut|coquette,vintage|A 1960s style pastel pink convertible, unbranded
2|p-convertible-cream|كشف كلاسيك|Cream classic convertible|luxcar car drive|pic|vintage,film|A cream classic convertible parked on a sunlit coastal road, unbranded
2|p-interior-tan|داخلية سيارة|Tan leather interior|car luxcar drive|pic|luxury,editorial|Tan leather interior of a luxury car seen from the back seat, sunset through the windscreen, no logos
2|p-steering|على الستيرن|Hands on the wheel|drive car|pic|film,editorial|Woman's hands with a simple gold ring on a leather steering wheel, golden hour, driver point of view
2|p-car-key|مفتاح سيارة|Car key|carkey car|cut|clean,luxury|A black smart car key on a leather loop with a small ribbon, no logo
2|p-car-bow|سيارة هدية|Car with a bow|car carkey gift|pic|luxury,coquette|A white SUV in a bright showroom with a huge red satin bow on the bonnet, no logos
2|p-road|طريق سفر|Open road|drive travel car|pic|film,vintage|An empty desert highway at sunset seen through a car windscreen
2|p-villa-modern|فيلا حديثة|Modern villa|villa home lux|pic|luxury,editorial|A modern white two-storey villa with palms and a pool at dusk, warm lights inside
2|p-villa-classic|بيت بحجر أبيض|White stone house|villa home garden|pic|editorial,vintage|A classic white stone family house with arched windows, bougainvillea and an iron gate
2|p-villa-cut|فيلا مقصوصة|Villa cut-out|villa home|cut|collage,clean|A modern white villa with a small lawn, isolated like an architectural model
2|p-apartment|شقة على المدينة|City apartment|apartment home living city|pic|clean,editorial|A bright small apartment living room with a balcony view of the city
2|p-living-cream|صالة كريمي|Cream living room|living decor home|pic|clean,editorial|A cream living room with boucle sofa, arched niche, travertine table and olive tree
2|p-bedroom-soft|غرفة نوم|Soft bedroom|bedroom decor sleep|pic|coquette,clean|A soft blush and white bedroom with linen bedding and sheer curtains, morning light
2|p-kitchen|مطبخ|Kitchen|kitchen home decor|pic|clean,editorial|A white oak and marble kitchen island with pendant lights and flowers
2|p-vanity|ركن مكياج|Vanity corner|makeup decor bedroom beauty|pic|coquette,luxury|A vanity table with a round mirror, perfume, brushes and flowers
2|p-balcony|بلكون|Balcony|garden plant home|pic|scrapbook,film|A small balcony with plants, a bistro table, tea glasses and string lights
2|p-garden|حديقة|Garden|garden flowers home|pic|vintage,pastel|A blooming rose garden with a stone path and a white bench
2|p-keys|مفتاح البيت|House keys|housekey home apartment|cut|editorial,scrapbook|A set of brass house keys on a linen ribbon tag
2|p-sofa|قنفة|Sofa|living decor|cut|clean,luxury|A curved cream boucle sofa
2|p-lamp|مصباح|Table lamp|decor living|cut|clean,vintage|A travertine and linen table lamp, switched on
2|p-chandelier|ثريا|Chandelier|decor lux|cut|luxury,vintage|A crystal chandelier
3|p-ring-box|خاتم خطوبة|Ring in a box|ring engagement wedding|cut|luxury,coquette|A solitaire diamond ring in an open velvet box
3|p-ring-hands|لبس المحابس|Exchanging rings|ring wedding engagement|pic|film,editorial|Close-up of two adult hands exchanging wedding rings, long lace sleeve, faces not visible
3|p-proposal|لحظة الخطوبة|Proposal evening|engagement ring flowers|pic|luxury,film|A candle-lit terrace set for a proposal, roses and an open ring box, no people
3|p-dress-hanging|فستان العرس|Wedding dress by a window|wdress wedding|pic|film,editorial|A long-sleeved lace wedding dress hanging by a tall window with sheer curtains
3|p-dress-cut|فستان زفاف|Wedding dress|wdress wedding dress|cut|luxury,coquette|A long-sleeved satin and lace A-line wedding gown on an invisible mannequin with a train
3|p-veil-back|عروس من الخلف|Bride from behind|wedding wdress|pic|film,vintage|A bride seen from behind in a long cathedral veil on stone steps, face not visible
3|p-bouquet-white|مسكة بيضاء|White bouquet|bouquet flowers wedding|cut|clean,luxury|A bridal bouquet of white peonies, garden roses and eucalyptus with silk ribbon
3|p-bouquet-blush|مسكة وردية|Blush bouquet|bouquet flowers wedding|cut|coquette,pastel|A round bridal bouquet of blush roses and ranunculus with silk ribbon
3|p-hall|قاعة عرس|Wedding hall|hall wedding|pic|luxury,editorial|A grand wedding hall with chandeliers, long aisle, white and blush flowers and candles, no people
3|p-kosha|كوشة|Wedding stage|hall wedding flowers|pic|luxury,coquette|An elegant floral wedding stage with a cream sofa and layered roses, no people
3|p-garden-wedding|عرس بحديقة|Garden wedding|wedding hall flowers|pic|film,vintage|An outdoor wedding aisle with a floral arch at golden hour, empty chairs
3|p-wcake|كيكة العرس|Wedding cake|weddingcake wedding|cut|luxury,clean|A four-tier white wedding cake with sugar flowers
3|p-henna|حنة|Henna night|wedding party iraq|pic|scrapbook,luxury|A henna night tray with candles, rose petals, henna bowls and embroidered velvet
3|p-gold-set|طقم ذهب|Gold set|gold jewelry wedding|cut|luxury,vintage|An ornate 21-carat gold bridal set: necklace, earrings and bangles on nothing
3|p-invite|دعوة|Wedding invitation|hall wedding letters|cut|editorial,vintage|A blank deckle-edge invitation set with wax seal and silk ribbon, no text
3|p-couple-walk|زوجين من الخلف|Couple walking away|love wedding|pic|film,vintage|A newly married adult couple walking away hand in hand on a tree-lined path, seen from behind
3|p-dinner-two|عشا لشخصين|Dinner for two|love honeymoon drink|pic|film,luxury|A candle-lit table for two by the sea, no people
3|p-tiara|تاج|Tiara|wdress wedding jewelry|cut|luxury,coquette|A delicate crystal and pearl tiara
3|p-pearls|لؤلؤ|Pearls|jewelry gold|cut|coquette,luxury|A double strand pearl necklace, loosely curled
4|p-boutique|بوتيك|Boutique interior|boutique project fashion|pic|editorial,coquette|A small boutique interior with an arched mirror, clothing rail and soft pink plaster walls, no signs
4|p-storefront|واجهة محل|Shop front|boutique project|pic|vintage,editorial|A charming shop front with flowers, awning and a blank sign
4|p-rail|ستاند ملابس|Clothing rail|boutique fashion|cut|clean,editorial|A brass clothing rail with neutral and rose garments
4|p-packing|تجهيز طلبات|Packing orders|packaging onlineshop project|pic|clean,coquette|Top view of hands packing an order with tissue paper, ribbon, blank cards and small boxes
4|p-parcels|طرود|Parcels|packaging onlineshop|cut|clean,scrapbook|A stack of kraft and blush parcels tied with ribbon, blank labels
4|p-bags|أكياس تسوق|Shopping bags|shopping packaging boutique|cut|luxury,coquette|Three elegant paper shopping bags with ribbon handles, blank
4|p-cafe|كافيه|Café counter|cafe project|pic|film,editorial|A cosy modern café counter with an espresso machine, pastries and pendant lights, no signs
4|p-cafe-table|قهوة الصبح|Morning coffee table|cafe friends|pic|film,scrapbook|Two lattes, croissants and flowers on a marble café table, top view
4|p-latte|لاتيه|Latte|cafe|cut|clean,editorial|A latte with leaf art in a stoneware cup and saucer
4|p-matcha|ماتشا|Iced matcha|cafe drink health|cut|clean,pastel|An iced matcha latte in a clear glass
4|p-makeup-artist|مكياج ارتست|Makeup artist kit|makeupbiz makeup|pic|editorial,luxury|A professional makeup artist station with brushes, palettes and lit mirror, no people, no brands
4|p-makeup-flat|مكياج|Makeup flat lay|makeup beauty|pic|coquette,editorial|A flat lay of unbranded lipstick, blush, brushes and pearls on pink satin
4|p-perfume|عطر|Perfume|perfume beauty|cut|luxury,vintage|A faceted glass perfume bottle with amber liquid and gold cap, blank label
4|p-perfume-scene|مشروع عطور|Perfume still life|perfume project|pic|luxury,editorial|A perfume bottle on stone blocks with roses and hard sunlight shadows, blank label
4|p-candle-brand|شموع|Handmade candles|decor project packaging|pic|clean,scrapbook|Handmade candles in amber jars with blank labels, dried flowers and matches
4|p-photo-studio|ستوديو تصوير|Photo studio|photography project content|pic|clean,editorial|A small photo studio with paper backdrop, softbox and a camera on a tripod, no brands
4|p-camera|كاميرا|Camera|photography content|cut|film,vintage|A vintage 35 mm film camera with leather body, no brand
4|p-desk|مكتب شغل|Work desk|office laptop freelance|pic|clean,editorial|A bright desk by a window with a laptop showing a blank screen, notebook, coffee and flowers
4|p-laptop|لابتوب|Laptop|laptop freelance design|cut|clean,editorial|A thin silver laptop, open, plain pale screen, no logo
4|p-design-desk|شغل تصميم|Designer's table|design art freelance|pic|collage,editorial|A designer's table with colour swatches, paper cut-outs, tablet with stylus and magazines without readable text
4|p-ringlight|رنك لايت|Content corner|content onlineshop|pic|clean,coquette|A content creator corner with ring light, phone on tripod showing a blank screen and a product on a stand
4|p-podcast|بودكاست|Podcast desk|podcast mic content|pic|film,editorial|A cosy podcast set with two microphones, lamp and armchairs, no people
4|p-office-view|مكتب بإطلالة|Corner office|office city lux|pic|luxury,editorial|An elegant corner office with a skyline view and fresh flowers
4|p-blazer|بدلة عمل|Tailored blazer|office fashion|cut|editorial,clean|A tailored cream blazer on an invisible mannequin
5|p-grad-caps|قبعات تخرج|Caps in the air|graduation study|pic|film,editorial|Graduation caps thrown into a clear blue sky, hands at the bottom edge
5|p-grad-back|خريجة من الخلف|Graduate from behind|graduation study|pic|film,luxury|A graduate seen from behind in gown and cap over a hijab holding a rolled diploma, university steps
5|p-grad-cap|قبعة تخرج|Graduation cap|graduation|cut|academia,clean|A black graduation cap with gold tassel
5|p-diploma|شهادة|Diploma|graduation|cut|academia,vintage|A rolled diploma tied with a burgundy ribbon
5|p-library|مكتبة قديمة|Old library|library study reading|pic|academia,vintage|A grand old wooden library with green lamps and tall shelves
5|p-study-desk|مكتب دراسة|Study desk at night|study|pic|academia,film|A study desk at night with open books, tea glass, lamp and handwritten-looking notes that are not readable
5|p-study-clean|دراسة مرتبة|Tidy study desk|study journal|pic|clean,pastel|A tidy study desk with pastel notes, laptop, highlighters and iced coffee in daylight
5|p-books|كتب قديمة|Stack of old books|reading study library|cut|academia,vintage|A stack of worn leather-bound books, blank spines
5|p-openbook|كتاب مفتوح|Open book with flowers|reading calm|cut|vintage,scrapbook|An open book with pressed flowers on its pages, text not readable
5|p-stetho|سماعة طبيب|Stethoscope|medicine study|cut|clean,editorial|A burgundy stethoscope
5|p-labcoat|معطف طبيبة|Doctor's coat|medicine|cut|clean,editorial|A white doctor's coat on an invisible mannequin with a stethoscope in the pocket
5|p-hardhat|مهندسة|Engineer's table|engineering study|pic|editorial,clean|A white hard hat, rolled drawings and a scale ruler on an architect's table
5|p-paris|باريس|Paris street|paris travel city|pic|film,vintage|A Paris street with the Eiffel Tower between buildings at golden hour
5|p-paris-cafe|كافيه باريسي|Paris café|paris cafe travel|pic|film,editorial|Rattan chairs at a Paris corner café in the morning, no readable signs
5|p-istanbul|إسطنبول|Istanbul|istanbul travel city|pic|film,editorial|Istanbul at sunset with ferries, gulls and domes
5|p-dubai|دبي|Desert city skyline|dubai travel city|pic|luxury,editorial|A futuristic Gulf skyline at blue hour seen from the water
5|p-london|لندن|London|city travel|pic|academia,film|A rainy London street with a red bus out of focus, no readable signs
5|p-italy|ساحل إيطاليا|Italian coast|city travel beach|pic|vintage,film|Colourful houses on an Italian cliff above a turquoise sea with lemons in the foreground
5|p-korea|سيول|Seoul in spring|city travel|pic|pastel,film|A quiet Seoul street with cherry blossom and hanok roofs
5|p-beach|بحر|Beach|beach travel sun|pic|clean,film|Clear turquoise water and white sand with a straw hat and towel
5|p-plane-window|شباك الطيارة|Plane window|travel|pic|film,clean|An aeroplane window above pink clouds at sunrise
5|p-suitcase|جنطة سفر|Suitcase|travel|cut|vintage,clean|A cream hard-shell suitcase with leather straps, unbranded
5|p-passport|جواز سفر|Passport and ticket|travel|cut|film,scrapbook|A plain dark green passport with no emblem and a blank boarding pass
5|p-eiffel-cut|برج إيفل|Eiffel Tower cut-out|paris travel|cut|collage,vintage|The Eiffel Tower isolated in full
5|p-hat|شفقة قش|Straw hat|beach sun fashion|cut|clean,vintage|A wide straw sun hat with a black ribbon
5|p-snow|كوخ بالثلج|Snowy cabin|snow travel|pic|film,scrapbook|A wooden cabin in snowy mountains at dusk with lit windows
5|p-kurdistan|جبال كردستان|Green mountains|snow nature iraq|pic|film,vintage|Green spring mountains with a waterfall and a picnic blanket, northern Iraq feeling
5|p-baghdad|بغداد على دجلة|Baghdad by the Tigris|iraq city|pic|film,vintage|Sunset over the Tigris in Baghdad with palms and small boats, no people close up
6|p-gym|جم|Gym|gym health|pic|clean,editorial|A bright women's gym with dumbbells, mat and mirrors, no people, no logos
6|p-run|ركض الصبح|Morning run|running gym shoes|pic|film,clean|Running shoes on a sunlit park path, legs only, modest sportswear
6|p-yoga|يوغا|Yoga corner|yoga calm|pic|clean,pastel|A sunlit yoga corner with a mat, plant and linen curtains, no people
6|p-dumbbells|دمبل|Dumbbells|gym|cut|clean,pastel|A pair of blush neoprene dumbbells
6|p-sneakers|سنيكرز|Sneakers|shoes running fashion|cut|clean,film|A pair of white leather sneakers, unbranded
6|p-padel|بادل|Padel racket|padel|cut|collage,clean|A padel racket and yellow ball, unbranded
6|p-salad|أكل صحي|Healthy bowl|health|cut|clean,editorial|A colourful salad bowl with avocado and pomegranate, top view
6|p-water|ماء بالليمون|Lemon water|health drink|cut|clean,pastel|A glass water bottle with lemon and mint
6|p-spa|سبا|Spa bath|spa calm beauty|pic|clean,luxury|A bath with petals, candles, folded towels and warm light, no people
6|p-skincare|عناية بالبشرة|Skincare shelf|skincare beauty|pic|clean,editorial|Unbranded glass skincare bottles on wet stone with soft shadows
6|p-serum|سيروم|Serum bottle|skincare beauty|cut|clean,luxury|An amber glass serum dropper bottle, blank label
6|p-lipstick|حمرة|Lipstick|makeup beauty|cut|luxury,collage|An open red lipstick in a gold case, unbranded
6|p-nails|مناكير|Manicure|nails beauty|pic|coquette,clean|Close-up of a neat glossy nude manicure holding a small flower
6|p-hair|شعر وفيونكة|Hair with a bow|hair beauty|pic|coquette,vintage|Long shiny brown hair from behind with a black velvet bow, face not visible
6|p-handbag|جنطة يد|Handbag|handbag fashion shopping|cut|luxury,editorial|A structured burgundy leather top-handle handbag, unbranded
6|p-abaya|عباية|Abaya|abaya fashion|cut|luxury,clean|An elegant flowing beige abaya with subtle embroidery on an invisible mannequin
6|p-hijabs|حجابات|Folded scarves|abaya fashion|cut|clean,pastel|A neat stack of folded silk scarves in nude tones
6|p-outfit|تنسيق ملابس|Outfit flat lay|fashion shoes handbag|pic|editorial,clean|A modest outfit laid flat: trench coat, knit, wide trousers, loafers and bag
6|p-watch|ساعة|Gold watch|jewelry lux|cut|luxury,vintage|A slim gold wristwatch, blank dial, unbranded
6|p-gold-bars|سبائك|Gold bars|gold savings money lux|cut|luxury,collage|Three small plain gold bars, no engraving
6|p-savings|ادخار|Savings desk|savings money journal|pic|clean,scrapbook|A savings jar with coins, a notebook and a calculator on a linen table, no banknotes
6|p-friends-cafe|جمعة بنات|Friends at a café|friends cafe|pic|film,scrapbook|Four adult women's hands clinking coffee cups over a café table, rings and sleeves, faces not visible
6|p-friends-field|صديقات بالغروب|Friends at sunset|friends memories nature|pic|film,vintage|Four adult friends from behind holding hands in a field at sunset, long dresses, one with a hijab
6|p-picnic|كشتة|Picnic|picnic friends nature|pic|vintage,scrapbook|A picnic blanket with basket, fruit, bread and flowers under a tree
6|p-polaroids|صور فورية|Instant photos|polaroid memories photography|cut|film,scrapbook|A fan of blank instant photo frames with soft landscape pictures
6|p-letters|رسائل|Tied letters|letters love memories|cut|vintage,academia|A bundle of old letters tied with ribbon and dried lavender, text not readable
6|p-family-table|لمة العائلة|Family table|family kitchen|pic|scrapbook,film|A warm family dinner table seen from above with Iraqi dishes and many hands, faces not visible
6|p-baby|أشياء البيبي|Baby things|family|pic|pastel,clean|Tiny knitted baby shoes, a blanket and a wooden rattle on linen, no people
6|p-cat|قطة|Sleeping cat|pet calm|cut|film,scrapbook|A cream cat curled up asleep
6|p-prayer|ركن الصلاة|Prayer corner|faith calm|pic|clean,luxury|A quiet prayer corner with a rug, prayer beads and a lantern by a window, no visible scripture, respectful
6|p-beads|سبحة|Prayer beads|faith|cut|vintage,luxury|Amber prayer beads with a silk tassel
6|p-lantern|فانوس|Lantern|faith decor|cut|luxury,vintage|A pierced brass lantern with a candle inside
6|p-reading-nook|ركن القراءة|Reading nook|reading calm decor|pic|academia,scrapbook|A window seat with cushions, blanket, tea and a pile of books on a rainy day
6|p-tea|استكان چاي|Iraqi tea|tea iraq calm|cut|scrapbook,vintage|An Iraqi istikan of black tea with a saucer and small spoon
6|p-journal|دفتر يوميات|Journal|journal calm|cut|scrapbook,vintage|An open blank journal with a fountain pen and pressed flowers
6|p-roses|باقة جوري|Rose bouquet|flowers love|cut|vintage,coquette|A hand-tied bouquet of garden roses in dusty pink wrapped in paper
6|p-tulips|توليب|Tulips|flowers|cut|clean,pastel|A bunch of white and pink tulips
6|p-ribbon|شريطة ساتان|Satin ribbon|halfyear|cut|coquette,scrapbook|A long pink satin ribbon tied in a bow
6|p-sunset-sea|غروب|Sunset sea|sun beach calm|pic|film,vintage|A soft pink sunset over a calm sea with film grain
7|p-crowd-wide|بحر أضوية بالحفلة|Sea of phone lights|concert party|pic|film,luxury|A huge open-air concert at night seen from high up at the back: thousands of phone lights, a glowing stage far away, people only as silhouettes
7|p-front-row|الصف الأول|Front row|concert friends party|pic|collage,film|Three adult friends seen from behind at the front rail of a concert, arms raised, hair and dress sleeves lit from the stage in amber and rose, faces not visible
7|p-stage-dress|كواليس الحفلة|Backstage|singer concert fashion|pic|editorial,luxury|Backstage dressing area before a show: a long beaded gown on a rail, bulb mirror, flowers, a microphone on the table, nobody in frame
7|p-dress-emerald|فستان أخضر زمردي|Emerald gown|dress fashion party|cut|editorial,luxury|A long-sleeved emerald satin evening gown on an invisible mannequin, full length
7|p-dress-satin|فستان ساتان وردي|Blush satin dress|dress fashion party|cut|coquette,pastel|A long-sleeved blush satin midi dress with a bow at the back, on an invisible mannequin, full length
7|p-car-night|سيارة بالليل|City drive at night|car drive luxcar city|pic|collage,luxury|A generic unbadged dark sedan parked on a wet city street at night, reflections of warm shop lights, no number plate text
7|p-suv-scene|جيب گدام البيت|SUV by the house|suv car home|pic|editorial,clean|A generic unbadged cream SUV parked beside a modern stone house at golden hour, palm shadow on the wall
7|p-kitchen-dark|مطبخ خشب وجوز|Walnut kitchen|kitchen home decor|pic|luxury,academia|A walnut and dark green kitchen with brass handles, a marble island, a bowl of lemons and evening lamps
7|p-coffee-corner|ركن القهوة|Coffee corner|cafe kitchen decor home|pic|clean,scrapbook|A home coffee corner: small espresso machine without a logo, stacked cups, wooden shelf, a plant, morning light
7|p-gold-hand|إيد بأساور ذهب|Gold bangles on a hand|gold jewelry wedding|pic|luxury,film|Close-up of a woman's hand and wrist wearing several thin yellow gold bangles and a slim ring, resting on cream silk, five natural fingers
7|p-bracelet-gold|سوار ذهب|Gold bracelet|gold jewelry|cut|luxury,editorial|One slim yellow gold bracelet with fine links, lying in a natural oval
7|p-necklace-gold|كلادة ذهب ناعمة|Fine gold necklace|gold jewelry|cut|luxury,coquette|A delicate yellow gold necklace with a small round pendant, chain laid in a soft U shape, complete with clasp
7|p-earrings-gold|تراجي ذهب|Gold earrings|gold jewelry fashion|cut|editorial,luxury|A matching pair of small yellow gold drop earrings side by side
7|p-rings-stack|محابس ذهب|Stacked gold rings|gold ring jewelry|cut|luxury,film|Four slim yellow gold rings of different textures leaning on each other
7|p-bag-black|جنطة سودة كلاسيك|Black structured bag|handbag fashion lux|cut|luxury,editorial|A structured black leather top-handle handbag, plain metal clasp, no logo
7|p-bag-cream|جنطة كريمي للكتف|Cream shoulder bag|handbag fashion|cut|clean,coquette|A soft cream leather shoulder bag with a short strap, no logo
7|p-bag-burgundy|جنطة عنابي|Burgundy bag|handbag fashion lux|cut|academia,film|A small burgundy leather crossbody bag with a curved flap, no logo
7|p-tote|جنطة قماش للجامعة|Canvas tote|handbag study shopping|cut|scrapbook,clean|A natural canvas tote bag with a notebook and a sunflower showing at the top, no print
7|p-bag-shelf|رف جنط|Bag shelf|handbag fashion lux shopping|pic|luxury,editorial|A lit wardrobe shelf with five different unbranded handbags in black, cream, tan, burgundy and olive
7|p-abaya-black|عباية سودة مطرزة|Embroidered black abaya|abaya fashion|cut|luxury,editorial|A flowing black abaya with fine tone-on-tone embroidery on the sleeves, open front over a plain black dress, on an invisible mannequin, full length
7|p-abaya-beige|عباية بيج|Beige abaya|abaya fashion|cut|clean,film|A loose beige linen abaya with wide sleeves and a thin belt, on an invisible mannequin, full length
7|p-abaya-blue|عباية نيلي|Midnight blue abaya|abaya fashion|cut|editorial,academia|A midnight blue crepe abaya with a kimono cut, on an invisible mannequin, full length
7|p-abaya-walk|مشية بالعباية|Walking in an abaya|abaya fashion city|pic|film,editorial|An adult woman in a flowing camel abaya and matching headscarf seen from behind, walking past an old brick house with carved wooden balconies, late sun
7|p-blueprint|مخططات هندسية|Rolled blueprints|engineering design study|cut|academia,clean|Two rolled architectural drawings and one partly open sheet with abstract plan lines, no readable text
7|p-hardhat-cut|خوذة مهندسة|White hard hat|engineering office|cut|clean,collage|A white safety helmet with an adjustable strap, three-quarter view, no logo
7|p-site|مهندسة بالموقع|Engineer on site|engineering project office|pic|film,editorial|An adult woman engineer seen from behind on a building site at golden hour, white helmet over a headscarf, holding rolled drawings, concrete frame and crane beyond
7|p-eng-desk|مكتب مهندسة|Engineer's desk|engineering design study office|pic|academia,clean|An engineer's desk from above at an angle: plan sheets with abstract lines, scale ruler, compass, pencils, a small building model, lamp light
7|p-arch-model|مجسم معماري|Architecture model|engineering design|pic|clean,editorial|A white architectural model of a courtyard house on a studio table, window light, shallow focus
7|p-tripod-phone|موبايل على حامل|Phone on a tripod|content photography|cut|clean,collage|A smartphone with a dark blank screen on a small black tripod with a clip-on light
7|p-softbox|إضاءة تصوير|Softbox light|content photography|cut|editorial,clean|One lit rectangular softbox on a light stand, complete with its legs
7|p-lav-mic|مايك محتوى|Creator microphone|content podcast mic|cut|collage,clean|A small wireless clip-on microphone set with its charging case, no logo
7|p-content-desk|مكتب صانعة محتوى|Creator's desk|content laptop office photography|pic|clean,coquette|A creator's desk: camera on a stand, ring light glow, open laptop with a blank screen, notebook, small vase, afternoon light
7|p-filming|تصوير محتوى|Filming a video|content photography project|pic|editorial,film|An adult woman seen from behind the camera while filming a product on a small set, camera screen blank, soft daylight
8|p-stage-tarab|مسرح طرب|Tarab stage|concert music|pic|luxury,film|An empty classic concert stage set for an Arabic orchestra: a row of chairs, an oud resting on one chair, a qanun on its table, one microphone stand in a warm pool of light, deep burgundy curtain, nobody on stage
8|p-stage-gulf|مسرح خليجي|Gulf concert stage|concert music|pic|luxury,editorial|An empty modern Gulf concert hall stage with layered gold light panels, hand drums on stands and one microphone, polished floor reflections, nobody on stage, no text on the screens
8|p-stage-river|حفلة على دجلة|Concert by the river|concert iraq music|pic|film,luxury|An open-air stage beside a wide river at dusk with palm trees and city lights on the far bank, warm stage light, empty rows of white chairs, nobody on stage
8|p-stage-roman|مسرح أثري|Ancient theatre concert|concert travel music|pic|vintage,film|An ancient stone amphitheatre prepared for an evening concert, amber light on the arches, one microphone stand and a piano in the centre, audience only as silhouettes from behind
8|p-stage-arena|أرينا عالمية|World-tour arena|concert party|pic|bold,film|A huge indoor arena before the show: a long runway stage glowing violet and rose, light beams through haze, seats filled with tiny phone lights, nobody on stage, blank screens
8|p-stage-pop|مسرح بوب وردي|Pop stage|concert party disco|pic|coquette,bold|An empty pop stage with pink arches, glitter floor, balloons and confetti in the air, blank screens, nobody on stage
8|p-lightsticks|أضوية جمهور الكيبوب|Light sticks in the crowd|concert party friends|pic|pastel,collage|Hands in a dark crowd holding plain round glowing light sticks in lilac and white, seen from behind, no logo or symbol on them, faces not visible
8|p-stage-mic|مايك ينتظر|A waiting microphone|concert mic|pic|editorial,film|A single microphone stand in a hard white spotlight on a dark empty stage, dust in the beam, rows of blurred seats behind
8|p-oud-chair|عود على الكرسي|Oud on a chair|music iraq|cut|vintage,luxury|One wooden oud with inlaid rosette leaning on a carved wooden chair, complete, no text
8|p-guitar-stand|كيتار أكوستك|Acoustic guitar|music concert|cut|film,academia|One honey-coloured acoustic guitar on a simple stand, complete, no logo on the headstock
9|p-phone-front|تلفون بشاشة ورد|Phone with a flower screen|phone|cut|clean,pastel|One modern slim smartphone of an invented design standing slightly turned, front view, screen showing a soft photo of roses with no icons and no text
9|p-phone-hand|تلفون جديد باليد|New phone in hand|phone content|pic|editorial,coquette|A woman's hand holding a new pale lilac smartphone of an invented plain design against a knitted sleeve, back of the phone visible with one simple horizontal lens bar
9|p-phone-unbox|فتح علبة تلفون|Unboxing a phone|phone gift|pic|clean,luxury|A plain white gift box opened on a linen tablecloth with a new smartphone of an invented design and a coiled cable inside, morning light
9|p-laptop-silver|لابتوب فضي|Silver laptop|laptop office freelance|cut|clean,editorial|One thin open metal laptop of an invented design, three-quarter view, screen showing a collage of landscape photos with no text
9|p-laptop-cafe|لابتوب وقهوة|Laptop and coffee|laptop cafe freelance study|pic|film,editorial|A thin plain laptop open on a marble cafe table beside an iced coffee, a notebook and sunglasses, window light, blank lid
9|p-tablet-draw|تابلت وقلم رسم|Tablet and stylus|tablet design art study|cut|pastel,academia|One plain tablet of an invented design with a white stylus resting on it, screen showing a watercolour flower sketch
9|p-watch-smart|ساعة ذكية|Smart watch|watch health gym|cut|clean,luxury|One round smart watch of an invented design with a cream leather strap, dark dial with a simple coloured ring and no text
9|p-earbuds-case|سماعات لاسلكية بعلبتها|Wireless earbuds in a case|earbuds music|cut|coquette,clean|Pearl-pink wireless earbuds of an invented design in an open pebble-shaped case
9|p-headphones-cream|سماعات راس كريمي|Cream over-ear headphones|earbuds music podcast|cut|clean,vintage|One pair of cream over-ear headphones of an invented design with tan leather cushions, complete
9|p-desk-tech|مكتب أجهزة مرتب|Tidy tech desk|monitor laptop office decor|pic|clean,film|A calm oak desk with a large plain monitor showing a mountain photo, a small keyboard, over-ear headphones on a stand, a lamp and a plant, soft evening light
9|p-game-corner|ركن الألعاب|Gaming corner|hobbygame monitor|pic|bold,film|A cosy gaming corner with a wireless controller of an invented design on a cushion, a wide screen glowing with abstract colours and soft violet light
9|p-camera-new|كاميرا حديثة|Modern camera|photography content|cut|editorial,film|One compact modern mirrorless camera of an invented design with a brown leather strap, complete, no lettering`;
  var plan_default = T5.trim().split("\n").map((l) => {
    const [b2, id, ar, en, c2, kind, st, brief] = l.split("|");
    return { batch: +b2, id, ar, en, c: c2, kind, st: st.split(","), brief };
  });

  // src/order/config.js
  var ORDER = {
    library: {
      ar: "مكتبة مارينا",
      en: "Marina Library",
      // shown to the person before anything is sent
      whatsapp: "9647713332255",
      // international digits only. Empty = the choice is shown but switched off.
      telegram: "Marina_librar"
      // username without @, exactly as registered (no final y). Empty = switched off.
    },
    products: [
      { id: "sticker-a4", on: true, unit: "page", price: 1e3, ar: "صفحة A4 لاصقة", en: "A4 sticker page" },
      { id: "board", on: false, soon: true, unit: "piece", price: null, sizes: [], ar: "البوردات", en: "Boards" }
      // add sizes with prices, then on: true
    ],
    // confirmed by Anas, 31 Dec 2026: 5000 everywhere except the three below. Names must match GOVS in order.js.
    // approx: true adds «تقريباً» to delivery and total. price: null = no delivery amount is shown at all.
    delivery: { price: 5e3, overrides: { أربيل: 6e3, دهوك: 6e3, السليمانية: 6e3 }, approx: false }
  };

  // src/ui/cutout.js
  async function cutout(item, { run: auto = false } = {}) {
    const src = await image(item.orig || item.img);
    if (!src) {
      toast(t("الصورة الأصلية ما موجودة", "The original photo is missing"));
      return null;
    }
    const K3 = Math.min(1, 1500 / Math.max(src.width, src.height)), W3 = Math.round(src.width * K3), H = Math.round(src.height * K3), base = mk(W3, H), bx = base.getContext("2d", { willReadFrequently: true });
    bx.drawImage(src, 0, 0, W3, H);
    const px = bx.getImageData(0, 0, W3, H).data, srcA = Uint8ClampedArray.from({ length: W3 * H }, (_, i) => px[i * 4 + 3]);
    let mask = new Uint8ClampedArray(W3 * H).fill(255);
    if (item.mask) {
      const m = await image(item.mask);
      if (m) {
        const q = mk(W3, H), y = q.getContext("2d", { willReadFrequently: true });
        y.drawImage(m, 0, 0, W3, H);
        const d2 = y.getImageData(0, 0, W3, H).data;
        for (let i = 0; i < mask.length; i++) mask[i] = d2[i * 4 + 3];
        free(q);
      }
    }
    let tool = available() ? "smart" : "auto", size = Math.round(Math.max(W3, H) * 0.05), soft = 0.35, tol = 28, feather = 1, before = false, crop = null, hist = [mask.slice()], hi = 0, v = { x: 0, y: 0, z: 1 }, pts = /* @__PURE__ */ new Map(), g2 = null, abort = null;
    const view = h("canvas", { class: "cut-cv" }), maskCv = mk(W3, H), mx = maskCv.getContext("2d"), mim = mx.createImageData(W3, H), work = mk(W3, H), wx = work.getContext("2d"), pad = h("div", { class: "cut-stage", tabindex: "0", "aria-label": t("منطقة التفريغ", "Cut-out area") }, view), opts = h("div", { class: "cut-opts" }), info = h("div", { class: "cut-info", role: "status", "data-act": "cut-info" });
    const ring = h("div", { class: "cut-ring", hidden: true }), lasso = [];
    pad.append(ring);
    const paintMask = (x0 = 0, y0 = 0, x1 = W3, y1 = H) => {
      x0 = Math.max(0, x0 | 0);
      y0 = Math.max(0, y0 | 0);
      x1 = Math.min(W3, Math.ceil(x1));
      y1 = Math.min(H, Math.ceil(y1));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) mim.data[(y * W3 + x) * 4 + 3] = mask[y * W3 + x];
      if (x1 > x0 && y1 > y0) mx.putImageData(mim, 0, 0, x0, y0, x1 - x0, y1 - y0);
      draw();
    };
    let raf = 0;
    const draw = () => {
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        paint();
      });
    };
    const paint = () => {
      const d2 = Math.min(2, devicePixelRatio || 1), w = pad.clientWidth, q = pad.clientHeight;
      if (view.width !== Math.round(w * d2) || view.height !== Math.round(q * d2)) {
        view.width = Math.round(w * d2);
        view.height = Math.round(q * d2);
      }
      const c2 = view.getContext("2d");
      c2.setTransform(d2, 0, 0, d2, 0, 0);
      c2.clearRect(0, 0, w, q);
      const X = v.x, Y = v.y, Z = v.z;
      c2.save();
      c2.beginPath();
      c2.rect(X, Y, W3 * Z, H * Z);
      c2.clip();
      c2.fillStyle = "#fff";
      c2.fillRect(X, Y, W3 * Z, H * Z);
      c2.fillStyle = "#d5dae4";
      const s = 11;
      for (let a = Math.floor(Math.max(0, -X) / s); a * s < Math.min(W3 * Z, w - X); a++) for (let b2 = Math.floor(Math.max(0, -Y) / s); b2 * s < Math.min(H * Z, q - Y); b2++) if ((a + b2) % 2) c2.fillRect(X + a * s, Y + b2 * s, s, s);
      c2.restore();
      if (before) c2.drawImage(base, X, Y, W3 * Z, H * Z);
      else {
        wx.globalCompositeOperation = "copy";
        wx.drawImage(maskCv, 0, 0);
        wx.globalCompositeOperation = "source-in";
        wx.drawImage(base, 0, 0);
        c2.imageSmoothingQuality = "high";
        c2.drawImage(work, X, Y, W3 * Z, H * Z);
        if (tool === "restore" || tool === "lassoKeep") {
          c2.globalAlpha = 0.25;
          c2.drawImage(base, X, Y, W3 * Z, H * Z);
          c2.globalAlpha = 1;
        }
      }
      if (tool === "crop") {
        const r = crop || { x: 0, y: 0, w: 1, h: 1 }, a = X + r.x * W3 * Z, b2 = Y + r.y * H * Z, cw = r.w * W3 * Z, ch = r.h * H * Z;
        c2.fillStyle = "rgba(20,16,40,.55)";
        c2.beginPath();
        c2.rect(X, Y, W3 * Z, H * Z);
        c2.rect(a, b2, cw, ch);
        c2.fill("evenodd");
        c2.strokeStyle = "#fff";
        c2.lineWidth = 2;
        c2.strokeRect(a, b2, cw, ch);
        c2.fillStyle = "#e8432b";
        for (const [m, n] of [[a, b2], [a + cw, b2], [a, b2 + ch], [a + cw, b2 + ch]]) {
          c2.beginPath();
          c2.arc(m, n, 11, 0, 7);
          c2.fill();
          c2.stroke();
        }
      }
      if (lasso.length > 1) {
        c2.beginPath();
        lasso.forEach(([a, b2], i) => c2[i ? "lineTo" : "moveTo"](X + a * Z, Y + b2 * Z));
        c2.strokeStyle = "#e8432b";
        c2.lineWidth = 2.5;
        c2.setLineDash([7, 5]);
        c2.stroke();
        c2.setLineDash([]);
      }
    };
    const fitV = () => {
      const w = pad.clientWidth, q = pad.clientHeight, z = Math.min((w - 28) / W3, (q - 28) / H);
      v = { z, x: (w - W3 * z) / 2, y: (q - H * z) / 2 };
      draw();
    };
    const commit = () => {
      hist.length = hi + 1;
      hist.push(mask.slice());
      if (hist.length > 14) hist.shift();
      hi = hist.length - 1;
      bar();
    }, go = (n) => {
      if (hi + n < 0 || hi + n >= hist.length) return;
      hi += n;
      mask = hist[hi].slice();
      paintMask();
      bar();
    };
    const cover2 = () => {
      let n = 0;
      for (let i = 0; i < mask.length; i += 7) if (mask[i] > 127) n++;
      return n / Math.ceil(mask.length / 7);
    };
    const dab = (x, y, x2, y2) => {
      const r = size / 2 / 1, er = tool === "erase", n = Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / (r * 0.3))), inner = r * (1 - soft);
      let a = 1e9, b2 = 1e9, c2 = -1, d2 = -1;
      for (let k2 = 0; k2 <= n; k2++) {
        const cx = x + (x2 - x) * k2 / n, cy = y + (y2 - y) * k2 / n, x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W3 - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
        a = Math.min(a, x0);
        b2 = Math.min(b2, y0);
        c2 = Math.max(c2, x1);
        d2 = Math.max(d2, y1);
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
          const q = Math.hypot(i - cx, j - cy);
          if (q > r) continue;
          const s = q <= inner ? 1 : 1 - (q - inner) / (r - inner || 1), o = j * W3 + i;
          mask[o] = er ? Math.min(mask[o], 255 * (1 - s)) : Math.max(mask[o], 255 * s);
        }
      }
      paintMask(a, b2, c2 + 1, d2 + 1);
    };
    const closeLasso = () => {
      if (lasso.length < 6) {
        lasso.length = 0;
        return draw();
      }
      const c2 = mk(W3, H), x = c2.getContext("2d", { willReadFrequently: true });
      x.beginPath();
      lasso.forEach(([a, b2], i) => x[i ? "lineTo" : "moveTo"](a, b2));
      x.closePath();
      x.fill();
      const d2 = x.getImageData(0, 0, W3, H).data;
      for (let i = 0; i < mask.length; i++) {
        const q = d2[i * 4 + 3];
        mask[i] = tool === "lassoKeep" ? Math.min(mask[i], q) : Math.min(mask[i], 255 - q);
      }
      free(c2);
      lasso.length = 0;
      paintMask();
      commit();
    };
    const at = (e) => {
      const r = pad.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }, im = (p2) => [(p2.x - v.x) / v.z, (p2.y - v.y) / v.z];
    pad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try {
        pad.setPointerCapture(e.pointerId);
      } catch {
      }
      const p2 = at(e);
      pts.set(e.pointerId, p2);
      if (pts.size === 2) {
        if (g2?.type === "dab") {
          mask = hist[hi].slice();
          paintMask();
        }
        lasso.length = 0;
        const [a, b2] = [...pts.values()];
        g2 = { type: "zoom", d: Math.hypot(a.x - b2.x, a.y - b2.y) || 1, mx: (a.x + b2.x) / 2, my: (a.y + b2.y) / 2, v0: { ...v } };
        return;
      }
      const [x, y] = im(p2);
      if (tool === "erase" || tool === "restore") {
        g2 = { type: "dab", x, y };
        dab(x, y, x, y);
      } else if (tool.startsWith("lasso")) {
        g2 = { type: "lasso" };
        lasso.push([x, y]);
      } else if (tool === "crop") {
        const r = crop ||= { x: 0, y: 0, w: 1, h: 1 }, c2 = [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]].map(([a, b2]) => Math.hypot(v.x + a * W3 * v.z - p2.x, v.y + b2 * H * v.z - p2.y)), k2 = c2.indexOf(Math.min(...c2));
        g2 = c2[k2] < 46 ? { type: "corner", k: k2, r: { ...r } } : { type: "cropmove", x: x / W3, y: y / H, r: { ...r } };
      } else if (tool === "auto") g2 = { type: "pick", x: Math.round(x), y: Math.round(y) };
    });
    pad.addEventListener("pointermove", (e) => {
      const p2 = at(e);
      if (e.pointerType === "mouse" && (tool === "erase" || tool === "restore")) {
        ring.hidden = false;
        const s = size * v.z;
        ring.style.cssText = `width:${s}px;height:${s}px;transform:translate(${p2.x - s / 2}px,${p2.y - s / 2}px)`;
      } else ring.hidden = true;
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, p2);
      if (!g2) return;
      const [x, y] = im(p2);
      if (g2.type === "zoom" && pts.size > 1) {
        const [a, b2] = [...pts.values()], z = Math.min(12, Math.max(0.05, g2.v0.z * Math.hypot(a.x - b2.x, a.y - b2.y) / g2.d)), k2 = z / g2.v0.z;
        v = { z, x: (a.x + b2.x) / 2 - (g2.mx - g2.v0.x) * k2, y: (a.y + b2.y) / 2 - (g2.my - g2.v0.y) * k2 };
        draw();
      } else if (g2.type === "dab") {
        dab(g2.x, g2.y, x, y);
        g2.x = x;
        g2.y = y;
      } else if (g2.type === "lasso") {
        lasso.push([x, y]);
        draw();
      } else if (g2.type === "corner") {
        const c2 = (q) => Math.min(1, Math.max(0, q)), X = c2(x / W3), Y = c2(y / H), r = g2.r, L3 = g2.k % 2 ? r.x : r.x + r.w, T6 = g2.k > 1 ? r.y : r.y + r.h;
        crop = { x: Math.min(X, L3), y: Math.min(Y, T6), w: Math.max(0.04, Math.abs(X - L3)), h: Math.max(0.04, Math.abs(Y - T6)) };
        draw();
      } else if (g2.type === "cropmove") {
        crop = { ...g2.r, x: Math.min(1 - g2.r.w, Math.max(0, g2.r.x + x / W3 - g2.x)), y: Math.min(1 - g2.r.h, Math.max(0, g2.r.y + y / H - g2.y)) };
        draw();
      }
    });
    const up = (e) => {
      if (!pts.delete(e.pointerId)) return;
      if (e.type === "pointercancel") {
        if (g2?.type === "dab") {
          mask = hist[hi].slice();
          paintMask();
        }
        lasso.length = 0;
        g2 = null;
        return draw();
      }
      if (g2?.type === "dab") commit();
      if (g2?.type === "lasso") closeLasso();
      if (g2?.type === "pick" && g2.x >= 0 && g2.y >= 0 && g2.x < W3 && g2.y < H) {
        floodErase(px, mask, W3, H, tol, g2);
        paintMask();
        commit();
      }
      if (g2?.type === "zoom" && pts.size) return;
      g2 = null;
    };
    pad.addEventListener("pointerup", up);
    pad.addEventListener("pointercancel", up);
    pad.addEventListener("wheel", (e) => {
      e.preventDefault();
      const p2 = at(e), k2 = Math.exp(-e.deltaY * 16e-4), z = Math.min(12, Math.max(0.05, v.z * k2)), q = z / v.z;
      v = { z, x: p2.x - (p2.x - v.x) * q, y: p2.y - (p2.y - v.y) * q };
      draw();
    }, { passive: false });
    pad.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        go(e.shiftKey ? 1 : -1);
      }
      if (e.key === "[") size = Math.max(4, size * 0.85);
      if (e.key === "]") size = Math.min(W3, size * 1.18);
    });
    const TOOLS = [["smart", "تفريغ ذكي", "Smart cut-out", "target"], ["auto", "خلفية موحّدة", "Plain background", "magic"], ["erase", "فرشاة مسح", "Erase", "trash"], ["restore", "فرشاة إرجاع", "Restore", "undo"], ["lassoKeep", "قص حول الشكل", "Cut around", "cut"], ["lassoDrop", "حذف منطقة", "Remove area", "select"], ["crop", "قص مستطيل", "Crop", "crop"]], tools = h("div", { class: "cut-tools", role: "toolbar", "aria-label": t("أدوات التفريغ", "Cut-out tools") }), top = h("div", { class: "cut-top" });
    const bar = () => {
      tools.replaceChildren(...TOOLS.map(([id, a, e, ic]) => btn(ic, t(a, e), () => {
        tool = id;
        info.textContent = "";
        if (id === "crop") crop ||= item.crop || { x: 0, y: 0, w: 1, h: 1 };
        bar();
        draw();
      }, { pressed: tool === id, act: "cut-" + id })));
      top.replaceChildren(btn("undo", t("تراجع", "Undo"), () => go(-1), { show: false, disabled: hi === 0, act: "cut-undo" }), btn("redo", t("إعادة", "Redo"), () => go(1), { show: false, disabled: hi >= hist.length - 1 }), h("button", { type: "button", class: "b hold", "data-act": "cut-before", "aria-pressed": String(before), "aria-label": t("قبل وبعد", "Before / after"), onclick: () => {
        before = !before;
        bar();
        draw();
      } }, icon("eye"), h("span", { class: "lb" }, before ? t("هاي قبل", "Showing before") : t("قبل وبعد", "Before / after"))), btn("fit", t("ملء الشاشة", "Fit"), fitV, { show: false }), btn("rotate", t("من البداية", "Start over"), () => {
        mask.fill(255);
        crop = null;
        paintMask();
        commit();
      }, { act: "cut-reset" }));
      const run3 = h("button", { type: "button", class: "btn pri", "data-act": "cut-run", onclick: () => {
        const n = floodErase(px, mask, W3, H, tol), q = n ? tidy(mask, W3, H) : null;
        paintMask();
        commit();
        info.textContent = q && (q.crumbs > 40 || q.parts > 9) ? t("لون القطعة قريب من لون الخلفية، فالقص طلع ممزق. تراجعي وجرّبي «تفريغ ذكي».", 'The object is close to the background colour, so the cut came out torn. Undo and try "Smart cut-out".') : n < W3 * H * 0.01 ? t("ما لكيت خلفية موحّدة. جرّبي «قص حول الشكل» أو الفرشاة.", 'No plain background found. Try "Cut around" or the brush.') : "";
      } }, t("إزالة الخلفية", "Remove background"));
      opts.replaceChildren(...{ auto: [h("p", {}, t("للصور اللي وراها لون واحد. اضغطي الزر، أو المسي المنطقة اللي تريدينها تنشال.", "For photos on one plain colour. Press the button, or tap the area to remove.")), slider(t("الحساسية", "Sensitivity"), tol, 4, 90, 1, (x) => tol = x), run3], smart: smartUI(), erase: brush(), restore: brush(), lassoKeep: [h("p", {}, t("ارسمي حول الشكل بإصبعك. اللي برّه الخط ينقص.", "Draw around the shape. Everything outside is cut."))], lassoDrop: [h("p", {}, t("ارسمي حول المنطقة اللي تريدين تحذفينها.", "Draw around the area to remove."))], crop: [h("p", {}, t("اسحبي الزوايا الحمراء.", "Drag the red corners."))] }[tool], ["crop"].includes(tool) ? "" : slider(t("تنعيم الحافة", "Edge softness"), feather, 0, 6, 1, (x) => feather = x));
    };
    const brush = () => [slider(t("حجم الفرشاة", "Brush size"), size, 6, Math.round(Math.max(W3, H) * 0.3), 1, (x) => size = x), slider(t("نعومة الفرشاة", "Brush softness"), Math.round(soft * 100), 0, 100, 5, (x) => soft = x / 100, null, (x) => x + "%")];
    const smartUI = () => {
      if (!available()) return [h("p", { class: "warn", "data-act": "smart-off" }, t("التفريغ الذكي غير متاح حالياً بهاي النسخة. استعملي «خلفية موحّدة» أو «قص حول الشكل» أو الفرشاة.", 'Smart cut-out is not available in this build. Use the plain-background tool, "Cut around" or the brush.'))];
      const pr = h("progress", { max: "1", value: "0", hidden: true }), msg = h("p", {}, builtIn() ? t("يشتغل على جهازك بلا إنترنت، والصورة ما تطلع منه.", "Runs on your device without internet; the photo never leaves it.") : t("يشتغل على جهازك، والصورة ما تطلع منه. أول مرة ينزّل 9 ميكا.", "Runs on your device; the photo never leaves it. The first use downloads about 9 MB.")), go2 = h("button", { type: "button", class: "btn pri", "data-act": "smart-run" }, t("تفريغ الصورة", "Cut out")), stop = h("button", { type: "button", class: "btn", hidden: true, "data-act": "smart-stop", onclick: () => abort?.abort() }, t("إلغاء", "Cancel"));
      const alt = h("button", { type: "button", class: "btn pri", "data-act": "smart-alt", onclick: () => {
        tool = "lassoKeep";
        bar();
        draw();
      } }, t("قص حول الشكل بإصبعك", "Cut around it by hand"));
      go2.onclick = async () => {
        alt.remove();
        abort = new AbortController();
        go2.disabled = true;
        stop.hidden = pr.hidden = false;
        try {
          const m = await segment(base, { signal: abort.signal, onProgress: (s, q2) => {
            if (s === "load") pr.value = q2;
            else pr.removeAttribute("value");
            msg.textContent = s === "load" ? t("ينزّل النموذج…", "Downloading the model…") : t("يحلل الصورة…", "Analysing the photo…");
          } });
          for (let i = 0; i < mask.length; i++) mask[i] = Math.min(m[i], srcA[i]);
          tidy(mask, W3, H, 0.01);
          paintMask();
          commit();
          const q = cover2();
          info.textContent = q < 0.02 || q > 0.98 ? t("ما كدر يميّز الشكل. كمّلي بالفرشاة أو «قص حول الشكل».", 'It could not find a subject. Continue with the brush or "Cut around".') : t("خلص. إذا بقت قطعة من الخلفية، اختاري «خلفية موحّدة» والمسيها، والحواف صلّحيها بالفرشاة.", 'Done. If a patch of background is left, choose "Plain background" and tap it. Fix edges with the brushes.');
        } catch (e) {
          msg.textContent = e.name === "AbortError" ? t("انلغى التفريغ، والصورة مثل ما كانت.", "Cancelled. The photo is unchanged.") : t("ما اشتغل التفريغ الذكي على هذا الجهاز. استعملي الأدوات اليدوية.", "Smart cut-out did not run on this device. Use the manual tools.");
          if (e.name !== "AbortError") {
            console.warn("smart", e);
            if (!alt.isConnected) stop.after(alt);
          }
        }
        go2.disabled = false;
        stop.hidden = pr.hidden = true;
      };
      return [msg, pr, go2, stop];
    };
    const d = dialog(t("قص وتفريغ الصورة", "Cut out the photo"), h("div", { class: "cut" }, top, pad, tools, opts, info), { full: true, cls: "cutdlg", onclose: () => abort?.abort(), foot: [h("button", { type: "button", class: "btn pri", "data-act": "cut-ok", onclick: () => save() }, t("تم", "Done")), item.orig ? h("button", { type: "button", class: "btn", "data-act": "cut-orig", onclick: () => d.close({ img: item.orig, orig: "", mask: "", crop: null, restored: true }) }, t("إرجاع الأصل", "Restore original")) : null, h("button", { type: "button", class: "btn", onclick: () => d.close(null) }, t("إلغاء", "Cancel"))].filter(Boolean) });
    let saving = false;
    const save = async () => {
      if (saving) return;
      saving = true;
      info.textContent = t("يحفظ القصة…", "Saving the cut-out…");
      const touched = mask.some((x) => x < 250), full = crop && crop.x < 2e-3 && crop.y < 2e-3 && crop.w > 0.996 && crop.h > 0.996, cr = full ? null : crop;
      if (!touched) return d.close({ img: item.orig || item.img, orig: "", mask: "", crop: cr });
      if (cover2() < 2e-3) {
        saving = false;
        info.textContent = t("الصورة كلها انمسحت. تراجعي خطوة أو ارجعي من البداية.", "Everything was erased. Undo a step or start over.");
        return;
      }
      const soft2 = feather ? blurMask(mask, W3, H, feather) : mask, fw = src.width, fh = src.height, mc2 = mk(W3, H), y = mc2.getContext("2d"), q = y.createImageData(W3, H);
      for (let i = 0; i < mask.length; i++) q.data[i * 4 + 3] = feather ? Math.max(0, Math.min(255, (soft2[i] - 64) * 1.34)) : mask[i];
      y.putImageData(q, 0, 0);
      const o = mk(fw, fh), z = o.getContext("2d");
      z.imageSmoothingQuality = "high";
      z.drawImage(mc2, 0, 0, fw, fh);
      const ph = mk(fw, fh), pz = ph.getContext("2d"), ed = cleanEdge(px, q.data.filter((_, k2) => k2 % 4 === 3), W3, H);
      pz.drawImage(src, 0, 0);
      pz.imageSmoothingQuality = "high";
      pz.drawImage(ed, 0, 0, fw, fh);
      z.globalCompositeOperation = "source-in";
      z.drawImage(ph, 0, 0);
      free(ph);
      free(ed);
      let out = o;
      const rc = cr ? { x: cr.x * fw, y: cr.y * fh, w: cr.w * fw, h: cr.h * fh } : { x: 0, y: 0, w: fw, h: fh }, k0 = mk(rc.w, rc.h);
      k0.getContext("2d").drawImage(o, -rc.x, -rc.y);
      const b2 = alphaBox(k0, 12);
      if (!b2) {
        saving = false;
        info.textContent = t("المنطقة المقصوصة فارغة.", "The cropped area is empty.");
        return;
      }
      out = mk(b2.w, b2.h);
      out.getContext("2d").drawImage(k0, -b2.x, -b2.y);
      const raw = mk(W3, H), rx = raw.getContext("2d");
      paintMask();
      rx.drawImage(maskCv, 0, 0);
      const [r, m] = [await storeCanvas(out, true, "c"), await storeCanvas(raw, true, "m")];
      [mc2, o, k0, out, raw].forEach(free);
      d.close({ img: r.id, ar: r.w / r.h, orig: item.orig || item.img, mask: m.id, crop: null, cut: true });
    };
    new ResizeObserver(() => pad.clientWidth && fitV()).observe(pad);
    bar();
    paintMask();
    d.box._cut = { cover: cover2, get mask() {
      return mask;
    }, W: W3, H, view: () => v };
    if (auto && available()) requestAnimationFrame(() => d.box.querySelector("[data-act=smart-run]")?.click());
    const res = await d.done;
    [base, maskCv, work].forEach(free);
    if (res?.restored) {
      const s = await get("blobs", res.img);
      res.ar = s.w / s.h;
      delete res.restored;
    } else if (res && !res.ar) res.ar = src.width / src.height;
    return res;
  }

  // src/print/packing.js
  var EPS = 1e-6;
  var Bin = class {
    constructor(w, h2) {
      this.w = w;
      this.h = h2;
      this.free = [{ x: 0, y: 0, w, h: h2 }];
      this.used = [];
    }
    find(w, h2, rot, rule) {
      let best = null;
      for (const f3 of this.free) for (const r of rot && Math.abs(w - h2) > EPS ? [0, 1] : [0]) {
        const a = r ? h2 : w, b2 = r ? w : h2;
        if (a > f3.w + EPS || b2 > f3.h + EPS) continue;
        const dw = f3.w - a, dh = f3.h - b2, s = Math.min(dw, dh), l = Math.max(dw, dh), ar = f3.w * f3.h - a * b2;
        const sc = rule === "BAF" ? [ar, s] : rule === "BSSF" ? [s, l] : [f3.y + b2, f3.x];
        if (!best || sc[0] < best.sc[0] - EPS || Math.abs(sc[0] - best.sc[0]) <= EPS && sc[1] < best.sc[1] - EPS) best = { x: f3.x, y: f3.y, w: a, h: b2, r, sc };
      }
      return best;
    }
    place(n) {
      const out = [];
      for (const f3 of this.free) {
        if (n.x >= f3.x + f3.w - EPS || n.x + n.w <= f3.x + EPS || n.y >= f3.y + f3.h - EPS || n.y + n.h <= f3.y + EPS) {
          out.push(f3);
          continue;
        }
        if (n.x > f3.x + EPS) out.push({ x: f3.x, y: f3.y, w: n.x - f3.x, h: f3.h });
        if (n.x + n.w < f3.x + f3.w - EPS) out.push({ x: n.x + n.w, y: f3.y, w: f3.x + f3.w - n.x - n.w, h: f3.h });
        if (n.y > f3.y + EPS) out.push({ x: f3.x, y: f3.y, w: f3.w, h: n.y - f3.y });
        if (n.y + n.h < f3.y + f3.h - EPS) out.push({ x: f3.x, y: n.y + n.h, w: f3.w, h: f3.y + f3.h - n.y - n.h });
      }
      this.free = out.filter((a, i) => !out.some((b2, j) => i !== j && a.x >= b2.x - EPS && a.y >= b2.y - EPS && a.x + a.w <= b2.x + b2.w + EPS && a.y + a.h <= b2.y + b2.h + EPS && (j < i || a.w * a.h < b2.w * b2.h - EPS)));
      this.used.push(n);
    }
  };
  var SORTS = { area: (a, b2) => b2.w * b2.h - a.w * a.h, longSide: (a, b2) => Math.max(b2.w, b2.h) - Math.max(a.w, a.h) || Math.min(b2.w, b2.h) - Math.min(a.w, a.h), height: (a, b2) => b2.h - a.h || b2.w - a.w, perimeter: (a, b2) => b2.w + b2.h - a.w - a.h };
  var usable = (o) => ({ W: o.pageW - 2 * o.margin, H: o.pageH - 2 * o.margin });
  var stats = (pages, o) => {
    const { W: W3, H } = usable(o), used = pages.map((p2) => p2.reduce((s, q) => s + q.w * q.h, 0)), sum = used.reduce((a, b2) => a + b2, 0);
    return { pages: pages.length, util: pages.length ? sum / (pages.length * W3 * H) : 0, last: used.length ? used[used.length - 1] / (W3 * H) : 0 };
  };
  function pack(pieces2, opt) {
    const o = { pageW: 210, pageH: 297, margin: 5, gap: 3, rotate: true, ...opt }, { W: W3, H } = usable(o), fits = (p2) => p2.w <= W3 + EPS && p2.h <= H + EPS || o.rotate && p2.h <= W3 + EPS && p2.w <= H + EPS, oversize = pieces2.filter((p2) => !fits(p2)), ok = pieces2.filter(fits).map((p2, i) => ({ ...p2, i }));
    let best = null;
    const tried = [];
    for (const [sn, sf] of Object.entries(SORTS)) for (const rule of ["BAF", "BSSF", "BL"]) {
      const bins = [], list = [...ok].sort((a, b2) => sf(a, b2) || a.i - b2.i);
      for (const p2 of list) {
        let b2 = null, at = null;
        for (const q of bins) {
          const f3 = q.find(p2.w + o.gap, p2.h + o.gap, o.rotate, rule);
          if (f3) {
            b2 = q;
            at = f3;
            break;
          }
        }
        if (!b2) {
          b2 = new Bin(W3 + o.gap, H + o.gap);
          at = b2.find(p2.w + o.gap, p2.h + o.gap, o.rotate, rule);
          bins.push(b2);
        }
        b2.place({ ...at, key: p2.key, i: p2.i });
      }
      const pages = bins.map((b2) => b2.used.map((n) => ({ key: n.key, i: n.i, x: n.x + o.margin, y: n.y + o.margin, w: n.w - o.gap, h: n.h - o.gap, r: n.r }))), s = stats(pages, o);
      tried.push({ method: rule + "/" + sn, ...s });
      if (!best || s.pages < best.s.pages || s.pages === best.s.pages && s.last < best.s.last - EPS) best = { pages, s, method: rule + "/" + sn };
    }
    return { pages: best.pages, oversize, method: best.method, util: best.s.util, tried, opt: o };
  }
  function verify(pages, opt, tol = 0.01) {
    const o = { pageW: 210, pageH: 297, margin: 5, gap: 3, ...opt }, bad = [];
    pages.forEach((pg, n) => pg.forEach((a, i) => {
      if (a.x < o.margin - tol || a.y < o.margin - tol || a.x + a.w > o.pageW - o.margin + tol || a.y + a.h > o.pageH - o.margin + tol) bad.push(`p${n + 1}: ${a.key} outside margin`);
      for (let j = i + 1; j < pg.length; j++) {
        const b2 = pg[j], gx = Math.max(b2.x - a.x - a.w, a.x - b2.x - b2.w), gy = Math.max(b2.y - a.y - a.h, a.y - b2.y - b2.h);
        if (Math.max(gx, gy) < o.gap - tol) bad.push(`p${n + 1}: ${a.key}/${b2.key} gap ${Math.max(gx, gy).toFixed(2)}`);
      }
    }));
    return bad;
  }
  function spot(page, w, h2, opt, near) {
    const o = { pageW: 210, pageH: 297, margin: 5, gap: 3, rotate: true, ...opt };
    let best = null;
    for (const r of o.rotate && Math.abs(w - h2) > EPS ? [0, 1] : [0]) {
      const a = r ? h2 : w, b2 = r ? w : h2, X = o.pageW - o.margin - a, Y = o.pageH - o.margin - b2;
      if (X < o.margin - EPS || Y < o.margin - EPS) continue;
      const xs = /* @__PURE__ */ new Set([o.margin, X]), ys = /* @__PURE__ */ new Set([o.margin, Y]);
      for (const q of page) {
        xs.add(q.x + q.w + o.gap);
        xs.add(q.x - o.gap - a);
        ys.add(q.y + q.h + o.gap);
        ys.add(q.y - o.gap - b2);
      }
      if (near) {
        xs.add(near[0] - a / 2);
        ys.add(near[1] - b2 / 2);
      }
      for (const x of xs) {
        if (x < o.margin - EPS || x > X + EPS) continue;
        for (const y of ys) {
          if (y < o.margin - EPS || y > Y + EPS) continue;
          if (page.some((q) => Math.max(q.x - x - a, x - q.x - q.w) < o.gap - 1e-4 && Math.max(q.y - y - b2, y - q.y - q.h) < o.gap - 1e-4)) continue;
          const sc = near ? Math.hypot(x + a / 2 - near[0], y + b2 / 2 - near[1]) : y * 1e3 + x;
          if (!best || sc < best.sc) best = { x, y, w: a, h: b2, r, sc };
        }
      }
    }
    return best && { x: best.x, y: best.y, w: best.w, h: best.h, r: best.r };
  }

  // src/print/contour.js
  function trace(alpha, w, h2, thr = 100) {
    const W3 = w + 2, H = h2 + 2, on = new Uint8Array(W3 * H);
    for (let y = 0; y < h2; y++) for (let x = 0; x < w; x++) on[(y + 1) * W3 + x + 1] = alpha[y * w + x] >= thr ? 1 : 0;
    const seen = new Uint8Array(W3 * H), D3 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], out = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W3 - 1; x++) {
      if (!on[y * W3 + x] || on[y * W3 + x - 1] || seen[y * W3 + x]) continue;
      const poly = [];
      let cx = x, cy = y, dir = 7, guard = 0;
      do {
        seen[cy * W3 + cx] = 1;
        poly.push([cx - 0.5, cy - 0.5]);
        let k2 = 0;
        for (; k2 < 8; k2++) {
          const d = (dir + 6 + k2) % 8, nx = cx + D3[d][0], ny = cy + D3[d][1];
          if (on[ny * W3 + nx]) {
            cx = nx;
            cy = ny;
            dir = d;
            break;
          }
        }
        if (k2 === 8) break;
      } while ((cx !== x || cy !== y) && ++guard < 2e5);
      out.push(poly);
    }
    const area = (p2) => Math.abs(p2.reduce((s, [a, b2], i) => {
      const [c2, d] = p2[(i + 1) % p2.length];
      return s + a * d - c2 * b2;
    }, 0) / 2), list = out.map((p2) => ({ p: p2, a: area(p2) })).filter((q) => q.a > 12).sort((a, b2) => b2.a - a.a), keep2 = [];
    const inside = ([px, py], poly) => {
      let c2 = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i][1] > py !== poly[j][1] > py && px < (poly[j][0] - poly[i][0]) * (py - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) c2 = !c2;
      return c2;
    };
    for (const q of list) if (!keep2.some((k2) => inside(q.p[0], k2))) keep2.push(q.p);
    return keep2;
  }
  function simplify(p2, tol = 0.8) {
    if (p2.length < 8) return p2;
    const keep2 = new Uint8Array(p2.length);
    keep2[0] = 1;
    let far = 0, fd = 0;
    p2.forEach((q, i) => {
      const d = (q[0] - p2[0][0]) ** 2 + (q[1] - p2[0][1]) ** 2;
      if (d > fd) {
        fd = d;
        far = i;
      }
    });
    keep2[far] = 1;
    const st = [[0, far], [far, p2.length]];
    while (st.length) {
      const [a, b2] = st.pop(), A7 = p2[a], B = p2[b2 % p2.length], dx = B[0] - A7[0], dy = B[1] - A7[1], l = Math.hypot(dx, dy) || 1;
      let m = 0, mi = -1;
      for (let i = a + 1; i < b2; i++) {
        const d = Math.abs((p2[i][0] - A7[0]) * dy - (p2[i][1] - A7[1]) * dx) / l;
        if (d > m) {
          m = d;
          mi = i;
        }
      }
      if (m > tol) {
        keep2[mi] = 1;
        st.push([a, mi], [mi, b2]);
      }
    }
    return p2.filter((_, i) => keep2[i]);
  }
  var smooth = (p2) => p2.flatMap((a, i) => {
    const b2 = p2[(i + 1) % p2.length];
    return [[a[0] * 0.75 + b2[0] * 0.25, a[1] * 0.75 + b2[1] * 0.25], [a[0] * 0.25 + b2[0] * 0.75, a[1] * 0.25 + b2[1] * 0.75]];
  });

  // src/print/pdf.js
  var enc2 = new TextEncoder();
  var f2 = (n) => String(Math.round(n * 1e3) / 1e3);
  var MM = 72 / 25.4;
  async function deflate(u8) {
    if (typeof CompressionStream === "undefined") return null;
    const s = new Blob([u8]).stream().pipeThrough(new CompressionStream("deflate"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  var PDF = class {
    constructor(title = "") {
      this.obj = [null];
      this.pages = [];
      this.title = title;
      this.cat = this.add();
      this.root = this.add();
    }
    add(v = null) {
      this.obj.push(v);
      return this.obj.length - 1;
    }
    stream(dict, data) {
      return this.add([`<<${dict}/Length ${data.length}>>
stream
`, data, "\nendstream"]);
    }
    async raw(u8, dict) {
      const z = await deflate(u8);
      return this.stream(dict + (z ? "/Filter/FlateDecode" : ""), z || u8);
    }
    /** rgb: Uint8Array (w*h*3) or {jpeg:Uint8Array}; alpha: Uint8Array (w*h) or null */
    async image(w, h2, rgb, alpha) {
      const sm = alpha ? await this.raw(alpha, `/Type/XObject/Subtype/Image/Width ${w}/Height ${h2}/ColorSpace/DeviceGray/BitsPerComponent 8`) : 0, d = `/Type/XObject/Subtype/Image/Width ${w}/Height ${h2}/ColorSpace/DeviceRGB/BitsPerComponent 8${sm ? `/SMask ${sm} 0 R` : ""}`;
      return rgb.jpeg ? this.stream(d + "/Filter/DCTDecode", rgb.jpeg) : this.raw(rgb, d);
    }
    page(wmm, hmm) {
      const p2 = { w: wmm * MM, h: hmm * MM, ops: [], im: /* @__PURE__ */ new Map(), gs: /* @__PURE__ */ new Map() };
      this.pages.push(p2);
      return p2;
    }
    /** x, y, w, h in mm from the top-left; r = 1 turns the picture 90 degrees clockwise inside the w x h footprint */
    draw(p2, id, x, y, w, h2, r = 0, op = 1) {
      const n = p2.im.get(id) || "I" + (p2.im.size + 1);
      p2.im.set(id, n);
      const X = x * MM, Y = p2.h - (y + h2) * MM, W3 = w * MM, H = h2 * MM;
      let g2 = "";
      if (op < 1) {
        const k2 = "G" + Math.round(op * 100);
        p2.gs.set(k2, op);
        g2 = `/${k2} gs `;
      }
      p2.ops.push(`q ${g2}${r ? `0 ${f2(-H)} ${f2(W3)} 0 ${f2(X)} ${f2(Y + H)}` : `${f2(W3)} 0 0 ${f2(H)} ${f2(X)} ${f2(Y)}`} cm /${n} Do Q`);
    }
    /** poly: [[x,y],...] in mm */
    path(p2, poly, { close = true, width = 0.2, gray = 0.6, dash = null } = {}) {
      if (poly.length < 2) return;
      p2.ops.push(`q ${f2(width * MM)} w ${f2(gray)} G 1 j 1 J ${dash ? `[${dash.map((d) => f2(d * MM)).join(" ")}] 0 d ` : ""}${poly.map(([x, y], i) => `${f2(x * MM)} ${f2(p2.h - y * MM)} ${i ? "l" : "m"}`).join(" ")} ${close ? "s" : "S"} Q`);
    }
    bytes() {
      const kids = this.pages.map((p3) => {
        const c2 = this.stream("", enc2.encode(p3.ops.join("\n")));
        const box = `[0 0 ${f2(p3.w)} ${f2(p3.h)}]`;
        return this.add(`<</Type/Page/Parent ${this.root} 0 R/MediaBox${box}/CropBox${box}/TrimBox${box}/Resources<</ProcSet[/PDF/ImageC/ImageB]/XObject<<${[...p3.im].map(([i, n]) => `/${n} ${i} 0 R`).join("")}>>/ExtGState<<${[...p3.gs].map(([k2, v]) => `/${k2}<</ca ${v}/CA ${v}>>`).join("")}>>>>/Contents ${c2} 0 R>>`);
      });
      this.obj[this.root] = `<</Type/Pages/Count ${kids.length}/Kids[${kids.map((k2) => k2 + " 0 R").join(" ")}]>>`;
      this.obj[this.cat] = `<</Type/Catalog/Pages ${this.root} 0 R/ViewerPreferences<</PrintScaling/None/PickTrayByPDFSize true>>>>`;
      const t3 = [...this.title].map((c2) => c2.charCodeAt(0).toString(16).padStart(4, "0")).join(""), info = this.add(`<</Title<feff${t3}>/Producer(Vision Board Studio)>>`), parts = [enc2.encode("%PDF-1.4\n%âãÏÓ\n")], off = [];
      let pos = parts[0].length;
      const push = (b2) => {
        b2 = typeof b2 === "string" ? enc2.encode(b2) : b2;
        parts.push(b2);
        pos += b2.length;
      };
      for (let i = 1; i < this.obj.length; i++) {
        off[i] = pos;
        push(`${i} 0 obj
`);
        for (const q of [].concat(this.obj[i])) push(q);
        push("\nendobj\n");
      }
      const x = pos;
      push(`xref
0 ${this.obj.length}
0000000000 65535 f 
${off.slice(1).map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer
<</Size ${this.obj.length}/Root ${this.cat} 0 R/Info ${info} 0 R>>
startxref
${x}
%%EOF
`);
      const out = new Uint8Array(pos);
      let p2 = 0;
      for (const b2 of parts) {
        out.set(b2, p2);
        p2 += b2.length;
      }
      return out;
    }
  };

  // src/print/sheets.js
  var DPI = 300;
  var PPMM = DPI / 25.4;
  var GUIDE_OFF = 0.4;
  var DEFAULTS = {
    pageW: 210,
    pageH: 297,
    land: false,
    margin: 5,
    gap: 3,
    bleed: 0,
    outline: -1,
    /* mm; -1 = every piece keeps the edge it has on the board */
    rotate: true,
    keepRot: false,
    guides: "contour",
    which: "all",
    decor: true,
    calib: true,
    full: false,
    cap: 0,
    stock: "sticker",
    real: null
  };
  var scaleOf = (doc, real) => {
    const r = real || (isPhysical(doc) ? { w: doc.board.w, h: doc.board.h } : { w: 50, h: 70 }), land = doc.board.w > doc.board.h !== r.w > r.h && doc.board.w !== doc.board.h, w = land ? r.h : r.w, h2 = land ? r.w : r.h;
    return Math.min(w / doc.board.w, h2 / doc.board.h);
  };
  function selection(doc, o, selected = []) {
    const sel = new Set(selected);
    return doc.items.filter((i) => !i.hidden && (o.which !== "selected" || sel.has(i.id)) && (o.decor || i.role !== "decor") && !(o.skip || []).includes(i.id));
  }
  function split2(i) {
    const W3 = i.type === "text" && i.apart ? i.text.split(/\s+/).filter(Boolean) : [];
    if (W3.length < 2) return [i];
    return W3.map((w, n) => {
      const q = { ...structuredClone(i), id: `${i.id}#${n + 1}`, text: w, wrap: 0, cv: 0 };
      delete q.name;
      fit(q);
      if (i.pw) q.pw = q.w * i.pw / i.w;
      return q;
    });
  }
  function fuse(c2, ppmm, color) {
    const q = Math.min(4, ppmm), w = Math.max(4, Math.round(c2.width / ppmm * q)), h2 = Math.max(4, Math.round(c2.height / ppmm * q));
    let out = null;
    for (const mm of [1, 2.5, 4.5, 7, 11, 17, 26]) {
      const r = mm * q, p2 = Math.ceil(r) + 4, m = mk(w + 2 * p2, h2 + 2 * p2), y = m.getContext("2d", { willReadFrequently: true });
      y.drawImage(c2, p2, p2, w, h2);
      const d = dilate(m, r, "#000", 0), v = mk(m.width, m.height), x2 = v.getContext("2d");
      x2.fillStyle = "#000";
      x2.fillRect(0, 0, v.width, v.height);
      x2.globalCompositeOperation = "destination-out";
      x2.drawImage(d, 0, 0);
      const e = dilate(v, r, "#000", 0);
      y.fillStyle = "#000";
      y.fillRect(0, 0, m.width, m.height);
      y.globalCompositeOperation = "destination-out";
      y.drawImage(e, 0, 0);
      y.globalCompositeOperation = "source-over";
      free(d);
      free(v);
      free(e);
      const px = y.getImageData(0, 0, m.width, m.height).data, a = new Uint8Array(m.width * m.height);
      for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3];
      if (out) free(out.m);
      out = { m, p: p2 };
      if (trace(a, m.width, m.height).length === 1) break;
    }
    const f3 = mk(c2.width, c2.height), x = f3.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(out.m, out.p, out.p, w, h2, 0, 0, c2.width, c2.height);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = color;
    x.fillRect(0, 0, f3.width, f3.height);
    x.globalCompositeOperation = "source-over";
    x.drawImage(c2, 0, 0);
    free(out.m);
    free(c2);
    return f3;
  }
  var lum = (h2) => {
    const [r, g2, b2] = [1, 3, 5].map((k2) => parseInt(String(h2).slice(k2, k2 + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g2 + 0.0722 * b2;
  };
  async function makePiece(src, k2, o) {
    const i = structuredClone(src), src1 = await sourcePPC(src);
    let s = i.pw ? i.pw / i.w : k2;
    if (o.cap && !i.pw && Number.isFinite(src1) && src1 > 0) s = Math.min(s, src1 * 2.54 / o.cap);
    i.w *= s;
    i.h *= s;
    if (i.size) {
      i.size *= s;
      if (i.wrap) i.wrap *= s;
    }
    const bare = i.type === "text" && (i.treat === "plain" || !i.treat);
    i.out = o.outline >= 0 ? o.outline / 10 : bare ? Math.max(0.2, i.out * s) : i.out * s;
    if (o.full && i.type === "image") {
      i.crop = null;
      if (i.frame !== "polaroid") i.frame = "none";
      i.h = i.frame === "polaroid" ? i.w * (0.88 / i.ar + 0.27) : i.w / i.ar;
    }
    if (i.type === "text" && (i.treat === "plain" || !i.treat) && i.out > 0 && lum(i.ink) > 0.72 && !i.sw) i.outc = "#3b2434";
    const isText = ["text", "shape", "card"].includes(i.type), r = await render(i, PPMM * 10, { print: true, bleed: o.bleed / 10 });
    let c2 = r.canvas, ppmm = r.ppc / 10;
    if (i.type === "text" && (i.treat === "plain" || !i.treat) && i.out > 0) c2 = fuse(c2, ppmm, i.outc || "#ffffff");
    if (o.keepRot && i.rot) {
      const [w, h2] = aabb(c2.width, c2.height, i.rot), q = mk(w, h2), x = q.getContext("2d");
      x.translate(q.width / 2, q.height / 2);
      x.rotate(i.rot * Math.PI / 180);
      x.drawImage(c2, -c2.width / 2, -c2.height / 2);
      free(c2);
      c2 = q;
    }
    const b2 = alphaBox(c2);
    if (!b2) {
      free(c2);
      return null;
    }
    if (b2.w !== c2.width || b2.h !== c2.height) {
      const q = mk(b2.w, b2.h);
      q.getContext("2d").drawImage(c2, -b2.x, -b2.y);
      free(c2);
      c2 = q;
    }
    const wmm = c2.width / ppmm, hmm = c2.height / ppmm, d = c2.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c2.width, c2.height).data, n = c2.width * c2.height, a = new Uint8Array(n);
    let opaque = true;
    for (let q = 0; q < n; q++) {
      a[q] = d[q * 4 + 3];
      if (a[q] < 255) opaque = false;
    }
    let rgb;
    if (isText) {
      rgb = new Uint8Array(n * 3);
      for (let q = 0; q < n; q++) {
        const z = a[q] ? 1 : 0;
        rgb[q * 3] = z ? d[q * 4] : 255;
        rgb[q * 3 + 1] = z ? d[q * 4 + 1] : 255;
        rgb[q * 3 + 2] = z ? d[q * 4 + 2] : 255;
      }
    } else {
      const q = mk(c2.width, c2.height), x = q.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, q.width, q.height);
      const e = dilate(c2, 3, null, 0);
      x.drawImage(e, 0, 0);
      x.drawImage(c2, 0, 0);
      free(e);
      const bl = await new Promise((ok) => q.toBlob(ok, "image/jpeg", 0.94));
      rgb = { jpeg: new Uint8Array(await bl.arrayBuffer()) };
      free(q);
    }
    const pk = Math.min(1, 520 / Math.max(c2.width, c2.height)), pv = mk(c2.width * pk, c2.height * pk), px = pv.getContext("2d");
    px.imageSmoothingQuality = "high";
    px.drawImage(c2, 0, 0, pv.width, pv.height);
    const eff = src1 / (s || 1);
    return { key: src.id, item: src, rim: i.out * 10, wmm, hmm, pxW: c2.width, pxH: c2.height, rgb, alpha: opaque ? null : a, contour: contourOf(c2, ppmm, o.bleed), preview: pv, dpi: Number.isFinite(eff) ? Math.round(eff * 2.54) : null, op: i.op, done: free(c2) };
  }
  function contourOf(c2, ppmm, bleed) {
    const q = 4, pad = 8, W3 = Math.max(4, Math.round(c2.width / ppmm * q)), H = Math.max(4, Math.round(c2.height / ppmm * q)), s = mk(W3 + 2 * pad, H + 2 * pad);
    s.getContext("2d").drawImage(c2, pad, pad, W3, H);
    const off = GUIDE_OFF - bleed, g2 = off > 0 ? dilate(s, off * q, "#000", 0) : s, d = g2.getContext("2d").getImageData(0, 0, g2.width, g2.height).data, a = new Uint8Array(g2.width * g2.height);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    free(s);
    free(g2);
    return trace(a, W3 + 2 * pad, H + 2 * pad).map((p2) => smooth(simplify(p2, 0.75)).map(([x, y]) => [(x - pad) / q, (y - pad) / q]));
  }
  async function build(doc, opts, selected, { onProgress, signal } = {}) {
    const o = { ...DEFAULTS, ...opts }, k2 = scaleOf(doc, o.real), list = selection(doc, o, selected).flatMap(split2), pieces2 = /* @__PURE__ */ new Map(), empty = [];
    for (let n = 0; n < list.length; n++) {
      if (signal?.aborted) throw new DOMException("aborted", "AbortError");
      const p2 = await makePiece(list[n], k2, o);
      if (p2) pieces2.set(p2.key, p2);
      else empty.push(list[n].id);
      onProgress?.(n + 1, list.length);
      if (n % 3 === 2) await new Promise((r) => setTimeout(r));
    }
    return arrange2({ pieces: pieces2, empty, k: k2, o, order: list.map((i) => i.id) }, o.copies || {});
  }
  function arrange2(job, copies) {
    const o = job.o, flat2 = [];
    for (const id of job.order) {
      const p2 = job.pieces.get(id);
      if (!p2) continue;
      const n = Math.max(0, Math.min(99, copies[id] ?? 1));
      for (let c2 = 0; c2 < n; c2++) flat2.push({ key: id, w: p2.wmm, h: p2.hmm });
    }
    const geo = { pageW: o.land ? o.pageH : o.pageW, pageH: o.land ? o.pageW : o.pageH, margin: o.margin, gap: o.gap, rotate: o.rotate }, r = pack(flat2, geo);
    return { ...job, copies, geo, pages: r.pages, oversize: [...new Set(r.oversize.map((p2) => p2.key))], oversizeCount: r.oversize.length, method: r.method, util: r.util, count: flat2.length };
  }
  var onPage = (q, [x, y]) => q.r ? [q.x + q.w - y, q.y + x] : [q.x + x, q.y + y];
  async function toPDF(job, title, labels) {
    const pdf = new PDF(title), ids = /* @__PURE__ */ new Map(), o = job.o;
    if (o.calib) await calibration(pdf, job, labels);
    for (const pg of job.pages) {
      const p2 = pdf.page(job.geo.pageW, job.geo.pageH);
      for (const q of pg) {
        const s = job.pieces.get(q.key);
        if (!ids.has(q.key)) ids.set(q.key, await pdf.image(s.pxW, s.pxH, s.rgb, s.alpha));
        pdf.draw(p2, ids.get(q.key), q.x, q.y, q.w, q.h, q.r, s.op);
        if (o.guides === "contour") for (const c2 of s.contour) pdf.path(p2, c2.map((v) => onPage(q, v)), { width: 0.18, gray: 0.55, dash: [1.4, 0.9] });
        if (o.guides === "crop") for (const l of crops(q)) pdf.path(p2, l, { close: false, width: 0.15, gray: 0.4 });
      }
    }
    return pdf.bytes();
  }
  var crops = (q) => {
    const g2 = 0.4, l = 1.1, o = [];
    for (const [x, sx] of [[q.x, -1], [q.x + q.w, 1]]) for (const [y, sy] of [[q.y, -1], [q.y + q.h, 1]]) o.push([[x + sx * g2, y], [x + sx * (g2 + l), y]], [[x, y + sy * g2], [x, y + sy * (g2 + l)]]);
    return o;
  };
  async function calibration(pdf, job, t3) {
    const p2 = pdf.page(job.geo.pageW, job.geo.pageH), W3 = job.geo.pageW, s = 12, w = (W3 - 30) * s, h2 = 92 * s, c2 = mk(w, h2), x = c2.getContext("2d");
    x.direction = t3.dir;
    x.textAlign = t3.dir === "rtl" ? "right" : "left";
    const X = t3.dir === "rtl" ? w : 0;
    x.fillStyle = "#1d2238";
    x.font = `400 ${11 * s}px Lalezar`;
    x.fillText(t3.title, X, 12 * s);
    x.font = `400 ${4.7 * s}px "IBM Plex Sans Arabic"`;
    t3.lines.forEach((l, i) => x.fillText(l, X, (24 + i * 8.4) * s, w));
    const d = x.getImageData(0, 0, c2.width, c2.height).data, n = c2.width * c2.height, rgb = new Uint8Array(n * 3), a = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      rgb[i * 3] = 29;
      rgb[i * 3 + 1] = 34;
      rgb[i * 3 + 2] = 56;
      a[i] = d[i * 4 + 3];
    }
    pdf.draw(p2, await pdf.image(c2.width, c2.height, rgb, a), 15, 14, w / s, h2 / s);
    free(c2);
    const bx = 15, by = 118;
    pdf.path(p2, [[bx, by], [bx + 50, by], [bx + 50, by + 50], [bx, by + 50]], { width: 0.25, gray: 0 });
    const ry = by + 66;
    pdf.path(p2, [[bx, ry], [bx + 100, ry]], { close: false, width: 0.25, gray: 0 });
    for (let i = 0; i <= 100; i++) pdf.path(p2, [[bx + i, ry], [bx + i, ry - (i % 10 ? i % 5 ? 2 : 3.2 : 5)]], { close: false, width: 0.15, gray: 0 });
  }

  // src/order/order.js
  var GOVS = [["بغداد", "Baghdad"], ["البصرة", "Basra"], ["نينوى", "Nineveh"], ["أربيل", "Erbil"], ["السليمانية", "Sulaymaniyah"], ["دهوك", "Duhok"], ["حلبجة", "Halabja"], ["كركوك", "Kirkuk"], ["الأنبار", "Anbar"], ["بابل", "Babylon"], ["كربلاء", "Karbala"], ["النجف", "Najaf"], ["القادسية (الديوانية)", "Al-Qadisiyyah (Diwaniyah)"], ["واسط", "Wasit"], ["ديالى", "Diyala"], ["صلاح الدين", "Saladin"], ["ذي قار", "Dhi Qar"], ["ميسان", "Maysan"], ["المثنى", "Muthanna"]];
  var LIMITS = { name: 60, area: 60, landmark: 120 };
  var latin = (s) => String(s ?? "").replace(/[٠-٩]/g, (c2) => c2.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (c2) => c2.charCodeAt(0) - 1776);
  var line = (s, max = 200) => String(s ?? "").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  function phone(s) {
    let d = latin(s).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/[\s().\-–_/]/g, "").replace(/^＋/, "+");
    if (!/^\+?\d+$/.test(d)) return null;
    const plus = d[0] === "+";
    d = d.replace(/^\+|^00/, "");
    if (d.startsWith("964")) d = d.slice(3).replace(/^0/, "");
    else if (plus) return null;
    else d = d.replace(/^0/, "");
    return /^7\d{9}$/.test(d) ? { local: "0" + d, intl: "+964" + d } : null;
  }
  function check(f3) {
    const e = {}, name = line(f3.name), a = phone(f3.phone), b2 = phone(f3.phone2);
    if (!name) e.name = "empty";
    else if (!new RegExp("\\p{L}", "u").test(name) || /\d/.test(latin(name)) || name.split(" ").filter((w) => new RegExp("\\p{L}{2}", "u").test(w)).length < 2) e.name = "full";
    if (!line(f3.phone)) e.phone = "empty";
    else if (!a) e.phone = "bad";
    if (line(f3.phone2)) {
      if (!b2) e.phone2 = "bad";
      else if (a && a.intl === b2.intl) e.phone2 = "same";
    }
    if (!GOVS.some(([g2]) => g2 === f3.gov)) e.gov = "empty";
    if ((line(f3.area).match(new RegExp("\\p{L}", "gu")) || []).length < 2) e.area = "empty";
    if ((line(f3.landmark).match(new RegExp("\\p{L}", "gu")) || []).length < 3) e.landmark = "empty";
    return e;
  }
  var product = (id = "sticker-a4") => ORDER.products.find((p2) => p2.id === id);
  function price(pages, gov = "") {
    const each = product().price, print = pages * each, D3 = ORDER.delivery, d = D3.price != null && Object.hasOwn(D3.overrides || {}, gov) ? D3.overrides[gov] : D3.price, delivery = Number.isFinite(d) && d >= 0 ? d : null;
    return { pages, each, print, delivery, approx: !!D3.approx, all: delivery == null ? null : print + delivery };
  }
  var dinar = (n) => n.toLocaleString("en-US");
  var exceptions = () => {
    const m = /* @__PURE__ */ new Map();
    if (ORDER.delivery.price != null) {
      for (const [g2, d] of Object.entries(ORDER.delivery.overrides || {})) if (d !== ORDER.delivery.price) m.set(d, [...m.get(d) || [], g2]);
    }
    return [...m];
  };
  function orderId(now = /* @__PURE__ */ new Date(), rnd = crypto.getRandomValues(new Uint8Array(5))) {
    const A7 = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", p2 = (n) => String(n).padStart(2, "0");
    return `VB-${p2(now.getFullYear() % 100)}${p2(now.getMonth() + 1)}${p2(now.getDate())}-${[...rnd].map((x) => A7[x % A7.length]).join("")}`;
  }
  function message(id, f3, pages) {
    const p2 = price(pages, f3.gov), b2 = phone(f3.phone2), q = (k2) => line(f3[k2], LIMITS[k2] || 60);
    return ["مرحباً، أريد طلب طباعة ستكرات من لوحة الأمنيات.", "", `رقم الطلب: ${id}`, `الاسم: ${q("name")}`, `الرقم الأساسي: ${phone(f3.phone)?.local || ""}`, b2 && `الرقم الثاني: ${b2.local}`, `المحافظة: ${q("gov")}`, `المنطقة: ${q("area")}`, `أقرب نقطة دالة: ${q("landmark")}`, "", `عدد صفحات A4 اللاصقة: ${pages}`, `سعر الصفحة: ${dinar(p2.each)} د.ع`, `إجمالي الطباعة: ${dinar(p2.print)} د.ع`, p2.delivery == null ? "التوصيل: يتحدد من المكتبة" : `التوصيل: ${dinar(p2.delivery)} د.ع${p2.approx ? " تقريباً، والمكتبة تأكده" : ""}`, p2.all != null && `المجموع ويا التوصيل: ${dinar(p2.all)} د.ع${p2.approx ? " تقريباً" : ""}`, "", `ملف الطباعة: ${id}.pdf، أرفقه ويا هاي الرسالة. الطباعة بحجم 100%.`].filter((x) => x !== void 0 && x !== null && x !== false).join("\n");
  }
  var whatsapp = () => {
    const iq = phone(ORDER.library.whatsapp);
    if (iq) return iq.intl.slice(1);
    const d = latin(ORDER.library.whatsapp).replace(/[\s+\-()]/g, "").replace(/^00/, "");
    return /^[1-9]\d{7,14}$/.test(d) ? d : "";
  };
  var telegram = () => {
    const u = String(ORDER.library.telegram || "").trim().replace(/^@/, "");
    return /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(u) ? u : "";
  };
  var link = (app2, text) => {
    const to = app2 === "wa" ? whatsapp() : telegram();
    return !to ? "" : `${app2 === "wa" ? "https://wa.me/" : "https://t.me/"}${to}?text=${encodeURIComponent(text)}`;
  };
  function pdfPages(u8) {
    const m = /\/Type\/Pages\/Count (\d+)/.exec(new TextDecoder("latin1").decode(u8.subarray(0, 4e3)));
    return m ? +m[1] : -1;
  }

  // src/ui/orderview.js
  var KEY = "vbs-order-draft";
  var EMPTY = { name: "", phone: "", phone2: "", gov: "", area: "", landmark: "" };
  var load = () => {
    try {
      const d = JSON.parse(sessionStorage.getItem(KEY) || "null");
      return d && typeof d === "object" ? { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k2) => [k2, String(d[k2] ?? "").slice(0, 200)])) } : { ...EMPTY };
    } catch {
      return { ...EMPTY };
    }
  };
  var keep = (f3) => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(f3));
    } catch {
    }
  };
  var forget = () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
    }
  };
  var pgs = (n) => t(n === 1 ? "صفحة وحدة" : n === 2 ? "صفحتين" : n <= 10 ? `${n} صفحات` : `${n} صفحة`, `${n} page${n === 1 ? "" : "s"}`);
  var money = (n) => t(`${dinar(n)} د.ع`, `${dinar(n)} IQD`);
  var about = (n, p2) => p2.approx ? t(`${money(n)} تقريباً`, `about ${money(n)}`) : money(n);
  function orderView(app2, pv) {
    const f3 = app2.orderDraft ||= load();
    let step = 1, id = orderId(), sent = false, made = null, making = null, fail = false, app22 = whatsapp() ? "wa" : telegram() ? "tg" : "", tried = false;
    const body = h("div", { class: "ov" }), foot = h("div", { class: "ofoot" }), nav = h("ol", { class: "osteps" }), pagesOf = () => pv.ready ? pv.job.pages.length : 0;
    if (pv.o.stock !== "sticker") pv.o.stock = "sticker";
    const govName = (g2) => t(g2, GOVS.find(([x]) => x === g2)?.[1] || g2), and = (l) => l.map(govName).join(t(" و", ", ")), exc = () => exceptions().map(([d2, l]) => t(`${and(l)} ${money(d2)}`, `${and(l)} ${money(d2)}`)).join(t("، ", "; ")), fee = (n) => price(n, f3.gov);
    const drop = () => {
      made = null;
      making = null;
      fail = false;
    };
    function prepare() {
      if (made?.rev === pv.rev && made.id === id) return Promise.resolve(made);
      if (making) return making;
      const rev = pv.rev, my = id, n = pagesOf();
      fail = false;
      return making = (async () => {
        try {
          if (!n) throw new Error("empty");
          const bytes2 = await pv.orderPDF(my), real = pdfPages(bytes2);
          if (rev !== pv.rev || my !== id) {
            making = null;
            return prepare();
          }
          if (real !== n) throw new Error(`pages ${real} vs ${n}`);
          made = { rev, id: my, pages: real, file: new File([bytes2], my + ".pdf", { type: "application/pdf" }) };
        } catch (e) {
          console.error("order file", e.message);
          fail = true;
          made = null;
        }
        making = null;
        if (step === 3) draw();
        return made;
      })();
    }
    const off = pv.watch(() => {
      drop();
      if (sent) {
        id = orderId();
        sent = false;
      }
      if (step === 1) paint1();
      else if (step === 3) go(1);
    });
    const ctl = h("div", { class: "octl" }), prev = h("div", { class: "opages", tabindex: "0", role: "group", "aria-label": t("معاينة صفحات A4", "A4 page preview") }), bill = h("div", { class: "obill", role: "status", "aria-live": "polite" }), list = h("div", { class: "pv-list" });
    function paint1() {
      const a = document.activeElement, hold = list.contains(a) ? [a.closest("[data-piece]")?.dataset.piece, a.getAttribute("aria-label")] : ctl.contains(a) ? [null, a.textContent] : null;
      ctl.replaceChildren(pv.seg(t("شنو ينطبع؟", "What to print"), [["all", t("كل القطع", "All pieces")], ...pv.sel.length ? [["selected", t(`المحددة (${pv.sel.length})`, `Selected (${pv.sel.length})`)]] : []], "which"), pv.sw(t("ويا الزينة والأوراق", "Include decorations"), "decor", null, t("الأوراق الملونة والأشرطة تاخذ مساحة وتزيد الصفحات", "Coloured papers and tapes take space and add pages")), pv.sel.length ? "" : h("p", { class: "hint" }, t("تريدين قطع معيّنة بس؟ حدديها على اللوحة قبل ما تفتحين الطباعة، أو صفّري نسخ الباقي من القائمة.", "Only some pieces? Select them on the board before opening print, or set the rest to 0 copies below.")), pv.seg(t("حافة بيضاء للقص", "White cutting edge"), [[-1, t("مثل اللوحة", "As on the board")], [0, t("بدون", "None")], [1.5, "1.5 mm"], [2, "2 mm"], [3, "3 mm"]], "outline"), pv.realFld());
      const n = pagesOf(), p2 = fee(n), lost = pv.ready ? pv.job.oversizeCount : 0;
      if (pv.ready) {
        prev.replaceChildren(...n ? pv.job.pages.map((_, k2) => h("figure", {}, pv.still(k2), h("figcaption", {}, String(k2 + 1)))) : [h("p", { class: "wait" }, t("ماكو قطع للطباعة. زيدي نسخة وحدة على الأقل.", "Nothing to print. Add at least one copy."))]);
        list.replaceChildren(h("h3", {}, t("القطع والنسخ", "Pieces and copies")), ...pv.rowEls());
      } else prev.replaceChildren(h("p", { class: "wait" }, pv.failed ? t("ما كدرنا نجهّز القطع. ارجعي لشاشة الطباعة وجرّبي مرة ثانية.", "Could not prepare the pieces. Go back to the print screen and try again.") : t("نحسب عدد الصفحات…", "Counting the pages…")));
      bill.replaceChildren(h("b", { class: "otot", "data-act": "o-total" }, pv.ready ? money(p2.print) : "…"), h("span", {}, pv.ready ? t(`${pgs(n)} × ${money(p2.each)}`, `${pgs(n)} × ${money(p2.each)}`) : ""), n && p2.all != null ? h("span", { class: "oall", "data-act": "o-all" }, h("span", {}, f3.gov ? t(`التوصيل إلى ${govName(f3.gov)} ${about(p2.delivery, p2)}`, `Delivery to ${govName(f3.gov)} ${about(p2.delivery, p2)}`) : t(`التوصيل ${about(p2.delivery, p2)}`, `Delivery ${about(p2.delivery, p2)}`)), h("b", {}, f3.gov || !exc() ? t(`المجموع ${about(p2.all, p2)}`, `Total ${about(p2.all, p2)}`) : t(`المجموع يبدأ من ${about(p2.all, p2)}`, `Total from ${about(p2.all, p2)}`)), !f3.gov && exc() ? h("small", {}, t(`التوصيل حسب المحافظة: ${exc()}، والباقي ${money(p2.delivery)}`, `By governorate: ${exc()}; the rest ${money(p2.delivery)}`)) : "") : "", lost ? h("span", { class: "bad" }, t(`${lost} قطع أكبر من ورقة A4 وما راح تنطبع. صغّري عرضها من القائمة.`, `${lost} piece(s) are larger than A4 and will not be printed. Reduce their width in the list.`)) : "");
      if (hold) {
        const T6 = [...hold[0] ? list.querySelectorAll("[data-piece]") : [ctl]].find((e2) => !hold[0] || e2.dataset.piece === hold[0]), e = T6 && [...T6.querySelectorAll("button,input")].find((q) => (hold[0] ? q.getAttribute("aria-label") : q.textContent) === hold[1]);
        (e?.disabled ? T6.querySelector("button:not(:disabled)") : e)?.focus({ preventScroll: true });
      }
      paintFoot();
    }
    const step1 = () => [h("div", { class: "o1" }, h("div", { class: "oleft" }, prev, bill, h("p", { class: "hint" }, ORDER.delivery.price == null ? t("سعر الطباعة من عدد صفحات الملف نفسه. التوصيل يتحدد من المكتبة.", "The print price comes from the pages in the file itself. Delivery is set by the library.") : t("سعر الطباعة من عدد صفحات الملف نفسه، والتوصيل حسب المحافظة.", "The print price comes from the pages in the file itself; delivery depends on the governorate.")), ...ORDER.products.filter((p2) => p2.soon).map((p2) => h("p", { class: "osoon" }, h("b", {}, t(p2.ar, p2.en)), h("span", {}, t("قريباً", "Coming soon"))))), h("div", { class: "oright" }, ctl, list))];
    const SAY = {
      name: { empty: t("اكتبي الاسم.", "Enter the name."), full: t("اكتبي اسمين على الأقل، بالحروف فقط.", "Enter at least two names, letters only.") },
      phone: { empty: t("اكتبي رقم الهاتف.", "Enter the phone number."), bad: t("الرقم مو صحيح. لازم يبدأ بـ07 ويكون 11 رقم، أو ⁦+964⁩ وبعده 10 أرقام.", "Not a valid number. Use 07 with 11 digits in total, or +964 followed by 10 digits.") },
      phone2: { bad: t("الرقم الثاني مو صحيح. صلّحيه أو خلّيه فارغ.", "The second number is not valid. Fix it or leave it empty."), same: t("هذا نفس الرقم الأساسي. اكتبي رقم غيره أو خلّيه فارغ.", "This is the same as the main number. Use another one or leave it empty.") },
      gov: { empty: t("اختاري المحافظة.", "Choose the governorate.") },
      area: { empty: t("اكتبي اسم المنطقة أو الحي.", "Enter the area or neighbourhood.") },
      landmark: { empty: t("اكتبي مكان معروف قريب منك.", "Enter a well-known place near you.") }
    };
    const FIELDS = [["name", t("الاسم الكامل", "Full name"), t("الاسم والأب، مثل ما ينكتب على الطلب", "First and father’s name, as written on the parcel"), { autocomplete: "name", maxlength: String(LIMITS.name), dir: "auto" }], ["phone", t("رقم الهاتف الأساسي", "Main phone number"), t("مثال: 07701234567 أو ⁦+9647701234567⁩", "Example: 07701234567 or +9647701234567"), { type: "tel", inputmode: "tel", autocomplete: "tel", dir: "ltr", maxlength: "24" }], ["phone2", t("رقم ثاني (اختياري)", "Second number (optional)"), t("إذا ما جاوب الأول", "In case the first does not answer"), { type: "tel", inputmode: "tel", autocomplete: "off", dir: "ltr", maxlength: "24" }], ["gov", t("المحافظة", "Governorate"), "", { autocomplete: "address-level1" }], ["area", t("المنطقة", "Area"), t("الحي أو القضاء أو الناحية", "Neighbourhood, district or town"), { autocomplete: "address-level2", maxlength: String(LIMITS.area), dir: "auto" }], ["landmark", t("أقرب نقطة دالة", "Nearest landmark"), t("جامع أو مدرسة أو محل معروف قريب", "A known mosque, school or shop nearby"), { autocomplete: "off", maxlength: String(LIMITS.landmark), dir: "auto" }]];
    const govTip = () => {
      const e = body.querySelector("#ot-gov");
      if (e) e.textContent = govText();
    }, govText = () => {
      const p2 = fee(pagesOf());
      return p2.delivery == null ? "" : f3.gov ? t(`التوصيل إلى ${govName(f3.gov)}: ${about(p2.delivery, p2)}`, `Delivery to ${govName(f3.gov)}: ${about(p2.delivery, p2)}`) : exc() ? t(`سعر التوصيل: ${exc()}، والباقي ${money(p2.delivery)}`, `Delivery: ${exc()}; the rest ${money(p2.delivery)}`) : "";
    };
    const mark = (k2, e) => {
      const i = body.querySelector("#o-" + k2), m = body.querySelector("#oe-" + k2);
      if (!i) return;
      const w = e[k2] ? SAY[k2][e[k2]] : "";
      i.setAttribute("aria-invalid", String(!!w));
      m.textContent = w;
      m.hidden = !w;
    };
    const step2 = () => [h("form", { class: "oform", novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      next();
    } }, h("p", { class: "hint owide" }, t("معلوماتك تبقى بهذا المتصفح بس، وتنمسح من تسدين الصفحة.", "Your details stay in this browser tab only and are cleared when you close it.")), FIELDS.map(([k2, name, tip, a]) => {
      const p2 = { id: "o-" + k2, name: k2, "aria-describedby": `ot-${k2} oe-${k2}`, "aria-required": String(k2 !== "phone2"), ...a, oninput: (e) => {
        f3[k2] = e.target.value;
        keep(f3);
        if (k2 === "gov") {
          govTip();
          paintFoot();
        }
        if (tried || e.target.getAttribute("aria-invalid") === "true") mark(k2, check(f3));
      }, onchange: (e) => {
        const q = /^phone/.test(k2) && phone(e.target.value);
        if (q) {
          e.target.value = f3[k2] = q.local;
          keep(f3);
        }
        if (line(f3[k2])) mark(k2, check(f3));
      } }, i = k2 === "gov" ? h("select", p2, h("option", { value: "" }, t("اختاري المحافظة", "Choose")), GOVS.map(([v, en]) => h("option", { value: v }, t(v, en)))) : h("input", { type: "text", ...p2 });
      i.value = f3[k2];
      return h("div", { class: "ofld" + (k2 === "landmark" ? " owide" : "") }, h("label", { for: "o-" + k2 }, name), i, (tip || k2 === "gov") && h("small", { id: "ot-" + k2 }, k2 === "gov" ? govText() : tip), h("small", { id: "oe-" + k2, class: "bad", hidden: true }, ""));
    }), h("button", { type: "submit", hidden: true }), h("button", { type: "button", class: "lnk owide", "data-act": "o-clear", onclick: () => {
      Object.assign(f3, EMPTY);
      forget();
      tried = false;
      draw();
    } }, t("مسح معلوماتي", "Clear my details")))];
    const text = () => message(id, f3, made.pages), row = (a, b2, o = {}) => h("div", {}, h("dt", {}, a), h("dd", { dir: o.ltr ? "ltr" : o.num ? null : "auto" }, b2));
    async function copy() {
      const m = text();
      try {
        await navigator.clipboard.writeText(m);
        toast(t("انّسخ الطلب. الصقيه بالمحادثة.", "Order copied. Paste it in the chat."));
      } catch {
        const a = h("textarea", { readonly: true, class: "ocopy", "aria-label": t("نص الطلب", "Order text") });
        a.value = m;
        body.querySelector(".ohand").append(a);
        a.focus();
        a.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch {
        }
        if (ok) {
          a.remove();
          toast(t("انّسخ الطلب. الصقيه بالمحادثة.", "Order copied. Paste it in the chat."));
        } else toast(t("النص محدد. انسخيه بإيدك.", "The text is selected. Copy it by hand."));
      }
    }
    async function share() {
      try {
        await navigator.share({ files: [made.file], title: id, text: text() });
        sent = true;
        toast(t("انفتحت المشاركة. تأكدي من التطبيق إن الملف والرسالة انرسلوا.", "Shared from here. Check in the app that the file and message were sent."));
      } catch (e) {
        if (e.name !== "AbortError") toast(t("جهازك ما قبل مشاركة الملف. نزّليه وأرفقيه بإيدك.", "Your device refused to share the file. Download it and attach it by hand."));
      }
    }
    const down = async () => {
      try {
        if (await saveFile(made.file.name, made.file)) toast(t(`بدأ تنزيل ${made.file.name}`, `Downloading ${made.file.name}`));
      } catch {
        toast(t("ما نزل الملف. جرّبي مرة ثانية.", "The file did not download. Try again."));
      }
    };
    function step3() {
      if (!made) {
        if (!fail) prepare();
        return [h("div", { class: "owait" }, h("p", {}, fail ? t("ما كدرنا نسوي ملف الطباعة، فما نكدر نثبت السعر. جرّبي مرة ثانية أو قلّلي القطع.", "The print file could not be made, so the price cannot be confirmed. Try again or use fewer pieces.") : t("نجهّز ملف الطباعة ونتأكد من عدد الصفحات…", "Preparing the print file and checking the page count…")), fail ? h("button", { type: "button", class: "btn", onclick: () => {
          fail = false;
          draw();
        } }, t("جرّبي مرة ثانية", "Try again")) : h("progress", {}))];
      }
      const p2 = fee(made.pages), b2 = phone(f3.phone2), W3 = whatsapp(), T6 = telegram(), edit = (n) => h("button", { type: "button", class: "lnk", "data-act": "o-edit" + n, onclick: () => go(n) }, t("تعديل", "Edit")), dest = (k2, name, on) => h("label", { class: "odest" + (on ? "" : " off") }, h("input", { type: "radio", name: "odest", value: k2, checked: app22 === k2, disabled: !on, onchange: () => {
        app22 = k2;
        draw();
      } }), h("span", {}, h("b", {}, name), on ? h("small", {}, t(`${ORDER.library.ar} `, `${ORDER.library.en} `), h("bdi", { dir: "ltr" }, k2 === "wa" ? phone(on)?.local || "+" + on : "@" + on)) : h("small", {}, t("غير متاح: رقم المكتبة ما مضاف بعد", "Not available: the library has not been added yet"))));
      const url2 = app22 && link(app22, text()), lost = pv.job?.oversizeCount || 0;
      return [h(
        "div",
        { class: "o3" },
        h("section", { class: "osum" }, h("header", {}, h("h3", {}, t("الطباعة", "Printing")), edit(1)), h("dl", {}, row(t("رقم الطلب", "Order number"), id, { ltr: true }), row(t("صفحات A4 لاصقة", "A4 sticker pages"), String(made.pages), { num: true }), row(t("سعر الصفحة", "Price per page"), money(p2.each)), h("div", {}, h("dt", {}, t("إجمالي الطباعة", "Printing total")), h("dd", { "data-act": "o-grand" }, money(p2.print))), row(t(`التوصيل إلى ${govName(f3.gov)}`, `Delivery to ${govName(f3.gov)}`), p2.delivery == null ? t("يتحدد من المكتبة", "Set by the library") : about(p2.delivery, p2))), p2.all == null ? "" : h("p", { class: "ogrand" }, h("span", {}, t("المجموع ويا التوصيل", "Total with delivery")), h("b", { "data-act": "o-sum" }, about(p2.all, p2))), lost ? h("p", { class: "bad" }, t(`${lost} قطع أكبر من A4 وما موجودة بالملف.`, `${lost} piece(s) larger than A4 are not in the file.`)) : "", h("header", {}, h("h3", {}, t("الاستلام", "Recipient")), edit(2)), h("dl", {}, row(t("الاسم", "Name"), line(f3.name, LIMITS.name)), row(t("الهاتف", "Phone"), phone(f3.phone).local, { ltr: true }), b2 ? row(t("رقم ثاني", "Second number"), b2.local, { ltr: true }) : "", row(t("العنوان", "Address"), t(`${f3.gov}، ${line(f3.area, LIMITS.area)}`, `${line(f3.area, LIMITS.area)}, ${GOVS.find(([g2]) => g2 === f3.gov)[1]}`)), row(t("نقطة دالة", "Landmark"), line(f3.landmark, LIMITS.landmark)))),
        h(
          "section",
          { class: "ohand" },
          h("h3", {}, t("وين ترسلين الطلب؟", "Where to send the order")),
          h("div", { role: "radiogroup", "aria-label": t("وين ترسلين الطلب؟", "Where to send the order"), class: "odests" }, dest("wa", t("واتساب المكتبة", "Library on WhatsApp"), W3), dest("tg", t("تليغرام المكتبة", "Library on Telegram"), T6)),
          h("p", { class: "owarn" }, icon("lock", 20), h("span", {}, t("لحد هسه ما انرسل شي. من تفتحين المحادثة أو تشاركين الملف، اسمك ورقمك وعنوانك ينتقلون للتطبيق اللي تختارينه. الرسالة تبقى مسودة، وأنتِ تدوسين إرسال.", "Nothing has been sent yet. When you open the chat or share the file, your name, number and address pass to the app you choose. The message stays a draft until you press send."))),
          h("ol", { class: "odo" }, h("li", {}, h("span", {}, t("نزّلي ملف الستكرات", "Download the sticker file")), h("button", { type: "button", class: "btn", "data-act": "o-pdf", onclick: down }, icon("print"), t("تنزيل PDF الطلب", "Download order PDF"))), h("li", {}, h("span", {}, t("افتحي المحادثة، الرسالة مكتوبة وجاهزة", "Open the chat; the message is already written")), url2 ? h("a", { class: "btn pri", "data-act": "o-open", href: url2, target: "_blank", rel: "noopener noreferrer", referrerpolicy: "no-referrer", onclick: () => {
            sent = true;
          } }, app22 === "wa" ? t("تأكيد وفتح واتساب", "Confirm and open WhatsApp") : t("تأكيد وفتح تليغرام", "Confirm and open Telegram")) : h("button", { type: "button", class: "btn pri", "data-act": "o-open", disabled: true }, t("تأكيد وفتح المحادثة", "Confirm and open the chat"))), h("li", {}, h("span", {}, t(`أرفقي ${id}.pdf بالمحادثة وأرسلي. التطبيق ما يرفقه وحده.`, `Attach ${id}.pdf in the chat and send. The app cannot attach it by itself.`)))),
          h("div", { class: "oalt" }, h("button", { type: "button", class: "btn", "data-act": "o-copy", onclick: copy }, icon("copy"), t("نسخ الطلب", "Copy order")), canShare(made.file) ? h("button", { type: "button", class: "btn", "data-act": "o-share", onclick: share }, icon("share"), t("مشاركة الملف ويا الطلب", "Share file with order")) : ""),
          canShare(made.file) ? h("p", { class: "hint" }, t("بالمشاركة أنتِ تختارين التطبيق والمحادثة. الموقع ما يعرف لمن وصلت.", "With sharing you choose the app and the chat. This site cannot tell who received it.")) : ""
        )
      )];
    }
    function paintFoot() {
      const n = pagesOf(), p2 = fee(n);
      foot.replaceChildren(...[step < 3 && h("button", { type: "button", class: "btn pri", "data-act": "o-next", disabled: step === 1 && !n, onclick: () => next() }, step === 1 ? t("التالي: معلوماتك", "Next: your details") : t("التالي: المراجعة", "Next: review")), h("button", { type: "button", class: "btn", "data-act": "o-back", onclick: () => step === 1 ? d.close(null) : go(step - 1) }, step === 1 ? t("رجوع للطباعة", "Back to print") : t("رجوع", "Back")), step === 2 && n ? h("span", { class: "osml", role: "status", "data-act": "o-live" }, f3.gov || p2.all == null || !exc() ? t(`${pgs(n)}، المجموع ${about(p2.all ?? p2.print, p2.all == null ? {} : p2)}`, `${pgs(n)}, total ${about(p2.all ?? p2.print, p2.all == null ? {} : p2)}`) : t(`${pgs(n)}، ${money(p2.print)} + التوصيل حسب المحافظة`, `${pgs(n)}, ${money(p2.print)} + delivery by governorate`)) : ""].filter(Boolean));
    }
    function draw() {
      nav.replaceChildren(...[t("القطع والسعر", "Pieces and price"), t("معلوماتك", "Your details"), t("المراجعة", "Review")].map((x, k2) => h("li", { class: k2 + 1 < step ? "done" : "", "aria-current": k2 + 1 === step ? "step" : null }, h("span", {}, String(k2 + 1)), h("b", {}, x))));
      body.replaceChildren(...step === 1 ? step1() : step === 2 ? step2() : step3());
      if (step === 1) paint1();
      else paintFoot();
    }
    function go(n) {
      step = n;
      draw();
      d.box.querySelector(".body").scrollTop = 0;
      (n === 2 ? body.querySelector("#o-name") : d.box).focus({ preventScroll: true });
    }
    function next() {
      if (step === 1) {
        if (pagesOf()) go(2);
        return;
      }
      const e = check(f3);
      tried = true;
      for (const [k2] of FIELDS) mark(k2, e);
      const bad = FIELDS.find(([k2]) => e[k2]);
      if (bad) {
        const i = body.querySelector("#o-" + bad[0]);
        i.focus();
        i.scrollIntoView({ block: "center" });
        return;
      }
      prepare();
      go(3);
    }
    const d = dialog(t("طلب طباعة الستكرات", "Order sticker printing"), [nav, body], { full: true, cls: "orddlg", foot: [foot], onclose: () => {
      off();
      app2.ov = null;
    } });
    app2.ov = { get step() {
      return step;
    }, get id() {
      return id;
    }, get made() {
      return made;
    }, text: () => text() };
    draw();
    return d;
  }

  // src/ui/printview.js
  var MAT = "#8d7c92";
  var pl = (n, one2, two, few, many) => n === 1 ? one2 : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
  var pcs = (n) => pl(n, "قطعة وحدة", "قطعتين", "قطع", "قطعة");
  var pgs2 = (n) => pl(n, "صفحة وحدة", "صفحتين", "صفحات", "صفحة");
  var cm = (mm) => (mm / 10).toFixed(1);
  function printView(app2) {
    const doc = app2.doc, sel = [...app2.stage.sel], o = { ...DEFAULTS, ...app2.printOpts || {}, which: "all", skip: [] }, copies = {};
    let job = null, busy = null, picked = null, manual = false, pdf = null, dirty = true, token = 0, failed = false, rev = 0;
    const subs = /* @__PURE__ */ new Set(), emit = () => {
      rev++;
      for (const f3 of subs) f3();
    };
    o.real = doc.real || (isPhysical(doc) ? { w: doc.board.w, h: doc.board.h } : { w: 50, h: 70 });
    const side = h("div", { class: "pv-side" }), pages = h("div", { class: "pv-pages", "aria-label": t("معاينة الصفحات", "Page preview") }), sum = h("div", { class: "pv-sum", role: "status", "aria-live": "polite" }), list = h("div", { class: "pv-list" }), bar = h("div", { class: "pv-bar", role: "toolbar", "aria-label": t("أدوات القطعة على الورقة", "Tools for this piece"), hidden: true });
    const REAL = [[21, 29.7, "A4"], [29.7, 42, "A3"], [30, 40, "30×40"], [40, 60, "40×60"], [50, 70, "50×70"], [60, 90, "60×90"]], seg2 = (label, opts, key2, f3) => h("div", { class: "fld" }, h("span", { class: "fl" }, label), chips(label, opts, o[key2], (v) => {
      o[key2] = v;
      f3 ? f3() : again();
      controls();
    }));
    const sw = (label, key2, f3, note) => h("label", { class: "swl" }, h("input", { type: "checkbox", checked: o[key2], onchange: (e) => {
      o[key2] = e.target.checked;
      f3 ? f3() : again();
    } }), h("span", {}, label, note && h("small", {}, note)));
    const relayout = () => {
      if (!job) return;
      job.o = { ...job.o, ...o };
      job = arrange2(job, copies);
      manual = false;
      picked = null;
      show();
    };
    function realFld() {
      const r = o.real, k2 = scaleOf(doc, r), num3 = (v, on, l) => h("input", { type: "number", min: "5", max: "300", step: "0.5", value: String(v), inputmode: "decimal", "aria-label": l, onchange: (e) => {
        const x = Math.min(300, Math.max(5, +e.target.value || v));
        on(x);
      } });
      return h("div", { class: "fld" }, h("span", { class: "fl" }, t("مقاس لوحك الحقيقي (سم)", "Your real board (cm)")), h("div", { class: "chips" }, REAL.map(([a, b2, n]) => h("button", { type: "button", class: "chip", "data-act": "real-" + n, "aria-pressed": String(r.w === a && r.h === b2), onclick: () => {
        o.real = { w: a, h: b2 };
        again();
        controls();
      } }, n))), h("div", { class: "row" }, num3(r.w, (x) => {
        o.real = { ...o.real, w: x };
        again();
        controls();
      }, t("العرض", "Width")), h("span", {}, "×"), num3(r.h, (x) => {
        o.real = { ...o.real, h: x };
        again();
        controls();
      }, t("الارتفاع", "Height")), h("span", {}, t("سم", "cm"))), h("p", { class: "hint" }, t(`كل قطعة تنطبع بحجمها على لوح ${r.w}×${r.h} (تكبير ${k2.toFixed(2)}×).`, `Each piece prints at its size on a ${r.w}×${r.h} board (${k2.toFixed(2)}×).`)));
    }
    function controls() {
      side.replaceChildren(
        seg2(t("شنو ينطبع؟", "What to print"), [["all", t("كل القطع", "All pieces")], ...sel.length ? [["selected", t(`المحدد (${sel.length})`, `Selected (${sel.length})`)]] : []], "which"),
        sw(t("ويا الزينة والأوراق", "Include decorations"), "decor"),
        realFld(),
        seg2(t("حجم الصور", "Picture size"), [[0, t("مثل اللوحة", "As on the board")], [150, t("بلا نعومة 150", "Never soft, 150")], [300, t("الأصلي 300", "Original, 300")]], "cap"),
        h("p", { class: "hint" }, t("«الأصلي» يطبع كل صورة بمقاس نقاطها الحقيقي بلا تكبير.", "Original prints each picture at its real pixel size, with no enlargement.")),
        seg2(t("حافة بيضاء للقص", "White cutting edge"), [[-1, t("مثل اللوحة", "As on the board")], [0, t("بدون", "None")], [1.5, "1.5 mm"], [2, "2 mm"], [3, "3 mm"]], "outline"),
        seg2(t("خطوط القص", "Cutting guides"), [["contour", t("حول الشكل", "Around shape")], ["crop", t("زوايا", "Corners")], ["none", t("بدون", "None")]], "guides", relayout),
        seg2(t("نوع الورق", "Paper"), [["sticker", t("لاصق", "Sticker")], ["card", t("مقوّى", "Card")]], "stock", () => {
        }),
        h("details", { class: "more" }, h("summary", {}, t("خيارات الطابعة", "Printer options")), slider(t("هامش الصفحة", "Page margin"), o.margin, 5, 12, 1, () => {
        }, (v) => {
          o.margin = v;
          relayout();
        }, (v) => v + " mm"), slider(t("المسافة بين القطع", "Gap between pieces"), o.gap, 3, 10, 1, () => {
        }, (v) => {
          o.gap = v;
          relayout();
        }, (v) => v + " mm"), seg2(t("زيادة لون برّه القص", "Bleed"), [[0, t("بدون", "None")], [1, "1 mm"], [1.5, "1.5 mm"]], "bleed"), seg2(t("اتجاه الصفحة", "Page direction"), [[false, t("طولي", "Portrait")], [true, t("عرضي", "Landscape")]], "land", relayout), sw(t("السماح بتدوير القطع 90° لتوفير الورق", "Allow 90° turns to save paper"), "rotate", relayout), sw(t("خلّي ميلان القطع مثل اللوحة", "Keep the tilt from the board"), "keepRot"), sw(t("طباعة الصورة الأصلية كاملة", "Print photos uncropped"), "full"), sw(t("صفحة فحص المقاس (مربع 5 سم)", "Size-check page (5 cm square)"), "calib", () => {
          pdf = null;
        })),
        list
      );
      if (job) rows();
    }
    const own2 = (id) => doc.items.find((q) => q.id === id.split("#")[0]);
    const rows = () => list.replaceChildren(h("h3", {}, t("القطع والنسخ", "Pieces and copies")), ...rowEls());
    function rowEls() {
      return job.order.map((id) => {
        const p2 = job.pieces.get(id);
        if (!p2) return "";
        const n = copies[id] ?? 1, set = (v) => {
          copies[id] = Math.max(0, Math.min(99, v));
          relayout();
          rows();
        }, big = job.oversize.includes(id), low = p2.dpi && p2.dpi < 148, rim2 = p2.rim * 2, i = p2.item, w = h("input", { type: "number", min: "0.5", max: "100", step: "0.1", value: cm(p2.wmm), inputmode: "decimal", "aria-label": t("العرض بالسنتيمتر", "Width in cm"), onchange: (e) => {
          const v = +e.target.value;
          if (!(v >= 0.5 && v <= 100)) {
            e.target.value = cm(p2.wmm);
            return;
          }
          const live2 = own2(id);
          const rim = p2.rim / 10 * 2, now = live2.pw || live2.w * scaleOf(doc, o.real);
          live2.pw = Math.max(0.3, now * (v - rim) / (p2.wmm / 10 - rim));
          app2.commit();
          again();
        } }), cv = p2.preview, im = h("canvas", { width: String(cv.width), height: String(cv.height) });
        im.getContext("2d").drawImage(cv, 0, 0);
        return h("div", { class: "pc" + (picked?.key === id ? " on" : ""), "data-piece": id }, h("div", { class: "pim" }, im), h("div", { class: "pin" }, h("b", { dir: "auto" }, nameOf(i)), h("span", { class: "row" }, id.includes("#") ? h("span", {}, cm(p2.wmm)) : w, h("span", {}, `× ${cm(p2.hmm)} ` + t("سم", "cm")), i.pw ? h("button", { type: "button", class: "lnk", onclick: () => {
          delete own2(id).pw;
          app2.commit();
          again();
        } }, t("حجم اللوحة", "Board size")) : null), big ? h("span", { class: "bad" }, t("أكبر من الصفحة. صغّري العرض أو كبّري الورق.", "Larger than the page. Reduce the width or use larger paper.")) : "", low ? h("span", { class: "warn" }, t(`أصل الصورة ${p2.dpi} DPI بهذا الحجم. تطلع ناعمة. `, `The picture is ${p2.dpi} DPI at this size and prints soft. `), h("button", { type: "button", class: "lnk", "data-act": "to150", onclick: () => {
          own2(id).pw = Math.max(0.5, (p2.wmm - rim2) / 10 * (p2.dpi / 150));
          app2.commit();
          again();
        } }, t(`تصغير إلى ${cm((p2.wmm - rim2) * (p2.dpi / 150) + rim2)} سم`, `Reduce to ${cm((p2.wmm - rim2) * (p2.dpi / 150) + rim2)} cm`))) : "", i.type === "text" && own2(id).text.trim().split(/\s+/).length > 1 && (!id.includes("#") || id.endsWith("#1")) ? h("label", { class: "swl" }, h("input", { type: "checkbox", checked: !!own2(id).apart, "data-act": "apart", onchange: (e) => {
          const q = own2(id);
          if (e.target.checked) q.apart = true;
          else delete q.apart;
          app2.commit();
          again();
        } }), h("span", {}, t("كل كلمة قطعة وحدها", "Each word is its own piece"))) : ""), h("div", { class: "stp" }, btn("plus", t("نسخة زيادة", "One more"), () => set(n + 1), { show: false }), h("output", {}, String(n)), btn("minus", t("نسخة أقل", "One less"), () => set(n - 1), { show: false, disabled: n === 0 })));
      });
    }
    let tm;
    const again = () => {
      dirty = true;
      pdf = null;
      clearTimeout(tm);
      tm = setTimeout(run3, 160);
      emit();
    };
    async function run3() {
      busy?.abort();
      const ac = busy = new AbortController(), my = ++token;
      app2.printOpts = { ...o, skip: [], which: "all", real: null };
      doc.real = o.real;
      app2.saveSoon();
      job && job.pieces.forEach((p2) => free(p2.preview));
      job = null;
      failed = false;
      emit();
      pages.replaceChildren(h("div", { class: "wait" }, t("يجهّز القطع بدقة الطباعة…", "Preparing pieces at print quality…"), h("progress", { max: "1", value: "0" })));
      const pr = pages.querySelector("progress");
      foot();
      try {
        const j = await build(doc, { ...o, copies }, sel, { signal: ac.signal, onProgress: (a, b2) => {
          pr.value = a / b2;
        } });
        if (my !== token) return j.pieces.forEach((p2) => free(p2.preview));
        job = j;
        manual = false;
        dirty = false;
        show();
        rows();
      } catch (e) {
        if (e.name === "AbortError") return;
        console.error(e);
        failed = true;
        emit();
        pages.replaceChildren(h("div", { class: "wait bad" }, e.name === "PictureError" ? t("أكو صورة بعدها ما نزلت بدقتها الكاملة. ارجعي للإنترنت وجرّبي مرة ثانية.", "A picture has not downloaded at full quality yet. Go online and try again.") : t("ما كدرنا نجهّز القطع. قلّلي العدد أو سدي تطبيقات ثانية وجرّبي مرة لخ.", "Could not prepare the pieces. Use fewer pieces or close other apps, then try again."), h("button", { type: "button", class: "btn", onclick: run3 }, t("جرّبي مرة ثانية", "Try again"))));
      }
    }
    function show() {
      pdf = null;
      const n = job.pages.length, placed = job.pages.flat().length;
      sum.replaceChildren(h("div", { class: "seg cv", role: "group", "aria-label": t("طريقة العرض", "View") }, [[false, t("ورقة الطباعة", "Print sheet"), "view-sheet"], [true, t("بعد القص", "After cutting"), "view-cut"]].map(([v, l, a]) => h("button", { type: "button", "aria-pressed": String(!!o.cutview === v), "data-act": a, onclick: () => {
        o.cutview = v;
        show();
      } }, l))), h("b", {}, t(`${pcs(placed)} على ${pgs2(n)} A4`, `${placed} pieces on ${n} A4 page${n === 1 ? "" : "s"}`)), h("span", {}, placed ? t(`استغلال الورق ${Math.round(job.util * 100)}%`, `${Math.round(job.util * 100)}% of the paper used`) : ""), job.oversizeCount ? h("span", { class: "bad" }, t(`${pcs(job.oversizeCount)} أكبر من الصفحة وما انضافت`, `${job.oversizeCount} piece(s) larger than the page, not included`)) : "", (() => {
        const L3 = [...job.pieces.values()].filter((p2) => p2.dpi && p2.dpi < 148).length;
        return L3 ? h("span", { class: "bad", "data-act": "soft-sum" }, t(`${pcs(L3)} دقتها أقل من 150 وتطلع ناعمة`, `${L3} piece(s) below 150 DPI will print soft`)) : "";
      })(), manual ? h("button", { type: "button", class: "lnk", onclick: relayout }, t("رتّبي تلقائياً من جديد", "Arrange again")) : "");
      pages.replaceChildren(...placed ? job.pages.map((pg, k2) => pageEl(pg, k2)) : [h("div", { class: "wait" }, t("ماكو قطع للطباعة. زيدي النسخ أو أضيفي عناصر للوحة.", "Nothing to print. Add copies or put items on the board."))]);
      tools();
      foot();
      emit();
    }
    let g2 = null;
    const cvs = () => [...pages.querySelectorAll("canvas.pg")], at = (c2, e) => {
      const r = c2.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * job.geo.pageW, (e.clientY - r.top) / r.height * job.geo.pageH];
    };
    function follow(e) {
      const C2 = cvs(), over = C2.find((q) => {
        const r2 = q.getBoundingClientRect();
        return e.clientX >= r2.left && e.clientX <= r2.right && e.clientY >= r2.top && e.clientY <= r2.bottom;
      }) || C2[g2.to], [a, b2] = at(over, e);
      if (over._k !== g2.to) {
        job.pages[g2.to].splice(job.pages[g2.to].indexOf(g2.p), 1);
        const old = g2.to;
        g2.to = over._k;
        job.pages[g2.to].push(g2.p);
        C2[old]._paint();
      }
      g2.p.x = g2.x + a - g2.a;
      g2.p.y = g2.y + b2 - g2.b;
      g2.bad = verify([job.pages[g2.to]], job.geo).length > 0;
      C2[g2.to]._paint(g2.p, g2.bad);
      const m = pages.closest(".pv-main") || pages, r = m.getBoundingClientRect(), v = e.clientY > r.bottom - 50 ? 12 : e.clientY < r.top + 50 ? -12 : 0;
      if (v) m.scrollTop += v;
    }
    function drop(e) {
      const q = g2, moved = Math.hypot(q.p.x - q.x, q.p.y - q.y) > 0.5 || q.to !== q.from;
      g2 = null;
      let back = e.type === "pointercancel" || !moved;
      if (!back && q.bad) {
        const pg = job.pages[q.to].filter((p2) => p2 !== q.p), s = spot(pg, q.p.w, q.p.h, { ...job.geo, rotate: false }, [q.p.x + q.p.w / 2, q.p.y + q.p.h / 2]);
        if (s && Math.hypot(s.x - q.p.x, s.y - q.p.y) < 45) Object.assign(q.p, { x: s.x, y: s.y });
        else {
          back = true;
          toast(t("ماكو مكان كافي هنا، رجعت القطعة لمكانها.", "Not enough room there. The piece went back."));
        }
      }
      if (back) {
        q.p.x = q.x;
        q.p.y = q.y;
        if (q.to !== q.from) {
          job.pages[q.to].splice(job.pages[q.to].indexOf(q.p), 1);
          job.pages[q.from].push(q.p);
        }
      } else {
        manual = true;
        pdf = null;
      }
      tidy2();
      picked = q.p;
      back && !moved ? pickOne(q.p) : show();
    }
    const tidy2 = () => {
      job.pages = job.pages.filter((p2) => p2.length);
    };
    function pickOne(p2) {
      picked = p2;
      cvs().forEach((c2) => c2._paint(p2 && job.pages[c2._k].includes(p2) ? p2 : null));
      tools();
    }
    function moveTo(n) {
      const p2 = picked, from = job.pages.findIndex((q) => q.includes(p2));
      if (from < 0) return;
      if (n === job.pages.length) job.pages.push([]);
      const s = spot(job.pages[n], p2.w, p2.h, { ...job.geo, rotate: false });
      if (!s) return toast(t("هاي الورقة مليانة. جرّبي ورقة ثانية.", "That sheet is full. Try another one."));
      job.pages[from].splice(job.pages[from].indexOf(p2), 1);
      Object.assign(p2, { x: s.x, y: s.y });
      job.pages[n].push(p2);
      manual = true;
      pdf = null;
      tidy2();
      show();
      cvs()[job.pages.findIndex((q) => q.includes(p2))]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    function turn2() {
      const p2 = picked, k2 = job.pages.findIndex((q) => q.includes(p2)), pg = job.pages[k2].filter((q) => q !== p2), s = spot(pg, p2.h, p2.w, { ...job.geo, rotate: false }, [p2.x + p2.w / 2, p2.y + p2.h / 2]);
      if (!s) return toast(t("ماكو مكان للتدوير بهاي الورقة.", "No room to turn it on this sheet."));
      Object.assign(p2, { x: s.x, y: s.y, w: p2.h, h: p2.w, r: p2.r ? 0 : 1 });
      manual = true;
      pdf = null;
      show();
    }
    function tools() {
      const p2 = picked, k2 = p2 && job ? job.pages.findIndex((q) => q.includes(p2)) : -1;
      bar.hidden = k2 < 0;
      if (k2 < 0) return bar.replaceChildren();
      const nm = nameOf(job.pieces.get(p2.key).item);
      bar.replaceChildren(h("b", { dir: "auto" }, nm), h("span", { class: "hint" }, t(`بورقة ${k2 + 1}`, `on sheet ${k2 + 1}`)), h("div", { class: "wrap" }, job.pages.map((_, n) => n === k2 ? "" : h("button", { type: "button", class: "chip", "data-act": "to-" + (n + 1), onclick: () => moveTo(n) }, t(`إلى ورقة ${n + 1}`, `To sheet ${n + 1}`))), job.pages[k2].length > 1 ? h("button", { type: "button", class: "chip", "data-act": "to-new", onclick: () => moveTo(job.pages.length) }, t("إلى ورقة جديدة", "To a new sheet")) : "", h("button", { type: "button", class: "chip", "data-act": "turn", onclick: turn2 }, t("تدوير 90°", "Turn 90°"))));
    }
    function pageEl(pg, k2) {
      const { pageW: W3, pageH: H, margin } = job.geo, q = 3.2, c2 = h("canvas", { width: String(Math.round(W3 * q)), height: String(Math.round(H * q)), class: "pg", role: "img", "aria-label": t(`صفحة ${k2 + 1}، ${pg.length} قطعة`, `Page ${k2 + 1}, ${pg.length} pieces`) }), x = c2.getContext("2d");
      const paint = (drag, bad, plain) => {
        const cutv = o.cutview && !plain;
        x.setTransform(q, 0, 0, q, 0, 0);
        x.fillStyle = cutv ? MAT : "#fff";
        x.fillRect(0, 0, W3, H);
        if (!cutv) {
          x.strokeStyle = "#c3d3ea";
          x.lineWidth = 0.25;
          x.setLineDash([2, 1.5]);
          x.strokeRect(margin, margin, W3 - 2 * margin, H - 2 * margin);
          x.setLineDash([]);
        }
        for (const p2 of pg) {
          const s = job.pieces.get(p2.key);
          if (cutv) {
            x.save();
            x.beginPath();
            for (const poly of s.contour) {
              poly.forEach((v, i) => {
                const [a, b2] = onPage(p2, v);
                i ? x.lineTo(a, b2) : x.moveTo(a, b2);
              });
              x.closePath();
            }
            x.shadowColor = "rgba(30,15,35,.45)";
            x.shadowBlur = 2 * q;
            x.shadowOffsetY = 0.8 * q;
            x.fillStyle = "#fff";
            x.fill();
            x.restore();
          }
          x.save();
          x.globalAlpha = s.op;
          if (p2.r) {
            x.translate(p2.x + p2.w, p2.y);
            x.rotate(Math.PI / 2);
            x.drawImage(s.preview, 0, 0, p2.h, p2.w);
          } else x.drawImage(s.preview, p2.x, p2.y, p2.w, p2.h);
          x.restore();
          x.strokeStyle = "#8c8c8c";
          x.lineWidth = 0.22;
          if (cutv) {
            if (p2 === drag) {
              x.strokeStyle = bad ? "#d62a14" : "#9b2347";
              x.lineWidth = 0.8;
              x.strokeRect(p2.x, p2.y, p2.w, p2.h);
            }
            continue;
          }
          if (job.o.guides === "contour") {
            x.setLineDash([1.4, 0.9]);
            for (const poly of s.contour) {
              x.beginPath();
              poly.forEach((v, i) => {
                const [a, b2] = onPage(p2, v);
                i ? x.lineTo(a, b2) : x.moveTo(a, b2);
              });
              x.closePath();
              x.stroke();
            }
            x.setLineDash([]);
          }
          if (job.o.guides === "crop") for (const [a, b2] of crops(p2)) {
            x.beginPath();
            x.moveTo(...a);
            x.lineTo(...b2);
            x.stroke();
          }
          if (p2 === drag) {
            x.strokeStyle = bad ? "#d62a14" : "#9b2347";
            x.lineWidth = 0.8;
            x.strokeRect(p2.x, p2.y, p2.w, p2.h);
          }
        }
      };
      paint(picked && pg.includes(picked) ? picked : null);
      c2._paint = paint;
      c2._k = k2;
      const hit = (e) => {
        const [a, b2] = at(c2, e);
        return [...pg].reverse().find((s) => a > s.x && a < s.x + s.w && b2 > s.y && b2 < s.y + s.h);
      };
      c2.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1 && picked && hit(e.touches[0]) === picked) e.preventDefault();
      }, { passive: false });
      c2.addEventListener("click", (e) => {
        if (e.detail !== 0 && c2._drag) {
          c2._drag = 0;
          return;
        }
        pickOne(hit(e) || null);
      });
      c2.addEventListener("pointerdown", (e) => {
        const [a, b2] = at(c2, e), p2 = hit(e);
        if (!p2 || e.pointerType === "touch" && p2 !== picked) return;
        e.preventDefault();
        c2._drag = 1;
        try {
          c2.setPointerCapture(e.pointerId);
        } catch {
        }
        g2 = { p: p2, a, b: b2, x: p2.x, y: p2.y, from: k2, to: k2 };
        paint(p2);
      });
      c2.addEventListener("pointermove", (e) => g2 && g2.from === k2 && follow(e));
      c2.addEventListener("pointerup", (e) => g2 && g2.from === k2 && drop(e));
      c2.addEventListener("pointercancel", (e) => g2 && g2.from === k2 && drop(e));
      const mv = (d2) => {
        const [a] = job.pages.splice(k2, 1);
        job.pages.splice(k2 + d2, 0, a);
        pdf = null;
        manual = true;
        show();
      };
      return h("figure", {}, c2, h("figcaption", {}, t(`صفحة ${k2 + 1}`, `Page ${k2 + 1}`), job.pages.length > 1 ? h("span", {}, btn("up", t("تقديم الورقة", "Move earlier"), () => mv(-1), { show: false, disabled: k2 === 0 }), btn("down", t("تأخير الورقة", "Move later"), () => mv(1), { show: false, disabled: k2 === job.pages.length - 1 })) : ""));
    }
    const still = (k2) => {
      const f3 = pageEl(job.pages[k2], k2), c2 = f3.querySelector("canvas");
      c2._paint(null, false, true);
      const w = h("canvas", { width: String(c2.width), height: String(c2.height), class: "osheet", role: "img", "aria-label": t(`صفحة ${k2 + 1} من ${job.pages.length}`, `Page ${k2 + 1} of ${job.pages.length}`) });
      w.getContext("2d").drawImage(c2, 0, 0);
      free(c2);
      return w;
    };
    const labels = () => ({ dir: t("rtl", "ltr"), title: t("افحصي المقاس قبل ما تطبعين الكل", "Check the size before printing everything"), lines: t(["1. من إعدادات الطابعة اختاري «الحجم الفعلي» أو 100%، ولا تختارين «ملاءمة الصفحة».", "2. اطبعي هاي الصفحة وحدها أول مرة، على ورق عادي.", "3. قيسي المربع بالمسطرة: لازم يطلع 5 سم × 5 سم بالضبط.", o.stock === "sticker" ? "4. إذا المقاس صح، حطي ورق لاصق A4 واطبعي باقي الصفحات." : "4. إذا المقاس صح، حطي ورق مقوّى A4 واطبعي باقي الصفحات.", "5. قصي من جوّه الخط المنقّط حتى ما يبقى أثره، والصقي القطع على لوحك."], ['1. In the printer settings choose "Actual size" or 100%, not "Fit to page".', "2. Print this page alone first, on plain paper.", "3. Measure the square: it must be exactly 5 cm × 5 cm.", o.stock === "sticker" ? "4. If it is right, load A4 sticker paper and print the rest." : "4. If it is right, load A4 card and print the rest.", "5. Cut just inside the dotted line and stick the pieces on your board."]) });
    async function make2() {
      if (!job || busy2) return;
      busy2 = true;
      foot();
      try {
        const bad = verify(job.pages, job.geo);
        if (bad.length) throw new Error("layout: " + bad[0]);
        await document.fonts.load("40px Lalezar", "افحصي");
        const bytes2 = pdf || (pdf = await toPDF(job, doc.name, labels()));
        app2.lastPDF = { bytes: bytes2, job };
        if (await saveFile(`stickers-A4-${job.pages.length}p.pdf`, new Blob([bytes2], { type: "application/pdf" }))) toast(t("بدأ تنزيل الـPDF. اطبعيه بحجم 100%.", "The PDF is downloading. Print it at 100%."));
      } catch (e) {
        console.error(e);
        toast(t("ما كدرنا نسوي الـPDF. جرّبي قطع أقل.", "Could not create the PDF. Try fewer pieces."));
      }
      busy2 = false;
      foot();
    }
    let busy2 = false;
    const go = h("button", { type: "button", class: "btn pri", "data-act": "pdf", onclick: make2 }), ord = h("button", { type: "button", class: "btn ord", "data-act": "order", onclick: () => orderView(app2, app2.pv) }, icon("sticker"), t("اطلبي طباعة الستكرات", "Order sticker printing")), foot = () => {
      ord.disabled = !job || !job.pages.length || dirty;
      go.disabled = !job || !job.pages.length || busy2;
      go.replaceChildren(icon("print"), busy2 ? t("يكتب الملف…", "Writing file…") : t("تنزيل PDF للطباعة", "Download print PDF"));
    };
    const d = dialog(t("اطبع ستكراتي", "Print my stickers"), h("div", { class: "pv" }, side, h("div", { class: "pv-main" }, sum, pages, bar)), { full: true, cls: "pvdlg", foot: [go, ord, h("span", { class: "hint" }, t("الطباعة بحجم 100% (Actual size)", "Print at 100% (Actual size)"))], onclose: () => {
      busy?.abort();
      job?.pieces.forEach((p2) => free(p2.preview));
      app2.pv = null;
      app2.refresh();
    } });
    app2.pv = { get job() {
      return job;
    }, get picked() {
      return picked;
    }, pickOne, moveTo, turn: turn2, o, run: run3, copies, relayout, make: make2, labels, seg: seg2, sw, realFld, rowEls, still, sel, doc, get ready() {
      return !!job && !dirty;
    }, get failed() {
      return failed;
    }, get rev() {
      return rev;
    }, watch: (f3) => {
      subs.add(f3);
      return () => subs.delete(f3);
    }, orderPDF: async (title) => {
      const bad = verify(job.pages, job.geo);
      if (bad.length) throw new Error("layout: " + bad[0]);
      return toPDF({ ...job, o: { ...job.o, calib: false } }, title, labels());
    } };
    controls();
    run3();
    return d;
  }

  // src/ui/exportview.js
  async function stampDpi(blob, dpi) {
    const u = new Uint8Array(await blob.arrayBuffer());
    if (u[0] === 255) {
      if (u[6] === 74 && u[7] === 70) {
        u[13] = 1;
        u[14] = dpi >> 8;
        u[15] = dpi & 255;
        u[16] = dpi >> 8;
        u[17] = dpi & 255;
      }
      return new Blob([u], { type: blob.type });
    }
    const ppm = Math.round(dpi / 0.0254), c2 = new Uint8Array(21), v = new DataView(c2.buffer);
    v.setUint32(0, 9);
    c2.set([112, 72, 89, 115], 4);
    v.setUint32(8, ppm);
    v.setUint32(12, ppm);
    c2[16] = 1;
    v.setUint32(17, crc32(c2.subarray(4, 17)));
    return new Blob([u.subarray(0, 33), c2, u.subarray(33)], { type: blob.type });
  }
  function canvasWorks(w, h2) {
    try {
      const c2 = mk(w, h2), x = c2.getContext("2d");
      if (!x) return false;
      x.fillStyle = "#123456";
      x.fillRect(w - 2, h2 - 2, 2, 2);
      const ok = x.getImageData(w - 1, h2 - 1, 1, 1).data[2] === 86;
      free(c2);
      return ok;
    } catch {
      return false;
    }
  }
  async function exportImage(doc, { type = "png", px = null, dpi = 300, transparent = false, onItem } = {}) {
    let ppc = px ? Math.min(px[0] / doc.board.w, px[1] / doc.board.h) : dpi / 2.54, W3 = px ? px[0] : Math.round(doc.board.w * ppc), H = px ? px[1] : Math.round(doc.board.h * ppc), reduced = false;
    while (!canvasWorks(W3, H)) {
      W3 = Math.round(W3 * 0.8);
      H = Math.round(H * 0.8);
      ppc *= 0.8;
      reduced = true;
      if (W3 < 400) throw new Error("canvas");
    }
    const c2 = mk(W3, H), x = c2.getContext("2d");
    if (type === "jpg") {
      x.fillStyle = "#fff";
      x.fillRect(0, 0, W3, H);
    }
    x.save();
    x.scale(W3 / (doc.board.w * ppc), H / (doc.board.h * ppc));
    await drawBoard(x, doc, ppc, { bg: !(transparent && type === "png"), onItem, full: true });
    x.restore();
    const b2 = await toBlob(c2, type === "png" ? "image/png" : "image/jpeg", 0.93);
    free(c2);
    return { blob: await stampDpi(b2, Math.round(ppc * 2.54)), w: W3, h: H, dpi: Math.round(ppc * 2.54), reduced };
  }
  async function exportPDF(doc, { dpi = 300, onItem } = {}) {
    const ppc = dpi / 2.54, pdf = new PDF(doc.name), p2 = pdf.page(doc.board.w * 10, doc.board.h * 10), S7 = 1600, W3 = Math.round(doc.board.w * ppc), H = Math.round(doc.board.h * ppc), n = Math.ceil(W3 / S7) * Math.ceil(H / S7);
    let k2 = 0;
    for (let y = 0; y < H; y += S7) for (let x = 0; x < W3; x += S7) {
      const w = Math.min(S7, W3 - x), q = Math.min(S7, H - y), c2 = mk(w, q);
      await drawBoard(c2.getContext("2d"), doc, ppc, { ox: x, oy: y, vw: w, vh: q, full: true });
      const b2 = new Uint8Array(await (await toBlob(c2, "image/jpeg", 0.93)).arrayBuffer());
      free(c2);
      pdf.draw(p2, await pdf.image(w, q, { jpeg: b2 }, null), x / ppc * 10, y / ppc * 10, w / ppc * 10, q / ppc * 10);
      onItem?.(++k2, n);
      await new Promise((r) => setTimeout(r));
    }
    return pdf.bytes();
  }
  function exportView(app2) {
    const doc = app2.doc, P3 = presetOf(doc), phys = isPhysical(doc), soft = doc.items.filter((i) => !i.hidden).map(dpiOf).filter((d) => d && d < OKAY * 0.97), owed = creditsOf(doc), o = { type: phys ? "pdf" : "png", size: P3?.[5] ? "native" : "300", transparent: false };
    let file = null, busy = false;
    const body = h("div", { class: "xp" }), go = h("button", { type: "button", class: "btn pri", "data-act": "do-export", onclick: () => make2(false) }), sh2 = h("button", { type: "button", class: "btn", "data-act": "do-share", hidden: true, onclick: () => make2(true) }, icon("share"), t("شاركي", "Share")), bar = h("progress", { max: "1", value: "0", hidden: true }), msg = h("p", { class: "hint", role: "status" });
    const dims = () => o.size === "native" && P3?.[5] ? P3[5] : o.size === "wall" ? [1290, Math.round(1290 * doc.board.h / doc.board.w)] : [Math.round(doc.board.w * (+o.size || 300) / 2.54), Math.round(doc.board.h * (+o.size || 300) / 2.54)];
    const draw = () => {
      const [w, q] = dims();
      body.replaceChildren(h("div", { class: "fld" }, h("span", { class: "fl" }, t("النوع", "Type")), chips(t("النوع", "Type"), [["pdf", t("PDF للطباعة", "PDF to print")], ["jpg", t("صورة JPG", "JPG picture")], ["png", t("صورة PNG", "PNG picture")]], o.type, (v) => {
        o.type = v;
        file = null;
        draw();
      })), h("div", { class: "fld" }, h("span", { class: "fl" }, t("الدقة", "Quality")), chips(t("الدقة", "Quality"), [...P3?.[5] ? [["native", t("جاهز للنشر", "Ready to post")]] : [], ["150", t("خفيف", "Light")], ["300", t("طباعة 300", "Print 300")]], o.size, (v) => {
        o.size = v;
        file = null;
        draw();
      })), o.type === "png" ? h("label", { class: "swl" }, h("input", { type: "checkbox", checked: o.transparent, onchange: (e) => {
        o.transparent = e.target.checked;
        file = null;
      } }), h("span", {}, t("بدون خلفية (شفاف)", "No background (transparent)"))) : "", h("p", { class: "dim", dir: "ltr" }, o.type === "pdf" ? `${doc.board.w} × ${doc.board.h} cm, ${o.size === "150" ? 150 : 300} DPI` : `${w} × ${q} px`), soft.length && phys ? h("p", { class: "hint warn", "data-act": "x-soft" }, t(`${soft.length} صور أصلها أصغر من حجمها هنا (أقلها ${Math.min(...soft)} DPI). تطلع ناعمة بالطباعة حتى لو الملف 300.`, `${soft.length} pictures are smaller than their size here (lowest ${Math.min(...soft)} DPI). They print soft even in a 300 DPI file.`)) : "", owed.length ? h("div", { class: "owe", "data-act": "x-credits" }, h("b", {}, t("إذا نشرتي اللوحة، انشري وياها هذا النسب:", "If you post the board, post this credit with it:")), h("textarea", { readonly: true, rows: "3", dir: "auto", "aria-label": t("نسب الصور", "Picture credits") }, owed.map(creditLine).join("\n"))) : "", msg, bar);
      go.replaceChildren(icon("export"), t("تنزيل الملف", "Download"));
      let can = false;
      try {
        can = canShare(new File(["x"], "a.png", { type: "image/png" }));
      } catch {
      }
      sh2.hidden = !can;
    };
    const guard = () => new Promise((ok) => {
      const L3 = app2.cropped();
      if (!L3.length) return ok(true);
      let said = false;
      const close = (v) => {
        said = true;
        d.close();
        ok(v);
      }, d = dialog(t("أكو شي راح ينقص", "Something will be cropped"), [h("p", {}, t("هاي القطع طالعة برّه حدود اللوحة، والملف يطلع مقصوص عند الحافة:", "These pieces run past the edge of the board, so the file would cut them there:")), h("ul", { class: "cutl" }, L3.slice(0, 6).map(({ i, o: o2 }) => h("li", { dir: "auto" }, h("b", {}, nameOf(i)), h("span", {}, t(` برّه بـ${o2.max.toFixed(1)} سم`, ` by ${o2.max.toFixed(1)} cm`))))), L3.length > 6 ? h("p", { class: "hint" }, t(`و${L3.length - 6} غيرها.`, `and ${L3.length - 6} more.`)) : ""], { onclose: () => said || ok(false), foot: [h("button", { type: "button", class: "btn pri", "data-act": "x-contain", onclick: () => {
        const r = app2.contain(L3.map((q) => q.i));
        file = null;
        close(r);
      } }, t("احتواء", "Fit inside")), h("button", { type: "button", class: "btn", "data-act": "x-crop", onclick: () => {
        L3.forEach(({ i }) => {
          const q = app2.doc.items.find((x) => x.id === i.id);
          if (q) q.cutok = true;
        });
        app2.commit();
        close(true);
      } }, t("القص مقصود، صدّري", "Crop on purpose, export"))] });
    });
    async function make2(share) {
      if (busy) return;
      if (!await guard()) return;
      busy = true;
      go.disabled = sh2.disabled = true;
      bar.hidden = false;
      try {
        if (!file) {
          await app2.fonts();
          const on = (a, b2) => {
            bar.value = a / b2;
          };
          if (o.type === "pdf") file = new File([await exportPDF(doc, { dpi: o.size === "150" ? 150 : 300, onItem: on })], "vision-board.pdf", { type: "application/pdf" });
          else {
            const r = await exportImage(doc, { type: o.type, px: o.size === "native" ? P3[5] : null, dpi: +o.size || 300, transparent: o.transparent, onItem: on });
            if (r.reduced) msg.textContent = t(`جهازك ما يتحمّل هذا الحجم، فطلعت ${r.w}×${r.h}. للدقة الكاملة اختاري PDF.`, `Your device cannot handle that size, so it was saved at ${r.w}×${r.h}. Choose PDF for full quality.`);
            file = new File([r.blob], `vision-board.${o.type}`, { type: r.blob.type });
          }
          app2.lastExport = file;
        }
        if (share) {
          try {
            await navigator.share({ files: [file], title: doc.name });
          } catch (e) {
            if (e.name === "NotAllowedError") toast(t("الملف جاهز. اضغطي «شاركي» مرة ثانية.", "The file is ready. Press Share again."));
            else if (e.name !== "AbortError") throw e;
          }
        } else if (await saveFile(file.name, file)) toast(t("بدأ تنزيل الملف.", "Your download has started."));
      } catch (e) {
        console.error(e);
        toast(e.name === "PictureError" ? t("أكو صورة بعدها ما نزلت بدقتها الكاملة. ارجعي للإنترنت وجرّبي مرة ثانية.", "A picture has not downloaded at full quality yet. Go online and try again.") : t("ما كدرنا نصدّر. اختاري «خفيف» وجرّبي مرة ثانية.", "Export failed. Choose Light and try again."));
      }
      busy = false;
      go.disabled = sh2.disabled = false;
      bar.hidden = true;
    }
    draw();
    return dialog(t("تصدير لوحتي", "Export my board"), body, { foot: [go, sh2] });
  }

  // src/ui/app.js
  if (self.VBS_RASTER) setRasterURL((id) => self.VBS_RASTER[id] || `raster/${id}.webp`);
  else setThumbURL((id) => `raster/t/${id}.webp`);
  var BUILD = false ? "dev" : "30e7b94";
  var styleThumb = (id) => self.VBS_THUMBS ? self.VBS_THUMBS[id] : `styles/${id}.webp`;
  var root = document.getElementById("app");
  var PF = { fav: [], recent: [], mine: [], lang: "ar", hints: {} };
  var fontsP;
  var FF = ['400 20px "Lalezar"', '400 20px "Rakkas"', '700 20px "IBM Plex Sans Arabic"', '400 20px "IBM Plex Sans Arabic"', '700 20px "Amiri"', '700 20px "Aref Ruqaa"', '700 20px "Marhey"', '400 20px "Playpen Sans Arabic"', '700 20px "Reem Kufi"', '400 20px "Anton"', '400 20px "Abril Fatface"', '400 20px "Special Elite"', '400 20px "Pacifico"', '600 20px "El Messiri"', '600 20px "Readex Pro"', '400 20px "Katibeh"', '600 20px "Lemonada"', '600 20px "Mirza"', '700 20px "Playfair Display"', '600 20px "Dancing Script"', '600 20px "Caveat"', '600 20px "Cormorant Garamond"', '400 20px "Bebas Neue"'];
  var app = {
    ui: { st: { q: "", scope: "all", cat: "", color: "", look: "", style: "", open: "" }, words: "all", tab: "stickers", open: true, tall: false },
    prefs: PF,
    hist: new History(),
    doc: null,
    stage: null,
    get els() {
      return els;
    },
    styleThumb,
    fonts: () => fontsP ||= Promise.all(FF.map((f3) => document.fonts.load(f3, "ابجد َ 123 ABC").catch(() => null))),
    savePrefs: () => put2("prefs", "prefs", JSON.parse(JSON.stringify(PF))).catch(() => {
    }),
    used(id) {
      PF.recent = [id, ...PF.recent.filter((x) => x !== id)].slice(0, 40);
      app.savePrefs();
    },
    toggleFav(id) {
      const on = !PF.fav.includes(id);
      PF.fav = on ? [id, ...PF.fav] : PF.fav.filter((x) => x !== id);
      app.savePrefs();
      return on;
    },
    snap: () => JSON.stringify({ items: app.doc.items, bg: app.doc.bg, board: app.doc.board, goals: app.doc.goals, areas: app.doc.areas, style: app.doc.style }),
    commit() {
      app.doc.updated = Date.now();
      if (app.hist.push(app.snap())) app.saveSoon();
      app.refresh();
      app.soft();
    },
    refresh() {
      app.stage.setDoc(app.doc);
      chrome();
      if (app.ui.tab === "layers" && app.ui.open) app.panel();
    },
    travel(s) {
      if (!s) return;
      Object.assign(app.doc, JSON.parse(s));
      app.doc.updated = Date.now();
      app.saveSoon();
      app.refresh();
      if (app.ui.tab === "props") app.panel();
    },
    undo: () => app.travel(app.hist.undo()),
    redo: () => app.travel(app.hist.redo()),
    saveSoon() {
      clearTimeout(app.sv);
      status("…");
      app.sv = setTimeout(() => app.save(), 500);
    },
    async save() {
      clearTimeout(app.sv);
      app.sv = 0;
      const d = app.doc;
      if (!d) return;
      try {
        await put2("projects", d.id, { id: d.id, name: d.name, updated: d.updated, thumb: app.thumbs?.[d.id] || null, doc: JSON.parse(JSON.stringify(d)) });
        if (!app.sv) status(volatile ? "mem" : "ok");
      } catch (e) {
        console.error(e);
        status("bad");
        toast(e?.name === "QuotaExceededError" ? t("مساحة المتصفح مليانة. نزّلي نسخة من المشروع واحذفي مشاريع قديمة.", "Browser storage is full. Download a project copy and delete old projects.") : t("ما انحفظ. نزّلي نسخة من المشروع حتى ما يضيع شغلك.", "Not saved. Download a project copy so nothing is lost."));
      }
    },
    add(i, where) {
      const [cx, cy] = app.stage.center(), u = Math.sqrt(app.doc.board.w * app.doc.board.h) / 24.97, n = app.doc.items.length % 5;
      fit(i);
      const b2 = i.type === "text" ? 10 : i.type === "shape" ? 10 : 8;
      const lim = i.type === "sticker" ? widest(asset(i.asset), app.doc) : Infinity;
      place(i, cx + (n - 2) * 0.35 * u, cy + (n * 2 % 5 - 2) * 0.35 * u, b2 * u, (i.type === "text" ? 4 : b2) * u, 0);
      if (where !== "low" && i.type !== "shape") {
        const s = freeSpot(app.doc, i, app.stage.view());
        if (s) {
          i.x = s.x;
          i.y = s.y;
        }
      }
      if (i.w > lim) {
        i.w = Math.max(lim, b2 * u * 0.45);
        fit(i);
      }
      if (i.type === "text") {
        i.base = i.fs = i.size;
        app.refit(i);
      }
      if (where === "low") app.doc.items.unshift(i);
      else app.doc.items.push(i);
      app.commit();
      app.stage.select([i.id]);
      return i;
    },
    physical: () => !PRESETS.find((p2) => p2[0] === app.doc.board.preset) || !!PRESETS.find((p2) => p2[0] === app.doc.board.preset)[6],
    /** after the words, font or spacing change: wrap, then shrink, so the lettering stays on the board. A width set by hand is left alone */
    refit(i, force) {
      delete i.cutok;
      if (i.hand && !force) {
        fit(i);
        slideIn(i, app.doc.board);
        return { shrunk: false, ok: !cropped({ ...app.doc, items: [i] }).length };
      }
      if (force) delete i.hand;
      return fitText(i, app.doc.board, { physical: app.physical(), tall: force ? 0.9 : 0.46 });
    },
    /** puts cropped pieces back inside: words wrap and shrink, pictures only shrink */
    contain(list = cropped(app.doc).map((q) => q.i)) {
      let bad = 0;
      for (const i of list) {
        const live2 = app.doc.items.find((q) => q.id === i.id);
        if (!live2) continue;
        const r = live2.type === "text" ? app.refit(live2, true).ok : shrinkIn(live2, app.doc.board);
        if (!r) bad++;
      }
      app.commit();
      if (app.ui.tab === "props") app.panel();
      toast(bad ? t("النص أطول من اللوحة حتى بأصغر خط مقروء. قصّريه أو قسّميه على قطعتين.", "This text is longer than the board even at the smallest readable size. Shorten it or split it in two.") : t(list.length > 1 ? `رجعت ${list.length} قطع داخل اللوحة.` : "رجعت القطعة داخل اللوحة.", list.length > 1 ? `${list.length} pieces are back inside the board.` : "The piece is back inside the board."), [t("تراجع", "Undo"), app.undo]);
      return !bad;
    },
    cropped: () => cropped(app.doc),
    /** says once per piece when a picture passes the size it can be printed at */
    soft() {
      for (const i of app.doc.items) {
        const d = dpiOf(i);
        if (!d) continue;
        const k2 = i.id;
        if (d < OKAY * 0.97 && app.physical()) {
          if (!(app.told ||= /* @__PURE__ */ new Set()).has(k2) && app.stage.sel.has(k2)) {
            app.told.add(k2);
            const c2 = cmAt(pxOf(i), OKAY).toFixed(1);
            toast(t(`هاي الصورة صغيرة: فوق ${c2} سم تطلع ناعمة بالطباعة (هسه ${d} DPI).`, `This picture is small: above ${c2} cm it prints soft (now ${d} DPI).`), [t(`رجّعيها ${c2} سم`, `Back to ${c2} cm`), () => {
              const q = app.doc.items.find((x) => x.id === k2);
              if (q) {
                q.w = +c2;
                fit(q);
                app.commit();
              }
            }]);
          }
        } else app.told?.delete(k2);
      }
    },
    resize(w, hh, preset) {
      const b2 = app.doc.board, kx = w / b2.w, ky = hh / b2.h, k2 = Math.min(kx, ky);
      if (w === b2.w && hh === b2.h && preset === b2.preset) return;
      for (const i of app.doc.items) {
        i.x *= kx;
        i.y *= ky;
        i.w *= k2;
        i.h *= k2;
        if (i.size) {
          i.size *= k2;
          if (i.wrap) i.wrap *= k2;
        }
        fit(i);
      }
      app.doc.board = { w, h: hh, preset };
      app.doc.real = null;
      app.commit();
      app.panel();
    },
    order(d, ids = [...app.stage.sel]) {
      const a = app.doc.items, s = new Set(ids);
      if (d === 1) {
        for (let n = a.length - 2; n >= 0; n--) if (s.has(a[n].id) && !s.has(a[n + 1].id)) [a[n], a[n + 1]] = [a[n + 1], a[n]];
      } else if (d === -1) {
        for (let n = 1; n < a.length; n++) if (s.has(a[n].id) && !s.has(a[n - 1].id)) [a[n], a[n - 1]] = [a[n - 1], a[n]];
      } else app.doc.items = d > 0 ? [...a.filter((i) => !s.has(i.id)), ...a.filter((i) => s.has(i.id))] : [...a.filter((i) => s.has(i.id)), ...a.filter((i) => !s.has(i.id))];
      app.commit();
    },
    rename: async (i) => {
      if (!i) return;
      const r = await prompt(t("اسم القطعة", "Name this piece"), i.name || nameOf(i), t("الاسم يطلع بقائمة الطبقات فقط.", "The name shows in the layer list only."));
      if (typeof r !== "string") return;
      const live2 = app.doc.items.find((q) => q.id === i.id);
      if (!live2) return;
      if (r.trim()) live2.name = r.trim().slice(0, 60);
      else delete live2.name;
      app.commit();
      if (app.ui.open) app.panel();
    },
    setMulti(on) {
      app.stage.multi = on;
      els.multi?.setAttribute("aria-pressed", String(on));
      if (app.ui.tab === "layers") app.panel();
      toast(on ? t("المسي كل القطع اللي تريدينها.", "Tap every piece you want.") : t("توقف التحديد المتعدد.", "Multi-select is off."));
    },
    /** one piece aligns to the board, several align to each other */
    align(k2) {
      const s = app.stage.selected().filter((i) => !i.lock);
      if (!s.length) return;
      const B = app.doc.board, bx = (i) => {
        const [w, q] = aabb(i.w, i.h, i.rot);
        return { l: i.x - w / 2, r: i.x + w / 2, t: i.y - q / 2, b: i.y + q / 2 };
      }, all2 = s.map(bx), T6 = s.length === 1 ? { l: 0, r: B.w, t: 0, b: B.h } : { l: Math.min(...all2.map((q) => q.l)), r: Math.max(...all2.map((q) => q.r)), t: Math.min(...all2.map((q) => q.t)), b: Math.max(...all2.map((q) => q.b)) };
      s.forEach((i, n) => {
        const b2 = all2[n];
        if (k2 === "l") i.x += T6.l - b2.l;
        if (k2 === "r") i.x += T6.r - b2.r;
        if (k2 === "c") i.x += (T6.l + T6.r) / 2 - (b2.l + b2.r) / 2;
        if (k2 === "t") i.y += T6.t - b2.t;
        if (k2 === "b") i.y += T6.b - b2.b;
        if (k2 === "m") i.y += (T6.t + T6.b) / 2 - (b2.t + b2.b) / 2;
      });
      app.commit();
    },
    /** lists every piece under one point, so a covered or hidden one can be reached */
    under(x, y, held) {
      const L22 = app.stage.stack(x, y);
      if (L22.length < 2) return toast(t("ماكو قطعة ثانية بهذا المكان.", "There is no other piece at this spot."));
      const d = dialog(t("شنو موجود هنا؟", "What is here?"), [h("p", { class: "hint" }, t("من الأعلى للأسفل. اختاري القطعة اللي تريدينها.", "Top to bottom. Pick the piece you want.")), h("ol", { class: "lay pickl" }, L22.map((i) => {
        const c2 = h("canvas", { class: "lth" }), cv = app.stage.nodes.get(i.id)?.cv;
        if (cv) {
          const k2 = 72 / Math.max(cv.width, cv.height);
          c2.width = Math.max(1, cv.width * k2);
          c2.height = Math.max(1, cv.height * k2);
          c2.getContext("2d").drawImage(cv, 0, 0, c2.width, c2.height);
        }
        return h("li", {}, h("button", { type: "button", class: "nm", dir: "auto", "data-under": i.id, onclick: () => {
          d.close();
          if (i.hidden) {
            i.hidden = false;
            app.commit();
          }
          app.stage.select([i.id], false, true);
        } }, c2, h("span", {}, nameOf(i)), i.hidden ? icon("eyeoff", 16) : "", i.lock ? icon("lock", 16) : ""));
      }))]);
      if (held) {
        const v = document.querySelector(".pickl").closest(".veil");
        v.style.pointerEvents = "none";
        const go = () => setTimeout(() => v.style.pointerEvents = "", 120);
        addEventListener("pointerup", go, { once: true });
        addEventListener("pointercancel", go, { once: true });
      }
    },
    // the finger that opened the list must not also pick from it
    del() {
      const s = new Set(app.stage.selected().filter((i) => !i.lock).map((i) => i.id));
      if (!s.size) return toast(t("العنصر مقفول. افتحي القفل أول.", "This item is locked. Unlock it first."));
      app.doc.items = app.doc.items.filter((i) => !s.has(i.id));
      app.stage.select([]);
      app.commit();
      toast(t(s.size > 1 ? `انحذفت ${s.size} قطع.` : "انحذف.", s.size > 1 ? `${s.size} pieces deleted.` : "Deleted."), [t("تراجع", "Undo"), app.undo]);
    },
    dup() {
      const s = app.stage.selected();
      if (!s.length) return;
      const g2 = /* @__PURE__ */ new Map(), o = s.map((i) => {
        const n = { ...structuredClone(i), id: uid2(), x: i.x + 0.8, y: i.y + 0.8, lock: false };
        if (i.group) {
          if (!g2.has(i.group)) g2.set(i.group, uid2("g"));
          n.group = g2.get(i.group);
        }
        return n;
      });
      app.doc.items.push(...o);
      app.commit();
      app.stage.select(o.map((i) => i.id));
    },
    each(f3) {
      app.stage.selected().forEach(f3);
      app.commit();
    },
    group() {
      const s = app.stage.selected(), on = s.length > 1 && s.every((i) => i.group && i.group === s[0].group), id = on ? "" : uid2("g");
      s.forEach((i) => i.group = id);
      app.commit();
      toast(on ? t("انفكّت المجموعة.", "Ungrouped.") : t("صارت مجموعة وحدة.", "Grouped."));
    },
    open(tab, focus) {
      app.ui.tab = tab;
      app.ui.open = true;
      if (focus === "text") app.ui.sec = "write";
      app.panel();
      chrome();
      if (focus === "text") setTimeout(() => {
        const x = document.getElementById("tx") || document.getElementById("cf-a");
        x?.focus({ preventScroll: true });
        x?.select();
      }, 30);
    },
    panel(top) {
      if (!els.panel) return;
      const old = els.panel.querySelector(".pbody"), keep2 = old?.scrollTop || 0, same = els.panel.dataset.tab === app.ui.tab && !top;
      els.panel.hidden = !app.ui.open;
      els.panel.dataset.tab = app.ui.tab;
      els.ed.classList.toggle("tall", app.ui.open && app.ui.tall);
      if (!app.ui.open) return els.panel.replaceChildren();
      const T6 = TABS().find((x) => x[0] === app.ui.tab), P3 = PANELS[app.ui.tab](app), body = h("div", { class: "pbody" }, P3.body);
      els.panel.replaceChildren(h("header", { class: P3.top ? "wtop" : "" }, P3.top || h("h2", {}, T6 ? T6[1] : app.ui.tab === "goals" ? t("أهدافي", "My goals") : t("تعديل القطعة", "Edit piece")), btn("grow", app.ui.tall ? t("تصغير اللوحة", "Smaller panel") : t("توسيع اللوحة", "Taller panel"), () => {
        app.ui.tall = !app.ui.tall;
        app.panel();
      }, { show: false, act: "panel-tall", class: "growb", pressed: app.ui.tall }), btn("close", t("إغلاق", "Close"), () => {
        app.ui.open = false;
        app.panel();
        chrome();
      }, { show: false, act: "panel-close" })), h("div", { class: "phead" }, P3.head), body);
      if (same) body.scrollTop = keep2;
    },
    inspire() {
      if (!app.doc.areas.length) app.doc.areas = ["friends", "travel", "home", "beauty"];
      const n = inspire(app.doc, { n: 3, lang: L.lang });
      if (!n.length) return toast(t("خلصت اقتراحات أهدافك. أكو غيرها بالمكتبة.", "You have used every suggestion for your areas. Pick from the stickers."));
      app.doc.items.push(...n);
      app.commit();
      app.stage.select(n.map((i) => i.id));
      toast(t(`أضفنا ${n.length} قطع بالأماكن الفارغة، وما لمسنا شغلك.`, `Added ${n.length} pieces in the empty spots. Your work is untouched.`), [t("تراجع", "Undo"), app.undo]);
    },
    goalsToBoard() {
      const g2 = app.doc.goals, o = [], { w: W3, h: H } = app.doc.board, u = Math.sqrt(W3 * H) / 24.97;
      if (g2.word.trim()) o.push(place(sanitizeItem({ id: uid2(), type: "text", text: g2.word.trim(), treat: "plain", font: "El Messiri", ink: styleOf(app.doc.style).title[2], size: 2, seed: 5 }), W3 * 0.5, H * 0.14, 10 * u, 3.4 * u, -2));
      g2.list.forEach((q, n) => {
        if (!q.t.trim()) return;
        const tx = q.t.trim() + (q.step.trim() ? "\n" + t("أول خطوة: ", "First step: ") + q.step.trim() : "") + (q.date ? "\n" + q.date.split("-").reverse().join("/") : "");
        o.push(place(sanitizeItem({ id: uid2(), type: "text", text: tx, treat: "sticky", font: "Playpen Sans Arabic", ink: "#1d2238", paper: ["#ffe08a", "#fbd3de", "#a5dcc4"][n], size: 0.8, wrap: 7, align: "start", seed: n + 1 }), W3 * (0.2 + n * 0.3), H * 0.82, 6.2 * u, 6.2 * u, [-3, 2, -2][n]));
      });
      if (!o.length) return toast(t("اكتبي كلمة أو هدف واحد على الأقل.", "Write a word or at least one goal."));
      app.doc.items.push(...o);
      app.commit();
      app.stage.select(o.map((i) => i.id));
    },
    async addFiles(files) {
      const im = files.filter((f3) => f3);
      if (!im.length) return;
      let n = 0;
      const made = [];
      for (const f3 of im.slice(0, 20)) {
        try {
          const r = await importPhoto(f3);
          made.push(app.add(sanitizeItem({ id: uid2(), type: "image", img: r.id, ar: r.w / r.h, name: cleanName(f3.name), frame: r.alpha ? "none" : "polaroid", out: r.alpha ? 0.12 : 0, x: 0, y: 0, w: 6, h: 6 })));
          n++;
        } catch (e) {
          toast(photoMsg(e, f3));
          if (!(e instanceof PhotoError)) console.error(e);
        }
      }
      if (made.length > 1) {
        const { w: W3, h: H } = app.doc.board, c2 = Math.ceil(Math.sqrt(made.length)), rw = Math.ceil(made.length / c2);
        made.forEach((i, k2) => place(i, W3 * ((k2 % c2 + 0.5) / c2), H * ((Math.floor(k2 / c2) + 0.5) / rw), W3 / c2 * 0.86, H / rw * 0.86, (k2 % 3 - 1) * 4));
        app.commit();
        app.stage.select(made.map((i) => i.id));
      }
      if (n && app.ui.tab === "photos") app.panel();
      return made;
    },
    async addArtist(files, id) {
      const a = artist(id);
      let n = 0;
      for (const f3 of files.slice(0, 10)) {
        try {
          const r = await importPhoto(f3);
          PF.mine.unshift({ id: r.id, ar: a.ar, en: a.en, kw: "", c: "", w: r.w, h: r.h, pic: !r.alpha, artist: a.id });
          app.add(sanitizeItem({ id: uid2(), type: "image", img: r.id, ar: r.w / r.h, name: t(a.ar, a.en), out: r.alpha ? 0.12 : 0, x: 0, y: 0, w: 6, h: 6 }));
          n++;
        } catch (e) {
          toast(photoMsg(e, f3));
          if (!(e instanceof PhotoError)) console.error(e);
        }
      }
      if (n) {
        await app.savePrefs();
        app.panel();
      }
      return n;
    },
    async sheet(file) {
      let p2;
      try {
        p2 = await readPhoto(file);
      } catch (e) {
        return toast(photoMsg(e, file));
      }
      toast(t("نفصل القطع…", "Separating the pieces…"));
      await new Promise((r) => setTimeout(r, 40));
      let tol = 26, list = [];
      const grid = h("div", { class: "grid big" }), msg = h("p", { class: "hint", role: "status" }), off = /* @__PURE__ */ new Set(), draw = () => {
        off.clear();
        list = splitSheet(p2.canvas, { tol });
        msg.textContent = list.length ? t(`لكينا ${list.length} قطعة. المسي أي قطعة ما تريدينها.`, `Found ${list.length} pieces. Tap any you do not want.`) : t("ما كدرنا نفصل قطع. لازم الخلفية تكون لون واحد أو شفافة، والقطع متباعدة.", "No pieces found. The background must be one plain colour or transparent, with space between pieces.");
        grid.replaceChildren(...list.map((c2, n) => {
          const b2 = h("button", { type: "button", class: "stk", "aria-pressed": "true", "aria-label": t(`قطعة ${n + 1}`, `Piece ${n + 1}`), onclick: () => {
            off.has(n) ? off.delete(n) : off.add(n);
            b2.setAttribute("aria-pressed", String(!off.has(n)));
          } }, c2);
          return h("div", { class: "cell" }, b2);
        }));
      };
      draw();
      const s = h("label", { class: "sl" }, h("span", {}, t("الحساسية", "Sensitivity")), h("input", { type: "range", min: "6", max: "80", value: "26", onchange: (e) => {
        tol = +e.target.value;
        draw();
      } }));
      const d = dialog(t("فصل شيت الستكرات", "Split sticker sheet"), [msg, s, grid], { wide: true, foot: [h("button", { type: "button", class: "btn pri", "data-act": "sheet-ok", onclick: async (e) => {
        e.target.disabled = true;
        const keep2 = list.filter((_, n) => !off.has(n));
        let k2 = 0;
        for (const c2 of keep2) PF.mine.unshift({ ...await storeCanvas(c2, true, "s"), ar: `${cleanName(file.name) || t("ستكر", "Sticker")} ${++k2}` });
        await app.savePrefs();
        d.close(true);
        app.ui.st.scope = "mine";
        app.ui.st.q = "";
        app.open("stickers");
        toast(t(`انحفظت ${keep2.length} قطعة بـ«ستكراتي».`, `${keep2.length} pieces saved to My stickers.`));
      } }, t("حفظ بستكراتي", "Save to my stickers"))] });
      return d;
    },
    /** picture packs named after packs/plan.mjs arrive with their titles and goals already known */
    async importPacks(files) {
      let n = 0, known = 0, bad = 0;
      toast(t("نفتح الحزمة…", "Opening the pack…"));
      const plan = new Map(plan_default.map((p2) => [p2.id, p2]));
      for (const f3 of files) {
        let z;
        try {
          z = await unzipAny(new Uint8Array(await f3.arrayBuffer()), (q) => /\.(png|webp|jpe?g)$|(^|\/)(assets|map)\.(json|csv)$/i.test(q) && !/__MACOSX/.test(q));
        } catch (e) {
          console.warn(e);
          bad++;
          continue;
        }
        const meta = packMeta(z);
        for (const [name, data] of z) {
          if (/\.(json|csv)$/i.test(name)) continue;
          const id = name.split("/").pop().replace(/\.\w+$/, ""), m = meta.get(id) || plan.get(id), ty = /png$/i.test(name) ? "image/png" : /webp$/i.test(name) ? "image/webp" : "image/jpeg";
          try {
            const p2 = await readPhoto(new File([data], name.split("/").pop(), { type: ty })), r = await storeCanvas(p2.canvas, p2.alpha, "s");
            free(p2.canvas);
            PF.mine = PF.mine.filter((x) => x.plan !== id || !m);
            PF.mine.unshift({ ...r, ar: m?.ar || cleanName(name.split("/").pop()), en: m?.en || "", c: m?.c || "", kw: m?.kw || "", plan: m ? id : "", artist: artist(m?.artist) ? m.artist : "", pic: m ? m.kind === "pic" : !p2.alpha });
            n++;
            if (m) known++;
          } catch (e) {
            console.warn(name, e);
            bad++;
          }
        }
      }
      await app.savePrefs();
      app.ui.st = { ...app.ui.st, scope: "mine", q: "", cat: "", look: "", color: "", style: "" };
      app.open("stickers");
      toast(n ? t(`دخلت ${n} صورة، ${known} منها معروفة بالاسم.`, `${n} pictures added, ${known} recognised by name.`) + (bad ? t(` ${bad} ما انفتحت.`, ` ${bad} could not be opened.`) : "") : t("ماكو صور بهذا الملف.", "No pictures in that file."));
      return { n, known, bad };
    },
    async cut(i, o) {
      const r = await cutout(i, o);
      if (!r) return;
      const live2 = app.doc.items.find((q) => q.id === i.id);
      if (!live2) return;
      const back = r.img === (live2.orig || live2.img) && !r.cut, fresh = r.cut && !live2.orig;
      delete r.cut;
      Object.assign(live2, r);
      for (const k2 of ["orig", "mask"]) if (!live2[k2]) delete live2[k2];
      if (fresh) {
        live2.was = live2.frame || "none";
        live2.frame = "none";
        live2.out ||= 0.2;
      } else if (back && live2.was) {
        live2.frame = live2.was;
        live2.out = 0;
        delete live2.was;
      }
      fit(live2);
      app.commit();
      app.ui.sec = "look";
      if (app.ui.tab === "props") app.panel();
      app.stage.select([live2.id]);
    },
    async exportProject(doc = app.doc) {
      const files = [["project.json", new TextEncoder().encode(JSON.stringify({ app: "vision-board-studio", format: 1, doc }))]];
      for (const id of blobIds(doc)) {
        const b2 = await get("blobs", id);
        if (b2) files.push([`assets/${id}.${b2.type === "image/png" ? "png" : "jpg"}`, new Uint8Array(b2.buf)]);
      }
      const blob = new Blob([zip(files)], { type: "application/zip" });
      app.lastProject = blob;
      if (await saveFile(`${(doc.name || "board").replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "board"}.vboard.zip`, blob)) toast(t("بدأ تنزيل ملف المشروع ويا صوره.", "Downloading the project file with its photos."));
    },
    async importProject(file) {
      try {
        if (file.size > 3e8) throw new Error("big");
        const z = unzip(new Uint8Array(await file.arrayBuffer())), raw = JSON.parse(new TextDecoder().decode(z.get("project.json") || new Uint8Array()));
        if (raw.app !== "vision-board-studio") throw new Error("foreign");
        const doc = sanitize(raw.doc), map2 = /* @__PURE__ */ new Map();
        for (const id of blobIds(doc)) {
          const f3 = z.get(`assets/${id}.png`) || z.get(`assets/${id}.jpg`);
          if (!f3) continue;
          const bl = new Blob([f3], { type: z.has(`assets/${id}.png`) ? "image/png" : "image/jpeg" }), im = await decode(bl), n = uid2("b");
          await saveBlob(n, bl, im.width, im.height);
          im.close?.();
          map2.set(id, n);
        }
        for (const i of doc.items) if (i.type === "image") {
          for (const k2 of ["img", "orig", "mask"]) if (i[k2]) {
            if (map2.has(i[k2])) i[k2] = map2.get(i[k2]);
            else if (k2 !== "img") delete i[k2];
          }
        }
        doc.id = uid2("p");
        doc.updated = Date.now();
        app.edit(doc);
        await app.save();
        toast(t("انفتح المشروع.", "Project opened."));
        return true;
      } catch (e) {
        toast(e.message === "newer-version" ? t("الملف من نسخة أحدث من البرنامج.", "This file comes from a newer version of the app.") : t("هذا الملف خربان أو مو ملف مشروع. ما تغيّر شي عندك.", "This file is damaged or is not a project. Nothing was changed."));
        return false;
      }
    },
    edit(doc) {
      app.doc = doc;
      doc.items.forEach(fit);
      app.ui.tab = "stickers";
      app.ui.open = innerWidth >= 900;
      app.ui.tall = false;
      app.ui.st = { q: "", scope: "all", cat: "", color: "", look: "", style: "", open: "" };
      editor();
      app.hist.reset(app.snap());
      app.stage.setDoc(doc);
      chrome();
    }
  };
  var setVoice = (g2) => {
    V.g = PF.voice = g2;
    app.savePrefs();
  };
  function askVoice() {
    return new Promise((ok) => {
      const pick = (g2) => h("button", { type: "button", class: "vb", "data-act": g2 === "m" ? "say-m" : "say-f", onclick: () => {
        setVoice(g2);
        veil.remove();
        if (g2 === "m") home();
        ok(g2);
      } }, h("b", {}, g2 === "m" ? "ذكر" : "أنثى"), h("small", {}, g2 === "m" ? "«اختار حلمك وابدأ لوحتك»" : "«اختاري حلمك وابدي لوحتك»")), en = h("button", { type: "button", class: "lnk", "data-act": "say-en", lang: "en", dir: "ltr", onclick: () => {
        veil.remove();
        setLang("en");
        ok("");
      } }, "Continue in English"), box = h("div", { class: "dlg voice", role: "dialog", "aria-modal": "true", "aria-labelledby": "vq", onkeydown: (e) => {
        if (e.key !== "Tab") return;
        const B = [...box.querySelectorAll("button")], n = B.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
        e.preventDefault();
        B[(n + B.length) % B.length].focus();
      } }, h("h2", { id: "vq" }, "شلون نخاطبك؟"), h("div", { class: "vs" }, pick("f"), pick("m")), h("p", { class: "hint" }, "هذا الاختيار للكلام فقط، وما ينرسل لأي مكان. تغييره من آخر هاي الصفحة."), en), veil = h("div", { class: "veil" }, box);
      document.body.append(veil);
      box.querySelector("button").focus();
    });
  }
  function privacy() {
    const P3 = (a, b2, c2, d) => h("div", { class: "fld" }, h("h3", {}, t(a, b2)), h("p", {}, t(c2, d))), lib = t(ORDER.library.ar, ORDER.library.en);
    dialog(t("الخصوصية", "Privacy"), [
      P3("لوحاتك وصورك", "Your boards and photos", "تبقى بهذا المتصفح على جهازك. الموقع ما يرفعها وما يشوفها. التفريغ الذكي يشتغل على جهازك هم. مسح بيانات المتصفح يحذفها.", "They stay in this browser on your device. The site does not upload or see them. The smart cut-out also runs on your device. Clearing browser data deletes them."),
      P3("طلب الطباعة", "Print order", `الاسم والهاتف والعنوان ينكتبون بمسودة داخل هاي التبويبة بس، وزر «مسح معلوماتي» يحذفها. تنتقل المعلومات من تفتحين محادثة ${lib} أو تشاركين الملف، وتوصل لواتساب أو تليغرام وللمكتبة حتى تطبع وتوصّل. للحذف من عدهم راسلي المكتبة.`, `Your name, phone and address are written to a draft in this tab only, and "Clear my details" removes it. They pass on when you open the chat with ${lib} or share the file: to WhatsApp or Telegram, and to the library for printing and delivery. To have them deleted there, message the library.`),
      P3("تتبع وإعلانات", "Tracking and ads", "ماكو حساب ولا إعلانات ولا أدوات تتبع. شركة الاستضافة (Render) تستلم عنوان الإنترنت مالك مثل أي موقع تفتحه.", "No account, no ads and no tracking tools. The hosting company (Render) receives your internet address, as with any site you open.")
    ], {});
  }
  function credits() {
    const P3 = (ar, en) => h("p", {}, t(ar, en));
    dialog(t("مصادر الصور والحقوق", "Picture sources and rights"), [P3(`${ASSETS.filter((a) => a.look === "photo").length} صورة بالمكتبة مولّدة بالذكاء الاصطناعي (ChatGPT). مو تصوير لأشخاص أو أماكن حقيقية.`, `${ASSETS.filter((a) => a.look === "photo").length} library pictures are AI-generated (ChatGPT). They are not photographs of real people or places.`), P3("الرسوم والبطاقات من إنتاج SPACE EYE.", "Drawings and cards are made by SPACE EYE."), P3("أسماء الفنانين موجودة للبحث والكتابة على لوحتك الشخصية. ماكو تعاون أو تأييد من أي فنان.", "Artists’ names are here to search and to write on your own board. No artist works with us or endorses this app."), CREDITED.length ? h("ul", { class: "crl" }, CREDITED.map((a) => h("li", { dir: "auto" }, creditLine(a), " ", h("a", { href: a.credit.source, target: "_blank", rel: "noopener noreferrer" }, t("المصدر", "Source"))))) : P3("ماكو بالتطبيق أي صورة لفنان حقيقي هسه.", "The app holds no picture of a real artist at the moment.")], {});
  }
  function packMeta(z) {
    const out = /* @__PURE__ */ new Map(), at = (b2) => [...z.keys()].find((n) => n.split("/").pop().toLowerCase() === b2), txt = (n) => new TextDecoder().decode(z.get(n)).replace(/^\ufeff/, "");
    let L3 = [], tags = {};
    try {
      if (at("assets.json")) L3 = JSON.parse(txt(at("assets.json")));
      else if (at("assets.csv")) {
        const T6 = csv(txt(at("assets.csv"))), H = T6.shift();
        L3 = T6.filter((r) => r.length > 1).map((r) => Object.fromEntries(H.map((k2, n) => [k2, r[n]])));
      }
      if (at("map.json")) tags = JSON.parse(txt(at("map.json"))).items || {};
    } catch (e) {
      console.warn("pack list", e);
    }
    for (const r of Array.isArray(L3) ? L3.slice(0, 2e3) : []) {
      if (!r?.id || typeof r.id !== "string") continue;
      const f3 = String(r.filename || r.id).split("/").pop().replace(/\.\w+$/, ""), k2 = tags[r.id] || {};
      out.set(f3, { ar: String(r.name_ar || r.id).slice(0, 60), en: String(r.name_en || "").slice(0, 60), kw: String(r.keywords || "").slice(0, 200), c: String(k2.c || ""), kind: k2.kind || "cut", artist: String(r.artist || "") });
    }
    return out;
  }
  function csv(s) {
    const T6 = [[]];
    let c2 = "", q = false;
    for (let i = 0; i < s.length; i++) {
      const x = s[i];
      if (q) {
        if (x === '"') {
          if (s[i + 1] === '"') {
            c2 += x;
            i++;
          } else q = false;
        } else c2 += x;
      } else if (x === '"') q = true;
      else if (x === ",") {
        T6.at(-1).push(c2);
        c2 = "";
      } else if (x === "\n") {
        T6.at(-1).push(c2.replace(/\r$/, ""));
        c2 = "";
        T6.push([]);
      } else c2 += x;
    }
    T6.at(-1).push(c2);
    return T6;
  }
  var cleanName = (n) => {
    const s = String(n || "").replace(/\.\w{2,5}$/, "").replace(/[_-]+/g, " ").trim();
    return /^(img|image|dsc|photo|pxl|screenshot|whatsapp image|received|\d)[\s\d.()a-z:]*$/i.test(s) ? "" : s.slice(0, 60);
  };
  var photoMsg = (e, f3) => ({ type: t("هذا الملف مو صورة مدعومة. استعملي JPG أو PNG أو WebP.", "Unsupported file. Use JPG, PNG or WebP."), heic: t("متصفحك ما يفتح صور HEIC. من الآيفون: شاركي الصورة كـJPG، أو من الإعدادات > الكاميرا > الأنساق اختاري «الأكثر توافقاً».", "Your browser cannot open HEIC. On iPhone, share the photo as JPG, or choose Settings > Camera > Formats > Most Compatible."), broken: t("الصورة خربانة وما انفتحت.", "The picture is damaged and could not be opened."), "too-big": t("الصورة أكبر من 60 ميكا.", "The picture is larger than 60 MB.") })[e.code] || t("ما كدرنا نفتح الصورة. جرّبي صورة أصغر.", "Could not open the picture. Try a smaller one.");
  var els = {};
  var TABS = () => [["stickers", t("المكتبة", "Library"), "sticker"], ["photos", t("صوري", "Photos"), "image"], ["words", t("نص", "Text"), "text"], ["papers", t("الستايل", "Style"), "paper"], ["layers", t("طبقات", "Layers"), "layers"]];
  var status = (s) => {
    if (!els.stat) return;
    els.stat.dataset.s = s;
    els.stat.textContent = { "…": t("يحفظ…", "Saving…"), ok: t("محفوظ على جهازك", "Saved on this device"), mem: t("ما راح ينحفظ بعد الإغلاق", "Will not be kept after closing"), bad: t("ما انحفظ", "Not saved") }[s];
  };
  function chrome() {
    if (!els.bar) return;
    const s = app.stage.selected(), n = s.length, one2 = n === 1 ? s[0] : null, grp = n > 1 && s.every((i) => i.group && i.group === s[0].group);
    els.undo.disabled = !app.hist.canUndo;
    els.redo.disabled = !app.hist.canRedo;
    els.tabs.replaceChildren(...TABS().map(([id, name, ic]) => btn(ic, name, () => {
      if (app.ui.tab === id && app.ui.open && innerWidth < 900) app.ui.open = false;
      else {
        app.ui.tab = id;
        app.ui.open = true;
      }
      app.panel();
      chrome();
    }, { pressed: app.ui.open && app.ui.tab === id, act: "tab-" + id })), btn("magic", t("ألهمني", "Inspire me"), app.inspire, { class: "insp", act: "inspire" }));
    const cut2 = cropped(app.doc).filter((q) => q.i.type === "text");
    els.over.hidden = !cut2.length;
    if (cut2.length) els.over.replaceChildren(icon("crop", 18), h("span", {}, cut2.length > 1 ? t(`${cut2.length} نصوص طالعة برّه اللوحة`, `${cut2.length} texts run off the board`) : t("النص طالع برّه اللوحة وراح ينقص", "The text runs off the board and will be cropped")), h("button", { type: "button", "data-act": "contain", onclick: () => app.contain(cut2.map((q) => q.i)) }, t("احتواء", "Fit inside")));
    els.ctx.hidden = !n || innerWidth < 900 && app.ui.open && app.ui.tab === "layers";
    if (!n) return;
    const lock = s.every((i) => i.lock);
    els.ctx.replaceChildren(...[btn("edit", t("تعديل", "Edit"), () => app.open("props", one2?.type === "text" || one2?.type === "card" ? "text" : ""), { act: "edit" }), one2?.type === "image" && (one2.orig || !available() ? btn("cut", t("تفريغ", "Cut out"), () => app.cut(one2), { act: "ctx-cut" }) : btn("sticker", t("ستكر", "Sticker"), () => app.cut(one2, { run: true }), { act: "ctx-sticker" })), btn("copy", t("نسخة", "Copy"), app.dup, { act: "dup" }), btn("up", t("فوق", "Up"), () => app.order(1), { act: "fwd" }), btn("down", t("تحت", "Down"), () => app.order(-1), { act: "back" }), one2 && btn("under", t("اللي جوّه", "Beneath"), () => {
      const v = app.stage.v, T6 = app.stage.tap, i = one2, k2 = 20 * v.z, c2 = [i.x * k2 + v.x, i.y * k2 + v.y], p2 = T6 && app.stage.touches(i, T6.x, T6.y, 4, true) ? [T6.x, T6.y] : c2;
      app.under(...p2);
    }, { act: "under" }), n > 1 && btn("group", grp ? t("فك", "Ungroup") : t("تجميع", "Group"), app.group, { act: "group" }), btn(lock ? "lock" : "unlock", lock ? t("فتح", "Unlock") : t("قفل", "Lock"), () => app.each((i) => i.lock = !lock), { act: "lock" }), btn("trash", t("حذف", "Delete"), app.del, { class: "bad", act: "del" })].filter(Boolean));
  }
  function editor() {
    document.documentElement.classList.remove("home");
    const host2 = h("main", { class: "mat", tabindex: "-1", "aria-label": t("لوحة العمل", "Board canvas") }), name = h("input", { class: "pname", type: "text", maxlength: "80", dir: "auto", "aria-label": t("اسم المشروع", "Project name"), onchange: () => {
      app.doc.name = name.value.trim() || t("لوحة", "Board");
      app.saveSoon();
    } });
    name.value = app.doc.name;
    els = { stat: h("span", { class: "stat", role: "status" }), undo: btn("undo", t("تراجع", "Undo"), app.undo, { show: false, act: "undo" }), redo: btn("redo", t("إعادة", "Redo"), app.redo, { show: false, act: "redo" }), tabs: h("nav", { class: "tabs", "aria-label": t("أدوات اللوحة", "Board tools") }), panel: h("section", { class: "panel" }), ctx: h("div", { class: "ctx", role: "toolbar", "aria-label": t("أدوات العنصر", "Item tools"), hidden: true }), over: h("div", { class: "over", role: "status", hidden: true }), zoom: h("output", { class: "zv" }) };
    els.bar = h("header", { class: "bar" }, btn("home", t("الرئيسية", "Home"), () => home(), { show: false, act: "home" }), h("div", { class: "ttl" }, name, els.stat), h("div", { class: "hist" }, els.undo, els.redo), btn("more", t("خيارات", "Options"), menu, { show: false, act: "menu" }), btn("export", t("تصدير", "Export"), () => exportView(app), { act: "export", class: "exp" }), btn("print", t("اطبع ستكراتي", "Print stickers"), () => {
      if (!app.doc.items.length) return toast(t("أضيفي ستكرات للوحة أول.", "Add stickers to the board first."));
      app.fonts().then(() => printView(app));
    }, { class: "cta", act: "print" }));
    const zoom = h("div", { class: "zoom" }, btn("plus", t("تكبير العرض", "Zoom in"), () => app.stage.zoomAt(host2.clientWidth / 2, host2.clientHeight / 2, 1.3), { show: false }), btn("fit", t("اللوحة كاملة", "Whole board"), () => app.stage.fitView(), { show: false, act: "fit" }), btn("minus", t("تصغير العرض", "Zoom out"), () => app.stage.zoomAt(host2.clientWidth / 2, host2.clientHeight / 2, 1 / 1.3), { show: false }), els.multi = btn("select", t("تحديد متعدد", "Select several"), () => app.setMulti(!app.stage.multi), { show: false, pressed: false, act: "multi" }));
    root.replaceChildren(els.ed = h("div", { class: "ed" }, els.bar, els.tabs, els.panel, h("div", { class: "mid" }, host2, els.over, els.ctx, zoom)));
    app.stage = new Stage(host2, { select: () => {
      chrome();
      if (app.ui.tab === "props" || app.ui.tab === "layers") {
        if (app.ui.tab === "props" && !app.stage.sel.size) {
          app.ui.tab = "stickers";
          app.ui.open = innerWidth >= 900;
        }
        app.panel();
      }
    }, commit: app.commit, edit: () => app.open("props", ["text", "card"].includes(app.stage.selected()[0]?.type) ? "text" : ""), under: app.under, view: (z) => {
      els.zoom.textContent = Math.round(z * 100) + "%";
    } });
    host2.addEventListener("dragover", (e) => e.preventDefault());
    host2.addEventListener("drop", async (e) => {
      e.preventDefault();
      const r = host2.getBoundingClientRect(), [x, y] = app.stage.toCm(e.clientX - r.left, e.clientY - r.top), id = e.dataTransfer.getData("text/x-sticker");
      if (id && asset(id)) {
        app.used(id);
        const i = app.add(stickerItem(id, { out: 0.12 }));
        i.x = x;
        i.y = y;
        app.commit();
      } else app.addFiles([...e.dataTransfer.files]);
    });
    app.panel();
    status("ok");
  }
  async function menu() {
    const row = (ic, label, f3, act) => h("button", { type: "button", class: "mrow", "data-act": act, onclick: () => {
      d.close();
      f3();
    } }, icon(ic), label), d = dialog(t("خيارات", "Options"), [h("label", { class: "swl" }, h("input", { type: "checkbox", checked: app.stage.snap, onchange: (e) => app.stage.snap = e.target.checked }), h("span", {}, t("خطوط مساعدة للمحاذاة", "Alignment guides"))), row("target", t("أهدافي وخطواتي", "My goals and steps"), () => app.open("goals"), "m-goals"), row("folder", t("تنزيل نسخة من المشروع", "Download project copy"), () => app.exportProject(), "proj-export"), row("image", t("English", "Switch to العربية"), () => setLang(L.lang === "ar" ? "en" : "ar"), "lang")]);
  }
  function setLang(l) {
    app.ui.words = l === "en" ? "en" : "all";
    L.lang = PF.lang = l;
    app.savePrefs();
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.title = t("لوحة أحلامي", "Vision Board Studio");
    if (document.documentElement.classList.contains("home")) home();
    else {
      const v = app.doc, hs = app.hist;
      editor();
      app.hist = hs;
      app.stage.setDoc(v);
      chrome();
    }
  }
  var S6 = { areas: ["concert", "car", "project"], all: false, style: "editorial", size: "a4", land: false, seed: 3, word: "", photos: [], w: 40, h: 60 };
  async function home() {
    if (app.doc && app.sv) await app.save();
    if (app.doc) await thumb2();
    els = {};
    app.doc = null;
    document.documentElement.classList.add("home");
    const cv = h("canvas", { class: "hero", role: "img", "aria-label": t("معاينة لوحتك", "Preview of your board") }), hold = h("div", { class: "holder" }, cv);
    let tok = 0;
    const board = () => {
      const p2 = PRESETS.find((q) => q[0] === S6.size), b2 = p2 ? [p2[3], p2[4]] : [S6.w, S6.h];
      return S6.land ? { w: b2[1], h: b2[0], preset: S6.size } : { w: b2[0], h: b2[1], preset: S6.size };
    }, make2 = () => {
      const st = STYLES.find((q) => q.id === S6.style), b2 = board();
      return newDoc({ name: t("لوحة أحلامي 2027", "My 2027 board"), board: b2, bg: { kind: st.bg[0], color: st.bg[1] }, items: compose({ areas: S6.areas, style: S6.style, board: b2, word: S6.word, lang: L.lang, seed: S6.seed, photos: S6.photos }), areas: S6.areas, style: S6.style, goals: { word: S6.word, list: [] } });
    };
    const draw = async () => {
      const my = ++tok;
      await app.fonts();
      const d = make2();
      app.preview = d;
      const a = d.board.w / d.board.h, W3 = hold.clientWidth || 360, H = hold.clientHeight || 420, w = Math.min(W3 * 0.92, H * 0.93 * a), dpr = Math.min(2, devicePixelRatio || 1), ppc = w * dpr / d.board.w, c2 = mk(d.board.w * ppc, d.board.h * ppc);
      await drawBoard(c2.getContext("2d"), d, ppc, {});
      if (my !== tok || !cv.isConnected) return free(c2);
      cv.width = c2.width;
      cv.height = c2.height;
      cv.style.width = w + "px";
      cv.style.height = w / a + "px";
      cv.getContext("2d").drawImage(c2, 0, 0);
      free(c2);
      cv.classList.remove("in");
      void cv.offsetWidth;
      cv.classList.add("in");
      app.previewReady = my;
    };
    const areas = () => {
      const L3 = S6.all ? GOALS : [...GOALS.slice(0, 12), ...GOALS.slice(12).filter((g2) => S6.areas.includes(g2[0]))];
      return h("div", { class: "areas", role: "group", "aria-label": t("أهدافك", "Your goals") }, L3.map(([id, a, e, st]) => {
        const im = h("img", { alt: "", src: thumbURL(asset(st)) });
        return h("button", { type: "button", class: "area", "data-area": id, "aria-pressed": String(S6.areas.includes(id)), onclick: () => {
          const on = S6.areas.includes(id);
          if (on && S6.areas.length <= 1) return toast(t("لازم يبقى هدف واحد على الأقل.", "Keep at least one goal."));
          if (!on && S6.areas.length >= 6) return toast(t("ستة أهداف كافية للوحة وحدة. شيلي واحد حتى تضيفين غيره.", "Six goals fill a board. Remove one to add another."));
          S6.areas = on ? S6.areas.filter((x) => x !== id) : [...S6.areas, id];
          ar.replaceWith(ar = areas());
          draw();
        } }, im, h("span", {}, t(a, e)));
      }), h("button", { type: "button", class: "area moreb", "data-act": "all-goals", "aria-expanded": String(S6.all), onclick: () => {
        S6.all = !S6.all;
        ar.replaceWith(ar = areas());
      } }, S6.all ? t("أقل", "Fewer") : t(`كل الأهداف (${GOALS.length})`, `All goals (${GOALS.length})`)));
    };
    const styles2 = () => h("div", { class: "ids", role: "group", "aria-label": t("الستايل", "Style") }, STYLES.map((s) => h("button", { type: "button", class: "styl", "data-style": s.id, "aria-pressed": String(s.id === S6.style), onclick: () => {
      S6.style = s.id;
      sy.replaceWith(sy = styles2());
      draw();
    } }, h("img", { alt: "", src: styleThumb(s.id), width: "84", height: "119" }), h("span", {}, t(s.ar, s.en)))));
    let ar = areas(), sy = styles2();
    const sizes = () => h("div", {}, h("div", { class: "wrap", role: "group", "aria-label": t("القياس", "Size") }, [...PRESETS.map((p2) => [p2[0], t(p2[1], p2[2])]), ["custom", t("قياسك", "Custom")]].map(([id, n]) => h("button", { type: "button", class: "chip", "data-size": id, "aria-pressed": String(S6.size === id), onclick: () => {
      S6.size = id;
      sz.replaceWith(sz = sizes());
      draw();
    } }, n))), h("div", { class: "row" }, S6.size === "custom" ? [["w", t("العرض", "Width")], ["h", t("الارتفاع", "Height")]].map(([k2, l]) => h("label", { class: "nm2" }, h("span", {}, l + " " + t("سم", "cm")), h("input", { type: "number", min: "5", max: "200", value: String(S6[k2]), inputmode: "decimal", onchange: (e) => {
      S6[k2] = Math.min(200, Math.max(5, +e.target.value || S6[k2]));
      e.target.value = S6[k2];
      draw();
    } }))) : "", h("label", { class: "swl" }, h("input", { type: "checkbox", checked: S6.land, onchange: (e) => {
      S6.land = e.target.checked;
      draw();
    } }), h("span", {}, t("عرضي", "Landscape")))));
    let sz = sizes();
    const word3 = h("input", { type: "text", maxlength: "40", id: "word", dir: "auto", placeholder: t("مثلاً: سنة التخرّج", "e.g. my graduation year"), onchange: () => {
      S6.word = word3.value.trim();
      draw();
    } });
    word3.value = S6.word;
    const start = async (blank) => {
      const d = blank ? newDoc({ name: t("لوحة جديدة", "New board"), board: board(), areas: S6.areas, style: S6.style }) : make2();
      app.edit(d);
      if (blank) {
        app.ui.open = true;
        app.panel();
        chrome();
      }
      await app.save();
      S6.photos = [];
    };
    const plist = h("div", { class: "projs" }), pk = h("input", { type: "file", accept: ".zip,.vboard,application/zip", hidden: true, "data-act": "import-file", onchange: () => pk.files[0] && app.importProject(pk.files[0]) });
    const addPh = async () => {
      const i = h("input", { type: "file", multiple: true, accept: "image/jpeg,image/png,image/webp,image/heic,image/heif", "data-act": "home-file", class: "pickf", tabindex: "-1" });
      document.querySelectorAll(".pickf").forEach((e) => e.remove());
      document.body.append(i);
      i.onchange = async () => {
        const fl = [...i.files];
        i.remove();
        for (const f3 of fl.slice(0, 8)) {
          try {
            S6.photos.push(await importPhoto(f3));
          } catch (e) {
            toast(photoMsg(e, f3));
          }
        }
        pb.querySelector(".lb").textContent = t(`صوري (${S6.photos.length})`, `My photos (${S6.photos.length})`);
        draw();
      };
      i.click();
    }, pb = btn("image", S6.photos.length ? t(`صوري (${S6.photos.length})`, `My photos (${S6.photos.length})`) : t("أضيفي صورك", "Add my photos"), addPh, { act: "home-photos" });
    root.replaceChildren(h("div", { class: "st" }, h("section", { class: "show" }, h("header", { class: "top" }, h("h1", {}, t("لوحة أحلامي", "Vision Board Studio")), btn("text", L.lang === "ar" ? "English" : "العربية", () => setLang(L.lang === "ar" ? "en" : "ar"), { act: "lang", class: "lang" })), hold, h("button", { type: "button", class: "reroll", "data-act": "reroll", onclick: () => {
      S6.seed++;
      draw();
    } }, icon("magic"), t("ترتيب ثاني", "Another layout"))), h("section", { class: "pick" }, h("h2", {}, t("شنو حلمك بـ2027؟", "What is your 2027 dream?")), ar, h("h2", {}, t("أي ستايل يشبهك؟", "Which style is you?")), sy, h("h2", {}, t("القياس", "Size")), sz, h("div", { class: "row wd" }, h("label", { for: "word" }, t("عنوانك", "Your title")), word3, pb), h("div", { class: "go" }, h("button", { type: "button", class: "btn pri", "data-act": "start", onclick: () => start(false) }, t("افتحي لوحتي وعدّليها", "Open and edit my board")), h("button", { type: "button", class: "btn", "data-act": "blank", onclick: () => start(true) }, t("لوحة فارغة", "Empty board"))), h("div", { class: "mine" }, h("h2", {}, t("مشاريعي", "My projects")), plist, h("button", { type: "button", class: "lnk", "data-act": "import", onclick: () => pk.click() }, t("فتح ملف مشروع محفوظ", "Open a saved project file")), pk), h("footer", { class: "legal" }, L.lang === "ar" ? h("div", { class: "fld" }, h("span", { class: "fl" }, "صيغة المخاطبة"), h("div", { class: "chips", role: "group", "aria-label": "صيغة المخاطبة" }, [["f", "أنثى"], ["m", "ذكر"]].map(([g2, n]) => h("button", { type: "button", class: "chip", "data-act": "voice-" + g2, "aria-pressed": String(V.g === g2), onclick: () => {
      setVoice(g2);
      home();
    } }, n)))) : "", h("p", {}, t("بدون حساب. لوحاتك وصورك تبقى على هذا الجهاز، وتنحذف إذا مسحتي بيانات المتصفح. نزّلي نسخة من المشروع للاحتياط.", "No account. Your boards and photos stay on this device and are lost if you clear browser data. Download a project copy as a backup.")), h("p", {}, t(`رسوم وبطاقات من إنتاج SPACE EYE. الصور مولّدة بالذكاء الاصطناعي، والأشخاص بيها خياليين. نسخة 0.3.2، بناء ${BUILD}.`, `Drawings and cards by SPACE EYE. Pictures are AI-generated and the people in them are fictional. Version 0.3.2, build ${BUILD}.`)), h("div", { class: "row lg2" }, h("button", { type: "button", class: "lnk", "data-act": "credits", onclick: credits }, t("مصادر الصور والحقوق", "Picture sources and rights")), h("button", { type: "button", class: "lnk", "data-act": "privacy", onclick: privacy }, t("الخصوصية", "Privacy")))))));
    const projs = async () => {
      const L22 = (await all("projects")).sort((a, b2) => b2.updated - a.updated);
      plist.replaceChildren(...L22.length ? L22.map((p2) => h("div", { class: "proj" }, h("button", { type: "button", class: "pj", "data-project": p2.id, onclick: async () => {
        const q = await get("projects", p2.id);
        try {
          app.edit(sanitize(q.doc));
        } catch {
          toast(t("هذا المشروع ما انفتح.", "This project could not be opened."));
        }
      } }, p2.thumb ? h("img", { alt: "", src: p2.thumb }) : h("span", { class: "noth" }, icon("image")), h("b", { dir: "auto" }, p2.name), h("small", {}, new Intl.DateTimeFormat(L.lang === "ar" ? "ar-IQ-u-nu-latn" : "en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(p2.updated))), btn("trash", t("حذف المشروع: ", "Delete project: ") + p2.name, async () => {
        if (await ask(t("تحذفين المشروع؟", "Delete this project?"), t(`«${p2.name}» وصوره راح تنحذف من هذا الجهاز، وما ترجع.`, `"${p2.name}" and its photos will be removed from this device for good.`), t("حذف", "Delete"), true)) {
          await dropProject(p2.id, blobIds, PF.mine.map((m) => m.id));
          projs();
        }
      }, { show: false }))) : [h("p", { class: "hint" }, t("بعد ما تسوين أول لوحة تلكينها هنا.", "Your boards will appear here."))]);
    };
    projs();
    new ResizeObserver(() => {
      clearTimeout(app.hz);
      app.hz = setTimeout(() => hold.isConnected && hold.clientWidth && Math.abs((hold._w || 0) - hold.clientWidth) > 8 && (hold._w = hold.clientWidth, draw()), 120);
    }).observe(hold);
    hold._w = hold.clientWidth;
    draw();
    scrollTo(0, 0);
    if (L.lang === "ar" && !PF.voice && !document.querySelector(".voice")) askVoice();
  }
  async function thumb2() {
    const d = app.doc;
    try {
      const k2 = 190 / Math.max(d.board.w, d.board.h), c2 = mk(d.board.w * k2, d.board.h * k2);
      await drawBoard(c2.getContext("2d"), d, k2, {});
      (app.thumbs ||= {})[d.id] = c2.toDataURL("image/jpeg", 0.75);
      free(c2);
      await app.save();
    } catch (e) {
      console.warn("thumb", e);
    }
  }
  addEventListener("keydown", (e) => {
    if (!app.stage || !app.doc || document.querySelector(".veil") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const m = e.ctrlKey || e.metaKey, k2 = e.key.toLowerCase(), s = app.stage, n = s.sel.size;
    let hit = true;
    if (m && k2 === "z") e.shiftKey ? app.redo() : app.undo();
    else if (m && k2 === "y") app.redo();
    else if (m && k2 === "d") app.dup();
    else if (m && k2 === "g") n > 1 && app.group();
    else if (m && k2 === "a") s.select(app.doc.items.filter((i) => !i.lock).map((i) => i.id));
    else if (m && k2 === "s") app.save();
    else if ((k2 === "delete" || k2 === "backspace") && n) app.del();
    else if (k2 === "escape") {
      if (s.g) s.revert();
      else s.select([]);
    } else if (/^arrow/.test(k2) && n) {
      const d = e.shiftKey ? 1 : 0.1, x = k2 === "arrowleft" ? -d : k2 === "arrowright" ? d : 0, y = k2 === "arrowup" ? -d : k2 === "arrowdown" ? d : 0;
      app.each((i) => {
        if (!i.lock) {
          i.x += x;
          i.y += y;
        }
      });
    } else if ((k2 === "+" || k2 === "=" || k2 === "-") && n && !m) {
      s.begin("key");
      s.xform(k2 === "-" ? 1 / 1.06 : 1.06, 0, 0, 0);
      s.g = null;
      app.commit();
    } else if ((k2 === "[" || k2 === "]") && n) app.each((i) => {
      if (!i.lock) i.rot += k2 === "]" ? 5 : -5;
    });
    else if (k2 === "enter" && n && e.target.classList?.contains("it")) app.open("props", ["text", "card"].includes(s.selected()[0]?.type) ? "text" : "");
    else if (k2 === " " && e.target.dataset?.id) s.select([e.target.dataset.id]);
    else hit = false;
    if (hit) e.preventDefault();
  });
  addEventListener("paste", (e) => {
    if (!app.doc || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const f3 = [...e.clipboardData?.files || []];
    if (f3.length) {
      e.preventDefault();
      app.addFiles(f3);
    }
  });
  {
    const vv = self.visualViewport, fitVV = () => {
      const R2 = document.documentElement;
      if (!vv) return;
      const kb = innerHeight - vv.height > 140 && Math.abs(vv.scale - 1) < 0.05;
      R2.style.setProperty("--vh", vv.height + "px");
      R2.style.setProperty("--vt", (kb ? vv.offsetTop : 0) + "px");
      R2.classList.toggle("kb", kb && /INPUT|TEXTAREA/.test(document.activeElement?.tagName || ""));
    };
    vv?.addEventListener("resize", fitVV);
    vv?.addEventListener("scroll", fitVV);
    addEventListener("focusin", () => setTimeout(fitVV, 60));
    addEventListener("focusout", () => setTimeout(fitVV, 60));
    fitVV();
  }
  addEventListener("pagehide", () => app.sv && app.save());
  document.addEventListener("visibilitychange", () => document.hidden && app.sv && app.save());
  (async () => {
    await init();
    const p2 = await get("prefs", "prefs").catch(() => null);
    if (p2) Object.assign(PF, p2);
    V.g = PF.voice === "m" ? "m" : "f";
    L.lang = PF.lang === "en" ? "en" : "ar";
    document.documentElement.lang = L.lang;
    document.documentElement.dir = L.lang === "ar" ? "rtl" : "ltr";
    if (volatile) toast(t("متصفحك ما يسمح بالحفظ. نزّلي نسخة من المشروع قبل ما تطلعين.", "This browser blocks saving. Download a project copy before you leave."));
    warmDownloads();
    await home();
    if (location.hash === "#privacy") privacy();
    self.VBS = { ORDER, app, store: store_exports, compose, STYLES, ASSETS, PHRASES, GOALS, CATS, PLAN: plan_default, S: S6, ALL, ARTISTS: artists_data_default, ARTIST_ASSETS, FIGURES, matchArtist, asset, home, sanitize, search, members, build: BUILD, test: { fitText, cropped, outside, dpiOf, thumbURL, thumb: async (q) => {
      await app.fonts();
      return thumb(q);
    }, place, layout, render, stickerItem, phraseItem, exportImage, exportPDF, splitSheet, boardCanvas: async (d, k2) => {
      const c2 = mk(d.board.w * k2, d.board.h * k2);
      await drawBoard(c2.getContext("2d"), d, k2, {});
      return c2;
    } } };
    if ("serviceWorker" in navigator && self.VBS_SW && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {
    });
  })();
})();
