import {
  MOVIES,
  FALLBACK_POSTER_SVG,
  filterMovies,
  formatMovieRating,
  getUniqueGenres,
  isMovieComingSoon
} from "./data.js";
import { updateBookingState } from "./state.js";
import { renderNavbar, renderFooter } from "./navigation.js";

function createMovieCardElement(movie) {
  const article = document.createElement("article");
  const comingSoon = isMovieComingSoon(movie);

  article.className = `movie-card${comingSoon ? " is-coming-soon" : ""}`;
  article.tabIndex = 0;
  article.setAttribute("role", "button");
  article.setAttribute(
    "aria-label",
    comingSoon
      ? `${movie.title} — Coming Soon`
      : `Select show for ${movie.title}`
  );

  const durationValue = movie.duration ?? movie.durationMins ?? 0;
  const ratingText = formatMovieRating(movie);
  const certificationValue = movie.certification ?? "UA 13+";
  const descriptionValue = movie.description ?? movie.synopsis ?? "";
  const genreLabel =
    Array.isArray(movie.genres) && movie.genres.length > 0
      ? movie.genres.join(", ")
      : movie.genre || "General";

  const availabilityBadgeHtml = comingSoon
    ? `<span class="coming-soon-badge">Coming Soon</span>`
    : `<span class="movie-rating-pill">${certificationValue}</span>`;

  const actionButtonHtml = comingSoon
    ? `<button type="button" class="btn btn-secondary book-movie-btn" data-movie-id="${movie.id}" aria-disabled="true">Coming Soon</button>`
    : `<button type="button" class="btn btn-primary book-movie-btn" data-movie-id="${movie.id}">Select Show</button>`;

  article.innerHTML = `
    <div class="movie-poster-wrap">
      <img
        src="${movie.poster}"
        alt="${movie.title} poster"
        class="movie-poster"
        loading="lazy"
      />
      ${availabilityBadgeHtml}
    </div>
    <div class="movie-card-body">
      <h3 class="movie-title">${movie.title}</h3>
      <div class="movie-meta">
        <span class="genre-tag">${genreLabel}</span>
        <span>•</span>
        <span>${durationValue} mins</span>
        <span>•</span>
        <span>${movie.language}</span>
      </div>
      <p class="movie-synopsis">${descriptionValue}</p>
      <div class="movie-card-footer">
        <span class="movie-score${comingSoon ? " is-muted" : ""}">${ratingText}</span>
        ${actionButtonHtml}
      </div>
    </div>
  `;

  const posterImg = article.querySelector(".movie-poster");
  if (posterImg) {
    posterImg.addEventListener("error", () => {
      posterImg.src = FALLBACK_POSTER_SVG;
    });
  }

  const handleCardAction = () => {
    if (comingSoon) {
      return;
    }
    updateBookingState({ movieId: movie.id });
    window.location.href = `movie.html?id=${encodeURIComponent(movie.id)}`;
  };

  article.addEventListener("click", handleCardAction);
  article.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleCardAction();
    }
  });

  const bookBtn = article.querySelector(".book-movie-btn");
  if (bookBtn) {
    bookBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      handleCardAction();
    });
  }

  return article;
}

function populateGenreOptions(selectEl) {
  if (!selectEl) return;
  const genres = getUniqueGenres();

  genres.forEach((genre) => {
    const option = document.createElement("option");
    option.value = genre;
    option.textContent = genre;
    selectEl.appendChild(option);
  });
}

function renderMoviesList(moviesToRender, gridEl, emptyStateEl, countLabelEl) {
  if (!gridEl) return;

  gridEl.innerHTML = "";

  if (!Array.isArray(moviesToRender) || moviesToRender.length === 0) {
    emptyStateEl?.classList.remove("hidden");
    if (countLabelEl) countLabelEl.textContent = "Showing 0 matching movies";
    return;
  }

  emptyStateEl?.classList.add("hidden");

  const cardElements = moviesToRender.map((movie) => createMovieCardElement(movie));
  cardElements.forEach((card) => gridEl.appendChild(card));

  if (countLabelEl) {
    const noun = moviesToRender.length === 1 ? "movie" : "movies";
    countLabelEl.textContent = `Showing ${moviesToRender.length} matching ${noun}`;
  }
}

function initHomePage() {
  renderNavbar("home");
  renderFooter();

  const searchInput = document.getElementById("movieSearchInput");
  const genreSelect = document.getElementById("genreFilterSelect");
  const resetBtn = document.getElementById("resetFiltersBtn");
  const clearEmptyBtn = document.getElementById("clearEmptyFiltersBtn");
  const moviesGrid = document.getElementById("moviesGrid");
  const emptyState = document.getElementById("emptyMoviesState");
  const countLabel = document.getElementById("movieCountLabel");
  const filterForm = document.getElementById("movieFilterForm");

  populateGenreOptions(genreSelect);

  const applyFilters = () => {
    const query = searchInput ? searchInput.value : "";
    const genre = genreSelect ? genreSelect.value : "ALL";
    const filtered = filterMovies(MOVIES, query, genre);
    renderMoviesList(filtered, moviesGrid, emptyState, countLabel);
  };

  renderMoviesList(MOVIES, moviesGrid, emptyState, countLabel);

  filterForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    applyFilters();
  });

  searchInput?.addEventListener("input", applyFilters);
  genreSelect?.addEventListener("change", applyFilters);

  const resetAllFilters = () => {
    if (searchInput) searchInput.value = "";
    if (genreSelect) genreSelect.value = "ALL";
    applyFilters();
  };

  resetBtn?.addEventListener("click", resetAllFilters);
  clearEmptyBtn?.addEventListener("click", resetAllFilters);
}

document.addEventListener("DOMContentLoaded", initHomePage);