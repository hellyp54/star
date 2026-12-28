// src\utlis\promoProductMapper.js
const FALLBACK_IMAGE = "https://placehold.co/600x600/EEF3F8/0B1F3A?text=No+Image";

const COLOUR_HEX_MAP = {
    black: "#111827",
    white: "#FFFFFF",
    navy: "#0B1F3A",
    blue: "#1d4ed8",
    royal: "#1e3a8a",
    cyan: "#0284c7",
    red: "#C8102E",
    green: "#1B5E3F",
    yellow: "#F5B800",
    gold: "#F5B800",
    orange: "#ea580c",
    purple: "#7c3aed",
    pink: "#ec4899",
    grey: "#94a3b8",
    gray: "#94a3b8",
    silver: "#cbd5e1",
    brown: "#78350f",
    beige: "#d6c5a9",
    natural: "#d6c5a9",
    pms: "#0B1F3A"
};

export const slugify = (text = "") =>
    String(text)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "general";

const resolveColourHex = (name = "", swatch = []) => {
    if (Array.isArray(swatch) && swatch.length > 0 && swatch[0]) {
        const raw = String(swatch[0]).trim();
        return raw.startsWith("#") ? raw : `#${raw}`;
    }
    const lower = String(name).toLowerCase();
    for (const [key, hex] of Object.entries(COLOUR_HEX_MAP)) {
        if (lower.includes(key)) return hex;
    }
    return "#64748b";
};

/**
 * Extracts lowest unit price, minimum qty, and normalized decoration price groups.
 */
const extractPricing = (raw) => {
    const overview = raw?.overview || {};
    const prices = raw?.product?.prices || {};
    const priceGroups = Array.isArray(prices.price_groups) ? prices.price_groups : [];

    const normalizedGroups = priceGroups
        .map((group, idx) => {
            const base = group?.base_price || {};
            const breaks = Array.isArray(base.price_breaks)
                ? base.price_breaks
                    .filter((b) => b && typeof b.price === "number")
                    .sort((a, b) => a.qty - b.qty)
                : [];

            const labelParts = [
                base.type || group.promodata_decoration || `Option ${idx + 1}`
            ];
            if (base.description) {
                const shortDesc = base.description.split(",").slice(1, 2).join("").trim();
                if (shortDesc) labelParts.push(shortDesc);
            }

            return {
                key: base.key || `group-${idx}`,
                name: labelParts.join(" — "),
                type: base.type || "Standard",
                description: base.description || "",
                setup: Number(base.setup || 0),
                leadTime: base.lead_time || "",
                currency: base.currency || prices.currency_options || "AUD",
                undecorated: Boolean(base.undecorated),
                priceBreaks: breaks
            };
        })
        .filter((g) => g.priceBreaks.length > 0);

    let lowestPrice = null;
    let lowestQty = overview.min_qty > 0 ? overview.min_qty : null;

    normalizedGroups.forEach((g) => {
        g.priceBreaks.forEach((b) => {
            if (lowestPrice === null || b.price < lowestPrice) lowestPrice = b.price;
            if (lowestQty === null || (b.qty > 0 && b.qty < lowestQty)) lowestQty = b.qty;
        });
    });

    return {
        startingPrice: lowestPrice,
        moq: lowestQty || 1,
        currency: prices.currency_options || "AUD",
        priceDisclaimer: prices.price_disclaimer || null,
        priceGroups: normalizedGroups
    };
};

/**
 * Maps a single raw API record into a CategoryPage card object.
 */
export const mapPromoProductToCard = (raw) => {
    const meta = raw?.meta || {};
    const supplier = raw?.supplier || {};
    const overview = raw?.overview || {};
    const prod = raw?.product || {};
    const cat = prod?.categorisation || {};

    const id = meta.id ?? prod.code ?? overview.code;
    const sku = prod.code || overview.code || String(id || "N/A");
    const name = (prod.name || overview.name || "").trim() || `Product ${sku}`;

    const categoryLabel =
        cat?.product_type?.type_group_name ||
        cat?.supplier_category ||
        "All Products";
    const subCategoryLabel =
        cat?.product_type?.type_name ||
        cat?.supplier_subcategory ||
        "General";

    const categorySlug = slugify(categoryLabel);
    const subCategorySlug = slugify(subCategoryLabel);
    // Append meta.id to slug so direct URL loads & refreshes can fetch `/products/:id`
    const slug = `${slugify(name)}-${id}`;

    const firstImgData = Array.isArray(prod.image_data) ? prod.image_data[0] : null;
    const image =
        firstImgData?.medium_square ||
        overview.hero_image ||
        (Array.isArray(prod.images) ? prod.images[0] : null) ||
        FALLBACK_IMAGE;

    const imageAlt = firstImgData?.alt_text || name;

    const coloursList = Array.isArray(prod?.colours?.list) ? prod.colours.list : [];
    const colors = coloursList.map((c) => resolveColourHex(c.name, c.swatch));

    const pricing = extractPricing(raw);
    const isDiscontinued = Boolean(meta.discontinued || prod.discontinued);

    const badge = isDiscontinued
        ? "Discontinued"
        : prod.supplier_brand || supplier.supplier || "Wholesale";

    return {
        id: String(id),
        apiId: id,
        sku,
        name,
        slug,
        categorySlug,
        categoryLabel,
        subCategorySlug,
        subCategoryLabel,
        startingPrice: pricing.startingPrice,
        currency: pricing.currency,
        moq: pricing.moq,
        badge,
        isDiscontinued,
        supplierName: supplier.supplier || overview.supplier || "",
        colors: colors.length > 0 ? colors.slice(0, 6) : [],
        image,
        imageAlt,
        raw
    };
};

