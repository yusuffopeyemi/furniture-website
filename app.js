function order() {
    const contactPanel = document.getElementById("container");
    const closeButton = document.getElementById("cancel");

    if (!contactPanel) {
        window.location.href = "furniture.html?contact=1#featured";
        return;
    }

    contactPanel.style.display = "flex";
    contactPanel.setAttribute("aria-modal", "true");
    contactPanel.setAttribute("role", "dialog");

    if (closeButton) {
        closeButton.style.display = "block";
    }
}

function cancel() {
    const contactPanel = document.getElementById("container");

    if (contactPanel) {
        contactPanel.style.display = "none";
        contactPanel.removeAttribute("aria-modal");
        contactPanel.removeAttribute("role");
    }
}

function bal() {
    const menu = document.getElementById("menu");
    const openButton = document.getElementById("men");
    const closeButton = document.getElementById("dele");

    if (menu) menu.style.display = "block";
    if (openButton) openButton.style.display = "none";
    if (closeButton) closeButton.style.display = "block";
}

function cso() {
    const menu = document.getElementById("menu");
    const openButton = document.getElementById("men");
    const closeButton = document.getElementById("dele");

    if (menu) menu.style.display = "none";
    if (openButton) {
        openButton.style.display = window.matchMedia("(max-width: 600px)").matches ? "block" : "none";
    }
    if (closeButton) closeButton.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
    if (new URLSearchParams(window.location.search).get("contact") === "1") {
        order();
        window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    }

    const categories = [
        ["livingRoomBtn", "productBox"],
        ["kitchenBtn", "manmadeBox"],
        ["bedroomBtn", "bedroomBox"],
        ["terraceBtn", "terraceBox"]
    ];

    categories.forEach(([buttonId, cardId]) => {
        const button = document.getElementById(buttonId);
        const card = document.getElementById(cardId);

        if (!button || !card) return;

        button.addEventListener("click", () => {
            const shouldShow = !card.classList.contains("show");

            categories.forEach(([, otherCardId]) => {
                const otherCard = document.getElementById(otherCardId);
                if (otherCard) otherCard.classList.remove("show");
            });

            if (shouldShow) card.classList.add("show");
        });
    });

    const allProductsButton = document.getElementById("cook");
    const extraProducts = document.getElementById("fish");

    if (allProductsButton && extraProducts) {
        allProductsButton.addEventListener("click", () => {
            const isExpanded = extraProducts.classList.toggle("show");
            allProductsButton.setAttribute("aria-expanded", String(isExpanded));
            allProductsButton.textContent = isExpanded ? "SHOW FEWER" : "ALL PRODUCTS";
        });
    }

    const nextButton = document.getElementById("nextBtn");
    if (nextButton) {
        const scrollTargets = [...document.querySelectorAll("section")];
        const footer = document.querySelector("footer");
        if (footer) scrollTargets.push(footer);
        let currentIndex = scrollTargets.indexOf(nextButton.closest("section"));

        nextButton.addEventListener("click", () => {
            currentIndex = (currentIndex + 1) % scrollTargets.length;
            scrollTargets[currentIndex]?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }

    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const name = document.getElementById("name").value.trim();
            const phone = document.getElementById("phone").value.trim();
            const service = document.getElementById("service").value;
            const message = document.getElementById("orderMessage");

            if (!name || !phone || !service) {
                if (message) {
                    message.textContent = "Please enter your name and phone number, then choose a room.";
                    message.setAttribute("role", "alert");
                }
                return;
            }

            try {
                const customers = JSON.parse(localStorage.getItem("customers") || "[]");
                customers.push({ name, phone, service });
                localStorage.setItem("customers", JSON.stringify(customers));

                if (message) {
                    message.textContent = "Thanks! Your request is saved on this device.";
                    message.setAttribute("role", "status");
                }

                contactForm.reset();
            } catch (error) {
                if (message) {
                    message.textContent = "We couldn’t save your request. Please try again.";
                    message.setAttribute("role", "alert");
                }
                console.error("Unable to save contact request.", error);
            }
        });
    }

    const newsletterForm = document.getElementById("newsletterForm");
    if (newsletterForm) {
        newsletterForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const email = document.getElementById("newsletterEmail").value.trim();
            const message = document.getElementById("newsletterMessage");

            try {
                const subscribers = JSON.parse(localStorage.getItem("newsletterSubscribers") || "[]");
                if (!subscribers.includes(email)) subscribers.push(email);
                localStorage.setItem("newsletterSubscribers", JSON.stringify(subscribers));
                message.textContent = "Your email is saved on this device.";
                newsletterForm.reset();
            } catch (error) {
                message.textContent = "We couldn’t save your email. Please try again.";
                console.error("Unable to save newsletter email.", error);
            }
        });
    }

    document.querySelectorAll(".item").forEach((item) => {
        item.addEventListener("click", () => {
            const answer = item.nextElementSibling;
            const isExpanded = item.getAttribute("aria-expanded") === "true";

            if (!answer || !answer.classList.contains("hidden")) return;

            item.setAttribute("aria-expanded", String(!isExpanded));
            answer.classList.toggle("is-open", !isExpanded);
        });
    });

    document.querySelectorAll(".menu-div a").forEach((link) => {
        link.addEventListener("click", cso);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            cancel();
            cso();
        }
    });

    const videoModal = document.getElementById("videoModal");
    const closeModal = document.getElementById("closeModal");
    const storyVideo = document.getElementById("storyVideo");

    if (videoModal && closeModal && storyVideo) {
        closeModal.addEventListener("click", () => {
            storyVideo.pause();
            videoModal.style.display = "none";
        });
    }
});
