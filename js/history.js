import { FALLBACK_POSTER_SVG, getMovieById } from "./data.js";
import { cancelBookingById, getAllBookings } from "./bookings.js";
import { renderFooter, renderNavbar } from "./navigation.js";

let pendingCancelBookingId = null;

function showHistoryFeedback(message) {
  const banner = document.getElementById("historyFeedbackBanner");
  if (!banner) return;
  if (!message) {
    banner.textContent = "";
    banner.classList.add("hidden");
    return;
  }
  banner.textContent = message;
  banner.classList.remove("hidden");
}

function getPaymentBadgeClass(paymentStatus) {
  if (paymentStatus === "PENDING") return "payment-pending";
  if (paymentStatus === "FAILED") return "payment-failed";
  return "payment-success";
}

function renderBookingsList() {
  const listEl = document.getElementById("bookingsHistoryList");
  const emptyEl = document.getElementById("historyEmptyState");
  const countEl = document.getElementById("historyCountText");

  if (!listEl) return;

  const bookings = getAllBookings();
  listEl.innerHTML = "";

  if (countEl) {
    const noun = bookings.length === 1 ? "booking" : "bookings";
    countEl.textContent = `${bookings.length} ${noun} stored in this browser (newest first)`;
  }

  if (!Array.isArray(bookings) || bookings.length === 0) {
    emptyEl?.classList.remove("hidden");
    return;
  }

  emptyEl?.classList.add("hidden");

  bookings.forEach((booking) => {
    try {
      if (!booking || !booking.bookingId) return;

      const movie = getMovieById(booking.movieId);
      const posterSrc = booking.moviePoster || movie?.poster || FALLBACK_POSTER_SVG;
      const titleText = booking.movieTitle || movie?.title || booking.movieId || "Movie Booking";
      const bookingStatus = booking.bookingStatus || "CONFIRMED";
      const paymentStatus =
        booking.paymentStatus ||
        (booking.paymentMethod === "Cash at Counter" ? "PENDING" : "SUCCESS");
      const isCancelled = bookingStatus === "CANCELLED";
      const bookingBadgeClass = isCancelled ? "cancelled" : "confirmed";
      const paymentBadgeClass = getPaymentBadgeClass(paymentStatus);
      const seatsStr =
        Array.isArray(booking.selectedSeats) && booking.selectedSeats.length > 0
          ? booking.selectedSeats.join(", ")
          : "—";

      const encodedId = encodeURIComponent(String(booking.bookingId).trim());
      const viewUrl = `confirmation.html?id=${encodedId}`;
      const printUrl = `confirmation.html?id=${encodedId}&print=1`;

      const card = document.createElement("article");
      card.className = "booking-history-card";

      card.innerHTML = `
        <img src="${posterSrc}" alt="${titleText} poster" class="history-poster" />
        <div>
          <div class="history-top-row">
            <h2 class="history-movie-title">${titleText}</h2>
            <span class="history-booking-id">${booking.bookingId}</span>
            <span class="status-badge ${bookingBadgeClass}">Booking: ${bookingStatus}</span>
            <span class="status-badge ${paymentBadgeClass}">Payment: ${paymentStatus}</span>
          </div>
          <div class="history-meta-grid">
            <span><strong>Theatre:</strong> ${booking.theatreName || booking.theatreId || "—"}</span>
            <span><strong>Date:</strong> ${booking.date || "—"}</span>
            <span><strong>Showtime:</strong> ${booking.showtime || "—"}</span>
            <span><strong>Seats:</strong> ${seatsStr}</span>
            <span><strong>Amount:</strong> ₹${Number(booking.totalAmount || 0).toLocaleString("en-IN")}</span>
            <span><strong>Payment Method:</strong> ${booking.paymentMethod || "Simulated Payment"}</span>
          </div>
        </div>
        <div class="history-actions">
          <a href="${viewUrl}" class="btn btn-primary view-ticket-btn">View Ticket</a>
          <a href="${printUrl}" class="btn btn-secondary print-ticket-btn">Print Ticket</a>
          <button
            type="button"
            class="btn btn-danger cancel-booking-btn"
            data-booking-id="${booking.bookingId}"
            ${isCancelled ? "disabled" : ""}
          >
            ${isCancelled ? "Cancelled" : "Cancel Booking"}
          </button>
        </div>
      `;

      const posterImg = card.querySelector(".history-poster");
      posterImg?.addEventListener("error", () => {
        posterImg.src = FALLBACK_POSTER_SVG;
      });

      const cancelBtn = card.querySelector(".cancel-booking-btn");
      cancelBtn?.addEventListener("click", () => {
        if (isCancelled) return;
        openCancelModal(booking);
      });

      listEl.appendChild(card);
    } catch (itemErr) {
      console.error("Skipping malformed booking card:", itemErr);
    }
  });
}

function openCancelModal(booking) {
  pendingCancelBookingId = booking.bookingId;
  const backdrop = document.getElementById("historyCancelModal");
  const detailsEl = document.getElementById("historyModalDetails");
  if (detailsEl) {
    detailsEl.textContent = `${booking.bookingId} • ${booking.movieTitle || booking.movieId} • ${booking.date || ""} (${booking.showtime || ""})`;
  }
  backdrop?.classList.remove("hidden");
}

function closeCancelModal() {
  pendingCancelBookingId = null;
  document.getElementById("historyCancelModal")?.classList.add("hidden");
}

function initHistoryPage() {
  try {
    renderNavbar("history");
    renderFooter();
    renderBookingsList();

    const backdrop = document.getElementById("historyCancelModal");
    const dismissBtn = document.getElementById("historyDismissModalBtn");
    const confirmBtn = document.getElementById("historyConfirmCancelBtn");

    dismissBtn?.addEventListener("click", closeCancelModal);
    backdrop?.addEventListener("click", (event) => {
      if (event.target === backdrop) closeCancelModal();
    });

    confirmBtn?.addEventListener("click", () => {
      if (!pendingCancelBookingId) return;
      const outcome = cancelBookingById(pendingCancelBookingId);
      closeCancelModal();

      if (outcome.ok) {
        showHistoryFeedback(
          `Booking ${outcome.booking.bookingId} is now CANCELLED (Payment Status remains ${outcome.booking.paymentStatus}).`
        );
        renderBookingsList();
      } else {
        showHistoryFeedback(outcome.error || "Unable to cancel booking.");
      }
    });
  } catch (error) {
    console.error("Error rendering booking history:", error);
    showHistoryFeedback("Unable to load booking history cleanly. Please refresh the page.");
  }
}

document.addEventListener("DOMContentLoaded", initHistoryPage);