// ==========================================
// SOZLAMALAR: O'z ma'lumotlaringizni kiriting
// ==========================================
const BOT_TOKEN = "SIZNING_BOT_TOKENINGIZ"; // @BotFather dan olingan token
const ADMIN_CHAT_ID = "SIZNING_CHAT_ID_RAQAMINGIZ"; // Buyurtmalar boradigan Telegram ID yoki kanal ID (-100...)

// Telegram Mini App obyektini tekshirish
const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
let telegramUserInfo = "Oddiy veb-brauzer orqali";

if (tg) {
    tg.ready();
    tg.expand(); // Telegram ichida to'liq ekranga ochish

    if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
        const user = tg.initDataUnsafe.user;
        const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
        const username = user.username ? `@${user.username}` : "Username yo'q";
        telegramUserInfo = `${fullName} (${username} | ID: ${user.id})`;

        // Mijoz ismini avtomatik to'ldirish
        const nameInput = document.getElementById("customer-name");
        if (nameInput && !nameInput.value) {
            nameInput.value = fullName;
        }
    }
}

// Tanlangan paket va miqdor holati
let selectedPackageName = "Boshlang'ich (20 dona urug')";
let selectedPackagePrice = 45000;
let quantity = 1;

const packageCards = document.querySelectorAll(".package-card");
const qtyMinusBtn = document.getElementById("qty-minus");
const qtyPlusBtn = document.getElementById("qty-plus");
const qtyValueEl = document.getElementById("qty-value");
const totalPriceEl = document.getElementById("total-price");
const orderForm = document.getElementById("order-form");
const submitBtn = document.getElementById("submit-btn");
const successModal = document.getElementById("success-modal");
const closeModalBtn = document.getElementById("close-modal-btn");

function formatSum(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

function updateTotal() {
    qtyValueEl.textContent = quantity;
    totalPriceEl.textContent = formatSum(selectedPackagePrice * quantity);
}

// Paket tanlash
packageCards.forEach((card) => {
    card.addEventListener("click", () => {
        packageCards.forEach((c) => c.classList.remove("active"));
        card.classList.add("active");
        selectedPackageName = card.getAttribute("data-name");
        selectedPackagePrice = parseInt(card.getAttribute("data-price"), 10);
        updateTotal();

        if (tg && tg.HapticFeedback) {
            tg.HapticFeedback.selectionChanged();
        }
    });
});

// Miqdorni kamaytirish / oshirish
qtyMinusBtn.addEventListener("click", () => {
    if (quantity > 1) {
        quantity--;
        updateTotal();
    }
});

qtyPlusBtn.addEventListener("click", () => {
    if (quantity < 50) {
        quantity++;
        updateTotal();
    }
});

// Buyurtmani Telegram botga yuborish
orderForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const region = document.getElementById("customer-region").value;
    const address = document.getElementById("customer-address").value.trim() || "Ko'rsatilmagan";
    const totalSum = formatSum(selectedPackagePrice * quantity);

    const messageText = `
🌹 <b>YANGI BUYURTMA — KO'K ATIRGUL</b>

👤 <b>Mijoz:</b> ${name}
📞 <b>Telefon:</b> ${phone}
📍 <b>Hudud:</b> ${region}
🏠 <b>Manzil/Mo'ljal:</b> ${address}

📦 <b>To'plam:</b> ${selectedPackageName}
🔢 <b>Soni:</b> ${quantity} ta
💰 <b>Jami summa:</b> ${totalSum}

🤖 <b>Manba:</b> ${telegramUserInfo}
    `.trim();

    submitBtn.disabled = true;
    submitBtn.textContent = "Yuborilmoqda...";

    try {
        const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                chat_id: ADMIN_CHAT_ID,
                text: messageText,
                parse_mode: "HTML"
            })
        });

        const data = await response.json();

        if (!data.ok) {
            throw new Error(data.description || "Telegram API xatoligi");
        }

        if (tg && tg.HapticFeedback) {
            tg.HapticFeedback.notificationOccurred("success");
        }

        successModal.classList.remove("hidden");
        orderForm.reset();
        quantity = 1;
        updateTotal();
    } catch (error) {
        alert("Buyurtma yuborishda xatolik yuz berdi. Token va Chat ID to'g'riligini tekshiring.");
        console.error(error);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Buyurtmani tasdiqlash";
    }
});

closeModalBtn.addEventListener("click", () => {
    successModal.classList.add("hidden");
    if (tg) {
        tg.close(); // Agar Telegram Mini App ichida ochilgan bo'lsa, oynani yopadi
    }
});
