const loginPage = document.getElementById("loginPage");
const app = document.getElementById("app");
const username = document.getElementById("username");
const password = document.getElementById("password");
const loginError = document.getElementById("loginError");
const welcomeUser = document.getElementById("welcomeUser");

function login() {
  if (username.value.trim() && password.value.trim()) {
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("user", username.value.trim());
    showApp();
  } else {
    loginError.innerText = "Enter username & password";
  }
}

function showApp() {
  loginPage.style.display = "none";
  app.style.display = "block";
  welcomeUser.innerText = "Hi, " + localStorage.getItem("user") + " 👋";
}

function logout() {
  if (confirm("Logout?")) {
    localStorage.clear();
    location.reload();
  }
}

function togglePass() {
  password.type = password.type === "password" ? "text" : "password";
}

if (localStorage.getItem("loggedIn") === "true") showApp();


let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

const recipeContainer = document.getElementById("recipeContainer");
const favContainer = document.getElementById("favContainer");
const favBtn = document.getElementById("favBtn");
const search = document.getElementById("search");
const categorySelect = document.getElementById("categorySelect");

const recipeModal = document.getElementById("recipeModal");
const modalTitle = document.getElementById("modalTitle");
const modalImg = document.getElementById("modalImg");
const ingredients = document.getElementById("ingredients");
const instructions = document.getElementById("instructions");
const video = document.getElementById("video");
const close = document.querySelector(".close");


async function getRecipes(q = "") {
  const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${q}`);
  const data = await res.json();
  displayRecipes(data.meals, recipeContainer);
}

function displayRecipes(meals, container) {
  container.innerHTML = "";
  if (!meals) {
    container.innerHTML = "<p class='empty'>No recipes found 😢</p>";
    return;
  }

  meals.forEach(m => {
    const isFav = favorites.some(f => f.idMeal === m.idMeal);
    const card = document.createElement("div");
    card.className = "recipe-card";
    card.innerHTML = `
      <span class="fav-icon">${isFav ? "❤️" : "🤍"}</span>
      <img src="${m.strMealThumb}">
      <h3>${m.strMeal}</h3>
    `;
    card.querySelector(".fav-icon").onclick = e => {
      e.stopPropagation();
      toggleFav(m);
    };
    card.onclick = () => showRecipe(m.idMeal);
    container.appendChild(card);
  });
}


function toggleFav(meal) {
  const i = favorites.findIndex(f => f.idMeal === meal.idMeal);
  i === -1 ? favorites.push(meal) : favorites.splice(i, 1);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  refresh();
}

favBtn.onclick = showFav;

function showFav() {
  recipeContainer.style.display = "none";
  favContainer.style.display = "grid";
  favBtn.innerText = "⬅ Back";
  if (!favorites.length) favContainer.innerHTML = "<p class='empty'>No favorites ❤️</p>";
  else displayRecipes(favorites, favContainer);
  favBtn.onclick = backHome;
}

function backHome() {
  favContainer.style.display = "none";
  recipeContainer.style.display = "grid";
  favBtn.innerText = "❤️ Favorites";
  favBtn.onclick = showFav;
}

function refresh() {
  favContainer.style.display === "grid"
    ? displayRecipes(favorites, favContainer)
    : getRecipes(search.value);
}


async function showRecipe(id) {
  const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
  const m = (await res.json()).meals[0];

  recipeModal.style.display = "block";
  modalTitle.innerText = m.strMeal;
  modalImg.src = m.strMealThumb;
  instructions.innerText = m.strInstructions;

  ingredients.innerHTML = "";
  for (let i = 1; i <= 20; i++) {
    const ing = m[`strIngredient${i}`];
    const mea = m[`strMeasure${i}`];
    if (ing && ing.trim()) ingredients.innerHTML += `<li>${ing} - ${mea}</li>`;
  }

  if (m.strYoutube) {
    try {
      const vidId = new URL(m.strYoutube).searchParams.get("v");
      video.src = "https://www.youtube.com/embed/" + vidId;
    } catch (e) {
      video.src = "";
    }
  } else video.src = "";
}

close.onclick = () => {
  recipeModal.style.display = "none";
  video.src = "";
};
window.onclick = e => {
  if (e.target === recipeModal) {
    recipeModal.style.display = "none";
    video.src = "";
  }
};


search.addEventListener("input", () => getRecipes(search.value));


async function getCategories() {
  const res = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
  const data = await res.json();
  data.categories.forEach(c => {
    const o = document.createElement("option");
    o.value = c.strCategory;
    o.textContent = c.strCategory;
    categorySelect.appendChild(o);
  });
}

categorySelect.addEventListener("change", async () => {
  if (!categorySelect.value) {
    getRecipes();
    return;
  }
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categorySelect.value}`
  );
  displayRecipes((await res.json()).meals, recipeContainer);
});

getCategories();
getRecipes();
