const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');
const resultDiv = document.getElementById('result');
const loader = document.getElementById('loader');
searchBtn.addEventListener('click', searchMeal);
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchMeal();
});
async function searchMeal() {
  const query = searchInput.value.trim();
  resultDiv.innerHTML = '';
  loader.style.display = "block"; 
  if (!query) {
    loader.style.display = "none";
    resultDiv.innerHTML = `<p style="color:#d00; animation:fadeIn 0.7s">Please enter a meal name.</p>`;
    return;
  }
  try {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch data");
    const data = await response.json();
    loader.style.display = "none"; 
    if (!data.meals) {
      resultDiv.innerHTML = `
        <p style="color:#444; font-size:18px; animation:fadeIn 0.7s">
          No meals found for "<strong>${escapeHtml(query)}</strong>".
        </p>`;
      return;
    }
    let minMeal = null;
    let minCount = Infinity;
    data.meals.forEach(meal => {
      let count = 0;
      for (let i = 1; i <= 20; i++) {
        const ing = meal[`strIngredient${i}`];
        if (ing && ing.trim() !== "") count++;
      }
      if (count < minCount) {
        minCount = count;
        minMeal = meal;
      }
    });
    renderMeal(minMeal, minCount);
  } catch (err) {
    loader.style.display = "none";
    resultDiv.innerHTML = `
      <p style="color:red; animation:fadeIn 0.7s">
        Error: ${escapeHtml(err.message)}
      </p>`;
  }
}
function renderMeal(meal, count) {
  let ingredientsHtml = '';

  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`] || '';

    if (ing && ing.trim() !== '') {
      ingredientsHtml += `<li>${escapeHtml(ing)} - ${escapeHtml(measure)}</li>`;
    }
  }
  resultDiv.innerHTML = `
    <h2 style="animation: slideLeft 0.7s">${escapeHtml(meal.strMeal)}</h2>
    <p style="animation: fadeIn 0.8s">
      Ingredients count: <strong>${count}</strong>
    </p>
    <img src="${escapeHtml(meal.strMealThumb)}"
         alt="${escapeHtml(meal.strMeal)}"
         style="animation: zoomIn 0.9s" />
    <div class="ingredients" style="animation: slideRight 0.9s">
      <h3>Ingredients</h3>
      <ul>${ingredientsHtml}</ul>
    </div>
    <div class="instructions" style="animation: fadeIn 1.2s">
      <h3>Instructions</h3>
      <p>${escapeHtml(meal.strInstructions || '')}</p>
    </div>
  `;
}
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
document.querySelectorAll('.floating-icon').forEach(icon => {
  const delay = Math.random() * 6;
  const duration = 10 + Math.random() * 10;
  icon.style.animationDelay = `${delay}s`;
  icon.style.animationDuration = `
    ${duration}s,
    ${duration + 6}s,
    ${duration + 10}s
  `;
});
