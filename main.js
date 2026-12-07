
/* =========================================
   FASHION HOUSE - MAIN JAVASCRIPT

   Supabase Products, Search, Filters,
   Navigation, Cart and Customer Checkout
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. SELECT HTML ELEMENTS
    // =====================================

    const productGrid = document.getElementById("productGrid");
    const productSearch = document.getElementById("productSearch");
    const filterButtons = document.querySelectorAll(".filter-button");

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    const cartToggle = document.getElementById("cartToggle");
    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");
    const closeCart = document.getElementById("closeCart");

    const checkoutBtn = document.getElementById("checkoutBtn");
    const customerCheckoutForm = document.getElementById("customerCheckoutForm");

    const customerName = document.getElementById("customerName");
    const customerPhone = document.getElementById("customerPhone");
    const deliveryLocation = document.getElementById("deliveryLocation");
    const orderInstructions = document.getElementById("orderInstructions");

    const backToCartBtn = document.getElementById("backToCartBtn");
    const currentYear = document.getElementById("currentYear");

    let activeCategory = "all";


    // =====================================
    // 2. PRODUCT CATEGORY NAMES
    // =====================================

    const categoryNames = {
        "men-slippers": "MEN'S SLIPPERS",
        "ladies-slippers": "LADIES' SLIPPERS",
        "men-clothes": "MEN'S CLOTHES",
        "ladies-clothes": "LADIES' CLOTHES",
        "ladies-bags": "LADIES' BAGS"
    };

    function getCategoryName(category) {
        return categoryNames[category] || "FASHION HOUSE COLLECTION";
    }


    // =====================================
    // 3. FORMAT GHANA CEDI PRICES
    // =====================================

    function formatPrice(price) {
        return "GH₵" + Number(price).toFixed(2);
    }


    // =====================================
    // 4. ESCAPE HTML CONTENT
    // =====================================

    function escapeHTML(value) {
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


    // =====================================
    // 5. DISPLAY PRODUCTS
    // =====================================

    function displayProducts(productList) {

        if (!productGrid) return;

        if (!productList || productList.length === 0) {

            productGrid.innerHTML = `
                <div class="no-products">
                    <h3>No Products Found</h3>
                    <p>Please try another search or category.</p>
                </div>
            `;

            return;
        }

        productGrid.innerHTML = productList.map(product => {

            const description =
                product.description || "A quality product from Fashion House.";

            const categoryName = getCategoryName(product.category);

            return `
                <article class="product-card">

                    <div class="product-image">

                        <img
                            src="${escapeHTML(product.image)}"
                            alt="${escapeHTML(product.name)}"
                            loading="lazy"
                            onerror="
                                this.style.display='none';
                                this.nextElementSibling.style.display='flex';
                            "
                        >

                        <div class="image-placeholder" style="display:none;">
                            Image not available
                        </div>

                        ${product.badge ? `
                            <span class="product-badge">
                                ${escapeHTML(product.badge)}
                            </span>
                        ` : ""}

                    </div>

                    <div class="product-info">

                        <span class="product-category">
                            ${categoryName}
                        </span>

                        <h3>${escapeHTML(product.name)}</h3>

                        <p class="product-description">
                            ${escapeHTML(description)}
                        </p>

                        <div class="product-bottom">

                            <strong class="product-price">
                                ${formatPrice(product.price)}
                            </strong>

                            <button
                                class="add-to-cart"
                                type="button"
                                data-product-id="${escapeHTML(product.id)}">
                                ADD TO CART
                            </button>

                        </div>

                    </div>

                </article>
            `;

        }).join("");

    }


    // =====================================
    // 6. SEARCH AND FILTER PRODUCTS
    // =====================================

    function filterProducts() {

        if (typeof products === "undefined") {

            if (productGrid) {

                productGrid.innerHTML = `
                    <div class="no-products">
                        <h3>Products could not be loaded</h3>
                        <p>Please check your Supabase connection.</p>
                    </div>
                `;

            }

            return;
        }

        const searchTerm = productSearch
            ? productSearch.value.toLowerCase().trim()
            : "";

        const filteredProducts = products.filter(product => {

            const categoryMatches =
                activeCategory === "all" ||
                product.category === activeCategory;

            const searchableContent = [
                product.name || "",
                product.description || "",
                product.category || ""
            ].join(" ").toLowerCase();

            const searchMatches =
                searchableContent.includes(searchTerm);

            return categoryMatches && searchMatches;

        });

        displayProducts(filteredProducts);

    }

    // Make filtering accessible to products.js.
    window.filterProducts = filterProducts;


    // =====================================
    // 7. CATEGORY FILTER BUTTONS
    // =====================================

    function selectCategory(category) {

        activeCategory = category || "all";

        filterButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === activeCategory
            );

        });

        filterProducts();

    }

    filterButtons.forEach(button => {

        button.addEventListener("click", function () {

            selectCategory(this.dataset.filter || "all");

        });

    });


    // =====================================
    // 8. HEADER CATEGORY NAVIGATION
    // =====================================

    if (mainNav) {

        mainNav.querySelectorAll("[data-nav-filter]").forEach(link => {

            link.addEventListener("click", function () {

                const category = this.dataset.navFilter;

                if (category) {
                    selectCategory(category);
                }

            });

        });

    }


    // =====================================
    // 9. PRODUCT SEARCH
    // =====================================

    if (productSearch) {

        productSearch.addEventListener("input", function () {
            filterProducts();
        });

    }


    // =====================================
    // 10. ADD TO CART BUTTONS
    // =====================================

    if (productGrid) {

        productGrid.addEventListener("click", function (event) {

            const button = event.target.closest(".add-to-cart");

            if (!button) return;

            const productId = button.dataset.productId;

            if (typeof addToCart === "function") {

                addToCart(productId);

            } else {

                alert("The shopping cart is not ready yet. Please check cart.js.");

            }

        });

    }


    // =====================================
    // 11. MOBILE NAVIGATION
    // =====================================

    if (menuToggle && mainNav) {

        menuToggle.addEventListener("click", function () {

            const isOpen = mainNav.classList.toggle("show");

            menuToggle.classList.toggle("active", isOpen);

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });

        mainNav.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", function () {

                mainNav.classList.remove("show");
                menuToggle.classList.remove("active");

                menuToggle.setAttribute("aria-expanded", "false");

            });

        });

    }


    // =====================================
    // 12. SHOPPING CART DRAWER
    // =====================================

    function openShoppingCart() {

        if (cartDrawer) {
            cartDrawer.classList.add("active");
        }

        if (cartOverlay) {
            cartOverlay.classList.add("active");
        }

        document.body.classList.add("cart-open");

    }


    function closeShoppingCart() {

        if (cartDrawer) {
            cartDrawer.classList.remove("active");
        }

        if (cartOverlay) {
            cartOverlay.classList.remove("active");
        }

        document.body.classList.remove("cart-open");

    }


    if (cartToggle) {
        cartToggle.addEventListener("click", openShoppingCart);
    }

    if (closeCart) {
        closeCart.addEventListener("click", closeShoppingCart);
    }

    if (cartOverlay) {
        cartOverlay.addEventListener("click", closeShoppingCart);
    }


    // =====================================
    // 13. SHOW CUSTOMER CHECKOUT FORM
    // =====================================

    if (checkoutBtn) {

        checkoutBtn.addEventListener("click", function () {

            if (typeof getCartCount === "function" && getCartCount() === 0) {

                alert("Your cart is empty. Please add products before checkout.");
                return;

            }

            if (!customerCheckoutForm) {

                alert("The customer checkout form could not be found. Please check index.html.");
                return;

            }

            customerCheckoutForm.hidden = false;
            checkoutBtn.hidden = true;

            if (customerName) {
                customerName.focus();
            }

        });

    }


    // =====================================
    // 14. RETURN TO CART
    // =====================================

    if (backToCartBtn) {

        backToCartBtn.addEventListener("click", function () {

            if (customerCheckoutForm) {
                customerCheckoutForm.hidden = true;
            }

            if (checkoutBtn) {
                checkoutBtn.hidden = false;
            }

        });

    }


    // =====================================
    // 15. VALIDATE CUSTOMER PHONE NUMBER
    // =====================================

    function isValidPhoneNumber(phone) {

        const cleanedPhone = phone.replace(/[\s()-]/g, "");

        // Ghanaian mobile number formats:
        // 0241234567
        // +233241234567
        // 233241234567

        const ghanaNumber =
            /^(?:0\d{9}|\+233\d{9}|233\d{9})$/;

        // Other international numbers.

        const internationalNumber =
            /^\+[1-9]\d{7,14}$/;

        return (
            ghanaNumber.test(cleanedPhone) ||
            internationalNumber.test(cleanedPhone)
        );

    }


    // =====================================
    // 16. SUBMIT CUSTOMER CHECKOUT FORM
    // =====================================

    if (customerCheckoutForm) {

        customerCheckoutForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = customerName
                ? customerName.value.trim()
                : "";

            const phone = customerPhone
                ? customerPhone.value.trim()
                : "";

            const location = deliveryLocation
                ? deliveryLocation.value.trim()
                : "";

            const instructions = orderInstructions
                ? orderInstructions.value.trim()
                : "";

            if (!name || !phone || !location) {

                alert("Please complete your name, phone number and delivery location.");
                return;

            }

            if (!isValidPhoneNumber(phone)) {

                alert("Please enter a valid phone number, for example 0241234567 or +233241234567.");

                if (customerPhone) {
                    customerPhone.focus();
                }

                return;

            }

            if (typeof getCartCount === "function" && getCartCount() === 0) {

                alert("Your cart is empty. Please add products before checkout.");
                return;

            }

            if (typeof checkoutWhatsApp !== "function") {

                alert("WhatsApp checkout is not available. Please check cart.js.");
                return;

            }

            const customerDetails = {
                name: name,
                phone: phone,
                location: location,
                instructions: instructions
            };

            // Open WhatsApp with the prepared order.
            checkoutWhatsApp(customerDetails);

        });

    }


    // =====================================
    // 17. FOOTER YEAR
    // =====================================

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }


    // =====================================
    // 18. INITIALISE CART
    // =====================================

    if (typeof updateCart === "function") {
        updateCart();
    }


    console.log("Fashion House main JavaScript initialized.");

});


// =========================================
// END OF FASHION HOUSE MAIN JAVASCRIPT
// =========================================
