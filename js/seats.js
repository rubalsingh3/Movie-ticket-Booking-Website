import {
  MAX_SEATS_PER_BOOKING,
  SEAT_CATEGORIES,
  SEAT_LAYOUT_CONFIG,
  buildShowKey,
  getMovieById,
  getSeatCategoryByRow,
  getTheatreById,
  isValidSeatId
} from "./data.js";
import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import {
  calculateSeatsTotal,
  getBookingState,
  updateBookingState
} from "./state.js";
import {
  renderFooter,
  renderNavbar,
  renderStepIndicator,
  validateNavigationStep
} from "./navigation.js";

function loadShowOccupiedSeats(showKey) {
  const allSeatData = readStorage(STORAGE_KEYS.SEAT_DATA, {});
  const mapObj =
    allSeatData && typeof allSeatData === "object" && !Array.isArray(allSeatData)
      ? allSeatData
      : {};

  if (!Array.isArray(mapObj[showKey])) {
    mapObj[showKey] = [];
    writeStorage(STORAGE_KEYS.SEAT_DATA, mapObj);
    return [];
  }

  return mapObj[showKey].filter((seatId) => isValidSeatId(seatId));
}

function createSeatModels(occupiedSeats, selectedSeats) {
  const occupiedSet = new Set(occupiedSeats);
  const selectedSet = new Set(selectedSeats);

  return SEAT_LAYOUT_CONFIG.rows.map((row) => {
    const categoryInfo = getSeatCategoryByRow(row);
    const seats = [];

    for (let num = 1; num <= SEAT_LAYOUT_CONFIG.seatsPerRow; num += 1) {
      const seatNumberStr = String(num).padStart(2, "0");
      const id = `${row}${num}`;
      let status = "available";

      if (occupiedSet.has(id)) {
        status = "occupied";
      } else if (selectedSet.has(id)) {
        status = "selected";
      }

      seats.push({
        id,
        label: seatNumberStr,
        row,
        number: num,
        category: categoryInfo.key,
        price: categoryInfo.price,
        status
      });
    }

    return { row, categoryInfo, seats };
  });
}

function renderLegendAndPricing() {
  const legendEl = document.getElementById("categoryPricingLegend");
  if (!legendEl) return;

  legendEl.innerHTML = Object.values(SEAT_CATEGORIES)
    .map(
      (cat) => `
        <span class="tier-pill">
          <strong>${cat.label}:</strong> ₹${cat.price} (Rows ${cat.rows[0]}–${cat.rows[cat.rows.length - 1]})
        </span>
      `
    )
    .join("");
}

function showFeedback(message) {
  const banner = document.getElementById("seatFeedbackBanner");
  if (!banner) return;

  if (!message) {
    banner.textContent = "";
    banner.classList.add("hidden");
    return;
  }

  banner.textContent = message;
  banner.classList.remove("hidden");
}

function renderSeatMatrix(container, rowModels, onSeatToggle) {
  if (!container) return;
  container.innerHTML = "";

  rowModels.forEach(({ row, seats }) => {
    const rowEl = document.createElement("div");
    rowEl.className = "seat-row";

    const rowLabelEl = document.createElement("span");
    rowLabelEl.className = "row-label";
    rowLabelEl.textContent = row;
    rowEl.appendChild(rowLabelEl);

    const leftGroup = document.createElement("div");
    leftGroup.className = "seat-group";

    const rightGroup = document.createElement("div");
    rightGroup.className = "seat-group";

    seats.forEach((seat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `seat-btn tier-${seat.category.toLowerCase()}`;
      btn.textContent = seat.label;
      btn.setAttribute("data-seat-id", seat.id);
      btn.setAttribute(
        "aria-label",
        `Seat ${seat.id}, ${seat.category}, ₹${seat.price}, ${seat.status}`
      );

      if (seat.status === "occupied") {
        btn.disabled = true;
        btn.classList.add("occupied");
        btn.setAttribute("aria-disabled", "true");
      } else if (seat.status === "selected") {
        btn.classList.add("selected");
        btn.setAttribute("aria-pressed", "true");
      } else {
        btn.setAttribute("aria-pressed", "false");
      }

      btn.addEventListener("click", () => {
        if (seat.status === "occupied") return;
        onSeatToggle(seat.id);
      });

      if (seat.number <= SEAT_LAYOUT_CONFIG.aisleAfterSeat) {
        leftGroup.appendChild(btn);
      } else {
        rightGroup.appendChild(btn);
      }
    });

    const aisleEl = document.createElement("span");
    aisleEl.className = "seat-aisle";
    aisleEl.setAttribute("aria-hidden", "true");

    rowEl.appendChild(leftGroup);
    rowEl.appendChild(aisleEl);
    rowEl.appendChild(rightGroup);
    container.appendChild(rowEl);
  });
}

