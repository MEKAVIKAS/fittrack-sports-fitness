/**
 * FITTRACK - Premium Sports & Fitness Activity Explorer
 * Global State & Constants
 */
// IMMEDIATELY UNREGISTER ANY BROKEN SERVICE WORKERS
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(function(registrations) {
    for(let registration of registrations) {
      registration.unregister();
      console.log('ServiceWorker unregistered');
    }
  });
}

const API_KEY = "5pJ8HyFfhnibxGBgmJUVSAKtKpo4JkvVB1BcxQpH";

const BASE_URL = "https://api.api-ninjas.com/v1/exercises";

// DOM Elements
const elements = {
  search: document.getElementById("search"),
  difficulty: document.getElementById("filterDifficulty"),
  sort: document.getElementById("sortAlpha"),
  themeToggle: document.getElementById("themeToggle"),
  container: document.getElementById("container"),
  resultCount: document.getElementById("resultCount"),
  modal: document.getElementById("exerciseModal"),
  modalTitle: document.getElementById("modalTitle"),
  modalBody: document.getElementById("modalBody"),
  modalClose: document.getElementById("closeModal"),
  loader: document.getElementById("loadingIndicator"),
  backToTop: document.getElementById("backToTop")
};

// Application State
let state = {
  allExercises: [],
  filteredExercises: [],
  displayedCount: 12,
  increment: 8,
  favorites: JSON.parse(localStorage.getItem("fittrack-favorites")) || [],
  isDark: localStorage.getItem("dark-mode") === "true",
  isLoading: false,
  currentQuery: "chest"
};

/**
 * UTILITY FUNCTIONS
 * (Debounce & Throttle)
 */
const debounce = (fn, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
};

const throttle = (fn, limit) => {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * DATA FETCHING
 */
async function fetchExercises(query = state.currentQuery) {
  if (state.isLoading) return;
  
  state.isLoading = true;
  state.currentQuery = query;
  elements.loader.classList.remove("hidden");
  
  try {
    const res = await fetch(`${BASE_URL}?name=${query}`, {
      headers: { "X-Api-Key": API_KEY }
    });

    if (!res.ok) throw new Error("Connection failed. Please try again.");
    
    const data = await res.json();
    state.allExercises = data;
    state.displayedCount = 12; // Reset pagination
    applyFiltersAndSort();
    
  } catch (error) {
    showError(error.message);
  } finally {
    state.isLoading = false;
    elements.loader.classList.add("hidden");
  }
}

/**
 * CORE LOGIC
 */
function applyFiltersAndSort() {
  const searchTerm = elements.search.value.toLowerCase();
  const difficulty = elements.difficulty.value;
  const sortDir = elements.sort.value;

  // 1. Filter using Higher-Order Function
  state.filteredExercises = state.allExercises.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm) || 
                         item.muscle.toLowerCase().includes(searchTerm);
    const matchesDiff = difficulty === "all" || item.difficulty.toLowerCase() === difficulty;
    return matchesSearch && matchesDiff;
  });

  // 2. Sort using Higher-Order Function
  if (sortDir === "asc") {
    state.filteredExercises.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortDir === "desc") {
    state.filteredExercises.sort((a, b) => b.name.localeCompare(a.name));
  }

  renderGrid();
}

/**
 * UI RENDERING
 */
function renderGrid() {
  const visibleItems = state.filteredExercises.slice(0, state.displayedCount);
  elements.container.innerHTML = "";
  
  if (visibleItems.length === 0) {
    elements.container.innerHTML = '<div class="loading-area"><p>No exercises found matching your criteria.</p></div>';
    elements.resultCount.textContent = "0 exercises found";
    return;
  }

  visibleItems.forEach(item => {
    const card = createExerciseCard(item);
    elements.container.appendChild(card);
  });

  elements.resultCount.textContent = `Showing ${visibleItems.length} of ${state.filteredExercises.length} results`;
}

