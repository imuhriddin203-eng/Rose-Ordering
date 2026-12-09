// ==========================================
// 1. SOZLAMALAR (O'z ma'lumotlaringizni kiriting)
// ==========================================
const BOT_TOKEN = "9297757439:AAFbU5HRVs8Z-JVAx4MV-oul5Rg4Kb9_5Sg";
const ADMIN_CHAT_ID = "8615646891";

function initShop() {
    let tg = null;
    let telegramUserInfo = "Oddiy veb-brauzer orqali";

    // Telegram Mini App tekshiruvi
    try {
        if (window.Telegram && window.Telegram.WebApp) {
            tg = window.Telegram.WebApp;
            tg.ready();
            tg.expand();

            if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
                const user = tg.initDataUnsafe.user;
                const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
                const username = user.username ? `@${user.username}` : "Username yo'q";
                telegramUserInfo = `${fullName} (${username} | ID: ${user.id})`;

                const nameInput = document.getElementById("customer-name");
                if (nameInput && !nameInput.value) {
                    nameInput.value = fullName;
                }
            }
        }
    } catch (err) {
        console.log("Telegram SDK xatosi:", err);
    }

    // Boshlang'ich qiymatlar
    let selectedPackageName = "Boshlang'ich (20 dona urug')";
    let selectedPackagePrice = 45000;
    let quantity = 1;

    // HTML elementlarni olish
    const packageCards = document.querySelectorAll(".package-card");
    const qtyMinusBtn = document.getElementById("qty-minus");
    const qtyPlusBtn = document.getElementById("qty-plus");
    const qtyValueEl = document.getElementById("qty-value");
    const totalPriceEl = document.getElementById("total-price");
    const orderForm = document.getElementById("order-form");
    const submitBtn = document.getElementById("submit-btn");
    const successModal = document.getElementById("success-modal");
    const closeModalBtn = document.getElementById("close-modal-btn");

    // Narxni chiroyli formatlash (45 000 so'm)
    function formatSum(amount) {
        return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
    }

    // Umumiy summani yangilash
    function updateTotal() {
        if (qtyValueEl) qtyValueEl.textContent = quantity;
        if (totalPriceEl) totalPriceEl.textContent = formatSum(selectedPackagePrice * quantity);
    }

    // To'plam (paket) tanlash tugmalari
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

    // "-" tugmasi
    if (qtyMinusBtn) {
        qtyMinusBtn.addEventListener("click", () => {
            if (quantity > 1) {
                quantity--;
                updateTotal();
            }
        });
    }

    // "+" tugmasi
    if (qtyPlusBtn) {
        qtyPlusBtn.addEventListener("click", () => {
            if (quantity < 50) {
                quantity++;
                updateTotal();
            }
        });
    }

    // Buyurtma formasini yuborish
    if (orderForm) {
        orderForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            if (BOT_TOKEN === "SIZNING_BOT_TOKENINGIZ" || ADMIN_CHAT_ID === "SIZNING_CHAT_ID_RAQAMINGIZ") {
                alert("Xatolik: script.js fayliga BOT_TOKEN va ADMIN_CHAT_ID ni kiritmagansiz!");
                return;
            }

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
                    headers: { "Content-Type": "application/json" },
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
                alert("Buyurtma yuborilmadi: " + error.message);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = "Buyurtmani tasdiqlash";
            }
        });
    }

    // Tasdiqlash oynasini yopish
    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", () => {
            successModal.classList.add("hidden");
            if (tg) {
                tg.close();
            }
        });
    }
}

// Sahifa to'liq yuklanganda ishga tushirish
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initShop);
} else {
    initShop();
}
