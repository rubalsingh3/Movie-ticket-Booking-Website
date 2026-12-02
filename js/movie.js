import {
  FALLBACK_POSTER_SVG,
  formatMovieRating,
  getMovieById,
  getTheatresForMovie,
  getTheatreById,
  isMovieComingSoon
} from "./data.js";
import {
  getBookingState,
  updateBookingState,
  resetBookingForMovie
} from "./state.js";
import { renderNavbar, renderStepIndicator, renderFooter } from "./navigation.js";

function formatLocalIsoDate(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNextSevenDays() {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = 0; offset < 7; offset += 1) {
    const current = new Date(today);
    current.setDate(today.getDate() + offset);
    const iso = formatLocalIsoDate(current);

    const dayShort =
      offset === 0
        ? "Today"
        : offset === 1
          ? "Tomorrow"
          : current.toLocaleDateString("en-IN", { weekday: "short" });

    const dateShort = current.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });

    const weekdayFull = current.toLocaleDateString("en-IN", { weekday: "long" });

    days.push({
      iso,
      dayShort,
      dateShort,
      weekdayFull,
      isPast: current < today
    });
  }

  return days;
}

function renderMovieDetails(movie) {
  const posterEl = document.getElementById("movieDetailPoster");
  const titleEl = document.getElementById("movieDetailTitle");
  const genreEl = document.getElementById("movieDetailGenre");
  const certEl = document.getElementById("movieDetailCert");
  const ratingEl = document.getElementById("movieDetailRating");
  const metaEl = document.getElementById("movieDetailMeta");
  const descEl = document.getElementById("movieDetailDescription");

  const durationValue = movie.duration ?? movie.durationMins ?? 0;
  const ratingText = formatMovieRating(movie);
  const certificationValue = movie.certification ?? "UA 13+";
  const descriptionValue = movie.description ?? movie.synopsis ?? "";
  const genreText =
    Array.isArray(movie.genres) && movie.genres.length > 0
      ? movie.genres.join(", ")
      : movie.genre;

  document.title = `${movie.title} — Showtimes | CinePulse`;

  if (posterEl) {
    posterEl.src = movie.poster;
    posterEl.alt = `${movie.title} poster`;
    posterEl.addEventListener("error", () => {
      posterEl.src = FALLBACK_POSTER_SVG;
    });
  }

  if (titleEl) titleEl.textContent = movie.title;
  if (genreEl) genreEl.textContent = genreText;
  if (certEl) certEl.textContent = certificationValue;
  if (ratingEl) ratingEl.textContent = ratingText;
  if (descEl) descEl.textContent = descriptionValue;

  if (metaEl) {
    const availabilityText = movie.availability || (isMovieComingSoon(movie) ? "Coming Soon" : "Now Showing");
    const castText =
      Array.isArray(movie.cast) && movie.cast.length > 0
        ? `Cast: ${movie.cast.join(", ")}`
        : "";
    metaEl.innerHTML = `
      <span><strong>Status:</strong> ${availabilityText}</span>
      <span>•</span>
      <span><strong>Duration:</strong> ${durationValue} mins</span>
      <span>•</span>
      <span><strong>Language:</strong> ${movie.language}</span>
      ${castText ? `<span>•</span><span>${castText}</span>` : ""}
    `;
  }
}

function renderDateSelector(container, days, activeDate, disabled, onSelectDate) {
  if (!container) return;
  container.innerHTML = "";

  days.forEach((day) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "date-btn";
    btn.disabled = disabled || Boolean(day.isPast);
    btn.setAttribute("aria-pressed", String(day.iso === activeDate));

    if (day.iso === activeDate) {
      btn.classList.add("selected");
    }

    btn.innerHTML = `
      <span class="date-day-label">${day.dayShort}</span>
      <span class="date-main-label">${day.dateShort}</span>
      <span class="date-sub-label">${day.weekdayFull}</span>
    `;

    btn.addEventListener("click", () => {
      if (day.isPast || disabled) return;
      onSelectDate(day.iso);
    });

    container.appendChild(btn);
  });
}

