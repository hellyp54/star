// src/data/staticCatalog.js
// ============================================================
// DATA SOURCE SWITCH — Comment/Uncomment ONE line below:
// ============================================================
// export const USE_STATIC_DATA = false; // <-- API ONLY (Active)
export const USE_STATIC_DATA = true; // <-- STATIC ONLY (No API calls)

export const CATEGORY_DIRECTORY = {
    "all-products": {
        title: "All Promotional Products",
        description:
            "Explore our full Australian wholesale catalog of plain, customised, and branded promotional merchandise.",
        subCategories: [],
    },
    clothing: {
        title: "Clothing",
        description:
            "Breathable polos, heavyweight tees, corporate shirts, and custom workwear ready for screen printing, embroidery, DTG, or heat pressing.",
        subCategories: [
            { label: "Polo Shirts", slug: "polo-shirts" },
            { label: "T-Shirts", slug: "t-shirts" },
            { label: "Hoodies & Fleeces", slug: "hoodies-fleeces" },
            { label: "Corporate Shirts", slug: "corporate-shirts" },
            { label: "Workwear", slug: "workwear" },
            { label: "Jackets", slug: "jackets" },
        ],
    },
    bags: {
        title: "Bags",
        description:
            "Durable backpacks, conference totes, cooler bags, duffles, and satchels designed with a generous branding canvas.",
        subCategories: [
            { label: "Backpacks", slug: "backpacks" },
            { label: "Tote Bags", slug: "tote-bags" },
            { label: "Cooler Bags", slug: "cooler-bags" },
            { label: "Duffle Bags", slug: "duffle-bags" },
            { label: "Satchels", slug: "satchels" },
            { label: "Eco Calico Bags", slug: "eco-calico-bags" },
        ],
    },
    drinkware: {
        title: "Drinkware",
        description:
            "Insulated stainless bottles, reusable coffee cups, and ceramic mugs laser-engraved or printed with your logo.",
        subCategories: [
            { label: "Coffee Cups", slug: "coffee-cups" },
            { label: "Insulated Bottles", slug: "insulated-bottles" },
            { label: "Ceramic Mugs", slug: "ceramic-mugs" },
        ],
    },
    "exhibitions-events": {
        title: "Exhibitions & Events",
        description: "Trade show banners, lanyards, tablecloths, and conference packs.",
        subCategories: [
            { label: "Lanyards", slug: "lanyards" },
            { label: "Pull-Up Banners", slug: "pull-up-banners" },
        ],
    },
    "fun-games": {
        title: "Fun & Games",
        description: "Memorable event giveaways, outdoor items, and promotional novelties.",
        subCategories: [
            { label: "Stress Balls", slug: "stress-balls" },
            { label: "Plush Toys", slug: "plush-toys" },
        ],
    },
    headwear: {
        title: "Headwear",
        description: "Embroidered baseball caps, bucket hats, beanies, and visors.",
        subCategories: [
            { label: "Baseball Caps", slug: "baseball-caps" },
            { label: "Bucket Hats", slug: "bucket-hats" },
        ],
    },
    "more-products": {
        title: "More Products",
        description: "Pens, tech powerbanks, umbrellas, keyrings, and executive gift sets.",
        subCategories: [
            { label: "Pens & Stationery", slug: "pens-stationery" },
            { label: "Tech & Powerbanks", slug: "tech-powerbanks" },
        ],
    },
};

