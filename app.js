// 1. TELEGRAM BOT SOZLAMALARI
const CONFIG = {
  BOT_TOKEN: "BU_YERGA_BOT_TOKEN_YOZING", // @BotFather dan olinadi
  CHAT_ID: "BU_YERGA_CHAT_ID_YOZING",     // @userinfobot dan olinadi
  FALLBACK_TELEGRAM: "https://t.me/username"
};

// 2. KO'K ATIRGUL URUG'LARI KATALOGI (Narx va dona sonini o'zingizga moslang)
const PRODUCTS = [
  {
    id: 1,
    category: "paket",
    name: "Royal Blue (Qirollik ko‘k atirguli)",
    meta: "1 paket = 15 dona urug‘ • Tuvak va ochiq maydon uchun",
    desc: "To‘q ko‘k tusli yirik gulli nav urug‘lari. Uy sharoitida tuvakda ham, bog‘da ham o‘stirish mumkin.",
    price: 35000,
    unit: "15 dona",
    minQty: 1,
    image: "images/royal-blue.jpg"
  },
  {
    id: 2,
    category: "paket",
    name: "Blue Moon (Moviy-binafsha atirgul)",
    meta: "1 paket = 15 dona urug‘ • Xushbo‘y hidli",
    desc: "Nozik moviy-binafsha rangli va kuchli yoqimli hidga ega mashhur nav urug‘lari.",
    price: 35000,
    unit: "15 dona",
    minQty: 1,
    image: "images/blue-moon.jpg"
  },
  {
    id: 3,
    category: "paket",
    name: "Midnight Blue (Tungi ko‘k atirgul)",
    meta: "1 paket = 20 dona urug‘ • Butasimon",
    desc: "To‘q binafsha-ko‘k tusli, ko‘p g‘uncha tuguvchi chidamli butasimon atirgul urug‘lari.",
    price: 40000,
    unit: "20 dona",
    minQty: 1,
    image: "images/midnight-blue.jpg"
  },
  {
    id: 4,
    category: "toplam",
    name: "Mix To‘plam (3 xil ko‘k-moviy nav)",
    meta: "1 to‘plam = 45 dona urug‘ • Tejamkor",
    desc: "Royal Blue, Blue Moon va Midnight Blue navlaridan 15 donadan jami 45 ta urug‘ va ekish qo‘llanmasi.",
    price: 85000,
    unit: "45 dona",
    minQty: 1,
    image: "images/blue-mix.jpg"
  },
  {
    id: 5,
    category: "toplam",
    name: "Bog‘bon To‘plami (100 dona urug‘)",
    meta: "1 to‘plam = 100 dona urug‘ • Ulgurji narx",
    desc: "Ko‘chat yetishtiruvchilar va katta bog‘ egalari uchun saralangan 100 dona ko‘k atirgul urug‘i.",
    price: 150000,
    unit: "100 dona",
    minQty: 1,
    image: "images/blue-bulk.jpg"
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
    const tagClass = p.category === "paket" ? "tag-paket" : "tag-toplam";
    const tagText = p.category === "paket" ? "🌱 Urug‘ paketi" : "🎁 Katta to‘plam";

    return `
      <div class="card">
        <div class="card-img-wrap">
          <span class="card-tag ${tagClass}">${tagText}</span>
          <img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'; this.parentElement.innerHTML += '<span style=font-size:3rem>💙</span>'" />
        </div>
        <div class="card-body">
          <h3 class="card-title">${p.name}</h3>
          <div class="card-meta">${p.meta}</div>
          <p class="card-desc">${p.desc}</p>
          <div class="card-footer">
            <div class="price">${formatSum(p.price)} <small>/ ${p.unit}</small></div>
            ${qty === 0
              ? `<button class="btn btn-primary" onclick="changeQty(${p.id}, 1)">+ Tanlash</button>`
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
  const current = cart[id] || 0;
  const next = current + delta;

  if (next <= 0) {
    delete cart[id];
  } else {
    cart[id] = next;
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
            <small>${qty} paket × ${formatSum(p.price)}</small>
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
  const address = document.getElementById("cust-address").value.trim();

  let orderLines = "";
  let totalSum = 0;

  for (const [id, qty] of Object.entries(cart)) {
    const p = PRODUCTS.find(item => item.id == id);
    if (p) {
      const sub = p.price * qty;
      totalSum += sub;
      orderLines += `• ${p.name}: ${qty} ta = ${formatSum(sub)}\n`;
    }
  }

  const text = `💙 YANGI BUYURTMA (Ko‘k atirgul urug‘i)!\n\n` +
               `👤 Mijoz: ${name}\n` +
               `📞 Tel: ${phone}\n` +
               `📦 Yetkazish: ${delivery}\n` +
               `📍 Manzil: ${address}\n\n` +
               `🛒 Buyurtma:\n${orderLines}\n` +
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
      alert("Buyurtmangiz qabul qilindi! Tez orada pochta/yetkazish bo‘yicha aloqaga chiqamiz.");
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
