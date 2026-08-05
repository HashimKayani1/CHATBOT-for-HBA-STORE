// ==========================================================================
// HBA Store Chatbot — Widget + Engine
// Self-contained, no external API calls. Runs entirely client-side against
// the real product catalog in chatbot-data.js so answers always match the
// store (products, prices, categories, stock, and FAQs).
// ==========================================================================

(function () {
  "use strict";

  // ---------------------------------------------------------------------
  // 1. Build the widget DOM
  // ---------------------------------------------------------------------
  function buildWidget() {
    const root = document.createElement("div");
    root.id = "hba-chatbot-root";
    root.innerHTML = `
      <button id="hba-chat-toggle" aria-label="Open chat assistant">
        <span class="hba-chat-icon-open">💬</span>
        <span class="hba-chat-icon-close">✕</span>
      </button>
      <div id="hba-chat-window" role="dialog" aria-label="HBA Store Assistant">
        <div id="hba-chat-header">
          <div class="hba-chat-header-info">
            <div class="hba-chat-avatar">🛍️</div>
            <div>
              <div class="hba-chat-title">HBA Assistant</div>
              <div class="hba-chat-subtitle"><span class="hba-dot"></span> Online</div>
            </div>
          </div>
          <button id="hba-chat-close" aria-label="Close chat">✕</button>
        </div>
        <div id="hba-chat-messages"></div>
        <div id="hba-chat-quickreplies"></div>
        <form id="hba-chat-form">
          <input id="hba-chat-input" type="text" placeholder="Ask about products, sizing, shipping..." autocomplete="off" />
          <button type="submit" id="hba-chat-send" aria-label="Send message">➤</button>
        </form>
      </div>
    `;
    document.body.appendChild(root);
  }

  // ---------------------------------------------------------------------
  // 2. Helpers
  // ---------------------------------------------------------------------
  function fmtPrice(n) {
    return "$" + n;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function productCardHtml(p) {
    return `
      <div class="hba-product-card">
        <img src="${p.image}" alt="${escapeHtml(p.name)}" />
        <div class="hba-product-info">
          <div class="hba-product-name">${escapeHtml(p.name)}</div>
          <div class="hba-product-meta">${HBA_CATEGORIES[p.category]} • ${p.status}</div>
          <div class="hba-product-tags">${p.tags.join(" • ")}</div>
          <div class="hba-product-bottom">
            <span class="hba-product-price">${fmtPrice(p.price)}</span>
            <a href="products.html" class="hba-product-link">View</a>
          </div>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------------
  // 3. Intent detection & response engine
  // ---------------------------------------------------------------------
  function findProductMentions(msgLower) {
    return HBA_PRODUCTS.filter((p) => {
      const nameLower = p.name.toLowerCase();
      if (msgLower.includes(nameLower)) return true;
      // also match on individual significant words of the product name (len > 3)
      const words = nameLower.split(/[\s-]+/).filter((w) => w.length > 3);
      return words.some((w) => msgLower.includes(w));
    });
  }

  function detectCategory(msgLower) {
    const map = {
      Sneakers: ["sneaker", "sneakers", "running shoe", "run", "runner", "jog"],
      Casual: ["casual", "lifestyle", "everyday", "slip-on", "slip on", "canvas", "loafer"],
      Sports: ["sport", "sports", "outdoor", "trail", "hike", "hiking", "mountain", "trek"],
      Formal: ["formal", "dress shoe", "dress shoes", "oxford", "derby", "office", "business", "wedding", "suit"],
    };
    for (const cat in map) {
      if (map[cat].some((kw) => msgLower.includes(kw))) return cat;
    }
    return null;
  }

  function detectBudget(msgLower) {
    // "under $100", "under 100", "less than 90", "below 80"
    let m = msgLower.match(/(?:under|below|less than|<)\s*\$?(\d{2,4})/);
    if (m) return { max: parseInt(m[1], 10) };
    m = msgLower.match(/(?:over|above|more than|>)\s*\$?(\d{2,4})/);
    if (m) return { min: parseInt(m[1], 10) };
    m = msgLower.match(/\$?(\d{2,4})\s*(?:to|-)\s*\$?(\d{2,4})/);
    if (m) return { min: parseInt(m[1], 10), max: parseInt(m[2], 10) };
    if (/\b(cheap|affordable|budget|inexpensive)\b/.test(msgLower)) return { max: 90 };
    if (/\b(premium|expensive|luxury|top of the line|high end)\b/.test(msgLower)) return { min: 140 };
    return null;
  }

  function recommend(msgLower) {
    const category = detectCategory(msgLower);
    const budget = detectBudget(msgLower);

    let pool = HBA_PRODUCTS.slice();
    if (category) pool = pool.filter((p) => p.category === category);
    if (budget) {
      if (budget.min != null) pool = pool.filter((p) => p.price >= budget.min);
      if (budget.max != null) pool = pool.filter((p) => p.price <= budget.max);
    }

    // Prefer in-stock, then sort by price ascending for a sensible spread
    pool.sort((a, b) => {
      if (a.status !== b.status) return a.status === "In stock" ? -1 : 1;
      return a.price - b.price;
    });

    return { category, budget, results: pool.slice(0, 3) };
  }

  function respond(userMsg) {
    const msgLower = userMsg.toLowerCase().trim();

    // --- Greeting ---
    if (/^(hi|hello|hey|yo|good morning|good afternoon|good evening)\b/.test(msgLower)) {
      return {
        text: "Hey there! 👋 I'm the HBA Store assistant. I can recommend shoes, explain product features, or answer questions about shipping, sizing, and returns. What are you looking for?",
      };
    }

    // --- Thanks ---
    if (/\b(thanks|thank you|thx|appreciate it)\b/.test(msgLower)) {
      return { text: "You're welcome! Anything else I can help you find? 😊" };
    }

    // --- Specific product mention → feature explanation ---
    const mentioned = findProductMentions(msgLower);
    if (mentioned.length > 0) {
      const p = mentioned[0];
      return {
        text: `**${p.name}** — ${HBA_CATEGORIES[p.category]}\n${p.tags.join(" • ")}\nPrice: ${fmtPrice(p.price)} • ${p.status}`,
        products: [p],
      };
    }

    // --- FAQ matching ---
    for (const faq of HBA_FAQS) {
      if (faq.keywords.some((kw) => msgLower.includes(kw))) {
        return { text: faq.answer };
      }
    }

    // --- Recommendation / browsing intent ---
    const recoTriggers = ["recommend", "suggest", "looking for", "show me", "need shoes", "need a shoe", "want", "options", "what do you have", "categories", "category"];
    const category = detectCategory(msgLower);
    const budget = detectBudget(msgLower);
    if (category || budget || recoTriggers.some((kw) => msgLower.includes(kw))) {
      const { results, category: cat, budget: bud } = recommend(msgLower);
      if (results.length === 0) {
        return { text: "I couldn't find a match for that exact combination — try a different category or price range, or browse the full catalog on the Products page." };
      }
      let intro = "Here's what I'd recommend";
      if (cat) intro += ` in ${HBA_CATEGORIES[cat]}`;
      if (bud && bud.max != null) intro += ` under ${fmtPrice(bud.max)}`;
      if (bud && bud.min != null) intro += ` above ${fmtPrice(bud.min)}`;
      intro += ":";
      return { text: intro, products: results };
    }

    // --- List categories fallback trigger ---
    if (/\bwhat.*(sell|have|offer)\b/.test(msgLower)) {
      return {
        text: "We carry four categories: Sneakers, Casual/Lifestyle, Sports/Outdoor, and Formal/Dress Shoes — 20 styles in total, from $65 to $179. Want a recommendation from one of these?",
      };
    }

    // --- Fallback ---
    return {
      text: "I'm not sure I caught that. I can help you find a shoe (try \"recommend running shoes under $120\"), explain a product (\"tell me about the EliteCraft Oxford\"), or answer FAQs about shipping, sizing, and returns.",
      quickReplies: ["Recommend sneakers", "Shipping info", "Sizing help", "Show formal shoes"],
    };
  }

  // ---------------------------------------------------------------------
  // 4. UI wiring
  // ---------------------------------------------------------------------
  function init() {
    buildWidget();

    const toggleBtn = document.getElementById("hba-chat-toggle");
    const closeBtn = document.getElementById("hba-chat-close");
    const chatWindow = document.getElementById("hba-chat-window");
    const messagesEl = document.getElementById("hba-chat-messages");
    const quickRepliesEl = document.getElementById("hba-chat-quickreplies");
    const form = document.getElementById("hba-chat-form");
    const input = document.getElementById("hba-chat-input");

    function scrollToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function addBubble(text, who) {
      const bubble = document.createElement("div");
      bubble.className = "hba-msg hba-msg-" + who;
      // simple **bold** support and newlines
      const html = escapeHtml(text)
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "<br>");
      bubble.innerHTML = html;
      messagesEl.appendChild(bubble);
      scrollToBottom();
    }

    function addProducts(products) {
      const wrap = document.createElement("div");
      wrap.className = "hba-product-grid";
      wrap.innerHTML = products.map(productCardHtml).join("");
      messagesEl.appendChild(wrap);
      scrollToBottom();
    }

    function addTyping() {
      const bubble = document.createElement("div");
      bubble.className = "hba-msg hba-msg-bot hba-typing";
      bubble.id = "hba-typing-indicator";
      bubble.innerHTML = "<span></span><span></span><span></span>";
      messagesEl.appendChild(bubble);
      scrollToBottom();
    }

    function removeTyping() {
      const el = document.getElementById("hba-typing-indicator");
      if (el) el.remove();
    }

    function setQuickReplies(list) {
      quickRepliesEl.innerHTML = "";
      if (!list || list.length === 0) {
        quickRepliesEl.style.display = "none";
        return;
      }
      quickRepliesEl.style.display = "flex";
      list.forEach((label) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hba-quick-reply";
        btn.textContent = label;
        btn.addEventListener("click", () => handleUserMessage(label));
        quickRepliesEl.appendChild(btn);
      });
    }

    function handleUserMessage(text) {
      if (!text.trim()) return;
      addBubble(text, "user");
      setQuickReplies([]);
      input.value = "";
      addTyping();

      // tiny delay to feel conversational
      setTimeout(() => {
        removeTyping();
        const res = respond(text);
        addBubble(res.text, "bot");
        if (res.products && res.products.length) addProducts(res.products);
        if (res.quickReplies) setQuickReplies(res.quickReplies);
      }, 350 + Math.random() * 250);
    }

    toggleBtn.addEventListener("click", () => {
      const isOpen = chatWindow.classList.toggle("open");
      toggleBtn.classList.toggle("open", isOpen);
      if (isOpen) input.focus();
    });

    closeBtn.addEventListener("click", () => {
      chatWindow.classList.remove("open");
      toggleBtn.classList.remove("open");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      handleUserMessage(input.value);
    });

    // Welcome message + starter quick replies
    addBubble(
      "Hi! I'm the HBA Store assistant 👟 Ask me to recommend shoes, explain a product, or answer FAQs about sizing, shipping, and returns.",
      "bot"
    );
    setQuickReplies(["Recommend sneakers", "Show formal shoes", "Shipping info", "Sizing help"]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
