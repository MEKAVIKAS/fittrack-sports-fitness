const API_KEY = "5pJ8HyFfhnibxGBgmJUVSAKtKpo4JkvVB1BcxQpH";

// DOM Elements
const searchInput = document.getElementById("search");
const filterDifficulty = document.getElementById("filterDifficulty");
const sortAlpha = document.getElementById("sortAlpha");
const themeToggle = document.getElementById("themeToggle");
const container = document.getElementById("container");
const resultCount = document.getElementById("resultCount");
const exerciseModal = document.getElementById("exerciseModal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");

// State
let allExercises = [];
let favorites = JSON.parse(localStorage.getItem("fittrack-favorites")) || [];

// 1. DATA FETCHING
async function fetchExercises(query = "push-up") {
  container.innerHTML = '<div class="loading-spinner">Loading...</div>';

  try {
    const res = await fetch(`https://api.api-ninjas.com/v1/exercises?name=${query}`, {
      headers: { "X-Api-Key": API_KEY }
    });

    if (!res.ok) throw new Error("Could not fetch data");
    
    allExercises = await res.json();
    applyFiltersAndSort(); // Initial render
  } catch (error) {
    container.innerHTML = `<div class="loading-spinner">Error: ${error.message}</div>`;
    console.error(error);
  }
}

// 2. CORE LOGIC (Using Array Higher-Order Functions)
function applyFiltersAndSort() {
  const searchTerm = searchInput.value.toLowerCase();
  const difficultyValue = filterDifficulty.value;
  const sortValue = sortAlpha.value;

  // Searching & Filtering using .filter()
  let filtered = allExercises.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm) || 
                         item.muscle.toLowerCase().includes(searchTerm);
    const matchesDifficulty = (difficultyValue === "all") || (item.difficulty.toLowerCase() === difficultyValue);
    
    return matchesSearch && matchesDifficulty;
  });

  // Sorting using .sort()
  if (sortValue === "asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortValue === "desc") {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  }

  renderExercises(filtered);
}

// 3. RENDERING (Using forEach for dynamic card creation)
function renderExercises(data) {
  container.innerHTML = "";
  
  if (data.length === 0) {
    container.innerHTML = '<div class="loading-spinner">No exercises found.</div>';
    resultCount.textContent = "Showing 0 exercises";
    return;
  }

  data.forEach((item) => {
    const isLiked = favorites.includes(item.name);
    const card = document.createElement("div");
    card.classList.add("card");

    // Static content
    card.innerHTML = `
      <h3>${item.name}</h3>
      <p><b>Muscle:</b> ${item.muscle}</p>
      <p><b>Equipment:</b> ${item.equipment || 'Body Weight'}</p>
      <div class="tags">
        <span class="tag">${item.difficulty}</span>
        <span class="tag">${item.type}</span>
      </div>
      <div class="card-actions" id="actions-${item.name.replace(/\s+/g, '-')}">
      </div>
    `;

    // Dynamic buttons to avoid string escaping issues
    const actionsDiv = card.querySelector(".card-actions");
    
    // Like Button
    const likeBtn = document.createElement("button");
    likeBtn.className = `btn-icon ${isLiked ? 'liked' : ''}`;
    likeBtn.title = "Favorite";
    likeBtn.innerHTML = `<i class="${isLiked ? 'fas' : 'far'} fa-heart"></i>`;
    likeBtn.onclick = () => toggleFavorite(item.name);
    
    // More Button
    const moreBtn = document.createElement("button");
    moreBtn.className = "btn-more";
    moreBtn.textContent = "View Details";
    moreBtn.onclick = () => {
      openModal(item);
    };

    actionsDiv.appendChild(likeBtn);
    actionsDiv.appendChild(moreBtn);
    container.appendChild(card);
  });

  resultCount.textContent = `Showing ${data.length} exercises`;
}

// 4. BUTTON INTERACTIONS
function toggleFavorite(name) {
  if (favorites.includes(name)) {
    favorites = favorites.filter(f => f !== name);
  } else {
    favorites.push(name);
  }
  localStorage.setItem("fittrack-favorites", JSON.stringify(favorites));
  applyFiltersAndSort(); // Re-render to update UI
}

// 5. MODAL LOGIC
function openModal(item) {
  modalTitle.textContent = item.name;
  modalBody.innerHTML = `
    <p><b>Target Muscle:</b> ${item.muscle}</p>
    <p><b>Equipment Needed:</b> ${item.equipment || 'No equipment'}</p>
    <br>
    <h4>Instructions:</h4>
    <p>${item.instructions}</p>
  `;
  exerciseModal.classList.add("active");
}

function handleCloseModal() {
  exerciseModal.classList.remove("active");
}

closeModal.onclick = handleCloseModal;
window.onclick = (event) => {
  if (event.target === exerciseModal) handleCloseModal();
};

// 6. THEME TOGGLE LOGIC
function toggleDarkMode() {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("dark-mode", isDark);
  updateThemeIcon(isDark);
}

function updateThemeIcon(isDark) {
  themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// 6. EVENT LISTENERS
searchInput.addEventListener("input", () => {
    // We could fetch again on name search, but let's do it client side for filtering the current set 
    // and provide a "Deep Search" button if needed. For now, name search is API driven.
    // However, the task says "Searching: Enable users to search data based on relevant keywords".
    // I'll make the input trigger a fresh fetch if it's the name search, then client-side filtering below.
});

// Actually, let's make it fetch when pressing Enter or after debounce.
let debounceTimer;
searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        // If searching a specific phrase, fetch it.
        if (searchInput.value.length > 2) {
           fetchExercises(searchInput.value);
        } else {
           applyFiltersAndSort();
        }
    }, 500);
});

filterDifficulty.addEventListener("change", applyFiltersAndSort);
sortAlpha.addEventListener("change", applyFiltersAndSort);
themeToggle.addEventListener("click", toggleDarkMode);

// INITIAL LOAD
(function init() {
  // Check persisted theme
  const savedTheme = localStorage.getItem("dark-mode") === "true";
  if (savedTheme) {
    document.body.classList.add("dark-theme");
    updateThemeIcon(true);
  }
  
  fetchExercises("chest"); // Load some default variety
})();