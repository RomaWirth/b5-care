/* ===== A. НАСТРОЙКИ: валюта и товары в одном месте ===== */
const CUR = " €";
const PRODUCTS = {
  baume: { name: "Cicaplast Baume B5+", price: 19 },
  serum: { name: "Cicaplast B5 Serum", price: 32 },
  gel: { name: "Cicaplast Gel Lavant B5+, 200 мл", price: 16 },
  spf: { name: "Anthelios UVMune 400 SPF 50+", price: 24 },
  routine: {
    name: "Комплект: сыворотка + бальзам + SPF 50+",
    parts: ["serum", "baume", "spf"],
    discount: 15,
  },
};

/* комплект: цена по отдельности суммируется, затем применяется скидка */
(() => {
  const r = PRODUCTS.routine;
  r.old = r.parts.reduce((sum, k) => sum + PRODUCTS[k].price, 0);
  r.price = Math.round(r.old * (1 - r.discount / 100));
})();
const fmt = (n) => n.toLocaleString("ru-RU") + CUR;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ===== B. ЗАГЛУШКА ФОТО: если файла нет, показываем img/placeholder.svg ===== */
function fixImg(img) {
  if (img.dataset.fixed) return;
  img.dataset.fixed = "1";
  img.src = "img/placeholder.svg";
}
$$("img[data-photo]").forEach((img) => {
  img.addEventListener("error", () => fixImg(img));
  if (img.complete && img.naturalWidth === 0) fixImg(img);
});

/* ===== C. ТОСТ: короткое уведомление внизу экрана ===== */
let tt;
function toast(msg) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.id = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove("show"), 2400);
}

/* ===== D. ЦЕНЫ: подставляем из PRODUCTS; у комплекта показываем старую цену и экономию ===== */
$$("[data-price-of]").forEach((el) => {
  const p = PRODUCTS[el.dataset.priceOf];
  el.firstChild.textContent = fmt(p.price);
  if (p.old) {
    const s = document.createElement("s");
    s.textContent = fmt(p.old);
    const v = document.createElement("span");
    v.className = "save";
    v.textContent = "Экономия " + fmt(p.old - p.price);
    el.append(s, v);
  }
});

/* ===== E. HERO: декоративные пузырьки за тюбиком ===== */
const stage = $("#stage");
if (stage) {
  /* пузырьки: случайный размер, позиция, скорость; отрицательная задержка, чтобы они сразу были в движении */
  for (let i = 0; i < 12; i++) {
    const b = document.createElement("span"),
      s = 8 + Math.random() * 22;
    b.className = "bub";
    b.style.cssText =
      "width:" +
      s +
      "px;height:" +
      s +
      "px;left:" +
      (8 + Math.random() * 84) +
      "%;" +
      "animation-duration:" +
      (7 + Math.random() * 8) +
      "s;animation-delay:-" +
      Math.random() * 12 +
      "s;" +
      "--dx:" +
      (Math.random() * 80 - 40) +
      "px";
    stage.prepend(b);
  }
}

/* ===== F. СЧЁТЧИКИ: цифры растут, когда блок виден ===== */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const to = +e.target.dataset.to,
        t0 = performance.now();
      const tick = (t) => {
        const k = Math.min((t - t0) / 1400, 1);
        e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
  { threshold: 0.6 },
);
$$("[data-to]").forEach((el) => io.observe(el));

/* ===== G. ВКЛАДКИ СОСТАВА ===== */
$$(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    $$(".tab").forEach((x) => x.setAttribute("aria-selected", x === t));
    $$(".panel").forEach((p, i) => p.classList.toggle("on", i === +t.dataset.p));
  }),
);

/* ===== H. СИТУАЦИИ: по клику на кнопку меняем текст в блоке ===== */
const SIT = {
  proc: [
    "После косметологических процедур",
    "Применяют после поверхностного пилинга, лазерного омоложения и удаления швов. Наносите на чистую сухую кожу два раза в день или по рекомендации врача.",
  ],
  dry: [
    "Сухая и раздражённая кожа",
    "Пантенол 5% удерживает влагу и успокаивает. Наносите на чистую сухую кожу лица и тела, избегая области вокруг глаз.",
  ],
  lips: [
    "Губы",
    "Бальзам подходит и для губ: нанесите тонким слоем в течение дня, когда они пересыхают.",
  ],
  family: [
    "Для всей семьи",
    "Средство подходит взрослым, детям и младенцам. Для маленьких детей лучше сначала проконсультироваться с педиатром.",
  ],
  wash: [
    "Очищение",
    "Гель Cicaplast Gel Lavant B5+ очищает кожу лица, тела, интимных зон и кожи головы. Его используют в том числе после процедур и после татуировки, а также в ежедневном уходе.",
  ],
};
const sitOut = $("#sitOut");
if (sitOut) {
  const show = (k) => {
    $$(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.s === k));
    sitOut.innerHTML = "";
    const h = document.createElement("h3"),
      p = document.createElement("p");
    h.textContent = SIT[k][0];
    p.textContent = SIT[k][1];
    sitOut.append(h, p);
    sitOut.classList.remove("swap");
    void sitOut.offsetWidth;
    sitOut.classList.add("swap");
  };
  $$(".chip").forEach((c) => c.addEventListener("click", () => show(c.dataset.s)));
  show("proc");
}

