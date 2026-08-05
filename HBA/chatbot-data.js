// ==========================================================================
// HBA Store Chatbot — Data Layer
// Product catalog mirrors products.html exactly (id, name, price, category).
// Keep this file in sync if products.html changes.
// ==========================================================================

const HBA_PRODUCTS = [
  { id: 1,  name: "AeroFlex Runner",     category: "Sneakers", price: 119, status: "In stock", tags: ["Lightweight", "High performance"], image: "assets/aeroflex-runner.avif" },
  { id: 2,  name: "Urban Glide X",       category: "Sneakers", price: 99,  status: "In stock", tags: ["Street style", "Responsive sole"], image: "assets/urban-glideX.webp" },
  { id: 3,  name: "Velocity Prime",      category: "Sneakers", price: 139, status: "In stock", tags: ["Speed optimized", "Premium cushion"], image: "assets/velocity-prime.jpg" },
  { id: 4,  name: "StreetWave 2.0",      category: "Sneakers", price: 129, status: "Limited",  tags: ["Bold design", "Premium leather"], image: "assets/streetwave.webp" },
  { id: 5,  name: "NitroBoost Sprint",   category: "Sneakers", price: 149, status: "In stock", tags: ["Explosive comfort", "Racing inspired"], image: "assets/nitro-boost.jpg" },
  { id: 6,  name: "CloudStep Fusion",    category: "Sneakers", price: 109, status: "In stock", tags: ["Cloud-like comfort", "Hybrid design"], image: "assets/cloudstep.avif" },
  { id: 7,  name: "PulseFlow Trainer",   category: "Sneakers", price: 119, status: "In stock", tags: ["Energetic feel", "Responsive cushion"], image: "assets/pulse-flow.jpg" },
  { id: 8,  name: "HyperEdge Pro",       category: "Sneakers", price: 159, status: "In stock", tags: ["Sharp performance", "Pro level tech"], image: "assets/hyperedge-pro.jpg" },

  { id: 9,  name: "Classic WalkMate",    category: "Casual", price: 75, status: "In stock", tags: ["All-day comfort", "Timeless design"], image: "assets/walkmate.webp" },
  { id: 10, name: "RetroNova Low",       category: "Casual", price: 85, status: "In stock", tags: ["Vintage vibes", "Modern comfort"], image: "assets/retronova.webp" },
  { id: 11, name: "ComfortEase Slip-On", category: "Casual", price: 65, status: "In stock", tags: ["No laces", "Easy wear"], image: "assets/comfortease.jpeg" },
  { id: 12, name: "MetroCraft Canvas",   category: "Casual", price: 79, status: "In stock", tags: ["Urban style", "Canvas material"], image: "assets/metrocraft.webp" },
  { id: 13, name: "SoftStep Lounge",     category: "Casual", price: 69, status: "In stock", tags: ["Relaxed fit", "Extra cushion"], image: "assets/softstep-lounge.jpg" },
  { id: 14, name: "Everyday FlexWear",   category: "Casual", price: 89, status: "In stock", tags: ["Flexible sole", "Daily wear perfect"], image: "assets/flexwear.jpg" },

  { id: 15, name: "TrailMaster Grip",    category: "Sports", price: 129, status: "In stock", tags: ["Trail ready", "Superior grip"], image: "assets/trailmaster.webp" },
  { id: 16, name: "MountainForge Trek",  category: "Sports", price: 139, status: "In stock", tags: ["Mountain ready", "Durable build"], image: "assets/mountainforge.webp" },
  { id: 17, name: "StormRunner Active",  category: "Sports", price: 119, status: "In stock", tags: ["Weather resistant", "Active sport"], image: "assets/stormrunner.webp" },
  { id: 18, name: "TerraGrip Explorer",  category: "Sports", price: 149, status: "In stock", tags: ["Exploration ready", "Terrain grip"], image: "assets/terragrip.jpg" },

  { id: 19, name: "EliteCraft Oxford",   category: "Formal", price: 169, status: "In stock", tags: ["Premium leather", "Business elegant"], image: "assets/oxford.jpg" },
  { id: 20, name: "RoyalLine Derby",     category: "Formal", price: 179, status: "Limited",  tags: ["Refined elegance", "Dress ready"], image: "assets/royalline.jpg" },
];

// Human-friendly labels for the 4 categories used across the site
const HBA_CATEGORIES = {
  "Sneakers": "Sneakers",
  "Casual": "Casual / Lifestyle",
  "Sports": "Sports / Outdoor",
  "Formal": "Formal / Dress Shoes",
};

// FAQ knowledge base — consistent with copy already on the site
// (cart.html footer: "Secure payments • Easy returns"; home.html: "Free shipping over $75";
//  cart.html summary: flat $6 shipping when under the free-shipping threshold)
const HBA_FAQS = [
  {
    id: "shipping",
    keywords: ["shipping", "ship", "delivery", "deliver", "arrive", "how long"],
    answer: "Shipping is $6 flat rate, and it's FREE on orders over $75. Most orders arrive within 3–5 business days."
  },
  {
    id: "returns",
    keywords: ["return", "refund", "exchange", "money back", "send back"],
    answer: "We offer easy returns — you can return unworn items in original packaging within 30 days for a full refund or exchange."
  },
  {
    id: "sizing",
    keywords: ["size", "sizing", "fit", "true to size", "wide", "narrow"],
    answer: "Most HBA styles fit true to size. If you're between sizes, we recommend sizing up for a roomier fit, especially for the Sports/Outdoor line. You can set size and color when adding an item to your cart."
  },
  {
    id: "payment",
    keywords: ["payment", "pay", "card", "credit card", "checkout", "cvv"],
    answer: "Checkout accepts major credit/debit cards. Payments are processed securely — this demo store simulates checkout without charging a real card."
  },
  {
    id: "tracking",
    keywords: ["track", "tracking", "order status", "where is my order"],
    answer: "Once your order is placed you'll get an order number on the confirmation screen. This is a demo store, so live tracking isn't wired up yet, but that's exactly how a real order confirmation would work!"
  },
  {
    id: "account",
    keywords: ["login", "log in", "sign in", "account", "sign up", "register", "password"],
    answer: "You can sign in from the login page to access your account and cart. If you're just browsing, you can still add items to your cart without an account."
  },
  {
    id: "stock",
    keywords: ["stock", "available", "in stock", "sold out", "limited"],
    answer: "Most items are marked \"In stock\" and ready to ship. A few styles are marked \"Limited\" — those have reduced availability, so it's worth grabbing them sooner rather than later."
  },
  {
    id: "contact",
    keywords: ["contact", "support", "help desk", "human", "customer service", "talk to someone"],
    answer: "I can help with product questions, recommendations, and store FAQs right here. For anything else, this demo store doesn't have a live support line set up yet."
  },
];