function createExerciseCard(item) {
  const isLiked = state.favorites.includes(item.name);
  const card = document.createElement("div");
  card.className = "card";
  
  card.innerHTML = `
    <h3>${item.name}</h3>
    <p><b>Muscle:</b> ${item.muscle}</p>
    <p><b>Equipment:</b> ${item.equipment || 'None'}</p>
    <div class="tags">
      <span class="tag">${item.difficulty}</span>
      <span class="tag">${item.type}</span>
    </div>
    <div class="card-actions">
      <button class="btn-icon ${isLiked ? 'liked' : ''}" title="Favorite">
        <i class="${isLiked ? 'fas' : 'far'} fa-heart"></i>
      </button>
      <button class="btn-more">View Details</button>
    </div>
  `;

  // Attach Event Listeners
  const likeBtn = card.querySelector(".btn-icon");
  const moreBtn = card.querySelector(".btn-more");

  likeBtn.addEventListener("click", () => toggleFavorite(item.name));
  moreBtn.addEventListener("click", () => openModal(item));

  return card;
}

/**
 * USER INTERACTIONS
 */
function toggleFavorite(name) {
  if (state.favorites.includes(name)) {
    state.favorites = state.favorites.filter(f => f !== name);
  } else {
    state.favorites.push(name);
  }
  localStorage.setItem("fittrack-favorites", JSON.stringify(state.favorites));
  renderGrid();
}

function openModal(item) {
  elements.modalTitle.textContent = item.name;
  elements.modalBody.innerHTML = `
    <div style="margin-bottom: 2rem;">
      <p><b>Target Muscle:</b> ${item.muscle}</p>
      <p><b>Equipment:</b> ${item.equipment || 'Body Weight'}</p>
      <p><b>Difficulty:</b> <span class="tag">${item.difficulty}</span></p>
    </div>
    <h4>Instructions</h4>
    <p style="white-space: pre-line;">${item.instructions}</p>
  `;
  elements.modal.classList.add("active");
  document.body.style.overflow = "hidden"; // Prevent background scroll
}

function closeModal() {
  elements.modal.classList.remove("active");
  document.body.style.overflow = "";
}

function toggleTheme() {
  state.isDark = !state.isDark;
  document.body.classList.toggle("dark-theme", state.isDark);
  localStorage.setItem("dark-mode", state.isDark);
  updateThemeIcon();
}

function updateThemeIcon() {
  elements.themeToggle.innerHTML = state.isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

function showError(msg) {
  elements.container.innerHTML = `<div class="loading-area"><p style="color: #ef4444;">${msg}</p></div>`;
}

/**
 * INFINITE SCROLL & SCROLL EVENTS
 */
const handleScroll = throttle(() => {
  // Back to Top button visibility
  if (window.scrollY > 500) {
    elements.backToTop.classList.add("visible");
  } else {
    elements.backToTop.classList.remove("visible");
  }

  // Infinite Scroll Trigger
  if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 500) {
    loadMore();
  }
}, 200);

function loadMore() {
  if (state.displayedCount < state.filteredExercises.length) {
    state.displayedCount += state.increment;
    renderGrid();
  }
}

/**
 * INITIALIZATION & EVENT LISTENERS
 */
const init = () => {
  // Theme check
  if (state.isDark) {
    document.body.classList.add("dark-theme");
  }
  updateThemeIcon();

  // Search Debounce
  const handleSearch = debounce(() => {
    const val = elements.search.value.trim();
    if (val.length > 2) {
      fetchExercises(val);
    } else {
      applyFiltersAndSort();
    }
  }, 500);

  // Event Registry
  elements.search.addEventListener("input", handleSearch);
  elements.difficulty.addEventListener("change", applyFiltersAndSort);
  elements.sort.addEventListener("change", applyFiltersAndSort);
  elements.themeToggle.addEventListener("click", toggleTheme);
  elements.modalClose.addEventListener("click", closeModal);
  elements.backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", handleScroll);
  window.addEventListener("click", (e) => (e.target === elements.modal && closeModal()));
  
  // Initial Load
  fetchExercises();
};

init();