/**
 * Maps a single raw API record into the full ProductDetailPage model.
 */
export const mapPromoProductToDetail = (raw) => {
    const meta = raw?.meta || {};
    const supplier = raw?.supplier || {};
    const overview = raw?.overview || {};
    const prod = raw?.product || {};
    const cat = prod?.categorisation || {};

    const card = mapPromoProductToCard(raw);
    const pricing = extractPricing(raw);

    // Images (prefer large_square from image_data, fallback to images array)
    const imageObjects =
        Array.isArray(prod.image_data) && prod.image_data.length > 0
            ? prod.image_data.map((img) => ({
                url: img.large_square || img.original || img.medium_square,
                thumb: img.small_square || img.medium_square || img.original,
                alt: img.alt_text || card.name
            }))
            : (Array.isArray(prod.images) ? prod.images : []).map((url) => ({
                url,
                thumb: url,
                alt: card.name
            }));

    if (imageObjects.length === 0) {
        imageObjects.push({ url: FALLBACK_IMAGE, thumb: FALLBACK_IMAGE, alt: card.name });
    }

    // Colours
    const coloursList = Array.isArray(prod?.colours?.list) ? prod.colours.list : [];
    const colors =
        coloursList.length > 0
            ? coloursList.map((c) => ({
                name: c.name || "Standard",
                hex: resolveColourHex(c.name, c.swatch),
                image: c.image || null
            }))
            : [{ name: "Standard", hex: "#0B1F3A", image: null }];

    // Extract sizes if present in product.details; otherwise use single Standard qty box
    const detailsArr = Array.isArray(prod.details) ? prod.details : [];
    const sizeDetail = detailsArr.find((d) =>
        /^sizes?$/i.test(String(d?.name || "").trim())
    );
    const parsedSizes = sizeDetail?.detail
        ? sizeDetail.detail
            .split(/[,/|]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    const sizes = parsedSizes.length > 0 ? parsedSizes : ["Qty"];

    // Specifications built dynamically from API fields + product.details
    const specifications = [
        {
            label: "Stock Status",
            value: card.isDiscontinued ? "Discontinued" : "Active / Available"
        },
        ...(supplier.supplier
            ? [
                {
                    label: "Supplier",
                    value: supplier.supplier_appa_member_number
                        ? `${supplier.supplier} (APPA: ${supplier.supplier_appa_member_number})`
                        : supplier.supplier
                }
            ]
            : []),
        ...(cat?.product_type?.type_name_text
            ? [{ label: "Category Path", value: cat.product_type.type_name_text }]
            : []),
        ...(prod.supplier_brand
            ? [{ label: "Brand", value: prod.supplier_brand }]
            : []),
        ...detailsArr
            .filter((d) => d?.name && d?.detail)
            .map((d) => ({
                label: d.name,
                value: d.detail
            }))
    ];

    // Attributes / Tags from promodata_attributes & categorisation
    const promoAttrs = Array.isArray(cat.promodata_attributes)
        ? cat.promodata_attributes
        : [];
    const productTags = [
        ...promoAttrs,
        cat?.product_type?.type_group_name,
        cat?.product_type?.type_name,
        cat?.supplier_subcategory
    ]
        .filter(Boolean)
        .filter((v, i, arr) => arr.indexOf(v) === i)
        .map((label) => ({ label, count: null }));

    // Attached files (line art, size charts, videos)
    const attachedFiles = {
        lineArt: Array.isArray(prod?.attached_files?.line_art)
            ? prod.attached_files.line_art
            : [],
        sizeCharts: Array.isArray(prod?.attached_files?.size_charts)
            ? prod.attached_files.size_charts
            : [],
        videos: Array.isArray(prod?.attached_files?.videos)
            ? prod.attached_files.videos
            : []
    };

    return {
        ...card,
        rating: 0,
        reviewCount: 0,
        shortFeatures:
            prod.description ||
            "Contact our team for full product specifications and wholesale branding options.",
        fullDescriptionHtml: prod.description
            ? `<p>${prod.description.replace(/\n/g, "<br/>")}</p>`
            : "<p>Full product description is available on request.</p>",
        images: imageObjects,
        priceGroups: pricing.priceGroups,
        priceDisclaimer: pricing.priceDisclaimer,
        sampleInfo: {
            label: "1 pc (unbranded)",
            priceText:
                pricing.startingPrice !== null
                    ? `$${pricing.startingPrice.toFixed(2)} + Freight (excl. GST)`
                    : "Contact us for sample pricing"
        },
        colors,
        sizes,
        specifications,
        productTags,
        attachedFiles,
        supplierWebsite: prod.supplier_website_page || null,
        canCheckStock: Boolean(meta.can_check_stock),
        discontinuedReason: meta.discontinued_reason || null
    };
};

/**
 * Extracts trailing numeric PromoData ID from productSlug (e.g. "dispenser-stand-2" -> "2").
 */
export const extractIdFromSlug = (productSlug = "") => {
    const match = String(productSlug).match(/-(\d+)$/);
    return match ? match[1] : null;
};