(function () {
  const UI = {
    en: {
      "nav.home": "Home",
      "nav.breakfast": "Breakfast",
      "nav.maindishes": "Main Dishes",
      "nav.desserts": "Desserts",
      "a11y.skip": "Skip to main content",
      "theme.toggle": "Toggle theme",
      "footer.text": "Project Recipes — Simple homemade favorites.",
      "home.pageTitle": "Recipes",
      "home.title": "Dish Categories",
      "home.subtitle": "Simple, reliable homemade recipes organized by meal.",
      "home.allrecipes.title": "All Recipes",
      "home.allrecipes.subtitle": "Search by recipe name or ingredient, and filter by category or prep time.",
      "cat.count.one": "1 recipe",
      "cat.count.other": "{n} recipes",
      "breadcrumb.all": "← All Categories",
      "search.placeholder": "Search recipes or ingredients (e.g. mushroom, cinnamon, cheese)...",
      "filter.all": "All",
      "filter.quick": "≤ 30 mins",
      "filter.favorites": "Favorites",
      "search.empty": "No recipes matched your search. Try clearing the filters.",
      "results.one": "Showing 1 recipe",
      "results.other": "Showing {n} recipes",
      "action.favorite": "Add to Favorites",
      "action.favorited": "Favorited",
      "action.print": "Print",
      "summary.prep": "Prep",
      "summary.cook": "Cook",
      "summary.additional": "Additional",
      "summary.total": "Total",
      "summary.servings": "Servings",
      "summary.yield": "Yield",
      "recipe.nutrition": "Nutrition Facts",
      "recipe.perServing": "Per Serving: ",
      "recipe.ingredients": "Ingredients",
      "scaler.label": "Servings:",
      "scaler.reset": "Reset",
      "checklist.hint": "Click ingredients or steps to check them off as you go.",
      "checklist.clear": "Clear checked",
      "error.categoryNotFound": "Category not found.",
      "error.recipeNotFound": "Recipe not found.",
      "error.backHome": "Back to Home",
      "error.loadFailed": "Could not load recipes. Please try refreshing the page."
    },
    tr: {
      "nav.home": "Ana Sayfa",
      "nav.breakfast": "Kahvaltı",
      "nav.maindishes": "Ana Yemekler",
      "nav.desserts": "Tatlılar",
      "a11y.skip": "Ana içeriğe atla",
      "theme.toggle": "Temayı değiştir",
      "footer.text": "Project Recipes — Sade ev yapımı favoriler.",
      "home.pageTitle": "Tarifler",
      "home.title": "Yemek Kategorileri",
      "home.subtitle": "Öğüne göre düzenlenmiş sade ve güvenilir ev yapımı tarifler.",
      "home.allrecipes.title": "Tüm Tarifler",
      "home.allrecipes.subtitle": "Tarif adı veya malzemeye göre ara, kategori ve süreye göre filtrele.",
      "cat.count.one": "1 tarif",
      "cat.count.other": "{n} tarif",
      "breadcrumb.all": "← Tüm Kategoriler",
      "search.placeholder": "Tarif veya malzeme ara (ör. mantar, tarçın, peynir)...",
      "filter.all": "Tümü",
      "filter.quick": "≤ 30 dk",
      "filter.favorites": "Favoriler",
      "search.empty": "Aramanızla eşleşen tarif bulunamadı. Filtreleri temizlemeyi deneyin.",
      "results.one": "1 tarif gösteriliyor",
      "results.other": "{n} tarif gösteriliyor",
      "action.favorite": "Favorilere Ekle",
      "action.favorited": "Favorilerde",
      "action.print": "Yazdır",
      "summary.prep": "Hazırlık",
      "summary.cook": "Pişirme",
      "summary.additional": "Ek Süre",
      "summary.total": "Toplam",
      "summary.servings": "Porsiyon",
      "summary.yield": "Miktar",
      "recipe.nutrition": "Besin Değerleri",
      "recipe.perServing": "Porsiyon Başına: ",
      "recipe.ingredients": "Malzemeler",
      "scaler.label": "Porsiyon:",
      "scaler.reset": "Sıfırla",
      "checklist.hint": "Tamamladığınız malzeme veya adımların üzerine tıklayarak işaretleyebilirsiniz.",
      "checklist.clear": "İşaretleri temizle",
      "error.categoryNotFound": "Kategori bulunamadı.",
      "error.recipeNotFound": "Tarif bulunamadı.",
      "error.backHome": "Ana Sayfaya Dön",
      "error.loadFailed": "Tarifler yüklenemedi. Lütfen sayfayı yenilemeyi deneyin."
    }
  };

  let currentLang = "en";
  try {
    const stored = localStorage.getItem("lang");
    if (stored === "tr" || stored === "en") currentLang = stored;
  } catch (_) {
    currentLang = "en";
  }

  function t(key, params) {
    const dict = UI[currentLang] || UI.en;
    let str = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : Object.prototype.hasOwnProperty.call(UI.en, key)
        ? UI.en[key]
        : key;
    if (params && typeof params === "object") {
      Object.keys(params).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(params[k]));
      });
    }
    return str;
  }

  function setLang(lang) {
    currentLang = lang === "tr" ? "tr" : "en";
    document.documentElement.lang = currentLang;
    try {
      localStorage.setItem("lang", currentLang);
    } catch (_) {
      // ignore storage errors
    }
    document.dispatchEvent(new CustomEvent("app:langchange", { detail: { lang: currentLang } }));
  }

  document.documentElement.lang = currentLang;

  window.RecipeI18n = {
    getLang: () => currentLang,
    setLang,
    t
  };
})();