function renderTheatresAndShowtimes(
  container,
  theatres,
  selectedTheatreId,
  selectedShowtime,
  comingSoon,
  onSelectTheatre,
  onSelectShowtime
) {
  if (!container) return;
  container.innerHTML = "";

  if (comingSoon) {
    container.innerHTML = `
      <div class="card">
        <p class="placeholder-copy">This title is marked <strong>Coming Soon</strong> in the sample catalog and is not open for showtime or seat booking yet.</p>
      </div>
    `;
    return;
  }

  if (!Array.isArray(theatres) || theatres.length === 0) {
    container.innerHTML = `
      <div class="card">
        <p class="placeholder-copy">No sample theatres are currently listed for this movie.</p>
      </div>
    `;
    return;
  }

  theatres.forEach((theatre) => {
    const isTheatreSelected = theatre.id === selectedTheatreId;
    const card = document.createElement("article");
    card.className = `theatre-card${isTheatreSelected ? " has-selected-show" : ""}`;

    const formats =
      Array.isArray(theatre.formats) && theatre.formats.length > 0
        ? theatre.formats
        : [theatre.screenType || "2D"];

    const formatsHtml = formats
      .map((fmt) => `<span class="format-badge">${fmt}</span>`)
      .join("");

    const showtimesHtml = (theatre.showtimes || [])
      .map((time) => {
        const isSelected = isTheatreSelected && selectedShowtime === time;
        return `
          <button
            type="button"
            class="showtime-btn${isSelected ? " selected" : ""}"
            data-theatre-id="${theatre.id}"
            data-showtime="${time}"
            aria-pressed="${String(isSelected)}"
          >
            ${time}
          </button>
        `;
      })
      .join("");

    card.innerHTML = `
      <div class="theatre-top">
        <div>
          <h3 class="theatre-name">${theatre.name}</h3>
          <p class="theatre-location">${theatre.location || theatre.city || ""}</p>
        </div>
        <div class="format-tags" aria-label="Available formats">${formatsHtml}</div>
      </div>
      <div class="showtimes-row" role="group" aria-label="Showtimes for ${theatre.name}">
        ${showtimesHtml}
      </div>
    `;

    card.addEventListener("click", (event) => {
      if (event.target.closest(".showtime-btn")) return;
      if (!isTheatreSelected) {
        onSelectTheatre(theatre.id);
      }
    });

    const buttons = card.querySelectorAll(".showtime-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const chosenTheatreId = btn.getAttribute("data-theatre-id");
        const chosenShowtime = btn.getAttribute("data-showtime");
        onSelectShowtime(chosenTheatreId, chosenShowtime);
      });
    });

    container.appendChild(card);
  });
}

function validateShowSelection(movie, state, validDateIsos, validTheatres) {
  if (!movie || !state || state.movieId !== movie.id) {
    return {
      valid: false,
      message: "Selected movie does not match the current page."
    };
  }

  if (isMovieComingSoon(movie)) {
    return {
      valid: false,
      message: "Booking is unavailable while this movie is marked Coming Soon."
    };
  }

  if (!state.date || !validDateIsos.has(state.date)) {
    return {
      valid: false,
      message: "Please select a valid upcoming date (within the next 7 days)."
    };
  }

  const matchedTheatre = validTheatres.find((t) => t.id === state.theatreId);
  if (!state.theatreId || !matchedTheatre) {
    return {
      valid: false,
      message: "Please select a valid theatre for this movie."
    };
  }

  if (
    !state.showtime ||
    !Array.isArray(matchedTheatre.showtimes) ||
    !matchedTheatre.showtimes.includes(state.showtime)
  ) {
    return {
      valid: false,
      message: "Please select a valid showtime for the chosen theatre."
    };
  }

  return { valid: true, message: "All selections complete. Ready to choose seats." };
}

function updateSummaryUI(movie, state, days, validDateIsos, validTheatres, continueBtn) {
  const movieEl = document.getElementById("summaryMovieText");
  const dateEl = document.getElementById("summaryDateText");
  const theatreEl = document.getElementById("summaryTheatreText");
  const showtimeEl = document.getElementById("summaryShowtimeText");
  const hintEl = document.getElementById("selectionValidationHint");

  if (movieEl) movieEl.textContent = movie.title;

  const matchedDay = days.find((d) => d.iso === state.date);
  if (dateEl) {
    dateEl.textContent = matchedDay ? `${matchedDay.dayShort}, ${matchedDay.dateShort}` : "Not selected";
  }

  const theatreObj = getTheatreById(state.theatreId);
  if (theatreEl) {
    theatreEl.textContent = theatreObj ? theatreObj.name : "Not selected";
  }

  if (showtimeEl) {
    showtimeEl.textContent = state.showtime || "Not selected";
  }

  const check = validateShowSelection(movie, state, validDateIsos, validTheatres);

  if (continueBtn) {
    continueBtn.disabled = !check.valid;
  }

  if (hintEl) {
    hintEl.textContent = check.message;
    hintEl.classList.toggle("ready", check.valid);
  }
}

