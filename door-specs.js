document.addEventListener("DOMContentLoaded", () => {
    const groups = [
        { id: "core", title: "Core & Construction" },
        { id: "surface", title: "Surface & Materials" },
        { id: "bonding", title: "Bonding Process" },
        { id: "dimensions", title: "Dimensions & Sizing" },
        { id: "panel-layouts", title: "Panel Layouts" },
        { id: "polish", title: "Polish Compatibility" },
        { id: "edge", title: "Edge Treatment" },
        { id: "finish", title: "Finish & Design" },
        { id: "additional", title: "Additional Specifications" }
    ];
    const groupIcons = {
        core: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.3 7.7 7.7 4.4 7.7-4.4M12 12.1V21"/>',
        surface: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
        bonding: '<path d="M5 4v5m14-5v5M3 9h18M5 14h14M7 14v6m10-6v6M4 20h16"/>',
        dimensions: '<path d="m4 16 12-12 4 4L8 20l-4-4Z"/><path d="m13 7 2 2m-5 1 2 2m-5 1 2 2"/>',
        edge: '<path d="M6 4h12v16H6z"/><path d="M14 4v16"/><path d="M10 11.5h.1"/>',
        finish: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.4-3.4 1.8 1.8 0 0 1 1.3-3.1H18a3 3 0 0 0 3-3c0-4.7-4-8.5-9-8.5Z"/><path d="M7.5 11h.1m3.4-3h.1m4 1h.1"/>',
        "panel-layouts": '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M8 7h8v10H8z"/>',
        polish: '<circle cx="12" cy="12" r="8.5"/><path d="M8 14c1.3-2 2.5-3 4-3s2.7 1 4 3M9 8h.1m5.8 0h.1"/>',
        additional: '<path d="M6 3.5h9l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M14 4v4h4M8 13h8m-8 4h8"/>'
    };

    const getGroup = (label) => {
        const normalizedLabel = label.toLowerCase();
        if (/(thickness|width|height|dimension|size)/.test(normalizedLabel)) return "dimensions";
        if (/(bond|adhesive|joinery|press|molding process)/.test(normalizedLabel)) return "bonding";
        if (/(edge)/.test(normalizedLabel)) return "edge";
        if (/(surface|face|veneer|laminat|beading material)/.test(normalizedLabel)) return "surface";
        if (/(panel layout)/.test(normalizedLabel)) return "panel-layouts";
        if (/(polish compatibility)/.test(normalizedLabel)) return "polish";
        if (/(finish|color|colour|polish|stain|texture|gloss|hardness|metallic|option|design|layout|compatibility)/.test(normalizedLabel)) return "finish";
        if (/(core|substrate|construction|frame|internal core)/.test(normalizedLabel)) return "core";
        return "additional";
    };

    const getFinishColor = (value) => {
        const colors = [
            [/pre[- ]primed|enamel/i, "#f0eee8"],
            [/chrome|silver/i, "#aeb5ba"],
            [/rose\s*gold/i, "#c58e79"],
            [/brass|gold/i, "#b69a5e"],
            [/travertine|industrial\s+slate/i, "#969a9b"],
            [/polyurethane|pu|clear/i, "#c7b6a1"],
            [/teak/i, "#a97845"],
            [/walnut/i, "#65442f"],
            [/duco|paint/i, "#b4b0a8"],
            [/oak/i, "#c8a77a"],
            [/wenge/i, "#43322b"],
            [/rosewood/i, "#70443b"],
            [/black|obsidian/i, "#292827"],
            [/white/i, "#e6e2d9"],
            [/grey|gray/i, "#888b8d"],
            [/navy/i, "#263c56"]
        ];
        return colors.find(([pattern]) => pattern.test(value))?.[1] || "#b5aa98";
    };

    document.querySelectorAll(".door-specs-section").forEach((section) => {
        const heading = section.querySelector(".section-heading");
        const table = section.querySelector(".specs-table");
        const rows = table ? Array.from(table.querySelectorAll("tbody tr")) : [];

        if (!heading || !table || !rows.length) {
            console.error("Unable to create the specifications dashboard: expected heading and table rows.", section);
            return;
        }

        const entries = rows.map((row) => {
            const cells = Array.from(row.cells);
            if (cells.length < 2) return null;

            return {
                label: cells[0].textContent.trim(),
                labelContent: Array.from(cells[0].childNodes).map((node) => node.cloneNode(true)),
                valueContent: Array.from(cells[1].childNodes).map((node) => node.cloneNode(true)),
                group: getGroup(cells[0].textContent)
            };
        });

        if (entries.some((entry) => !entry || !entry.label)) {
            console.error("Unable to create the specifications dashboard: a specification row is missing its label or value.", section);
            return;
        }

        const dashboard = document.createElement("div");
        dashboard.className = "door-specs-dashboard";

        const dashboardHeading = document.createElement("div");
        dashboardHeading.className = "door-specs-dashboard-heading";
        dashboardHeading.append(heading);

        const content = document.createElement("div");
        content.className = "door-specs-dashboard-content";
        const isLaminationLayout = document.body.classList.contains("lamination-doors-page");
        const isMicaLayout = document.body.classList.contains("mica-doors-page");
        const isBeadingLayout = document.body.classList.contains("beading-doors-page");
        const isUvLayout = document.body.classList.contains("uv-doors-page");
        const isThreeDLayout = document.body.classList.contains("three-d-doors-page");
        const isEmbossedLayout = document.body.classList.contains("embossed-doors-page");
        let stackedColumns = null;
        if (isLaminationLayout || isMicaLayout) {
            stackedColumns = {
                left: document.createElement("div"),
                right: document.createElement("div")
            };
            stackedColumns.left.className = "door-specs-dashboard-column door-specs-dashboard-column--left";
            stackedColumns.right.className = "door-specs-dashboard-column door-specs-dashboard-column--right";
            content.append(stackedColumns.left, stackedColumns.right);
        }

        const orderedGroups = isUvLayout
            ? groups.slice().sort((first, second) => {
                const order = ["core", "surface", "additional", "dimensions", "finish", "bonding", "panel-layouts", "polish", "edge"];
                return order.indexOf(first.id) - order.indexOf(second.id);
            })
            : isThreeDLayout
            ? groups.slice().sort((first, second) => {
                const order = ["core", "dimensions", "additional", "finish", "surface", "bonding", "panel-layouts", "polish", "edge"];
                return order.indexOf(first.id) - order.indexOf(second.id);
            })
            : isEmbossedLayout
            ? groups.slice().sort((first, second) => {
                const order = ["core", "surface", "bonding", "dimensions", "finish", "additional", "panel-layouts", "polish", "edge"];
                return order.indexOf(first.id) - order.indexOf(second.id);
            })
            : isBeadingLayout
            ? groups.slice().sort((first, second) => {
                const order = ["core", "surface", "bonding", "dimensions", "polish", "panel-layouts", "edge", "finish", "additional"];
                return order.indexOf(first.id) - order.indexOf(second.id);
            })
            : groups;

        orderedGroups.forEach((group) => {
            const groupEntries = entries.filter((entry) => entry.group === group.id);
            if (!groupEntries.length) return;

            const groupSection = document.createElement("section");
            groupSection.className = `door-specs-dashboard-group door-specs-dashboard-group--${group.id}`;
            if (groupEntries.some((entry) => /metallic accents/i.test(entry.label))) {
                groupSection.classList.add("door-specs-dashboard-group--metallic-accents");
            }
            if (group.id === "finish") {
                const finishChoices = groupEntries.flatMap((entry) =>
                    entry.valueContent.map((node) => node.textContent).join("").split(",").map((choice) => choice.trim().toLowerCase())
                ).filter(Boolean);
                const woodToneNames = new Set(["natural teak", "burma teak", "dark walnut", "american oak", "wenge", "rosewood"]);
                if (finishChoices.length && finishChoices.every((choice) => woodToneNames.has(choice))) {
                    groupSection.classList.add("door-specs-dashboard-group--wood-tones");
                }
            }

            const groupHeading = document.createElement("h3");
            const icon = document.createElement("span");
            icon.className = "door-specs-dashboard-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.innerHTML = `<svg viewBox="0 0 24 24" focusable="false">${groupIcons[group.id] || groupIcons.additional}</svg>`;
            const headingText = document.createElement("span");
            headingText.textContent = groupEntries.length === 1 && !((isUvLayout || isEmbossedLayout) && group.id === "finish")
                ? groupEntries[0].label
                : group.title;
            groupHeading.append(icon, headingText);
            groupSection.append(groupHeading);

            const grid = document.createElement("div");
            grid.className = "door-specs-dashboard-grid";
            const groupTitle = group.title.toLowerCase().replace(/[^a-z0-9]/g, "");
            groupEntries.forEach((entry) => {
                const row = document.createElement("article");
                row.className = "door-specs-dashboard-row";
                if (/metallic accents/i.test(entry.label)) row.classList.add("door-specs-dashboard-row--metallic-accents");

                const value = document.createElement("p");
                const rawValue = entry.valueContent.map((node) => node.textContent).join("").trim();
                const isHardwareCompatibility = group.id === "finish" && /hardware compatibility/i.test(entry.label);
                if (group.id === "dimensions" || (group.id === "finish" && !isHardwareCompatibility) || group.id === "panel-layouts" || group.id === "polish") {
                    const fullValue = document.createElement("span");
                    fullValue.className = "door-specs-dashboard-visually-hidden";
                    fullValue.append(...entry.valueContent);
                    value.append(fullValue);

                    const choices = document.createElement("span");
                    choices.className = group.id === "dimensions"
                        ? "door-specs-dashboard-chips"
                        : "door-specs-dashboard-finishes";
                    choices.setAttribute("aria-hidden", "true");
                    rawValue.split(",").map((choice) => choice.trim()).filter(Boolean).forEach((choice) => {
                        const chip = document.createElement("span");
                        chip.className = group.id === "dimensions"
                            ? "door-specs-dashboard-chip"
                            : "door-specs-dashboard-finish";
                        if (group.id === "dimensions") {
                            chip.textContent = choice.replace(/^and\s+/i, "");
                        } else {
                            const swatch = document.createElement("span");
                            const toneClass = choice.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
                            swatch.className = `door-specs-dashboard-swatch door-specs-dashboard-swatch--${toneClass}`;
                            swatch.style.backgroundColor = getFinishColor(choice);
                            chip.append(swatch, document.createTextNode(choice));
                        }
                        choices.append(chip);
                    });
                    value.append(choices);
                } else {
                    value.append(...entry.valueContent);
                }

                const normalizedLabel = entry.label.toLowerCase().replace(/[^a-z0-9]/g, "");
                if (isHardwareCompatibility) row.classList.add("door-specs-dashboard-row--hardware");
                const visibleHeading = groupEntries.length === 1
                    ? normalizedLabel
                    : groupTitle;
                if (normalizedLabel !== visibleHeading) {
                    const label = document.createElement("h4");
                    label.append(...entry.labelContent);
                    row.append(label);
                } else {
                    row.classList.add("door-specs-dashboard-row--title-value");
                }

                row.append(value);
                grid.append(row);
            });
            groupSection.append(grid);

            if (stackedColumns) {
                const targetColumn = ["core", "surface", "edge"].includes(group.id)
                    ? stackedColumns.left
                    : stackedColumns.right;
                targetColumn.append(groupSection);
            } else {
                content.append(groupSection);
            }
        });

        dashboard.append(content);
        section.replaceChildren(dashboardHeading, dashboard);
    });
});
