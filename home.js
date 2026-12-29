/* Homepage interactions. */
document.addEventListener("DOMContentLoaded", () => {
    const nav = document.getElementById("nav");
    const quoteForm = document.getElementById("quoteForm");
    const waQuoteBtn = document.getElementById("waQuoteBtn");

    /* ==========================================
       3. HOMEPAGE DOOR IMAGE CAROUSEL
    ========================================== */
    const carousel = document.querySelector(".door-carousel");

    if (carousel) {
        const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let activeIndex = 0;
        let isPaused = reducedMotion.matches;
        let rotationTimer;

        const showSlide = (index) => {
            activeIndex = (index + slides.length) % slides.length;

            slides.forEach((slide, slideIndex) => {
                const isActive = slideIndex === activeIndex;
                slide.classList.toggle("is-active", isActive);
                slide.setAttribute("aria-hidden", String(!isActive));
            });
        };

        const stopRotation = () => {
            window.clearInterval(rotationTimer);
            rotationTimer = undefined;
        };

        const startRotation = () => {
            if (
                isPaused ||
                reducedMotion.matches ||
                rotationTimer ||
                document.hidden ||
                carousel.matches(":hover") ||
                carousel.contains(document.activeElement)
            ) {
                return;
            }

            rotationTimer = window.setInterval(() => showSlide(activeIndex + 1), 2000);
        };

        carousel.addEventListener("mouseenter", stopRotation);
        carousel.addEventListener("mouseleave", startRotation);
        carousel.addEventListener("focusin", stopRotation);
        carousel.addEventListener("focusout", (event) => {
            if (!carousel.contains(event.relatedTarget)) startRotation();
        });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) stopRotation();
            else startRotation();
        });
        reducedMotion.addEventListener("change", (event) => {
            if (event.matches) {
                isPaused = true;
                stopRotation();
            } else {
                startRotation();
            }
        });

        showSlide(activeIndex);
        startRotation();
    }

    const productTrack = document.getElementById("productGrid");
    const productCards = productTrack ? Array.from(productTrack.querySelectorAll(".product-card")) : [];
    const productNavButtons = Array.from(document.querySelectorAll(".product-carousel-nav-button"));
    const productArrowButtons = Array.from(document.querySelectorAll(".product-carousel-arrow"));
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (productTrack && productCards.length > 0 && productNavButtons.length > 0) {
        const scrollToProduct = (index) => {
            const card = productCards[index];
            if (!card) return;

            const trackRect = productTrack.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();
            productTrack.scrollTo({
                left: productTrack.scrollLeft + cardRect.left - trackRect.left -
                    (productTrack.clientWidth - cardRect.width) / 2,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        };

        const updateProductSelection = () => {
            const trackCenter = productTrack.getBoundingClientRect().left + productTrack.clientWidth / 2;
            let activeIndex = 0;
            let closestDistance = Infinity;

            productCards.forEach((card, index) => {
                const cardRect = card.getBoundingClientRect();
                const cardCenter = cardRect.left + cardRect.width / 2;
                const distance = Math.abs(trackCenter - cardCenter);

                if (distance < closestDistance) {
                    activeIndex = index;
                    closestDistance = distance;
                }
            });

            productNavButtons.forEach((button, index) => {
                button.setAttribute("aria-pressed", String(index === activeIndex));
            });
            productCards.forEach((card, index) => {
                card.classList.toggle("is-active", index === activeIndex);
            });
            productTrack.classList.toggle("is-first-slide", activeIndex === 0);
            productTrack.classList.toggle("is-last-slide", activeIndex === productCards.length - 1);

            productArrowButtons.forEach((button) => {
                const step = Number(button.dataset.productStep);
                button.disabled = (step < 0 && activeIndex === 0) ||
                    (step > 0 && activeIndex === productCards.length - 1);
            });
        };

        productNavButtons.forEach((button) => {
            button.addEventListener("click", () => {
                scrollToProduct(Number(button.dataset.productIndex));
            });
        });

        productArrowButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const activeIndex = productNavButtons.findIndex((navButton) =>
                    navButton.getAttribute("aria-pressed") === "true"
                );
                const nextIndex = Math.max(0, activeIndex + Number(button.dataset.productStep));
                scrollToProduct(nextIndex);
            });
        });

        productTrack.addEventListener("scroll", updateProductSelection, { passive: true });
        window.addEventListener("resize", updateProductSelection);
        updateProductSelection();
    }

    const contactFilterButtons = Array.from(document.querySelectorAll("[data-contact-filter]"));
    const contactCards = Array.from(document.querySelectorAll(".contact-card[data-contact-category]"));

    if (contactFilterButtons.length > 0 && contactCards.length > 0) {
        contactFilterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const selectedCategory = button.dataset.contactFilter;

                contactFilterButtons.forEach((filterButton) => {
                    const isSelected = filterButton === button;
                    filterButton.classList.toggle("is-active", isSelected);
                    filterButton.setAttribute("aria-pressed", String(isSelected));
                });

                contactCards.forEach((card) => {
                    card.hidden = selectedCategory !== "all" &&
                        card.dataset.contactCategory !== selectedCategory;
                });
            });
        });
    }

    /* ==========================================
       4. HOMEPAGE SCROLLSPY (ACTIVE NAV LINK)
    ========================================== */
    const sections = document.querySelectorAll("section[id]");
    const navLinks = nav ? nav.querySelectorAll("a[href^='#']") : [];

    if (sections.length > 0 && navLinks.length > 0) {
        const observerOptions = {
            root: null,
            rootMargin: "-20% 0px -60% 0px",
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    navLinks.forEach((link) => {
                        const href = link.getAttribute("href");
                        if (href === `#${id}`) {
                            link.classList.add("active");
                        } else {
                            link.classList.remove("active");
                        }
                    });
                }
            });
        }, observerOptions);

        sections.forEach((section) => observer.observe(section));
    }

    /* ==========================================
       6. INTERACTIVE QUOTE & ENQUIRY FORM
    ========================================== */
    if (quoteForm) {
        quoteForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const name = document.getElementById("clientName")?.value.trim() || "";
            const phone = document.getElementById("clientPhone")?.value.trim() || "";
            const doorType = document.getElementById("doorCategory")?.value || "Doors";
            const city = document.getElementById("clientCity")?.value || "Tamil Nadu";
            const feedback = document.getElementById("formFeedback");

            if (!name || !phone) {
                alert("Please provide both your name and contact phone number.");
                return;
            }

            if (feedback) {
                feedback.className = "form-feedback success";
                feedback.innerHTML = `
                    <strong>Thank you, ${name}!</strong><br>
                    Your enquiry for <em>${doorType}</em> in ${city} has been received. 
                    Our technical sales team will call you at <strong>${phone}</strong> within 24 business hours.
                `;
                feedback.style.display = "block";
                feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }

            quoteForm.reset();
        });
    }


    // Instant Quote via WhatsApp
    if (waQuoteBtn) {
        waQuoteBtn.addEventListener("click", () => {
            const name = document.getElementById("clientName")?.value.trim() || "Customer";
            const phone = document.getElementById("clientPhone")?.value.trim() || "Not provided";
            const doorType = document.getElementById("doorCategory")?.value || "Wooden Doors";
            const projectType = document.getElementById("projectType")?.value || "Residential";
            const city = document.getElementById("clientCity")?.value || "Tamil Nadu";
            const quantity = document.getElementById("doorQuantity")?.value || "1-10 doors";
            const notes = document.getElementById("clientNotes")?.value.trim() || "Please provide price catalog and specifications.";

            const message = 
`Hello Tamilnadu Doors Team,
I would like to request an instant quotation:
- Name: ${name}
- Phone: ${phone}
- Door Category: ${doorType}
- Project Type: ${projectType}
- City: ${city}
- Estimated Quantity: ${quantity}
- Notes: ${notes}

Looking forward to your pricing and details.`;

            // Sales representative Gulam Mydeen (+91 99868 33358)
            const waUrl = `https://wa.me/919986833358?text=${encodeURIComponent(message)}`;
            window.open(waUrl, "_blank", "noopener,noreferrer");
        });
    }

});
