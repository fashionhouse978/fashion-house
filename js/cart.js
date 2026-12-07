
/* =========================================
   FASHION HOUSE - SHOPPING CART SYSTEM

   Cart, Supabase Order Saving and
   WhatsApp Customer Checkout
========================================= */

// =========================================
// 1. CART CONFIGURATION
// =========================================

const FASHION_HOUSE_WHATSAPP = "233594079350";

const CART_STORAGE_KEY = "ajStoreCart";

let cart = [];
let isSubmittingOrder = false;


// =========================================
// 2. LOAD CART FROM LOCAL STORAGE
// =========================================

function loadCart() {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        cart = savedCart ? JSON.parse(savedCart) : [];

        if (!Array.isArray(cart)) {
            cart = [];
        }

    } catch (error) {
        console.error("Unable to load cart:", error);
        cart = [];
    }

    updateCart();
}


// =========================================
// 3. SAVE CART
// =========================================

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}


// =========================================
// 4. ADD PRODUCT TO CART
// =========================================

function addToCart(productId) {

    if (typeof products === "undefined" || !Array.isArray(products)) {
        alert("Products are not available. Please refresh the page.");
        return;
    }

    const product = products.find(
        item => String(item.id) === String(productId)
    );

    if (!product) {
        alert("Sorry, this product could not be found.");
        return;
    }

    const existingItem = cart.find(
        item => String(item.id) === String(productId)
    );

    if (existingItem) {
        existingItem.quantity += 1;

        // Keep the latest product picture and details.
        existingItem.image = product.image || existingItem.image || "";
        existingItem.category = product.category || existingItem.category || "";

    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image || "",
            category: product.category || "",
            quantity: 1
        });
    }

    saveCart();
    updateCart();

    alert(product.name + " added to your cart!");
}


// =========================================
// 5. REMOVE PRODUCT FROM CART
// =========================================

function removeFromCart(productId) {

    cart = cart.filter(
        item => String(item.id) !== String(productId)
    );

    saveCart();
    updateCart();
}


// =========================================
// 6. CHANGE PRODUCT QUANTITY
// =========================================

function changeQuantity(productId, change) {

    const item = cart.find(
        product => String(product.id) === String(productId)
    );

    if (!item) return;

    item.quantity += Number(change);

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveCart();
    updateCart();
}


// =========================================
// 7. CLEAR CART
// =========================================

function clearCart() {
    cart = [];
    saveCart();
    updateCart();
}


// =========================================
// 8. GET CART COUNT
// =========================================

function getCartCount() {

    return cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

}


// =========================================
// 9. GET CART TOTAL
// =========================================

function getCartTotal() {

    return cart.reduce(
        (total, item) =>
            total + Number(item.price) * item.quantity,
        0
    );

}


// =========================================
// 10. FORMAT GHANA CURRENCY
// =========================================

function formatCartPrice(amount) {
    return "GH₵" + Number(amount).toFixed(2);
}


// =========================================
// 11. UPDATE CART DISPLAY
// =========================================

