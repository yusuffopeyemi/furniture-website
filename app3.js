const shopGrid = document.getElementById("shopGrid");
const cartDrawer = document.getElementById("cartDrawer");

if (shopGrid && cartDrawer) {
    const cartKey = "nesteryShoppingBag";
    const filters = [...document.querySelectorAll(".shop-filter")];
    const searchInput = document.getElementById("shopSearch");
    const sortSelect = document.getElementById("shopSort");
    const resultCount = document.getElementById("shopResultCount");
    const shopStatus = document.getElementById("shopStatus");
    const emptyState = document.getElementById("shopEmpty");
    const cartBackdrop = document.getElementById("cartBackdrop");
    const cartLines = document.getElementById("cartLines");
    const cartEmpty = document.getElementById("cartEmpty");
    const cartSummary = document.getElementById("cartSummary");
    const cartCount = document.getElementById("cartCount");
    const cartTitleCount = document.getElementById("cartTitleCount");
    const cartSubtotal = document.getElementById("cartSubtotal");
    const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
    const cards = [...shopGrid.querySelectorAll(".shop-card")];
    let activeCategory = "all";
    let cart = [];
    let favorites = new Set();

    try {
        const savedCart = JSON.parse(localStorage.getItem(cartKey) || "[]");
        if (Array.isArray(savedCart)) {
            cart = savedCart.filter((item) =>
                item &&
                typeof item.name === "string" &&
                typeof item.price === "number" &&
                typeof item.image === "string" &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );
        }
    } catch (error) {
        console.error("Unable to read the shopping bag from this device.", error);
        shopStatus.textContent = "Your previous bag could not be restored.";
    }

    try {
        const savedFavorites = JSON.parse(localStorage.getItem("nesterySavedPieces") || "[]");
        if (Array.isArray(savedFavorites)) {
            favorites = new Set(savedFavorites.filter((name) => typeof name === "string"));
        }
    } catch (error) {
        console.error("Unable to read saved pieces from this device.", error);
        shopStatus.textContent = "Your saved pieces could not be restored.";
    }

    const saveCart = () => {
        try {
            localStorage.setItem(cartKey, JSON.stringify(cart));
            return true;
        } catch (error) {
            console.error("Unable to save the shopping bag on this device.", error);
            shopStatus.textContent = "Your bag is available for this visit, but could not be saved on this device.";
            return false;
        }
    };

    const saveFavorites = () => {
        try {
            localStorage.setItem("nesterySavedPieces", JSON.stringify([...favorites]));
            return true;
        } catch (error) {
            console.error("Unable to save favorite pieces on this device.", error);
            shopStatus.textContent = "Your saved pieces could not be saved on this device.";
            return false;
        }
    };

    const renderCart = () => {
        const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

        cartCount.textContent = String(itemCount);
        cartTitleCount.textContent = `(${itemCount})`;
        cartEmpty.hidden = cart.length > 0;
        cartSummary.hidden = cart.length === 0;
        cartLines.replaceChildren();

        cart.forEach((item, index) => {
            const line = document.createElement("article");
            line.className = "cart-line";

            const image = document.createElement("img");
            image.src = item.image;
            image.alt = "";

            const details = document.createElement("div");
            details.className = "cart-line-details";

            const title = document.createElement("h3");
            title.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = currency.format(item.price);

            const controls = document.createElement("div");
            controls.className = "cart-line-controls";

            const decrease = document.createElement("button");
            decrease.type = "button";
            decrease.dataset.cartAction = "decrease";
            decrease.dataset.cartIndex = String(index);
            decrease.setAttribute("aria-label", `Remove one ${item.name}`);
            decrease.textContent = "−";

            const quantity = document.createElement("span");
            quantity.textContent = String(item.quantity);

            const increase = document.createElement("button");
            increase.type = "button";
            increase.dataset.cartAction = "increase";
            increase.dataset.cartIndex = String(index);
            increase.setAttribute("aria-label", `Add one ${item.name}`);
            increase.textContent = "+";

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "cart-remove";
            remove.dataset.cartAction = "remove";
            remove.dataset.cartIndex = String(index);
            remove.textContent = "Remove";

            controls.append(decrease, quantity, increase);
            details.append(title, price, controls, remove);
            line.append(image, details);
            cartLines.append(line);
        });

        cartSubtotal.textContent = currency.format(subtotal);
    };

    cards.forEach((card) => {
        const favoriteButton = card.querySelector(".shop-heart");
        const isFavorite = favorites.has(card.dataset.name);
        favoriteButton.setAttribute("aria-pressed", String(isFavorite));
        favoriteButton.textContent = isFavorite ? "♥" : "♡";
    });

    const setCartOpen = (isOpen) => {
        cartDrawer.classList.toggle("is-open", isOpen);
        cartDrawer.setAttribute("aria-hidden", String(!isOpen));
        cartBackdrop.hidden = !isOpen;
        document.body.classList.toggle("cart-is-open", isOpen);
        if (isOpen) document.getElementById("cartClose").focus();
    };

    const updateProducts = () => {
        const query = searchInput.value.trim().toLocaleLowerCase();

        const visibleCards = cards.filter((card) => {
            const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
            const matchesSearch = card.dataset.name.toLocaleLowerCase().includes(query);
            card.hidden = !matchesCategory || !matchesSearch;
            return !card.hidden;
        });

        const sortOrder = sortSelect.value;
        visibleCards.sort((first, second) => {
            if (sortOrder === "price-low") return Number(first.dataset.price) - Number(second.dataset.price);
            if (sortOrder === "price-high") return Number(second.dataset.price) - Number(first.dataset.price);
            if (sortOrder === "name") return first.dataset.name.localeCompare(second.dataset.name);
            return Number(first.dataset.order) - Number(second.dataset.order);
        });

        visibleCards.forEach((card) => shopGrid.append(card));
        resultCount.textContent = `${visibleCards.length} ${visibleCards.length === 1 ? "piece" : "pieces"}`;
        emptyState.hidden = visibleCards.length > 0;
    };

    filters.forEach((filter) => {
        filter.addEventListener("click", () => {
            activeCategory = filter.dataset.category;
            filters.forEach((button) => {
                const isActive = button === filter;
                button.classList.toggle("is-active", isActive);
                button.setAttribute("aria-pressed", String(isActive));
            });
            updateProducts();
        });
    });

    searchInput.addEventListener("input", updateProducts);
    sortSelect.addEventListener("change", updateProducts);

    document.getElementById("clearShopFilters").addEventListener("click", () => {
        activeCategory = "all";
        searchInput.value = "";

        filters.forEach((filter) => {
            const isActive = filter.dataset.category === "all";
            filter.classList.toggle("is-active", isActive);
            filter.setAttribute("aria-pressed", String(isActive));
        });

        updateProducts();
    });

    shopGrid.addEventListener("click", (event) => {
        const addButton = event.target.closest("[data-add-to-cart]");
        const favoriteButton = event.target.closest(".shop-heart");

        if (addButton) {
            const card = addButton.closest(".shop-card");
            const existing = cart.find((item) => item.name === card.dataset.name);

            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({
                    name: card.dataset.name,
                    price: Number(card.dataset.price),
                    image: card.querySelector("img").getAttribute("src"),
                    quantity: 1
                });
            }

            const saved = saveCart();
            renderCart();
            setCartOpen(true);

            addButton.innerHTML = "ADDED <span aria-hidden=\"true\">✓</span>";
            shopStatus.textContent = saved
                ? `${card.dataset.name} added to your bag.`
                : `${card.dataset.name} added for this visit, but the bag could not be saved.`;

            window.setTimeout(() => {
                addButton.innerHTML = "Add to bag <span aria-hidden=\"true\">+</span>";
            }, 1000);

            return;
        }

        if (favoriteButton) {
            const isFavorite = favoriteButton.getAttribute("aria-pressed") !== "true";
            const card = favoriteButton.closest(".shop-card");

            favoriteButton.setAttribute("aria-pressed", String(isFavorite));
            favoriteButton.textContent = isFavorite ? "♥" : "♡";

            if (isFavorite) favorites.add(card.dataset.name);
            else favorites.delete(card.dataset.name);

            if (saveFavorites()) {
                shopStatus.textContent = isFavorite
                    ? `${card.dataset.name} saved to your favorites.`
                    : `${card.dataset.name} removed from your favorites.`;
            }
        }
    });

    cartLines.addEventListener("click", (event) => {
        const button = event.target.closest("[data-cart-action]");
        if (!button) return;

        const index = Number(button.dataset.cartIndex);
        const item = cart[index];
        if (!item) return;

        if (button.dataset.cartAction === "increase") item.quantity += 1;
        if (button.dataset.cartAction === "decrease") item.quantity -= 1;
        if (button.dataset.cartAction === "remove" || item.quantity <= 0) cart.splice(index, 1);

        const saved = saveCart();
        renderCart();
        if (saved) shopStatus.textContent = "Your shopping bag has been updated.";
    });

    document.getElementById("cartToggle").addEventListener("click", () => setCartOpen(true));
    document.getElementById("cartClose").addEventListener("click", () => setCartOpen(false));
    document.getElementById("cartContinue").addEventListener("click", () => setCartOpen(false));
    cartBackdrop.addEventListener("click", () => setCartOpen(false));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setCartOpen(false);
    });

    renderCart();
    updateProducts();
}