function renderBookingSummary(selectedSeats) {
  const validSeats = Array.isArray(selectedSeats) ? selectedSeats : [];
  const totalAmount = calculateSeatsTotal(validSeats);

  const countEl = document.getElementById("selectedSeatCount");
  const seatsDisplayEl = document.getElementById("selectedSeatsDisplay");
  const totalEl = document.getElementById("totalPriceDisplay");
  const breakdownEl = document.getElementById("seatCategoryBreakdown");
  const checkoutBtn = document.getElementById("proceedToCheckoutBtn");

  if (countEl) countEl.textContent = String(validSeats.length);
  if (seatsDisplayEl) {
    seatsDisplayEl.textContent = validSeats.length > 0 ? validSeats.join(", ") : "None";
  }
  if (totalEl) totalEl.textContent = `₹${totalAmount.toLocaleString("en-IN")}`;

  if (breakdownEl) {
    if (validSeats.length === 0) {
      breakdownEl.innerHTML = `<span>Select up to ${MAX_SEATS_PER_BOOKING} available seats to see category breakdown.</span>`;
    } else {
      const countsByCategory = validSeats.reduce((acc, seatId) => {
        const rowLetter = seatId.charAt(0);
        const cat = getSeatCategoryByRow(rowLetter);
        if (!acc[cat.key]) {
          acc[cat.key] = { label: cat.label, price: cat.price, count: 0 };
        }
        acc[cat.key].count += 1;
        return acc;
      }, {});

      breakdownEl.innerHTML = Object.values(countsByCategory)
        .map(
          (item) =>
            `<span class="breakdown-chip">${item.label}: ${item.count} × ₹${item.price} = ₹${(
              item.count * item.price
            ).toLocaleString("en-IN")}</span>`
        )
        .join("");
    }
  }

  if (checkoutBtn) {
    checkoutBtn.disabled = validSeats.length === 0;
  }
}

function showRouteGuard(reason, redirectTo) {
  document.getElementById("seatSelectionWorkspace")?.classList.add("hidden");
  const alertEl = document.getElementById("seatGuardAlert");
  const msgEl = document.getElementById("seatGuardMessage");
  const backBtn = document.getElementById("guardBackToMovieBtn");

  alertEl?.classList.remove("hidden");
  if (msgEl) msgEl.textContent = reason;
  if (backBtn && redirectTo) backBtn.href = redirectTo;
}

function initSeatsPage() {
  renderNavbar("seats");
  renderStepIndicator(2);
  renderFooter();
  renderLegendAndPricing();

  let state = getBookingState();
  const guard = validateNavigationStep("seats", state);

  if (!guard.allowed) {
    showRouteGuard(guard.reason, guard.redirectTo);
    return;
  }

  document.getElementById("seatGuardAlert")?.classList.add("hidden");
  document.getElementById("seatSelectionWorkspace")?.classList.remove("hidden");

  const movie = getMovieById(state.movieId);
  const theatre = getTheatreById(state.theatreId);
  const contextEl = document.getElementById("showContextDetails");
  const changeShowLink = document.getElementById("changeShowLink");

  if (contextEl) {
    contextEl.textContent = `${movie.title} • ${theatre.name} (${theatre.location}) • ${state.date} • ${state.showtime}`;
  }
  if (changeShowLink) {
    changeShowLink.href = `movie.html?id=${encodeURIComponent(movie.id)}`;
  }

  const showKey = buildShowKey(state.movieId, state.theatreId, state.date, state.showtime);
  const occupiedSeats = loadShowOccupiedSeats(showKey);
  const occupiedSet = new Set(occupiedSeats);

  const sanitizedSeats = state.selectedSeats
    .filter((seatId) => isValidSeatId(seatId) && !occupiedSet.has(seatId))
    .slice(0, MAX_SEATS_PER_BOOKING);

  const computedTotal = calculateSeatsTotal(sanitizedSeats);
  if (
    sanitizedSeats.length !== state.selectedSeats.length ||
    computedTotal !== state.totalAmount
  ) {
    state = updateBookingState({
      selectedSeats: sanitizedSeats,
      totalAmount: computedTotal
    });
  }

  const gridContainer = document.getElementById("seatingGrid");
  const clearBtn = document.getElementById("clearSeatsBtn");
  const checkoutBtn = document.getElementById("proceedToCheckoutBtn");

  const syncSeatUI = () => {
    const currentState = getBookingState();
    const rowModels = createSeatModels(occupiedSeats, currentState.selectedSeats);
    renderSeatMatrix(gridContainer, rowModels, handleSeatToggle);
    renderBookingSummary(currentState.selectedSeats);
  };

  function handleSeatToggle(seatId) {
    if (!isValidSeatId(seatId) || occupiedSet.has(seatId)) return;

    const latest = getBookingState();
    const currentSeats = [...latest.selectedSeats];
    const existingIndex = currentSeats.indexOf(seatId);

    if (existingIndex !== -1) {
      currentSeats.splice(existingIndex, 1);
      showFeedback("");
    } else {
      if (currentSeats.length >= MAX_SEATS_PER_BOOKING) {
        showFeedback(
          `You can select a maximum of ${MAX_SEATS_PER_BOOKING} seats per booking.`
        );
        return;
      }
      currentSeats.push(seatId);
      showFeedback("");
    }

    const updatedTotal = calculateSeatsTotal(currentSeats);
    updateBookingState({
      selectedSeats: currentSeats,
      totalAmount: updatedTotal
    });
    syncSeatUI();
  }

  clearBtn?.addEventListener("click", () => {
    updateBookingState({
      selectedSeats: [],
      totalAmount: 0
    });
    showFeedback("");
    syncSeatUI();
  });

  checkoutBtn?.addEventListener("click", () => {
    const latest = getBookingState();
    const stepCheck = validateNavigationStep("seats", latest);
    if (!stepCheck.allowed) {
      showRouteGuard(stepCheck.reason, stepCheck.redirectTo);
      return;
    }

    const validSelected = latest.selectedSeats.filter(
      (seatId) => isValidSeatId(seatId) && !occupiedSet.has(seatId)
    );
    if (validSelected.length === 0) {
      showFeedback("Please select at least one available seat before continuing to checkout.");
      return;
    }

    const finalTotal = calculateSeatsTotal(validSelected);
    updateBookingState({
      selectedSeats: validSelected,
      totalAmount: finalTotal
    });
    window.location.href = "checkout.html";
  });

  syncSeatUI();
}

document.addEventListener("DOMContentLoaded", initSeatsPage);

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    initSeatsPage();
  }
});