export const STATIC_PRODUCTS = [
    {
        id: "prod-1",
        sku: "P510LS",
        name: "Academy Womens Short Sleeve Polo",
        slug: "academy-womens-short-sleeve-polo",
        categorySlug: "clothing",
        subCategorySlug: "polo-shirts",
        subCategoryLabel: "Polo Shirts",
        supplierName: "Biz Collection",
        startingPrice: 24.28,
        moq: 1,
        badge: "BIZ COOL™",
        leadTime: "5–7 business days",
        sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
        colors: ["#94a3b8", "#0B1F3A", "#1e3a8a", "#0284c7", "#000000", "#e2e8f0"],
        colorVariants: [
            { name: "Slate Grey", hex: "#94a3b8", image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80" },
            { name: "Navy", hex: "#0B1F3A", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80" },
            { name: "Black", hex: "#000000", image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80" },
        ],
        image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
        ],
        description:
            "Lightweight 160 GSM BIZ COOL™ breathable polyester polo tailored for corporate teams, hospitality, and active promotions. Moisture-wicking finish keeps staff comfortable all day.",
        pricingTiers: [
            { qty: 1, price: 29.9 },
            { qty: 25, price: 26.5 },
            { qty: 50, price: 25.1 },
            { qty: 100, price: 24.28 },
        ],
        brandingOptions: ["Embroidery (Left Chest)", "Screen Print", "Digital Transfer"],
        specifications: {
            Material: "100% BIZ COOL™ Breathable Polyester (160 GSM)",
            Sizes: "XS – 3XL",
            "UPF Rating": "UPF 50+ Excellent",
            Packaging: "Individual Polybag",
        },
    },
    {
        id: "prod-2",
        sku: "P520MS",
        name: "Executive Pique Corporate Polo",
        slug: "executive-pique-corporate-polo",
        categorySlug: "clothing",
        subCategorySlug: "polo-shirts",
        subCategoryLabel: "Polo Shirts",
        supplierName: "Star Apparel",
        startingPrice: 21.5,
        moq: 25,
        badge: "Embroidered",
        leadTime: "7–10 business days",
        sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
        colors: ["#0B1F3A", "#334155", "#F5B800"],
        colorVariants: [
            { name: "Navy", hex: "#0B1F3A", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80" },
            { name: "Charcoal", hex: "#334155", image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80" },
            { name: "Gold", hex: "#F5B800", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80" },
        ],
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
        gallery: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80"],
        description:
            "Classic cotton-rich pique knit polo with knitted collar and reinforced placket. Designed for crisp logo embroidery.",
        pricingTiers: [
            { qty: 25, price: 24.9 },
            { qty: 50, price: 23.2 },
            { qty: 100, price: 21.5 },
        ],
        brandingOptions: ["Embroidery", "Heat Press"],
        specifications: {
            Material: "65% Cotton / 35% Polyester Pique (210 GSM)",
            Sizes: "S – 5XL",
            Fit: "Modern Corporate Fit",
        },
    },
    {
        id: "prod-3",
        sku: "T204HV",
        name: "Heavyweight Event Promotional Tee",
        slug: "heavyweight-event-promotional-tee",
        categorySlug: "clothing",
        subCategorySlug: "t-shirts",
        subCategoryLabel: "T-Shirts",
        supplierName: "Star Apparel",
        startingPrice: 9.8,
        moq: 50,
        badge: "Wholesale",
        leadTime: "5–7 business days",
        sizes: ["XS", "S", "M", "L", "XL", "2XL"],
        colors: ["#0f172a", "#FFFFFF", "#1B5E3F", "#F5B800"],
        colorVariants: [
            { name: "Midnight", hex: "#0f172a", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80" },
            { name: "White", hex: "#FFFFFF", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80" },
        ],
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80",
        gallery: ["https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80"],
        description:
            "190 GSM combed cotton crew neck tee built for trade shows, festivals, and high-volume brand campaigns.",
        pricingTiers: [
            { qty: 50, price: 12.4 },
            { qty: 100, price: 10.9 },
            { qty: 250, price: 9.8 },
        ],
        brandingOptions: ["Screen Print (Front/Back)", "DTG Print"],
        specifications: {
            Material: "100% Combed Ring-Spun Cotton (190 GSM)",
            Sizes: "XS – 3XL",
            Neckline: "Ribbed Crew Neck",
        },
    },
    {
        id: "prod-4",
        sku: "H301FL",
        name: "Brushed Fleece Corporate Hoodie",
        slug: "brushed-fleece-corporate-hoodie",
        categorySlug: "clothing",
        subCategorySlug: "hoodies-fleeces",
        subCategoryLabel: "Hoodies & Fleeces",
        supplierName: "Star Apparel",
        startingPrice: 34.9,
        moq: 20,
        badge: "Winter Pick",
        leadTime: "7–10 business days",
        sizes: ["XS", "S", "M", "L", "XL", "2XL"],
        colors: ["#0B1F3A", "#1e293b", "#64748b"],
        colorVariants: [
            { name: "Navy", hex: "#0B1F3A", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80" },
            { name: "Charcoal", hex: "#1e293b", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80" },
        ],
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
        gallery: ["https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80"],
        description:
            "Warm 320 GSM brushed fleece pullover hoodie with double-lined hood, kangaroo pocket, and anti-pill finish.",
        pricingTiers: [
            { qty: 20, price: 39.5 },
            { qty: 50, price: 36.8 },
            { qty: 100, price: 34.9 },
        ],
        brandingOptions: ["Embroidery", "Screen Print", "Supacolour Transfer"],
        specifications: {
            Material: "80% Cotton / 20% Polyester Brushed Fleece (320 GSM)",
            Sizes: "XS – 3XL",
            Pocket: "Front Kangaroo Pocket",
        },
    },
    {
        id: "prod-5",
        sku: "BG401AE",
        name: "Aeronaut Backpack 25",
        slug: "aeronaut-backpack-25",
        categorySlug: "bags",
        subCategorySlug: "backpacks",
        subCategoryLabel: "Backpacks",
        supplierName: "PromoBags AU",
        startingPrice: 42.0,
        moq: 25,
        badge: "Featured",
        leadTime: "7–10 business days",
        sizes: ["Qty"],
        colors: ["#0f172a", "#0B1F3A", "#475569"],
        colorVariants: [
            { name: "Black", hex: "#0f172a", image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80" },
            { name: "Navy", hex: "#0B1F3A", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80" },
        ],
        image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
        ],
        description:
            "25L water-resistant corporate laptop backpack with padded 16-inch laptop sleeve, luggage pass-through strap, and front organizer pocket.",
        pricingTiers: [
            { qty: 25, price: 47.5 },
            { qty: 50, price: 44.2 },
            { qty: 100, price: 42.0 },
        ],
        brandingOptions: ["Embroidery", "Digital Transfer", "Metal Badge Engraving"],
        specifications: {
            Capacity: "25 Litres",
            Material: "600D Recycled RPET Polyester",
            "Laptop Sleeve": "Fits up to 16-inch laptop",
            Dimensions: "46cm H x 31cm W x 17cm D",
        },
    },
    {
        id: "prod-6",
        sku: "BG402BH",
        name: "Bobby Hero Backpack",
        slug: "bobby-hero-backpack",
        categorySlug: "bags",
        subCategorySlug: "backpacks",
        subCategoryLabel: "Backpacks",
        supplierName: "PromoBags AU",
        startingPrice: 54.5,
        moq: 20,
        badge: "Anti-Theft",
        leadTime: "7–10 business days",
        sizes: ["Qty"],
        colors: ["#0f172a", "#1B5E3F", "#64748b"],
        colorVariants: [
            { name: "Black", hex: "#0f172a", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80" },
        ],
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
        gallery: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"],
        description:
            "Cut-proof anti-theft commuter backpack featuring hidden zippers, integrated USB charging port, and RFID-protected pockets.",
        pricingTiers: [
            { qty: 20, price: 61.0 },
            { qty: 50, price: 57.5 },
            { qty: 100, price: 54.5 },
        ],
        brandingOptions: ["Digital Transfer", "Screen Print"],
        specifications: {
            Capacity: "18 Litres",
            Material: "Recycled RPET Cut-Resistant Fabric",
            Features: "Hidden Zippers, USB Port, RFID Pocket",
        },
    },
    {
        id: "prod-7",
        sku: "DR501SM",
        name: "Summit Vacuum Insulated Bottle 750ml",
        slug: "summit-vacuum-insulated-bottle-750ml",
        categorySlug: "drinkware",
        subCategorySlug: "insulated-bottles",
        subCategoryLabel: "Insulated Bottles",
        supplierName: "HydraPromo AU",
        startingPrice: 14.2,
        moq: 50,
        badge: "Laser Engraved",
        leadTime: "5–7 business days",
        sizes: ["Qty"],
        colors: ["#0B1F3A", "#1B5E3F", "#FFFFFF", "#000000"],
        colorVariants: [
            { name: "Navy", hex: "#0B1F3A", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80" },
            { name: "Matte Black", hex: "#000000", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80" },
        ],
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
        gallery: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80"],
        description:
            "Double-wall 304 stainless steel vacuum bottle with matte powder-coated finish. Keeps drinks cold for 24 hours or hot for 12 hours.",
        pricingTiers: [
            { qty: 50, price: 16.5 },
            { qty: 100, price: 15.1 },
            { qty: 250, price: 14.2 },
        ],
        brandingOptions: ["Rotary Laser Engraving", "360° Rotary Digital Print", "Pad Print"],
        specifications: {
            Capacity: "750ml",
            Material: "Food-Grade 304 Stainless Steel (BPA Free)",
            Finish: "Matte Powder Coat",
            Packaging: "Individual Kraft Gift Box",
        },
    },
];

// Maps a static product into the exact shape CategoryPage cards expect
export const mapStaticProductToCard = (item) => ({
    ...item,
    imageAlt: item.name,
    raw: null,
});

// Maps a static product into the exact shape ProductDetailPage expects
export const mapStaticProductToDetail = (item) => {
    if (!item) return null;
    const categoryLabel =
        CATEGORY_DIRECTORY[item.categorySlug]?.title || item.categorySlug;

    const images = (item.gallery?.length ? item.gallery : [item.image]).map(
        (url, idx) => ({
            url,
            thumb: url,
            alt: `${item.name} view ${idx + 1}`,
        })
    );

    const priceGroups = [
        {
            key: "plain-stock",
            name: "Plain Stock (Unbranded)",
            type: "Plain Stock",
            undecorated: true,
            leadTime: item.leadTime || "3–5 business days",
            setup: 0,
            currency: "AUD",
            description: "Supplied plain without decoration.",
            priceBreaks: item.pricingTiers || [],
        },
        ...(item.brandingOptions || []).map((option, idx) => ({
            key: `brand-${idx}`,
            name: option,
            type: option,
            undecorated: false,
            leadTime: item.leadTime || "7–10 business days",
            setup: 55,
            currency: "AUD",
            description: `Includes 1-position ${option}.`,
            priceBreaks: (item.pricingTiers || []).map((tier) => ({
                qty: tier.qty,
                price: Number((tier.price + 2.5).toFixed(2)),
            })),
        })),
    ];

    return {
        id: item.id,
        sku: item.sku,
        name: item.name,
        slug: item.slug,
        categorySlug: item.categorySlug,
        categoryLabel,
        subCategorySlug: item.subCategorySlug,
        subCategoryLabel: item.subCategoryLabel,
        supplierName: item.supplierName || "Star Promotions",
        shortFeatures: item.description,
        fullDescriptionHtml: `<p>${item.description}</p>`,
        rating: 5,
        moq: item.moq || 1,
        images,
        colors: item.colorVariants?.length
            ? item.colorVariants
            : (item.colors || []).map((hex, i) => ({
                  name: `Colour ${i + 1}`,
                  hex,
                  image: item.image,
              })),
        sizes: item.sizes?.length ? item.sizes : ["Qty"],
        priceGroups,
        priceDisclaimer: "All prices shown in AUD excluding GST.",
        sampleInfo: {
            label: "Product Sample",
            priceText: "Available at unit cost + express freight",
        },
        specifications: Object.entries(item.specifications || {}).map(
            ([label, value]) => ({ label, value: String(value) })
        ),
        productTags: [
            { label: categoryLabel, count: null },
            { label: item.subCategoryLabel, count: null },
            ...(item.badge ? [{ label: item.badge, count: null }] : []),
        ],
        attachedFiles: { lineArt: [], sizeCharts: [] },
    };
};