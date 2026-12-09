// 1. TELEGRAM BOT SOZLAMALARI (O'zingiznikini yozing)
const CONFIG = {
  BOT_TOKEN: "BU_YERGA_BOT_TOKEN_YOZING", // @BotFather dan olinadi
  CHAT_ID: "BU_YERGA_CHAT_ID_YOZING",     // @userinfobot dan olinadi
  FALLBACK_TELEGRAM: "https://t.me/username" // Token kiritilmagan bo'lsa zaxira havola
};

// 2. ATIRGUL NAVLARI VA NARXLARI
const PRODUCTS = [
  {
    id: 1,
    category: "kochat",
    name: "Black Magic (Ko‘chat)",
    meta: "Chayno-gibrid • Tuvakda (ZKS) • 2 yillik",
    desc: "To‘q qizil baxmal rangli, yirik gulli nav. Issiq va sovuqqa chidamli, ildizi baquvvat.",
    price: 25000,
    unit: "1 dona",
    minQty: 1,
    image: "images/black-magic.jpg"
  },
  {
    id: 2,
    category: "kochat",
    name: "Red Eden — Chirmashuvchi",
    meta: "Pletistaya • Ochiq/yopiq ildiz • Baland o‘suvchi",
    desc: "Devor, darvoza va arkalar uchun ideal chirmashuvchi atirgul ko‘chati. Yoz bo‘yi gullaydi.",
    price: 30000,
    unit: "1 dona",
    minQty: 1,
    image: "images/red-eden.jpg"
  },
  {
    id: 3,
    category: "kochat",
    name: "Jumilia (Oq-pushti ko‘chat)",
    meta: "Chayno-gibrid • Payvandlangan",
    desc: "Chetlari pushti hoshiyali nafis nav. Bog‘ va hovli bezagi hamda kesish uchun juda mos.",
    price: 25000,
    unit: "1 dona",
    minQty: 1,
    image: "images/jumilia.jpg"
  },
  {
    id: 4,
    category: "kesma",
    name: "Red Naomi — Kesma atirgul",
    meta: "Oldindan zakazga • Bo‘yi 70–80 sm • Min: 15 dona",
    desc: "Buyurtmangizga qarab bog‘dan yangi uziladi. Suvda 10–14 kungacha so‘limay turadi.",
    price: 10000,
    unit: "1 dona",
    minQty: 15,
    image: "images/red-naomi.jpg"
  },
  {
    id: 5,
    category: "kesma",
    name: "Avalanche Oq — Kesma atirgul",
    meta: "Oldindan zakazga • Bo‘yi 60–70 sm • Min: 20 dona",
    desc: "To‘y, tadbir va guldastalar uchun yirik g‘unchali oq atirgul. 1 kun oldin zakaz qilinadi.",
    price: 9000,
    unit: "1 dona",
    minQty: 20,
    image: "images/avalanche.jpg"
  }
];

let cart = {};
let currentFilter = "all";

function formatSum(num) {
  return num.toLocaleString("uz-UZ") + " so‘m";
}

