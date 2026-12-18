(function () {
  // Never run inside someone else's frame (clickjacking protection).
  if (window.top !== window.self) { try { window.top.location = window.self.location; } catch (e) { document.documentElement.style.display = "none"; } return; }
  const CFG = window.JULESK_CONFIG;
  const PRODUCTS = window.JULESK_PRODUCTS;
  const money = (n) => "$" + Number(n).toFixed(2);
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Cart (saved in the browser) */
  const KEY = "julesk_cart_v1";
  let memCart = [];
  // Only known products, valid sizes, and whole quantities from 1 to 10 are kept.
  function clean(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((i) => i && typeof i.id === "string").map((i) => {
      const p = PRODUCTS.find((x) => x.id === i.id);
      if (!p) return null;
      const qty = Math.min(10, Math.max(1, Math.floor(Number(i.qty)) || 1));
      const size = p.sizes ? (p.sizes.includes(i.size) ? i.size : null) : null;
      return { id: p.id, size, qty };
    }).filter(Boolean);
  }
  const Cart = {
    get() {
      try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return clean(memCart); }
    },
    save(items) {
      memCart = items;
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
      updateCount();
    },
    add(id, size, qty) {
      const items = Cart.get();
      const hit = items.find((i) => i.id === id && i.size === size);
      if (hit) hit.qty += qty; else items.push({ id, size, qty });
      Cart.save(items);
    },
    setQty(index, qty) {
      const items = Cart.get();
      if (qty <= 0) items.splice(index, 1); else items[index].qty = qty;
      Cart.save(items);
    },
    lines() {
      return Cart.get().map((i, idx) => ({ ...i, idx, product: byId(i.id) })).filter((i) => i.product);
    },
    count() { return Cart.get().reduce((n, i) => n + i.qty, 0); },
    subtotal() { return Cart.lines().reduce((s, i) => s + i.product.price * i.qty, 0); },
    clear() { Cart.save([]); }
  };
  let shipState = (function () { try { return sessionStorage.getItem("julesk_state") || ""; } catch (e) { return ""; } })();
  const cartWeight = () => Cart.lines().reduce((w, l) => w + (l.product.weight || 1) * l.qty, 0);
  const shippingFor = () => (shipState && window.JULESK_SHIP ? window.JULESK_SHIP.surcharge(shipState, cartWeight()) : 0);
  const shipNote = (ship) => (!shipState ? "" : ship > 0 ? "We cover the first " + money(CFG.shippingCovered) + ". Shipping to your state adds " + money(ship) + "." : "Shipping is on us.");

  function updateCount() {
    document.querySelectorAll("[data-cart-count]").forEach((el) => (el.textContent = Cart.count()));
  }

  /* Shared layout */
  const page = document.body.dataset.page;
  const navLink = (href, label, key) => `<a href="${href}" class="${page === key ? "active" : ""}">${label}</a>`;

  const header = `
  <header class="site-header"><div class="wrap">
    <a class="logo" href="index.html" aria-label="JULESK home">
      <span class="logo-mark">J</span>
      <span><span class="logo-text">JULESK</span><span class="logo-sub">Luxury dog harness sets</span></span>
    </a>
    <nav class="nav">
      ${navLink("index.html#shop", "Shop", "home")}
      ${navLink("sizing.html", "Size guide", "sizing")}
      ${navLink("shipping.html", "Shipping", "shipping")}
      <a href="cart.html" class="cart-btn" aria-label="Cart">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>
        Cart <span class="cart-count" data-cart-count>0</span>
      </a>
    </nav>
  </div></header>`;

  const footer = `
  <footer class="site-footer"><div class="wrap">
    <div class="footer-grid">
      <div>
        <a class="logo" href="index.html"><span class="logo-mark">J</span><span class="logo-text">JULESK</span></a>
        <p class="blurb">Harness sets and toys picked and tested by Remi and Kali. Packed by hand in Florida.</p>
        <div class="pay-pills"><span>PayPal</span><span>Venmo</span><span>Cards</span></div>
      </div>
      <div><h4>Shop</h4><ul>
        <li><a href="index.html?c=everyday#shop">Everyday harness sets</a></li>
        <li><a href="index.html?c=tactical#shop">Tactical harness sets</a></li>
        <li><a href="index.html?c=toys#shop">Toys</a></li>
      </ul></div>
      <div><h4>Help</h4><ul>
        <li><a href="sizing.html">Size guide</a></li>
        <li><a href="shipping.html">Shipping &amp; returns</a></li>
        <li><a href="privacy.html">Privacy</a></li>
        <li><a href="mailto:${CFG.contactEmail}">${CFG.contactEmail}</a></li>
      </ul></div>
    </div>
    <div class="copyright">© ${new Date().getFullYear()} JULESK.STORE LLC. All rights reserved.</div>
  </div></footer>
  <div class="toast" id="toast"></div>`;

  document.body.insertAdjacentHTML("afterbegin", header);
  document.body.insertAdjacentHTML("beforeend", footer);
  updateCount();

  function toast(html) {
    const t = document.getElementById("toast");
    t.innerHTML = html;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 3200);
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-open-sizing]");
    if (t) { const d = document.getElementById("sizing"); if (d) d.open = true; }
  });

  /* ---------- Analytics (optional, only with consent) ---------- */
  function track(name, params) { if (window.gtag) window.gtag("event", name, params || {}); }
  const CONSENT_KEY = "julesk_consent";
  const getConsent = () => { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } };
  const setConsent = (v) => { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} };
  const browserSaysNo = navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  function startAnalytics() {
    if (!CFG.gaId || window.gtag || browserSaysNo) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", CFG.gaId, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CFG.gaId);
    document.head.appendChild(s);
  }
  if (CFG.gaId && !browserSaysNo) {
    const c = getConsent();
    if (c === "yes") startAnalytics();
    else if (c !== "no") {
      document.body.insertAdjacentHTML("beforeend", `
        <div class="consent" role="dialog" aria-label="Privacy choice">
          <p>We use Google Analytics to see which pages people visit so we can improve the shop. It only runs if you say yes. <a href="privacy.html">Privacy</a></p>
          <div class="consent-btns"><button class="btn ghost" data-consent="no">No thanks</button><button class="btn" data-consent="yes">Accept</button></div>
        </div>`);
      document.querySelector(".consent").addEventListener("click", (e) => {
        const v = e.target.getAttribute && e.target.getAttribute("data-consent");
        if (!v) return;
        setConsent(v);
        document.querySelector(".consent").remove();
        if (v === "yes") startAnalytics();
      });
    }
  }

  const catLabel = { everyday: "Everyday set", tactical: "Tactical set", toys: "Toy" };

  /* Home */
  if (page === "home") {
    const grid = document.getElementById("grid");
    const params = new URLSearchParams(location.search);
    let current = params.get("c") || "all";

    function render() {
      const list = current === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === current);
      grid.innerHTML = list.map((p) => `
        <a class="card" href="product.html?id=${p.id}">
          <div class="card-img">
            ${p.category === "tactical" ? '<span class="card-tag">Tactical</span>' : ""}
            <img src="${p.image}" alt="${esc(p.name)}" loading="lazy">
          </div>
          <h3>${esc(p.short)}</h3>
          <div class="sub">${catLabel[p.category]}</div>
          <div class="price">${money(p.price)}</div>
        </a>`).join("");
      document.querySelectorAll(".filter").forEach((b) => b.classList.toggle("active", b.dataset.c === current));
      document.getElementById("count").textContent = list.length + (list.length === 1 ? " item" : " items");
    }
    document.querySelectorAll(".filter").forEach((b) => b.addEventListener("click", () => { current = b.dataset.c; render(); }));
    render();

    const hero = ["blue-tide", "sunset-mosaic", "kalis-mega-chews"].map(byId);
    document.querySelectorAll("[data-hero]").forEach((el, i) => { el.src = hero[i].image; el.alt = hero[i].name; });
    const band = document.querySelector("[data-band]");
    if (band) { const b = byId("sunny-spot"); band.src = b.image; band.alt = b.name; }
  }

  /* Product */
  if (page === "product") {
    const p = byId(new URLSearchParams(location.search).get("id"));
    const root = document.getElementById("product");
    if (!p) {
      root.innerHTML = `<div class="empty"><h1>Product not found</h1><p>It may have sold out.</p><a class="btn" href="index.html#shop">Back to shop</a></div>`;
    } else {
      document.title = p.short + " | JULESK";
      let size = null, qty = 1;
      const isSet = p.category !== "toys";
      const sizeTable = window.JULESK_SIZE_GUIDE.filter((r) => !p.sizes || p.sizes.includes(r[0]))
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");

      root.innerHTML = `
        <div class="crumbs"><a href="index.html#shop">Shop</a> / ${esc(catLabel[p.category])}</div>
        <div class="product-layout">
          <div class="product-img"><div class="mainwrap"><img id="mainimg" src="${p.image}" alt="${esc(p.name)}">${(p.images&&p.images.length>1)?`<button type="button" class="gnav prev" aria-label="Previous photo">&#8249;</button><button type="button" class="gnav next" aria-label="Next photo">&#8250;</button><span class="gcount" id="gcount">1 / ${p.images.length}</span>`:""}</div>${(p.images&&p.images.length>1)?`<div class="thumbs">${p.images.map((s,k)=>`<button type="button" class="thumb${k===0?" on":""}" data-src="${s}" aria-label="Photo ${k+1}"><img src="${s}" alt=""></button>`).join("")}</div>`:""}</div>
          <div>
            <h1>${esc(p.name)}</h1>
            <div class="price-lg">${money(p.price)}</div>
            ${p.sizes ? `
              <div class="field-label">Size <a href="#sizing" data-open-sizing>Size guide</a></div>
              <div class="sizes">${p.sizes.map((s) => `<button class="size" data-size="${s}">${s}</button>`).join("")}</div>` : ""}
            <div class="buy-row">
              <div class="qty"><button data-q="-1" aria-label="Less">−</button><span id="qty">1</span><button data-q="1" aria-label="More">+</button></div>
              <button class="btn" id="add">Add to cart</button>
            </div>
            <div class="hint" id="hint"></div>
            <div class="desc">${p.description.map((d) => `<p>${esc(d)}</p>`).join("")}</div>
            ${isSet ? `<div class="included"><span>Harness</span><span>Matching leash</span><span>Poop bag holder</span></div>` : `<div class="included"></div>`}
            ${p.sizes ? `
            <details class="acc" id="sizing"><summary>Sizing guide</summary><div class="acc-body">
              <p>Use a soft measuring tape. Measure the neck where the collar sits and the chest at the widest part of the rib cage, just behind the front legs. You should fit two fingers between the tape and your dog.</p>
              <table class="size-table"><tr><th>Size</th><th>Neck</th><th>Chest</th><th>Weight</th><th>Breeds</th></tr>${sizeTable}</table>
              <p>Between sizes? Size up. The adjustable straps dial in the fit.</p>
            </div></details>` : ""}
            <details class="acc"><summary>Shipping &amp; returns</summary><div class="acc-body">
              Shipping is on us up to $9.99. If your address costs more to reach, you cover the difference, shown in your cart before you pay. Ships within 3 business days by ground. Questions? <a href="mailto:${CFG.contactEmail}">${CFG.contactEmail}</a>
            </div></details>
          </div>
        </div>`;

      root.querySelectorAll(".size").forEach((b) => b.addEventListener("click", () => {
        size = b.dataset.size;
        root.querySelectorAll(".size").forEach((x) => x.classList.toggle("active", x === b));
        document.getElementById("hint").textContent = "";
      }));
      root.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => {
        qty = Math.max(1, Math.min(20, qty + Number(b.dataset.q)));
        document.getElementById("qty").textContent = qty;
      }));
      document.getElementById("add").addEventListener("click", () => {
        if (p.sizes && !size) { document.getElementById("hint").textContent = "Pick a size first."; return; }
        Cart.add(p.id, size, qty);
        track("add_to_cart", { currency: CFG.currency, value: p.price * qty, items: [{ item_id: p.id, item_name: p.name, price: p.price, quantity: qty, item_variant: size || "" }] });
        toast(`Added to cart <a href="cart.html">View cart</a>`);
      });
      track("view_item", { currency: CFG.currency, value: p.price, items: [{ item_id: p.id, item_name: p.name, price: p.price }] });
    }
  }

  /* Cart + PayPal / Venmo checkout */
  if (page === "cart") {
    const root = document.getElementById("cart");
    let sdkLoaded = false;

    function render() {
      const lines = Cart.lines();
      if (!lines.length) {
        root.innerHTML = `<div class="empty"><p>Your cart is empty.</p><a class="btn" href="index.html#shop">Shop harness sets</a></div>`;
        return;
      }
      const sub = Cart.subtotal();
      const ship = shippingFor();
      const left = CFG.freeShippingOver ? CFG.freeShippingOver - sub : 0;
      root.innerHTML = `
        <div class="cart-layout">
          <div class="cart-items">${lines.map((l) => { const i = l.idx; return `
            <div class="cart-item">
              <a href="product.html?id=${l.id}"><img src="${l.product.image}" alt="${esc(l.product.name)}"></a>
              <div><h3>${esc(l.product.short)}</h3><div class="meta">${l.size ? "Size " + l.size + " · " : ""}${money(l.product.price)} each</div></div>
              <div class="right">
                <div class="qty"><button data-i="${i}" data-d="-1">−</button><span>${l.qty}</span><button data-i="${i}" data-d="1">+</button></div>
                <button class="remove" data-rm="${i}">Remove</button>
              </div>
            </div>`; }).join("")}
          </div>
          <aside class="summary">
            <h2>Order summary</h2>
            <div class="sum-row"><span>Subtotal</span><span>${money(sub)}</span></div>
            <div class="state-pick"><label for="ship-state">Ship to</label><select id="ship-state"><option value="">Choose state</option>${window.JULESK_SHIP.options(shipState)}</select></div>
            <div class="sum-row"><span>Shipping</span><span>${!shipState ? "Choose state" : ship ? money(ship) : "Free"}</span></div>
            <div class="sum-row total"><span>Total</span><span>${money(sub + ship)}</span></div>
            ${left > 0 ? `<div class="ship-note">Add ${money(left)} more for free shipping.</div>` : `<div class="ship-note">${shipNote(ship)}</div>`}
            <div id="paypal-buttons"></div>
            <div class="pay-note">Pay with PayPal, Venmo, or any debit or credit card. No account needed for cards.</div>
          </aside>
        </div>`;

      root.querySelectorAll("[data-d]").forEach((b) => b.addEventListener("click", () => {
        const items = Cart.get();
        Cart.setQty(+b.dataset.i, items[+b.dataset.i].qty + Number(b.dataset.d));
        render();
      }));
      root.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { Cart.setQty(+b.dataset.rm, 0); render(); }));
      root.querySelector("#ship-state").addEventListener("change", (e) => {
        shipState = e.target.value;
        try { sessionStorage.setItem("julesk_state", shipState); } catch (err) {}
        render();
      });
      if (shipState) mountPayPal();
      else document.getElementById("paypal-buttons").innerHTML = '<div class="pay-note">Choose the state you are shipping to and checkout appears here.</div>';
    }

    function buildOrder() {
      const lines = Cart.lines();
      const sub = Cart.subtotal();
      const ship = shippingFor();
      return {
        intent: "CAPTURE",
        purchase_units: [{
          description: "JULESK order",
          amount: {
            currency_code: CFG.currency,
            value: (sub + ship).toFixed(2),
            breakdown: {
              item_total: { currency_code: CFG.currency, value: sub.toFixed(2) },
              shipping: { currency_code: CFG.currency, value: ship.toFixed(2) }
            }
          },
          items: lines.map((l) => ({
            name: (l.product.short + (l.size ? " (" + l.size + ")" : "")).slice(0, 127),
            sku: (l.id + (l.size ? "-" + l.size : "")).slice(0, 127),
            unit_amount: { currency_code: CFG.currency, value: l.product.price.toFixed(2) },
            quantity: String(l.qty),
            category: "PHYSICAL_GOODS"
          }))
        }],
        application_context: { shipping_preference: "GET_FROM_FILE", brand_name: "JULESK" }
      };
    }

    function mountPayPal() {
      const target = document.getElementById("paypal-buttons");
      if (!target) return;
      const draw = () => {
        if (!window.paypal) { target.innerHTML = `<div class="pay-note">Checkout could not load. Refresh the page or email ${CFG.contactEmail}.</div>`; return; }
        window.paypal.Buttons({
          style: { layout: "vertical", shape: "pill", color: "gold", label: "pay", height: 48 },
          onShippingAddressChange: (data, actions) => {
            const a = data.shippingAddress || {};
            if (a.countryCode && a.countryCode !== "US") return actions.reject();
            if (a.state && window.JULESK_SHIP.surcharge(a.state, cartWeight()) > shippingFor() + 0.001) return actions.reject();
          },
          createOrder: (data, actions) => {
            track("begin_checkout", { currency: CFG.currency, value: Cart.subtotal() });
            return actions.order.create(buildOrder());
          },
          onApprove: (data, actions) => actions.order.capture().then((details) => {
            const total = buildOrder().purchase_units[0].amount.value;
            track("purchase", { transaction_id: details.id, currency: CFG.currency, value: Number(total) });
            try { sessionStorage.setItem("julesk_last_order", JSON.stringify({ id: details.id, name: details.payer && details.payer.name ? details.payer.name.given_name : "" })); } catch (e) {}
            Cart.clear();
            location.href = "thanks.html";
          }),
          onError: () => toast("Payment didn't go through. Please try again.")
        }).render("#paypal-buttons");
      };
      if (sdkLoaded) return draw();
      const s = document.createElement("script");
      s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(CFG.paypalClientId)}&currency=${CFG.currency}&enable-funding=venmo&components=buttons`;
      s.onload = () => { sdkLoaded = true; draw(); };
      s.onerror = draw;
      document.head.appendChild(s);
    }

    render();
  }

  /* Thank you */
  if (page === "thanks") {
    let o = null;
    try { o = JSON.parse(sessionStorage.getItem("julesk_last_order")); } catch (e) {}
    if (o) {
      document.getElementById("thanks-name").textContent = o.name ? `Thank you, ${o.name}.` : "Thank you.";
      document.getElementById("thanks-id").textContent = "Order reference: " + o.id;
    }
  }
})();