function showInvalidMovieError(message) {
  const alertEl = document.getElementById("invalidMovieAlert");
  const msgEl = document.getElementById("invalidMovieMessage");
  const contentEl = document.getElementById("movieBookingContent");
  const continueBtn = document.getElementById("continueToSeatsBtn");

  if (continueBtn) continueBtn.disabled = true;
  contentEl?.classList.add("hidden");
  alertEl?.classList.remove("hidden");
  if (msgEl && message) {
    msgEl.textContent = message;
  }
}

function initMoviePage() {
  renderNavbar("movie");
  renderStepIndicator(1);
  renderFooter();

  const params = new URLSearchParams(window.location.search);
  const urlMovieId = params.get("id");
  const movie = urlMovieId ? getMovieById(urlMovieId) : null;

  if (!urlMovieId || !movie) {
    showInvalidMovieError(
      urlMovieId
        ? `No movie found with ID "${urlMovieId}". Please select a valid movie from the homepage.`
        : "Missing movie ID in the URL. Please select a movie from the homepage."
    );
    return;
  }

  document.getElementById("movieBookingContent")?.classList.remove("hidden");
  document.getElementById("invalidMovieAlert")?.classList.add("hidden");

  const storedState = getBookingState();
  let state =
    storedState.movieId !== movie.id
      ? resetBookingForMovie(movie.id)
      : updateBookingState({ movieId: movie.id });

  const comingSoon = isMovieComingSoon(movie);
  const days = getNextSevenDays();
  const validDateIsos = new Set(days.filter((d) => !d.isPast).map((d) => d.iso));
  const theatres = getTheatresForMovie(movie.id);

  if (state.date && !validDateIsos.has(state.date)) {
    state = updateBookingState({ date: null });
  }

  const validTheatre = theatres.find((t) => t.id === state.theatreId);
  if (state.theatreId && !validTheatre) {
    state = updateBookingState({ theatreId: null });
  } else if (
    state.showtime &&
    (!validTheatre || !validTheatre.showtimes.includes(state.showtime))
  ) {
    state = updateBookingState({ showtime: null });
  }

  renderMovieDetails(movie);

  const dateContainer = document.getElementById("dateSelectorList");
  const theatresContainer = document.getElementById("theatresList");
  const continueBtn = document.getElementById("continueToSeatsBtn");

  const refreshInteractiveSections = () => {
    renderDateSelector(dateContainer, days, state.date, comingSoon, (chosenIso) => {
      if (comingSoon || !validDateIsos.has(chosenIso)) return;
      state = updateBookingState({ date: chosenIso });
      refreshInteractiveSections();
    });

    renderTheatresAndShowtimes(
      theatresContainer,
      theatres,
      state.theatreId,
      state.showtime,
      comingSoon,
      (chosenTheatreId) => {
        if (comingSoon) return;
        state = updateBookingState({ theatreId: chosenTheatreId });
        refreshInteractiveSections();
      },
      (chosenTheatreId, chosenShowtime) => {
        if (comingSoon) return;
        state = updateBookingState({
          theatreId: chosenTheatreId,
          showtime: chosenShowtime
        });
        refreshInteractiveSections();
      }
    );

    updateSummaryUI(movie, state, days, validDateIsos, theatres, continueBtn);
  };

  refreshInteractiveSections();

  continueBtn?.addEventListener("click", () => {
    const latestState = getBookingState();
    const check = validateShowSelection(movie, latestState, validDateIsos, theatres);
    if (!check.valid) {
      updateSummaryUI(movie, latestState, days, validDateIsos, theatres, continueBtn);
      return;
    }
    window.location.href = "seats.html";
  });
}

document.addEventListener("DOMContentLoaded", initMoviePage);

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    initMoviePage();
  }
});