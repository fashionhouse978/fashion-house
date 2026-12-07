
/* =========================================
   FASHION HOUSE - SUPABASE PRODUCT SYSTEM
========================================= */

let products = [];

// =========================================
// 1. LOAD PRODUCTS FROM SUPABASE
// =========================================

async function loadProducts() {
    const productGrid = document.getElementById("productGrid");

    try {
        if (productGrid) {
            productGrid.innerHTML =
                '<p class="loading-message">Loading products...</p>';
        }

        // Check Supabase connection
        if (
            typeof supabaseClient === "undefined" ||
            !supabaseClient
        ) {
            throw new Error("Supabase connection is unavailable.");
        }

        // Fetch available products
        const { data, error } = await supabaseClient
            .from("products")
            .select("*")
            .eq("available", true)
            .order("id", { ascending: true });

        if (error) {
            throw error;
        }

        // Ensure valid product data
        if (!Array.isArray(data)) {
            throw new Error("Invalid product data received.");
        }

        // Convert Supabase records into
        // the format used by Fashion House.
        products = data.map(product => ({
            id: product.id,
            name: product.name,
            category: product.category,
            price: Number(product.price),
            image: product.image_url,
            description: product.description || "",
            badge: "",
            available: product.available
        }));

        console.log(
            "Fashion House products loaded successfully:",
            products.length
        );

        // Refresh product display
        if (typeof filterProducts === "function") {
            filterProducts();
        }

        // Show message if no products exist
        if (products.length === 0 && productGrid) {
            productGrid.innerHTML = `
                <div class="no-products">
                    <h3>No products available yet</h3>
                    <p>Please check back soon for new arrivals.</p>
                </div>
            `;
        }

    } catch (error) {
        console.error(
            "Fashion House product loading error:",
            error
        );

        if (productGrid) {
            productGrid.innerHTML = `
                <div class="no-products">
                    <h3>Unable to load products</h3>
                    <p>Please check your internet connection and try again.</p>
                </div>
            `;
        }
    }
}

// =========================================
// 2. LOAD PRODUCTS WHEN PAGE IS READY
// =========================================

document.addEventListener("DOMContentLoaded", loadProducts);