function updateCart() {

    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    if (cartCount) {
        cartCount.textContent = getCartCount();
    }

    if (cartTotal) {
        cartTotal.textContent = formatCartPrice(getCartTotal());
    }

    if (!cartItems) return;

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">
                <p>Your shopping cart is empty.</p>
                <p>Add some products to get started!</p>
            </div>
        `;

        return;
    }

    cartItems.innerHTML = cart.map(item => `

        <div class="cart-item">

            <div class="cart-item-image">
                <img
                    src="${escapeCartHTML(item.image || "")}"
                    alt="${escapeCartHTML(item.name)}"
                >
            </div>

            <div class="cart-item-details">

                <h4>${escapeCartHTML(item.name)}</h4>

                <p class="cart-item-price">
                    ${formatCartPrice(item.price)}
                </p>

                <div class="quantity-controls">

                    <button
                        type="button"
                        class="quantity-btn"
                        onclick="changeQuantity('${escapeCartHTML(item.id)}', -1)"
                        aria-label="Decrease quantity">
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button
                        type="button"
                        class="quantity-btn"
                        onclick="changeQuantity('${escapeCartHTML(item.id)}', 1)"
                        aria-label="Increase quantity">
                        +
                    </button>

                </div>

            </div>

            <button
                type="button"
                class="remove-item"
                onclick="removeFromCart('${escapeCartHTML(item.id)}')"
                aria-label="Remove ${escapeCartHTML(item.name)}"
                title="Remove item">
                &times;
            </button>

        </div>

    `).join("");

}


// =========================================
// 12. ESCAPE HTML CONTENT
// =========================================

function escapeCartHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


// =========================================
// 13. SAVE CUSTOMER ORDER TO SUPABASE
// =========================================

async function saveOrderToSupabase(customerDetails) {

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {
        throw new Error("Supabase connection is unavailable.");
    }

    if (cart.length === 0) {
        throw new Error("Your cart is empty.");
    }

    const orderItems = cart.map(item => {

        const price = Number(item.price);
        const quantity = Number(item.quantity);

        return {
            product_id: item.id,
            name: item.name,
            category: item.category || "",
            price: price,
            quantity: quantity,
            subtotal: price * quantity,

            // Save the product picture in the order.
            image_url: item.image || ""
        };

    });

    const orderData = {

        customer_name: customerDetails.name.trim(),

        customer_phone: customerDetails.phone.trim(),

        delivery_location: customerDetails.location.trim(),

        instructions: customerDetails.instructions
            ? customerDetails.instructions.trim()
            : "",

        items: orderItems,

        total: Number(getCartTotal().toFixed(2)),

        status: "Pending"

    };

    const { data, error } = await supabaseClient
        .from("orders")
        .insert(orderData)
        .select("id")
        .single();

    if (error) {
        console.error("Supabase order saving error:", error);
        throw new Error("Unable to save your order. Please try again.");
    }

    console.log("Fashion House order successfully saved:", data.id);

    return data.id;

}


// =========================================
// 14. BUILD WHATSAPP ORDER MESSAGE
// =========================================

function buildWhatsAppMessage(customerDetails, orderId) {

    let message = "🛍️ *NEW FASHION HOUSE ORDER*\n\n";

    message += "*ORDER NUMBER: #" + orderId + "*\n";
    message += "Status: Pending\n\n";

    message += "*CUSTOMER DETAILS*\n";

    message += "Name: " + customerDetails.name.trim() + "\n";

    message += "Phone: " + customerDetails.phone.trim() + "\n";

    message += "Delivery Location: " +
        customerDetails.location.trim() + "\n";

    if (
        customerDetails.instructions &&
        customerDetails.instructions.trim()
    ) {

        message += "Additional Instructions: " +
            customerDetails.instructions.trim() + "\n";

    }

    message += "\n--------------------------\n";
    message += "*ORDER DETAILS*\n\n";

    cart.forEach((item, index) => {

        message += `${index + 1}. ${item.name}\n`;

        // Include a clickable product picture link.
        if (item.image && /^https?:\/\//i.test(item.image)) {
            message += "   Product Picture: " + item.image + "\n";
        } else {
            message += "   Product Picture: Image link unavailable\n";
        }

        message += `   Quantity: ${item.quantity}\n`;

        message += `   Unit Price: ${formatCartPrice(item.price)}\n`;

        message += `   Subtotal: ${formatCartPrice(
            item.price * item.quantity
        )}\n\n`;

    });

    message += "--------------------------\n";

    message += "*TOTAL: " + formatCartPrice(getCartTotal()) + "*\n\n";

    message += "Thank you for shopping with Fashion House!";

    return message;

}


// =========================================
// 15. WHATSAPP CHECKOUT
// =========================================

async function checkoutWhatsApp(customerDetails = {}) {

    if (isSubmittingOrder) {
        alert("Your order is already being processed. Please wait.");
        return false;
    }

    if (cart.length === 0) {
        alert("Your cart is empty. Please add products before checkout.");
        return false;
    }

    const {
        name = "",
        phone = "",
        location = "",
        instructions = ""
    } = customerDetails;

    if (!name.trim() || !phone.trim() || !location.trim()) {

        alert("Please provide your name, phone number and delivery location.");
        return false;

    }

    // Open a blank tab immediately to avoid popup blocking.
    const whatsappWindow = window.open("about:blank", "_blank");

    const sendOrderButton = document.getElementById("sendOrderBtn");

    isSubmittingOrder = true;

    if (sendOrderButton) {
        sendOrderButton.disabled = true;
        sendOrderButton.textContent = "Saving Your Order...";
    }

    try {

        // FIRST: Save the order in Supabase.
        const orderId = await saveOrderToSupabase({
            name,
            phone,
            location,
            instructions
        });

        // SECOND: Prepare WhatsApp message with picture links.
        const message = buildWhatsAppMessage(
            { name, phone, location, instructions },
            orderId
        );

        const whatsappURL =
            "https://wa.me/" +
            FASHION_HOUSE_WHATSAPP +
            "?text=" +
            encodeURIComponent(message);

        // THIRD: Open WhatsApp.
        if (whatsappWindow && !whatsappWindow.closed) {

            whatsappWindow.location.href = whatsappURL;

        } else {

            window.location.assign(whatsappURL);

        }

        alert(
            "Your Fashion House order has been saved successfully!\n\n" +
            "Order Number: #" + orderId +
            "\n\nYou can now send the order through WhatsApp."
        );

        return true;

    } catch (error) {

        console.error("Fashion House checkout error:", error);

        if (whatsappWindow && !whatsappWindow.closed) {
            whatsappWindow.close();
        }

        alert(
            error.message ||
            "Something went wrong. Please try again."
        );

        return false;

    } finally {

        isSubmittingOrder = false;

        if (sendOrderButton) {
            sendOrderButton.disabled = false;
            sendOrderButton.textContent = "Send Order via WhatsApp";
        }

    }

}


// =========================================
// 16. MAKE FUNCTIONS AVAILABLE TO MAIN.JS
// =========================================

window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeQuantity = changeQuantity;
window.clearCart = clearCart;

window.getCartCount = getCartCount;
window.getCartTotal = getCartTotal;
window.updateCart = updateCart;

window.saveOrderToSupabase = saveOrderToSupabase;
window.checkoutWhatsApp = checkoutWhatsApp;


// =========================================
// 17. INITIALIZE CART
// =========================================

document.addEventListener("DOMContentLoaded", loadCart);


// =========================================
// END OF FASHION HOUSE CART SYSTEM
// =========================================
