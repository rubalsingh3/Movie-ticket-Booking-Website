import { getBookingState } from "./state.js";
import {
  BRAND_CONFIG,
  getMovieById,
  getTheatresForMovie,
  isMovieComingSoon
} from "./data.js";

const NAV_ITEMS = [
  { key: "home", label: "Movies", href: "index.html" },
  { key: "movie", label: "Showtimes", href: "movie.html" },
  { key: "seats", label: "Seats", href: "seats.html" },
  { key: "checkout", label: "Checkout", href: "checkout.html" },
  { key: "confirmation", label: "Ticket", href: "confirmation.html" },
  { key: "history", label: "My Bookings", href: "history.html" }
];

const BOOKING_STEPS = [
  { step: 1, label: "1. Movie & Show" },
  { step: 2, label: "2. Select Seats" },
  { step: 3, label: "3. Details & Pay" },
  { step: 4, label: "4. Ticket" }
];

export function renderNavbar(activeKey = "home", headerId = "siteHeader") {
  const headerEl = document.getElementById(headerId);
  if (!headerEl) return;

  const linksHtml = NAV_ITEMS.map((item) => {
    const activeClass = item.key === activeKey ? "nav-link active" : "nav-link";
    const ariaCurrent = item.key === activeKey ? 'aria-current="page"' : "";
    return `
      <li>
        <a href="${item.href}" class="${activeClass}" ${ariaCurrent}>${item.label}</a>
      </li>
    `;
  }).join("");

  headerEl.innerHTML = `
    <nav class="container navbar" aria-label="Primary Navigation">
      <a href="index.html" class="brand-logo">
        <img
          src="${BRAND_CONFIG.logoSrc}"
          alt="${BRAND_CONFIG.logoAlt}"
          class="brand-logo-img"
        />
        <span class="brand-name-text">${BRAND_CONFIG.name}</span>
      </a>
      <ul class="nav-links">${linksHtml}</ul>
    </nav>
  `;
}

export function renderStepIndicator(currentStep = 1, containerId = "stepBarMount") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const stepsHtml = BOOKING_STEPS.map((item) => {
    let statusClass = "step-item";
    if (item.step < currentStep) statusClass += " completed";
    if (item.step === currentStep) statusClass += " active";

    return `<div class="${statusClass}">${item.label}</div>`;
  }).join("");

  container.innerHTML = `<div class="step-indicator" aria-label="Booking Progress">${stepsHtml}</div>`;
}

export function renderFooter(footerId = "siteFooter") {
  const footerEl = document.getElementById(footerId);
  if (!footerEl) return;

  footerEl.innerHTML = `
    <div class="container footer-inner">
      <p style="margin:0;">${BRAND_CONFIG.name} — Frontend Movie Ticket Booking Demo (LocalStorage &amp; Simulated Payment)</p>
      <p style="margin:0;">Built with HTML5, CSS3 &amp; Vanilla JavaScript ES Modules</p>
    </div>
  `;
}

function getLocalTodayIso() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function validateNavigationStep(targetPage, providedState = null) {
  const state = providedState || getBookingState();
  const movie = getMovieById(state.movieId);

  if (targetPage === "seats") {
    if (!movie) {
      return {
        allowed: false,
        reason: "Please select a valid movie first.",
        redirectTo: "index.html"
      };
    }

    if (isMovieComingSoon(movie)) {
      return {
        allowed: false,
        reason: `${movie.title} is marked Coming Soon and is not available for booking yet.`,
        redirectTo: `movie.html?id=${encodeURIComponent(movie.id)}`
      };
    }

    const validTheatres = getTheatresForMovie(movie.id);
    const matchedTheatre = validTheatres.find((t) => t.id === state.theatreId);
    const todayIso = getLocalTodayIso();

    if (!matchedTheatre || !state.date || state.date < todayIso || !state.showtime) {
      return {
        allowed: false,
        reason: "Please select a valid date, theatre, and showtime before choosing seats.",
        redirectTo: `movie.html?id=${encodeURIComponent(movie.id)}`
      };
    }

    if (!Array.isArray(matchedTheatre.showtimes) || !matchedTheatre.showtimes.includes(state.showtime)) {
      return {
        allowed: false,
        reason: "Selected showtime is not available for this theatre. Please choose again.",
        redirectTo: `movie.html?id=${encodeURIComponent(movie.id)}`
      };
    }
  }

  if (targetPage === "checkout") {
    const seatsGuard = validateNavigationStep("seats", state);
    if (!seatsGuard.allowed) {
      return seatsGuard;
    }

    if (!Array.isArray(state.selectedSeats) || state.selectedSeats.length === 0) {
      return {
        allowed: false,
        reason: "Please select at least one seat before proceeding to checkout.",
        redirectTo: "seats.html"
      };
    }
  }

  return { allowed: true, reason: "", redirectTo: "" };
}