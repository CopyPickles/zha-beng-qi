(() => {
  "use strict";

  const POOL = [
    "乐", "麻", "裂", "痞", "霆", "绷", "咪", "塞", "蛋", "猪",
    "炸", "阴", "刚", "大", "蒸", "尿", "闹", "鬼", "嫩", "臭",
    "舒", "爽", "神", "狗", "雷", "碎", "龙", "叫", "卡", "我",
  ];

  const FORMATS = [
    { tag: "AB", slots: [0, 1], build: (a) => a[0] + a[1] },
    { tag: "ABC", slots: [0, 1, 2], build: (a) => a[0] + a[1] + a[2] },
    {
      tag: "ABCCD",
      slots: [0, 1, 2, 3],
      build: (a) => a[0] + a[1] + a[2] + a[2] + a[3],
    },
    {
      tag: "AB是个啥CD",
      slots: [0, 1, 2, 3],
      build: (a) => `${a[0]}${a[1]}是个啥${a[2]}${a[3]}`,
    },
    {
      tag: "AB也是CD了",
      slots: [0, 1, 2, 3],
      build: (a) => `${a[0]}${a[1]}也是${a[2]}${a[3]}了`,
    },
  ];

  const els = {
    pickView: document.getElementById("pickView"),
    resultView: document.getElementById("resultView"),
    chars: document.getElementById("chars"),
    formats: document.getElementById("formats"),
    reroll: document.getElementById("rerollBtn"),
    crazy: document.getElementById("crazyBtn"),
    resultTag: document.getElementById("resultTag"),
    resultChars: document.getElementById("resultChars"),
    resultText: document.getElementById("resultText"),
    copy: document.getElementById("copyBtn"),
    share: document.getElementById("shareBtn"),
    back: document.getElementById("backBtn"),
    again: document.getElementById("againBtn"),
    toast: document.getElementById("toast"),
  };

  const rand = (n) => Math.floor(Math.random() * n);
  const randomChar = () => POOL[rand(POOL.length)];

  function sample(n) {
    const pool = POOL.slice();
    const out = [];
    while (out.length < n && pool.length) {
      out.push(pool.splice(rand(pool.length), 1)[0]);
    }
    return out;
  }

  const state = {
    chars: [],
    result: "",
    rolling: false,
    crazyToken: 0,
    toastTimer: 0,
  };

  for (let i = 0; i < 4; i++) {
    const tile = document.createElement("div");
    tile.className = "char";
    tile.textContent = "…";
    els.chars.appendChild(tile);
  }
  const tiles = Array.from(els.chars.children);

  function paintTiles(chars, stagger) {
    tiles.forEach((tile, i) => {
      tile.textContent = chars[i];
      tile.classList.remove("pop");
      if (stagger) {
        void tile.offsetWidth;
        tile.style.animationDelay = `${i * 60}ms`;
        tile.classList.add("pop");
      }
    });
    window.setTimeout(() => {
      tiles.forEach((tile) => {
        tile.style.animationDelay = "";
      });
    }, 700);
  }

  function renderFormats(chars) {
    els.formats.innerHTML = "";
    FORMATS.forEach((format) => {
      const preview = format.build(chars);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fmt";

      const tag = document.createElement("span");
      tag.className = "fmt-tag";
      tag.textContent = format.tag;

      const text = document.createElement("span");
      text.className = "fmt-preview";
      if (preview.length >= 6) text.classList.add("small");
      text.textContent = preview;

      btn.append(tag, text);
      btn.addEventListener("click", () => {
        if (state.rolling) return;
        if (navigator.vibrate) navigator.vibrate(8);
        showResult(format.build(state.chars), format.tag);
      });
      els.formats.appendChild(btn);
    });
  }

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("show");
    }, 1800);
  }

  function legacyCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  async function copyText(text, silent) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (err) {
      ok = false;
    }
    if (!ok) ok = legacyCopy(text);
    if (ok && silent) toast("已复制，去粘贴吧");
    return ok;
  }

  function reveal(text) {
    els.resultText.textContent = text;
    els.resultText.classList.toggle("long", text.length > 56);
    els.resultText.classList.remove("reveal");
    void els.resultText.offsetWidth;
    els.resultText.classList.add("reveal");
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function copyHint(text) {
    copyText(text, true).then((ok) => {
      if (!ok) toast("未自动复制，点「复制文案」");
    });
  }

  function showResult(text, tag) {
    state.crazyToken += 1;
    state.result = text;
    els.resultTag.textContent = tag;
    els.resultChars.textContent = state.chars.join(" ");
    els.pickView.hidden = true;
    els.resultView.hidden = false;
    els.resultText.classList.remove("scramble");
    reveal(text);
    scrollTop();
    copyHint(text);
  }

  function crazyPhrase() {
    let text = randomChar();
    for (let step = 0; step < 18 && text.length < 96; step += 1) {
      const chars = sample(4);
      const format = FORMATS[rand(FORMATS.length)];
      const slot = format.slots[rand(format.slots.length)];
      chars[slot] = text;
      text = format.build(chars);
    }
    return text;
  }

  function showCrazy() {
    const final = crazyPhrase();
    const token = state.crazyToken + 1;
    state.crazyToken = token;
    state.result = final;

    els.resultTag.textContent = "疯狂模式";
    els.resultChars.textContent = "";
    els.pickView.hidden = true;
    els.resultView.hidden = false;
    els.resultText.classList.remove("long", "reveal");
    scrollTop();
    copyHint(final);

    const scrambleLen = Math.min(90, Math.max(18, final.length));
    let frame = 0;
    const tick = () => {
      if (token !== state.crazyToken) return;
      const len = Math.min(scrambleLen, 18 + frame * 9);
      let out = "";
      for (let i = 0; i < len; i += 1) out += randomChar();
      els.resultText.textContent = out;
      els.resultText.classList.add("scramble");
      frame += 1;
    };
    tick();
    const timer = window.setInterval(tick, 60);
    window.setTimeout(() => {
      window.clearInterval(timer);
      if (token !== state.crazyToken) return;
      els.resultText.classList.remove("scramble");
      reveal(final);
    }, 520);
  }

  function showPick() {
    state.crazyToken += 1;
    els.resultView.hidden = true;
    els.pickView.hidden = false;
    els.resultText.classList.remove("scramble");
    scrollTop();
  }

  function reroll(done) {
    if (state.rolling) return;
    state.rolling = true;
    els.formats.classList.add("is-busy");

    const next = sample(4);
    const spins = tiles.map((tile) =>
      window.setInterval(() => {
        tile.textContent = randomChar();
      }, 50)
    );

    tiles.forEach((tile, i) => {
      window.setTimeout(() => {
        window.clearInterval(spins[i]);
        tile.textContent = next[i];
        tile.classList.remove("pop");
        void tile.offsetWidth;
        tile.classList.add("pop");
      }, 220 + i * 70);
    });

    window.setTimeout(() => {
      state.chars = next;
      renderFormats(next);
      els.formats.classList.remove("is-busy");
      state.rolling = false;
      if (typeof done === "function") done();
    }, 220 + 3 * 70 + 260);
  }

  els.reroll.addEventListener("click", () => reroll());

  els.crazy.addEventListener("click", () => {
    if (navigator.vibrate) navigator.vibrate([10, 30, 10]);
    showCrazy();
  });

  els.copy.addEventListener("click", async () => {
    const ok = await copyText(state.result, false);
    toast(ok ? "已复制，去粘贴吧" : "复制失败，请长按文案手动复制");
  });

  els.share.addEventListener("click", async () => {
    try {
      await navigator.share({ text: state.result });
    } catch (err) {
      if (err && err.name === "AbortError") return;
      const ok = await copyText(state.result, false);
      toast(ok ? "已复制，去分享吧" : "分享不可用");
    }
  });

  els.back.addEventListener("click", showPick);

  els.again.addEventListener("click", () => {
    showPick();
    reroll();
  });

  els.share.hidden = typeof navigator.share !== "function";

  state.chars = sample(4);
  paintTiles(state.chars, true);
  renderFormats(state.chars);
})();
