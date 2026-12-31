(function () {
  const FAVORITES_KEY = "favorite-recipes";
  const THEME_KEY = "theme";
  let DATA = null;

  const filterState = {
    query: "",
    category: "all",
    quickOnly: false,
    favOnly: false
  };

  let activeRecipeSlug = null;
  let currentServings = 1;

  function t(key, params) {
    return window.RecipeI18n ? window.RecipeI18n.t(key, params) : key;
  }

  function getLang() {
    return window.RecipeI18n ? window.RecipeI18n.getLang() : "en";
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignore storage errors
    }
  }

  /* ── Theme (Dark Mode) ────────────────────────────────────── */
  function getInitialTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {
      // ignore
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch (_) {
      // ignore
    }
    const label = t("theme.toggle");
    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      btn.textContent = isDark ? "☀️" : "🌙";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
  }

  /* ── Favorites ────────────────────────────────────────────── */
  function getFavorites() {
    const list = readJSON(FAVORITES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function toggleFavorite(slug) {
    const favs = getFavorites();
    const idx = favs.indexOf(slug);
    if (idx === -1) favs.push(slug);
    else favs.splice(idx, 1);
    writeJSON(FAVORITES_KEY, favs);
    syncFavoriteButtons();
    if (document.body.dataset.page === "home") {
      applyHomeFilters();
    }
  }

  function syncFavoriteButtons() {
    const favs = getFavorites();
    const favCountEl = document.getElementById("fav-count");
    if (favCountEl) favCountEl.textContent = String(favs.length);

    document.querySelectorAll("[data-fav-slug]").forEach((btn) => {
      const slug = btn.getAttribute("data-fav-slug");
      const isFav = favs.includes(slug);
      const label = isFav ? t("action.favorited") : t("action.favorite");
      btn.classList.toggle("is-favorite", isFav);
      btn.setAttribute("aria-pressed", String(isFav));
      btn.setAttribute("aria-label", label);

      if (btn.classList.contains("action-btn")) {
        const iconSpan = btn.querySelector(".fav-icon");
        const labelSpan = btn.querySelector(".fav-label");
        if (iconSpan) iconSpan.textContent = isFav ? "♥" : "♡";
        if (labelSpan) labelSpan.textContent = label;
      } else {
        btn.textContent = isFav ? "♥" : "♡";
        btn.setAttribute("title", label);
      }
    });
  }

  /* ── Shared Chrome (Skip Link, Header, Footer) ────────────── */
  function getActiveNav() {
    const page = document.body.dataset.page;
    if (page === "home") return "home";
    if (page === "category") {
      return new URLSearchParams(window.location.search).get("id") || "";
    }
    if (page === "recipe" && DATA) {
      const slug = new URLSearchParams(window.location.search).get("slug");
      const recipe = DATA.recipes.find((r) => r.slug === slug);
      return recipe ? recipe.category : "";
    }
    return "";
  }

  function renderHeader(activeNav) {
    const skipLink = document.querySelector(".skip-link");
    if (skipLink) skipLink.textContent = t("a11y.skip");

    const host = document.getElementById("site-header");
    if (!host) return;
    const lang = getLang();

    const navItems = [
      { id: "home", href: "index.html", label: t("nav.home") },
      { id: "breakfast", href: "category.html?id=breakfast", label: t("nav.breakfast") },
      { id: "maindishes", href: "category.html?id=maindishes", label: t("nav.maindishes") },
      { id: "desserts", href: "category.html?id=desserts", label: t("nav.desserts") }
    ];

    const linksHTML = navItems
      .map((item) => {
        const active = item.id === activeNav;
        return `<a${active ? ' class="active" aria-current="page"' : ""} href="${item.href}">${escapeHTML(item.label)}</a>`;
      })
      .join("");

    host.innerHTML = `
      <header class="site-header">
        <nav class="navbar" aria-label="Primary navigation">
          <a class="brand" href="index.html">Project <span>Recipes</span></a>
          <div class="nav-right">
            <div class="nav-links">${linksHTML}</div>
            <div class="lang-switcher" role="group" aria-label="Language">
              <button type="button" data-lang="en"${lang === "en" ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"'}>EN</button>
              <button type="button" data-lang="tr"${lang === "tr" ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"'}>TR</button>
            </div>
            <button type="button" class="theme-toggle" aria-label="${escapeHTML(t("theme.toggle"))}" aria-pressed="false" title="${escapeHTML(t("theme.toggle"))}">🌙</button>
          </div>
        </nav>
      </header>
    `;

    host.querySelectorAll(".lang-switcher button[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (window.RecipeI18n) window.RecipeI18n.setLang(btn.getAttribute("data-lang"));
      });
    });

    host.querySelectorAll(".theme-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "dark" ? "light" : "dark");
      });
    });

    applyTheme(document.documentElement.getAttribute("data-theme") || getInitialTheme());
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML = `<footer class="site-footer"><p>${escapeHTML(t("footer.text"))}</p></footer>`;
  }

  function buildRecipeCardHTML(recipe, lang, headingTag = "h2") {
    const loc = recipe[lang] || recipe.en;
    const alt = recipe.images.heroAlt[lang] || recipe.images.heroAlt.en;
    return `
      <li data-recipe="${escapeHTML(recipe.slug)}" data-category="${escapeHTML(recipe.category)}" data-time="${recipe.totalMinutes}" data-search="${escapeHTML(recipe.searchKeywords)}">
        <div class="card-wrap">
          <a class="card" href="recipe.html?slug=${encodeURIComponent(recipe.slug)}">
            <div class="card-image-wrap">
              <img src="${escapeHTML(recipe.images.hero)}" alt="${escapeHTML(alt)}" loading="lazy">
            </div>
            <div class="card-body">
              <${headingTag} class="card-title">${escapeHTML(loc.title)}</${headingTag}>
              <p class="card-meta">${escapeHTML(loc.cardMeta)}</p>
            </div>
          </a>
          <button type="button" class="card-fav-btn" data-fav-slug="${escapeHTML(recipe.slug)}" aria-label="${escapeHTML(t("action.favorite"))}" aria-pressed="false">♡</button>
        </div>
      </li>
    `;
  }

  function bindFavoriteButtons(scope = document) {
    scope.querySelectorAll("[data-fav-slug]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(btn.getAttribute("data-fav-slug"));
      });
    });
  }

  /* ── Quantity Formatting & Scaling ────────────────────────── */
  const NICE_FRACTIONS = [
    { val: 0, text: "" },
    { val: 0.25, text: "1/4" },
    { val: 1 / 3, text: "1/3" },
    { val: 0.5, text: "1/2" },
    { val: 2 / 3, text: "2/3" },
    { val: 0.75, text: "3/4" },
    { val: 1, text: "" }
  ];

  function formatQuantity(num) {
    if (!Number.isFinite(num) || num <= 0) return String(num);
    const whole = Math.floor(num + 1e-6);
    const frac = num - whole;

    let closest = NICE_FRACTIONS[0];
    let minDiff = Infinity;
    for (const f of NICE_FRACTIONS) {
      const diff = Math.abs(frac - f.val);
      if (diff < minDiff) {
        minDiff = diff;
        closest = f;
      }
    }

    if (minDiff < 0.05) {
      const adjWhole = closest.val === 1 ? whole + 1 : whole;
      if (closest.text) {
        return adjWhole > 0 ? `${adjWhole} ${closest.text}` : closest.text;
      }
      return String(adjWhole);
    }

    const str = String(Math.round(num * 100) / 100);
    return getLang() === "tr" ? str.replace(".", ",") : str;
  }

  function parseQuantity(raw) {
    const cleaned = raw.trim().replace(",", ".");
    const mixed = cleaned.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
    const frac = cleaned.match(/^(\d+)\/(\d+)$/);
    if (frac) return Number(frac[1]) / Number(frac[2]);
    return Number(cleaned);
  }

  function scaleIngredientHTML(html, ratio) {
    if (Math.abs(ratio - 1) < 1e-6) return html;
    const tmp = document.createElement("div");
    tmp.innerHTML = html;

    const qtyRegex = /(^|[\s(>])(\d+\s+\d+\/\d+|\d+\/\d+|\d+[.,]\d+|\d+)(?=\s*(?:cup|cups|su bardağı|yemek kaşığı|çay kaşığı|tablespoon|tablespoons|teaspoon|teaspoons|large|büyük|medium|adet|thick|kalın|slice|slices|dilim|clove|diş|can|konserve|package|paket|pound|kg|g\b|oz\b|ounce))/i;

    const walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    let scaledAny = false;
    while (node) {
      if (!scaledAny && node.nodeValue) {
        const replaced = node.nodeValue.replace(qtyRegex, (match, prefix, numStr) => {
          const val = parseQuantity(numStr);
          if (!Number.isFinite(val)) return match;
          scaledAny = true;
          return `${prefix}${formatQuantity(val * ratio)}`;
        });
        if (scaledAny) {
          node.nodeValue = replaced;
          break;
        }
      }
      node = walker.nextNode();
    }
    return tmp.innerHTML;
  }

  /* ── Home View ────────────────────────────────────────────── */
  function applyHomeFilters() {
    const grid = document.getElementById("all-recipes-grid");
    if (!grid) return;
    const emptyState = document.getElementById("empty-state");
    const countEl = document.getElementById("results-count");
    const pills = document.querySelectorAll(".filter-pill");
    const cards = Array.from(grid.querySelectorAll("li[data-recipe]"));

    const q = filterState.query.trim().toLocaleLowerCase(getLang() === "tr" ? "tr-TR" : "en-US");
    const favs = getFavorites();
    let visible = 0;

    cards.forEach((li) => {
      const slug = li.dataset.recipe || "";
      const cat = li.dataset.category || "";
      const time = Number(li.dataset.time || "0");
      const haystack = `${li.textContent} ${li.dataset.search || ""}`.toLocaleLowerCase("tr-TR");

      const show =
        (!q || haystack.includes(q)) &&
        (filterState.category === "all" || cat === filterState.category) &&
        (!filterState.quickOnly || time <= 30) &&
        (!filterState.favOnly || favs.includes(slug));

      li.hidden = !show;
      if (show) visible++;
    });

    if (emptyState) emptyState.hidden = visible > 0;
    if (countEl) {
      countEl.textContent = visible === 1 ? t("results.one") : t("results.other", { n: visible });
    }

    pills.forEach((pill) => {
      const f = pill.getAttribute("data-filter");
      let active = false;
      if (f === "all") active = filterState.category === "all" && !filterState.quickOnly && !filterState.favOnly;
      else if (f === "quick") active = filterState.quickOnly;
      else if (f === "favorites") active = filterState.favOnly;
      else active = filterState.category === f;
      pill.classList.toggle("active", active);
      pill.setAttribute("aria-pressed", String(active));
    });
  }

  function renderHome() {
    const lang = getLang();
    document.title = t("home.pageTitle");

    const catHeading = document.getElementById("categories-heading");
    const catSub = document.getElementById("categories-subtitle");
    const catGrid = document.getElementById("categories-grid");
    if (catHeading) catHeading.textContent = t("home.title");
    if (catSub) catSub.textContent = t("home.subtitle");

    if (catGrid) {
      catGrid.innerHTML = DATA.categories
        .map((cat) => {
          const count = DATA.recipes.filter((r) => r.category === cat.id).length;
          const countText = count === 1 ? t("cat.count.one") : t("cat.count.other", { n: count });
          const title = cat.title[lang] || cat.title.en;
          const alt = cat.alt[lang] || cat.alt.en;
          return `
            <li>
              <a class="card" href="category.html?id=${encodeURIComponent(cat.id)}">
                <div class="card-image-wrap">
                  <img src="${escapeHTML(cat.image)}" alt="${escapeHTML(alt)}">
                </div>
                <div class="card-body">
                  <h2 class="card-title">${escapeHTML(title)}</h2>
                  <p class="card-meta">${escapeHTML(countText)}</p>
                </div>
              </a>
            </li>
          `;
        })
        .join("");
    }

    const allHeading = document.getElementById("all-recipes-heading");
    const allSub = document.getElementById("all-recipes-subtitle");
    const searchInput = document.getElementById("recipe-search");
    const pillsWrap = document.getElementById("filter-pills");
    const allGrid = document.getElementById("all-recipes-grid");
    const emptyState = document.getElementById("empty-state");

    if (allHeading) allHeading.textContent = t("home.allrecipes.title");
    if (allSub) allSub.textContent = t("home.allrecipes.subtitle");
    if (emptyState) emptyState.textContent = t("search.empty");

    if (searchInput) {
      searchInput.setAttribute("placeholder", t("search.placeholder"));
      searchInput.setAttribute("aria-label", t("search.placeholder"));
      if (searchInput.value !== filterState.query) searchInput.value = filterState.query;
      if (!searchInput.dataset.bound) {
        searchInput.addEventListener("input", () => {
          filterState.query = searchInput.value;
          applyHomeFilters();
        });
        searchInput.dataset.bound = "true";
      }
    }

    if (pillsWrap) {
      pillsWrap.innerHTML = `
        <button type="button" class="filter-pill" data-filter="all" aria-pressed="false">${escapeHTML(t("filter.all"))}</button>
        <button type="button" class="filter-pill" data-filter="breakfast" aria-pressed="false">${escapeHTML(t("nav.breakfast"))}</button>
        <button type="button" class="filter-pill" data-filter="maindishes" aria-pressed="false">${escapeHTML(t("nav.maindishes"))}</button>
        <button type="button" class="filter-pill" data-filter="desserts" aria-pressed="false">${escapeHTML(t("nav.desserts"))}</button>
        <button type="button" class="filter-pill" data-filter="quick" aria-pressed="false">${escapeHTML(t("filter.quick"))}</button>
        <button type="button" class="filter-pill" data-filter="favorites" aria-pressed="false">
          <span>${escapeHTML(t("filter.favorites"))}</span>
          <span id="fav-count" aria-hidden="true">0</span>
        </button>
      `;

      pillsWrap.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          const f = pill.getAttribute("data-filter");
          if (f === "all") {
            filterState.category = "all";
            filterState.quickOnly = false;
            filterState.favOnly = false;
          } else if (f === "quick") {
            filterState.quickOnly = !filterState.quickOnly;
          } else if (f === "favorites") {
            filterState.favOnly = !filterState.favOnly;
          } else {
            filterState.category = filterState.category === f ? "all" : f;
          }
          applyHomeFilters();
        });
      });
    }

    if (allGrid) {
      allGrid.innerHTML = DATA.recipes.map((r) => buildRecipeCardHTML(r, lang, "h3")).join("");
      bindFavoriteButtons(allGrid);
    }

    syncFavoriteButtons();
    applyHomeFilters();
  }

  /* ── Category View ────────────────────────────────────────── */
  function renderCategory() {
    const root = document.getElementById("category-root");
    if (!root) return;
    const lang = getLang();
    const id = new URLSearchParams(window.location.search).get("id");
    const cat = DATA.categories.find((c) => c.id === id);

    if (!cat) {
      document.title = t("error.categoryNotFound");
      root.innerHTML = `
        <div class="empty-state">
          <h1>${escapeHTML(t("error.categoryNotFound"))}</h1>
          <p><a class="breadcrumb" href="index.html">← ${escapeHTML(t("error.backHome"))}</a></p>
        </div>
      `;
      return;
    }

    const pageTitle = (cat.pageTitle && cat.pageTitle[lang]) || cat.title[lang] || cat.title.en;
    const subtitle = cat.subtitle[lang] || cat.subtitle.en;
    const recipes = DATA.recipes.filter((r) => r.category === cat.id);

    document.title = pageTitle;
    root.innerHTML = `
      <div class="page-header">
        <a class="breadcrumb" href="index.html">${escapeHTML(t("breadcrumb.all"))}</a>
        <h1>${escapeHTML(pageTitle)}</h1>
        <p class="page-subtitle">${escapeHTML(subtitle)}</p>
      </div>
      <ul class="card-grid">
        ${recipes.map((r) => buildRecipeCardHTML(r, lang, "h2")).join("")}
      </ul>
    `;

    bindFavoriteButtons(root);
    syncFavoriteButtons();
  }

  /* ── Recipe View ──────────────────────────────────────────── */
  function renderRecipe() {
    const root = document.getElementById("recipe-root");
    if (!root) return;
    const lang = getLang();
    const slug = new URLSearchParams(window.location.search).get("slug");
    const recipe = DATA.recipes.find((r) => r.slug === slug);

    if (!recipe) {
      document.title = t("error.recipeNotFound");
      root.innerHTML = `
        <div class="empty-state">
          <h1>${escapeHTML(t("error.recipeNotFound"))}</h1>
          <p><a class="breadcrumb" href="index.html">← ${escapeHTML(t("error.backHome"))}</a></p>
        </div>
      `;
      return;
    }

    if (activeRecipeSlug !== recipe.slug) {
      activeRecipeSlug = recipe.slug;
      currentServings = recipe.baseServings;
    }

    const loc = recipe[lang] || recipe.en;
    const cat = DATA.categories.find((c) => c.id === recipe.category);
    const catLabel = cat ? cat.title[lang] || cat.title.en : recipe.category;
    const heroAlt = recipe.images.heroAlt[lang] || recipe.images.heroAlt.en;
    const processAlt = recipe.images.processAlt[lang] || recipe.images.processAlt.en;

    document.title = loc.title;

    const summaryHTML = `
      <li><strong>${escapeHTML(t("summary.prep"))}</strong><span>${escapeHTML(loc.summary.prep)}</span></li>
      <li><strong>${escapeHTML(t("summary.cook"))}</strong><span>${escapeHTML(loc.summary.cook)}</span></li>
      ${loc.summary.additional ? `<li><strong>${escapeHTML(t("summary.additional"))}</strong><span>${escapeHTML(loc.summary.additional)}</span></li>` : ""}
      <li><strong>${escapeHTML(t("summary.total"))}</strong><span>${escapeHTML(loc.summary.total)}</span></li>
      <li><strong>${escapeHTML(t("summary.servings"))}</strong><span id="summary-servings">${currentServings}</span></li>
      <li><strong>${escapeHTML(t("summary.yield"))}</strong><span>${escapeHTML(loc.summary.yield)}</span></li>
    `;

    const allNotes = []
      .concat(loc.preHowToSections || [])
      .concat(loc.postHowToSections || []);

    const notesHTML = allNotes.length
      ? `
        <section class="recipe-notes-grid" aria-label="Tips and notes">
          ${allNotes
            .map(
              (sec) => `
              <article class="note-card">
                <h3>${escapeHTML(sec.heading)}</h3>
                ${sec.paragraphs.map((p) => `<p>${escapeHTML(p)}</p>`).join("")}
                ${sec.list ? `<ul class="toppings-list">${sec.list.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` : ""}
              </article>
            `
            )
            .join("")}
        </section>
      `
      : "";

    root.innerHTML = `
      <article class="recipe-article" data-recipe-slug="${escapeHTML(recipe.slug)}" data-base-servings="${recipe.baseServings}">
        <header class="recipe-hero">
          <div class="recipe-hero-top">
            <a class="breadcrumb" href="category.html?id=${encodeURIComponent(recipe.category)}">← ${escapeHTML(catLabel)}</a>
            <div class="recipe-actions">
              <button type="button" class="action-btn" data-fav-slug="${escapeHTML(recipe.slug)}" aria-pressed="false">
                <span class="fav-icon" aria-hidden="true">♡</span>
                <span class="fav-label">${escapeHTML(t("action.favorite"))}</span>
              </button>
              <button type="button" class="action-btn" data-action="print">
                <span aria-hidden="true">🖨️</span>
                <span>${escapeHTML(t("action.print"))}</span>
              </button>
            </div>
          </div>

          <h1>${escapeHTML(loc.title)}</h1>

          <ul class="summary recipe-meta-strip">${summaryHTML}</ul>

          <div class="recipe-hero-grid">
            <figure class="recipe-hero-figure">
              <img src="${escapeHTML(recipe.images.hero)}" alt="${escapeHTML(heroAlt)}">
            </figure>
            <div class="recipe-intro-panel">
              ${loc.intro.map((p) => `<p>${escapeHTML(p)}</p>`).join("")}
              <div class="nutrition-card">
                <h3>${escapeHTML(t("recipe.nutrition"))}</h3>
                <p><strong>${escapeHTML(t("recipe.perServing"))}</strong>${escapeHTML(loc.nutrition)}</p>
              </div>
            </div>
          </div>
        </header>

        <div class="recipe-main-grid">
          <aside class="ingredients-panel" aria-labelledby="ingredients-heading">
            <div class="ingredients-header">
              <h2 id="ingredients-heading">${escapeHTML(t("recipe.ingredients"))}</h2>
              <div class="scaler-bar" role="group" aria-label="Adjust servings">
                <span class="scaler-label">${escapeHTML(t("scaler.label"))}</span>
                <button type="button" class="scaler-btn" id="servings-dec" aria-label="Decrease servings">−</button>
                <span class="scaler-value" id="servings-value" aria-live="polite">${currentServings}</span>
                <button type="button" class="scaler-btn" id="servings-inc" aria-label="Increase servings">+</button>
                <button type="button" class="scaler-reset" id="servings-reset" hidden>${escapeHTML(t("scaler.reset"))}</button>
              </div>
            </div>

            ${loc.ingredientsIntro ? `<p class="ingredients-intro">${escapeHTML(loc.ingredientsIntro)}</p>` : ""}

            <div class="checklist-toolbar">
              <span>${escapeHTML(t("checklist.hint"))}</span>
              <button type="button" class="checklist-clear" id="checklist-clear" hidden>${escapeHTML(t("checklist.clear"))}</button>
            </div>

            <ul class="ingredients">
              ${loc.ingredients.map((item) => `<li>${item}</li>`).join("")}
            </ul>
          </aside>

          <section class="steps-panel" aria-labelledby="steps-heading">
            <h2 id="steps-heading">${escapeHTML(loc.howToTitle)}</h2>
            ${loc.howToIntro ? `<p class="steps-intro">${escapeHTML(loc.howToIntro)}</p>` : ""}
            <ol class="how-to-list">
              ${loc.steps
                .map(
                  (step, i) => `
                  <li>
                    <span class="step-num" aria-hidden="true">${i + 1}</span>
                    <span class="step-body">${step}</span>
                  </li>
                `
                )
                .join("")}
            </ol>
            ${loc.howToNote ? `<div class="recipe-callout"><p>${loc.howToNote}</p></div>` : ""}
            <figure class="recipe-process-figure">
              <img src="${escapeHTML(recipe.images.process)}" alt="${escapeHTML(processAlt)}" loading="lazy">
              <figcaption>${escapeHTML(processAlt)}</figcaption>
            </figure>
          </section>
        </div>

        ${notesHTML}
      </article>
    `;

    bindFavoriteButtons(root);
    syncFavoriteButtons();

    root.querySelectorAll('[data-action="print"]').forEach((btn) => {
      btn.addEventListener("click", () => window.print());
    });

    /* Scaler */
    const baseServings = recipe.baseServings;
    const decBtn = document.getElementById("servings-dec");
    const incBtn = document.getElementById("servings-inc");
    const resetBtn = document.getElementById("servings-reset");
    const valEl = document.getElementById("servings-value");
    const summaryServings = document.getElementById("summary-servings");
    const ingItems = Array.from(root.querySelectorAll(".ingredients li"));
    const baseIngredients = loc.ingredients.slice();

    function applyScaling() {
      const ratio = currentServings / baseServings;
      ingItems.forEach((li, i) => {
        li.innerHTML = scaleIngredientHTML(baseIngredients[i], ratio);
      });
      if (valEl) valEl.textContent = String(currentServings);
      if (summaryServings) summaryServings.textContent = String(currentServings);
      if (decBtn) decBtn.disabled = currentServings <= 1;
      if (incBtn) incBtn.disabled = currentServings >= 48;
      if (resetBtn) resetBtn.hidden = currentServings === baseServings;
    }

    if (decBtn) {
      decBtn.addEventListener("click", () => {
        if (currentServings > 1) {
          currentServings--;
          applyScaling();
        }
      });
    }
    if (incBtn) {
      incBtn.addEventListener("click", () => {
        if (currentServings < 48) {
          currentServings++;
          applyScaling();
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        currentServings = baseServings;
        applyScaling();
      });
    }

    /* Checklist */
    const checkKey = `recipe-checks:${recipe.slug}`;
    const stepItems = Array.from(root.querySelectorAll(".how-to-list li"));
    const clearBtn = document.getElementById("checklist-clear");

    function loadChecks() {
      const data = readJSON(checkKey, { ing: [], step: [] });
      return {
        ing: Array.isArray(data.ing) ? data.ing : [],
        step: Array.isArray(data.step) ? data.step : []
      };
    }

    function syncChecklist() {
      const data = loadChecks();
      ingItems.forEach((li, i) => {
        const checked = data.ing.includes(i);
        li.classList.toggle("is-checked", checked);
        li.setAttribute("aria-checked", String(checked));
      });
      stepItems.forEach((li, i) => {
        const checked = data.step.includes(i);
        li.classList.toggle("is-checked", checked);
        li.setAttribute("aria-checked", String(checked));
      });
      if (clearBtn) clearBtn.hidden = data.ing.length + data.step.length === 0;
    }

    function bindCheckable(items, group) {
      items.forEach((li, idx) => {
        li.classList.add("checkable");
        li.setAttribute("role", "checkbox");
        li.setAttribute("tabindex", "0");
        const toggle = () => {
          const data = loadChecks();
          const list = data[group];
          const pos = list.indexOf(idx);
          if (pos === -1) list.push(idx);
          else list.splice(pos, 1);
          writeJSON(checkKey, data);
          syncChecklist();
        };
        li.addEventListener("click", toggle);
        li.addEventListener("keydown", (e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            toggle();
          }
        });
      });
    }

    bindCheckable(ingItems, "ing");
    bindCheckable(stepItems, "step");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        writeJSON(checkKey, { ing: [], step: [] });
        syncChecklist();
      });
    }

    applyScaling();
    syncChecklist();
  }

  /* ── Render Current Page ──────────────────────────────────── */
  function renderPage() {
    renderHeader(getActiveNav());
    renderFooter();
    if (!DATA) return;

    const page = document.body.dataset.page;
    if (page === "home") renderHome();
    else if (page === "category") renderCategory();
    else if (page === "recipe") renderRecipe();
  }

  applyTheme(getInitialTheme());

  document.addEventListener("DOMContentLoaded", async () => {
    renderHeader(getActiveNav());
    renderFooter();

    try {
      const resp = await fetch("./data/recipes.json");
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      DATA = await resp.json();
      renderPage();
    } catch (err) {
      console.error("Failed to load recipes data:", err);
      const main = document.getElementById("main-content");
      if (main) {
        main.innerHTML = `<div class="empty-state"><p>${escapeHTML(t("error.loadFailed"))}</p></div>`;
      }
    }

    document.addEventListener("app:langchange", renderPage);
  });
})();
