// Keep paths relative so the site also works under a GitHub Pages project URL.
function mealAssetPath(name) {
  const filename = name.toLowerCase().replaceAll("&", "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `assets/meals/${filename}.svg`;
}