function renderProducts() {
  const container = document.getElementById("product-list");
  const filtered = currentFilter === "all"
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === currentFilter);

  container.innerHTML = filtered.map(p => {
    const qty = cart[p.id] || 0;
    const tagClass = p.category === "kochat" ? "tag-kochat" : "tag-kesma";
    const tagText = p.category === "kochat" ? "🌱 Ko‘chat" : "🌹 Zakazga kesma";

    return `
      <div class="card">
        <div class="card-img-wrap">
          <span class="card-tag ${tagClass}">${tagText}</span>
          <img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'; this.parentElement.innerHTML += '<span style=font-size:3rem>🌹</span>'" />
        </div>
        <div class="card-body">
          <h3 class="card-title">${p.name}</h3>
          <div class="card-meta">${p.meta}</div>
          <p class="card-desc">${p.desc}</p>
          <div class="card-footer">
            <div class="price">${formatSum(p.price)} <small>/ ${p.unit}</small></div>
            ${qty === 0
              ? `<button class="btn btn-primary" onclick="changeQty(${p.id}, ${p.minQty})">+ Tanlash</button>`
              : `<div class="qty-controls">
                  <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
                  <strong>${qty}</strong>
                  <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
                </div>`
            }
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function filterProducts(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderProducts();
}

function changeQty(id, delta) {
  const product = PRODUCTS.find(p => p.id === id);
  const current = cart[id] || 0;
  let next = current + delta;

  if (delta < 0 && next < product.minQty) {
    delete cart[id];
  } else {
    cart[id] = Math.max(product.minQty, next);
  }

  renderProducts();
  updateCartUI();
}

function updateCartUI() {
  let totalCount = 0;
  let totalSum = 0;

  for (const [id, qty] of Object.entries(cart)) {
    const p = PRODUCTS.find(item => item.id == id);
    if (p) {
      totalCount += qty;
      totalSum += p.price * qty;
    }
  }

  const bar = document.getElementById("floating-cart");
  if (totalCount > 0) {
    bar.classList.remove("hidden");
    document.getElementById("cart-count").textContent = totalCount;
    document.getElementById("cart-total-bar").textContent = formatSum(totalSum) + " →";
  } else {
    bar.classList.add("hidden");
  }
}

function openCart() {
  const itemsEl = document.getElementById("cart-items");
  let totalSum = 0;
  let html = "";

  for (const [id, qty] of Object.entries(cart)) {
    const p = PRODUCTS.find(item => item.id == id);
    if (p) {
      const sub = p.price * qty;
      totalSum += sub;
      html += `
        <div class="cart-item-row">
          <div>
            <strong>${p.name}</strong><br>
            <small>${qty} dona × ${formatSum(p.price)}</small>
          </div>
          <strong>${formatSum(sub)}</strong>
        </div>
      `;
    }
  }

  itemsEl.innerHTML = html;
  document.getElementById("modal-total").textContent = formatSum(totalSum);
  document.getElementById("cart-modal").classList.remove("hidden");
}

function closeCart() {
  document.getElementById("cart-modal").classList.add("hidden");
}

async function submitOrder(e) {
  e.preventDefault();
  const btn = document.getElementById("submit-btn");
  btn.disabled = true;
  btn.textContent = "Yuborilmoqda...";

  const name = document.getElementById("cust-name").value.trim();
  const phone = document.getElementById("cust-phone").value.trim();
  const delivery = document.getElementById("cust-delivery").value;
  const address = document.getElementById("cust-address").value.trim() || "Ko‘rsatilmagan";

  let orderLines = "";
  let totalSum = 0;

  for (const [id, qty] of Object.entries(cart)) {
    const p = PRODUCTS.find(item => item.id == id);
    if (p) {
      const sub = p.price * qty;
      totalSum += sub;
      orderLines += `• ${p.name}: ${qty} dona = ${formatSum(sub)}\n`;
    }
  }

  const text = `🌹 YANGI BUYURTMA!\n\n` +
               `👤 Mijoz: ${name}\n` +
               `📞 Tel: ${phone}\n` +
               `🚚 Usul: ${delivery}\n` +
               `📍 Manzil/Izoh: ${address}\n\n` +
               `🛒 Tanlangan gullar:\n${orderLines}\n` +
               `💰 JAMI: ${formatSum(totalSum)}`;

  if (CONFIG.BOT_TOKEN === "BU_YERGA_BOT_TOKEN_YOZING") {
    window.open(`${CONFIG.FALLBACK_TELEGRAM}?text=${encodeURIComponent(text)}`, "_blank");
    btn.disabled = false;
    btn.textContent = "Telegram orqali buyurtma yuborish";
    return;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${CONFIG.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CONFIG.CHAT_ID,
        text: text
      })
    });

    if (res.ok) {
      alert("Buyurtmangiz qabul qilindi! Tez orada siz bilan bog‘lanamiz.");
      cart = {};
      renderProducts();
      updateCartUI();
      closeCart();
      document.getElementById("order-form").reset();
    } else {
      alert("Xatolik yuz berdi. Bot token yoki Chat ID ni tekshiring.");
    }
  } catch (err) {
    alert("Internet aloqasini tekshiring.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Telegram orqali buyurtma yuborish";
  }
}

renderProducts();
