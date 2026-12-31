# Project Recipes

A modern, responsive, bilingual recipe website powered by vanilla HTML, CSS, JavaScript, and a single JSON data source.

**Live demo:** https://tolgafurat.github.io/project-recipes/

## Features

- **Bilingual Support (EN / TR):** Instant switching between English and Turkish across the UI and all recipes, persisted in `localStorage`.
- **Light & Dark Mode:** Follows system preference (`prefers-color-scheme`) by default with a manual toggle persisted in `localStorage`.
- **Live Search & Filters:** Filter recipes by name or ingredient (English or Turkish), category, quick prep time (`≤ 30 mins`), and saved favorites.
- **Favorites:** Save favorite recipes from category cards or recipe pages with a live counter in the homepage filter bar.
- **Servings Scaler:** Dynamically adjust serving counts (`−` / `+` / `Reset`) and automatically scale ingredient quantities, including fractions.
- **Interactive Checklist:** Click (or press `Enter` / `Space` on) ingredients and preparation steps to check them off as you cook; progress is saved per recipe in `localStorage`.
- **Editorial Layout & Print Styles:** Responsive two-column recipe layout with a sticky ingredients panel on desktop and a magazine-style `@media print` sheet.
- **Accessibility:** Semantic HTML landmarks, skip-to-content link, keyboard-friendly controls, and clear `:focus-visible` states.

## Categories & Recipes

8 recipes across 3 categories:

- **Breakfast / Brunch:** French Toast, Waffles, Menemen
- **Main Dishes:** Lasagna, Chicken Marsala, Karnıyarık
- **Desserts:** Soft Oatmeal Cookies, Fırın Sütlaç

## Project Structure

```text
project-recipes/
├── index.html          # Homepage (categories + searchable recipe grid)
├── category.html       # Category page template (?id=breakfast|maindishes|desserts)
├── recipe.html         # Recipe detail template (?slug=<recipe-slug>)
├── styles.css          # Theme variables, responsive layout & print styles
├── i18n.js             # Shared UI translations (EN / TR)
├── app.js              # Dynamic rendering, search, scaling, checklist & theme logic
├── data/
│   └── recipes.json    # Single source of truth for categories & bilingual recipes
└── images/             # Local recipe photography (16 JPEG files)
```

To add a new recipe, place its photos in `images/` and append a new entry (with `en` and `tr` fields) to `data/recipes.json` — no HTML edits needed.

## Local Preview

Because `app.js` loads `./data/recipes.json` via `fetch()`, serve the folder over HTTP instead of opening `index.html` directly:

```bash
python -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000/` in your browser.

## Credits

- Original recipe inspirations from [Allrecipes](https://www.allrecipes.com/) and traditional Turkish cuisine.
- Food photography sourced from [Wikimedia Commons](https://commons.wikimedia.org/).
