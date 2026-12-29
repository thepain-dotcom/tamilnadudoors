/* Shared header and mobile navigation behavior. */
document.addEventListener("DOMContentLoaded", () => {
    const header = document.getElementById("header");
    const nav = document.getElementById("nav");
    const menuButton = document.getElementById("menuButton");

    /* ==========================================
       1. STICKY HEADER SCROLL STATE
    ========================================== */
    const updateHeader = () => {
        if (!header) return;
        if (window.scrollY > 20) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();

    /* ==========================================
       2. MOBILE NAVIGATION MENU
    ========================================== */
    if (menuButton && nav) {
        menuButton.setAttribute("aria-expanded", "false");

        const toggleMenu = (forceClose = false) => {
            const isOpen = forceClose ? false : !nav.classList.contains("open");
            nav.classList.toggle("open", isOpen);
            menuButton.setAttribute("aria-expanded", String(isOpen));
            menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
            document.body.style.overflow = isOpen && window.innerWidth <= 900 ? "hidden" : "";
        };

        menuButton.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        // Close when clicking any nav link
        nav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                toggleMenu(true);
            });
        });

        // Close on click outside
        document.addEventListener("click", (e) => {
            if (nav.classList.contains("open") && !nav.contains(e.target) && !menuButton.contains(e.target)) {
                toggleMenu(true);
            }
        });

        // Close on Escape key
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && nav.classList.contains("open")) {
                toggleMenu(true);
            }
        });
    }

});