/* YouTube card: loads the player only after a click */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.yt-play');if(!b)return;var box=b.closest('[data-yt]');if(!box)return;var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(box.getAttribute('data-yt'))+'&autoplay=1&rel=0&playsinline=1';f.title='Remi and Kali on YouTube';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.setAttribute('allowfullscreen','');f.loading='lazy';box.replaceChildren(f);});

/* Product photo gallery */
(function(){function show(k){var th=document.querySelectorAll(".thumb");if(!th.length)return;var n=th.length;k=(k+n)%n;var m=document.getElementById("mainimg");m.src=th[k].getAttribute("data-src");th.forEach(function(x,i){x.classList.toggle("on",i===k);});var c=document.getElementById("gcount");if(c)c.textContent=(k+1)+" / "+n;}function cur(){var th=[].slice.call(document.querySelectorAll(".thumb"));for(var i=0;i<th.length;i++){if(th[i].classList.contains("on"))return i;}return 0;}document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest(".thumb");if(t){show([].indexOf.call(document.querySelectorAll(".thumb"),t));return;}var b=e.target.closest&&e.target.closest(".gnav");if(b){show(cur()+(b.classList.contains("next")?1:-1));}});var sx=null;document.addEventListener("touchstart",function(e){if(e.target.closest&&e.target.closest(".mainwrap"))sx=e.touches[0].clientX;},{passive:true});document.addEventListener("touchend",function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>40)show(cur()+(dx<0?1:-1));},{passive:true});})();
