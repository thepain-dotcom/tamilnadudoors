/* Reusable door gallery pagination and favorites. */
document.addEventListener("DOMContentLoaded", () => {
    // Reusable door gallery pagination and favorites
    const doorGallery = document.querySelector(".door-gallery-grid");
    const doorGalleryPagination = document.querySelector(".door-gallery-pagination");

    if (doorGallery && doorGallery.dataset.imageDirectory) {
        const imageCount = Number(doorGallery.dataset.imageCount);
        const filePrefix = doorGallery.dataset.filePrefix;
        const designPrefix = doorGallery.dataset.designPrefix;
        const extension = doorGallery.dataset.imageExtension;

        for (let index = 1; index <= imageCount; index += 1) {
            const fileName = `${filePrefix} ${index}.${extension}`;
            const designId = `${designPrefix} ${String(index).padStart(2, "0")}`;
            const card = document.createElement("article");
            card.className = "door-gallery-card";

            const favorite = document.createElement("button");
            favorite.className = "door-gallery-favorite";
            favorite.type = "button";
            favorite.setAttribute("aria-label", `Add ${designId} to favorites`);
            favorite.setAttribute("aria-pressed", "false");
            favorite.innerHTML = "&#9825;";

            const image = document.createElement("img");
            image.src = `${encodeURIComponent(doorGallery.dataset.imageDirectory)}/${encodeURIComponent(fileName)}`;
            image.alt = `${designId} door design`;
            image.loading = "lazy";
            image.decoding = "async";

            const caption = document.createElement("a");
            caption.className = "door-gallery-caption";
            caption.href = "index.html#enquiry";
            const captionText = document.createElement("span");
            captionText.textContent = designId;
            const captionArrow = document.createElement("span");
            captionArrow.setAttribute("aria-hidden", "true");
            captionArrow.textContent = "\u2192";
            caption.append(captionText, captionArrow);

            card.append(favorite, image, caption);
            doorGallery.append(card);
        }
    }

    // Open gallery images in an accessible, full-size lightbox.
    if (doorGallery) {
        const lightbox = document.createElement("dialog");
        lightbox.className = "door-image-lightbox";
        lightbox.setAttribute("aria-label", "Door design image preview");
        lightbox.innerHTML = `
            <button class="door-image-lightbox-close" type="button" aria-label="Close image preview">&times;</button>
            <img class="door-image-lightbox-image" alt="">
            <p class="door-image-lightbox-caption"></p>
        `;
        document.body.append(lightbox);
        const previewImage = lightbox.querySelector(".door-image-lightbox-image");
        const previewCaption = lightbox.querySelector(".door-image-lightbox-caption");

        const openPreview = (image) => {
            previewImage.src = image.currentSrc || image.src;
            previewImage.alt = image.alt;
            previewCaption.textContent = image.closest(".door-gallery-card")
                ?.querySelector(".door-gallery-caption span")?.textContent || image.alt;
            lightbox.showModal();
        };

        doorGallery.addEventListener("click", (event) => {
            const image = event.target.closest(".door-gallery-card img");
            if (image) openPreview(image);
        });
        doorGallery.addEventListener("keydown", (event) => {
            const image = event.target.closest(".door-gallery-card img");
            if (image && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                openPreview(image);
            }
        });
        lightbox.querySelector(".door-image-lightbox-close").addEventListener("click", () => lightbox.close());
        lightbox.addEventListener("click", (event) => {
            if (event.target === lightbox) lightbox.close();
        });
    }

    if (doorGallery) {
        const sourceCards = Array.from(doorGallery.querySelectorAll(".door-gallery-card"));
        const targetCardCount = Number(doorGallery.dataset.totalCards) || 50;
        const designPrefix = doorGallery.dataset.idPrefix || "TD";

        for (let index = sourceCards.length; index < targetCardCount && sourceCards.length; index += 1) {
            const card = sourceCards[index % sourceCards.length].cloneNode(true);
            const designId = `${designPrefix} \u2013 ${String(index + 1).padStart(3, "0")}`;
            const caption = card.querySelector(".door-gallery-caption span");
            const favorite = card.querySelector(".door-gallery-favorite");

            if (caption) caption.textContent = designId;
            if (favorite) {
                favorite.setAttribute("aria-label", `Add ${designId} to favorites`);
                favorite.setAttribute("aria-pressed", "false");
                favorite.innerHTML = "&#9825;";
            }

            doorGallery.append(card);
        }
    }

    const doorGalleryCards = doorGallery ? Array.from(doorGallery.querySelectorAll(".door-gallery-card")) : [];

    doorGalleryCards.forEach((card) => {
        const image = card.querySelector("img");
        if (!image) return;
        image.tabIndex = 0;
        image.setAttribute("role", "button");
        image.setAttribute("aria-label", `View larger image: ${image.alt}`);
    });

    if (doorGallery && doorGalleryCards.length) {
        const pageSize = Number(doorGallery.dataset.pageSize) || 8;
        const pageCount = Math.ceil(doorGalleryCards.length / pageSize);
        let currentPage = 1;

        const createPageButton = (label, page, { current = false, disabled = false, ariaLabel = label } = {}) => {
            const button = document.createElement("button");
            button.className = "door-gallery-page-button";
            button.type = "button";
            button.textContent = label;
            button.setAttribute("aria-label", ariaLabel);
            button.disabled = disabled;
            if (current) button.setAttribute("aria-current", "page");
            button.addEventListener("click", () => renderDoorGallery(page, true));
            doorGalleryPagination.append(button);
        };

        const renderDoorGallery = (page, shouldScroll = false) => {
            currentPage = Math.min(pageCount, Math.max(1, page));
            const firstCard = (currentPage - 1) * pageSize;
            doorGalleryCards.forEach((card, index) => {
                card.hidden = index < firstCard || index >= firstCard + pageSize;
            });

            doorGalleryPagination.replaceChildren();
            createPageButton("← Previous", currentPage - 1, {
                disabled: currentPage === 1,
                ariaLabel: "Previous gallery page"
            });

            let pages;
            if (pageCount <= 5) {
                pages = Array.from({ length: pageCount }, (_, index) => index + 1);
            } else if (currentPage <= 3) {
                pages = [1, 2, 3, "ellipsis", pageCount];
            } else if (currentPage >= pageCount - 2) {
                pages = [1, "ellipsis", pageCount - 2, pageCount - 1, pageCount];
            } else {
                pages = [1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", pageCount];
            }

            pages.forEach((pageNumber) => {
                if (pageNumber === "ellipsis") {
                    const ellipsis = document.createElement("span");
                    ellipsis.className = "door-gallery-page-ellipsis";
                    ellipsis.textContent = "…";
                    doorGalleryPagination.append(ellipsis);
                } else {
                    createPageButton(String(pageNumber), pageNumber, {
                        current: pageNumber === currentPage,
                        ariaLabel: `Page ${pageNumber}`
                    });
                }
            });

            createPageButton("Next →", currentPage + 1, {
                disabled: currentPage === pageCount,
                ariaLabel: "Next gallery page"
            });
            if (shouldScroll) {
                doorGallery.scrollIntoView({
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                    block: "start"
                });
            }
        };

        doorGallery.querySelectorAll(".door-gallery-favorite").forEach((button) => {
            button.addEventListener("click", () => {
                const isFavorite = button.getAttribute("aria-pressed") === "true";
                button.setAttribute("aria-pressed", String(!isFavorite));
                button.innerHTML = isFavorite ? "&#9825;" : "&#9829;";
                button.setAttribute(
                    "aria-label",
                    `${isFavorite ? "Add" : "Remove"} ${button.closest(".door-gallery-card").querySelector(".door-gallery-caption span").textContent} ${isFavorite ? "to" : "from"} favorites`
                );
            });
        });

        renderDoorGallery(1);
    }

});