/* ===== I. ЗАКАЗ: товар берётся из ссылки order.html?p=serum ===== */
const form = $("#form");
if (form) {
  const product = $("#product"),
    qty = $("#qty");
  Object.entries(PRODUCTS).forEach(([id, p]) => product.add(new Option(p.name, id)));
  const wanted = new URLSearchParams(location.search).get("p");
  if (PRODUCTS[wanted]) {
    product.value = wanted;
    toast("Выбрано: " + PRODUCTS[wanted].name);
  }

  /* итоговая сумма */
  const recalc = () => {
    $("#total").textContent = fmt(PRODUCTS[product.value].price * Math.max(1, +qty.value || 1));
  };
  product.addEventListener("change", recalc);
  qty.addEventListener("input", recalc);
  recalc();

  /* проверка и экран «спасибо» (без сервера) */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#name").value.trim(),
      phone = $("#phone").value.trim();
    if (name.length < 2 || phone.replace(/\D/g, "").length < 9) {
      toast("Укажите имя и телефон");
      return;
    }
    const ok = $("#ok");
    ok.style.display = "block";
    ok.textContent =
      name +
      ", заявка принята: " +
      PRODUCTS[product.value].name +
      " × " +
      qty.value +
      ", сумма " +
      $("#total").textContent +
      ". Менеджер свяжется с вами.";
    form.reset();
    recalc();
    toast("Заявка отправлена");
  });
}

/* ===== J. ОБРАТНАЯ СВЯЗЬ: проверка полей и сообщение об отправке (без сервера) ===== */
const fb = $("#fbForm");
if (fb) {
  fb.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#fbName").value.trim(),
      contact = $("#fbContact").value.trim(),
      msg = $("#fbMsg").value.trim();
    if (name.length < 2) {
      toast("Укажите имя");
      return;
    }
    if (contact.length < 5) {
      toast("Укажите телефон или e-mail");
      return;
    }
    if (msg.length < 10) {
      toast("Напишите сообщение подлиннее");
      return;
    }
    if (!$("#fbAgree").checked) {
      toast("Нужно согласие на обработку данных");
      return;
    }
    const ok = $("#fbOk");
    ok.style.display = "block";
    ok.textContent =
      name +
      ", спасибо! Сообщение по теме «" +
      $("#fbTopic").selectedOptions[0].text +
      "» получено, мы ответим на " +
      contact +
      ".";
    fb.reset();
    toast("Сообщение отправлено");
  });
}

/* ===== K. БАРЬЕР КОЖИ: строим стену 12x5, часть кирпичей — «бреши»; кнопка заполняет их по очереди ===== */
const wall = $("#wall");
if (wall) {
  const total = 60,
    gaps = new Set();
  while (gaps.size < 16) gaps.add(Math.floor(Math.random() * total));
  let n = 0;
  for (let i = 0; i < total; i++) {
    const b = document.createElement("div");
    b.className = "brick" + (gaps.has(i) ? " gap" : "");
    if (gaps.has(i)) b.style.setProperty("--delay", n++ * 0.07 + "s");
    wall.appendChild(b);
  }
  const btn = $("#fixBtn"),
    state = $("#wallState");
  let fixed = false;
  btn.addEventListener("click", () => {
    fixed = !fixed;
    $$(".brick.gap", wall).forEach((b) => b.classList.toggle("fixed", fixed));
    btn.textContent = fixed ? "Сбросить" : "Нанести бальзам";
    state.textContent = fixed
      ? "Барьер восстановлен: пантенол и мадекассосид поддерживают его работу."
      : "Барьер ослаблен: кожа теряет влагу и реагирует на раздражители.";
  });
}
