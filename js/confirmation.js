import { BRAND_CONFIG, FALLBACK_POSTER_SVG, getMovieById } from "./data.js";
import {
  buildQrPayload,
  cancelBookingById,
  generateQrMatrix,
  getBookingById,
  getLatestBooking
} from "./bookings.js";
import { renderFooter, renderNavbar, renderStepIndicator } from "./navigation.js";

function renderQrCodeOnCanvas(canvasEl, fallbackEl, booking) {
  if (!canvasEl) return;

  try {
    const payload = buildQrPayload(booking);
    if (!payload) {
      throw new Error("Empty or invalid QR payload");
    }

    const matrix = generateQrMatrix(payload);
    const ctx = canvasEl.getContext("2d");

    if (!ctx || !Array.isArray(matrix) || matrix.length === 0) {
      throw new Error("QR matrix generation returned empty result");
    }

    canvasEl.classList.remove("hidden");
    fallbackEl?.classList.add("hidden");

    const moduleCount = matrix.length;
    const quietZone = 3;
    const totalModules = moduleCount + quietZone * 2;
    const scale = Math.max(3, Math.floor(196 / totalModules));
    const drawnSize = totalModules * scale;

    canvasEl.width = drawnSize;
    canvasEl.height = drawnSize;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, drawnSize, drawnSize);

    ctx.fillStyle = "#0f172a";
    for (let r = 0; r < moduleCount; r += 1) {
      for (let c = 0; c < moduleCount; c += 1) {
        if (matrix[r][c]) {
          ctx.fillRect(
            (c + quietZone) * scale,
            (r + quietZone) * scale,
            scale,
            scale
          );
        }
      }
    }
  } catch (err) {
    console.error("QR generation failed:", err);
    canvasEl.classList.add("hidden");
    if (fallbackEl) {
      fallbackEl.textContent = `QR unavailable. Booking Ref: ${booking?.bookingId || "N/A"}`;
      fallbackEl.classList.remove("hidden");
    }
  }
}

function showNoBookingState(message) {
  document.getElementById("confirmationContent")?.classList.add("hidden");
  const errCard = document.getElementById("noBookingErrorCard");
  const msgEl = document.getElementById("noBookingErrorMessage");
  errCard?.classList.remove("hidden");
  if (msgEl && message) {
    msgEl.textContent = message;
  }
}

function renderTicketView(booking) {
  const movie = getMovieById(booking.movieId);
  const posterSrc = booking.moviePoster || movie?.poster || FALLBACK_POSTER_SVG;
  const titleText = booking.movieTitle || movie?.title || booking.movieId || "Movie Ticket";
  const genreText = booking.movieGenre || movie?.genre || "";
  const certText = booking.movieCertification || movie?.certification || "PG-13";
  const durationText = booking.movieDuration || movie?.duration || movie?.durationMins || 0;
  const langText = booking.movieLanguage || movie?.language || "";

  const bookingStatus = booking.bookingStatus || "CONFIRMED";
  const paymentStatus =
    booking.paymentStatus ||
    (booking.paymentMethod === "Cash at Counter" ? "PENDING" : "SUCCESS");
  const paymentMethod = booking.paymentMethod || "Simulated Payment";
  const isCancelled = bookingStatus === "CANCELLED";
  const isPendingPayment = paymentStatus === "PENDING";

  const bannerEl = document.getElementById("confirmationBanner");
  const bannerTitle = document.getElementById("confirmationBannerTitle");
  const bannerSub = document.getElementById("confirmationBannerSub");
  const cancelBtn = document.getElementById("cancelTicketBtn");
  const statusBadge = document.getElementById("ticketStatusBadge");

  if (bannerEl) {
    bannerEl.classList.toggle("is-cancelled", isCancelled);
    bannerEl.classList.toggle("is-pending", !isCancelled && isPendingPayment);
  }

  if (bannerTitle) {
    if (isCancelled) {
      bannerTitle.textContent = "Booking Cancelled (Simulated)";
    } else if (isPendingPayment) {
      bannerTitle.textContent = "Booking Confirmed – Payment Pending";
    } else {
      bannerTitle.textContent = "Booking Confirmed — Digital Pass Ready";
    }
  }

  if (bannerSub) {
    if (isCancelled) {
      bannerSub.textContent = `This booking is CANCELLED${booking.cancelledAt ? ` (cancelled ${new Date(booking.cancelledAt).toLocaleString("en-IN")})` : ""}.`;
    } else if (isPendingPayment) {
      bannerSub.textContent = "Please complete your payment at the cinema counter.";
    } else {
      bannerSub.textContent = `Reference ${booking.bookingId} is saved in your browser's booking history.`;
    }
  }

  if (cancelBtn) {
    cancelBtn.disabled = isCancelled;
    cancelBtn.textContent = isCancelled ? "Already Cancelled" : "Cancel Booking";
  }

  if (statusBadge) {
    statusBadge.textContent = `${bookingStatus} • ${paymentStatus}`;
    statusBadge.classList.toggle("cancelled", isCancelled);
    statusBadge.classList.toggle("pending", !isCancelled && isPendingPayment);
  }

  document.title = `Ticket ${booking.bookingId} — ${BRAND_CONFIG.name}`;

  const ticketLogoEl = document.querySelector(".ticket-logo-img");
  if (ticketLogoEl) {
    ticketLogoEl.src = BRAND_CONFIG.logoSrc;
    ticketLogoEl.alt = BRAND_CONFIG.logoAlt;
    ticketLogoEl.addEventListener("error", () => {
      ticketLogoEl.style.display = "none";
    }, { once: true });
  }

  const posterEl = document.getElementById("ticketMoviePoster");
  if (posterEl) {
    posterEl.alt = `${titleText} poster`;
    posterEl.addEventListener(
      "error",
      () => {
        posterEl.src = FALLBACK_POSTER_SVG;
      },
      { once: true }
    );
    posterEl.src = posterSrc;
  }

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText("ticketBrandTitle", `${BRAND_CONFIG.name} E-Pass`);
  setText("ticketBookingId", booking.bookingId);
  setText("ticketMovieTitle", titleText);
  setText(
    "ticketMovieMeta",
    [genreText, certText, durationText ? `${durationText} mins` : "", langText]
      .filter(Boolean)
      .join(" • ")
  );
  setText("ticketTheatreName", booking.theatreName || booking.theatreId || "Theatre");
  setText("ticketTheatreLocation", booking.theatreLocation || "Demo Location");
  setText("ticketDateText", booking.date || "—");
  setText("ticketShowtimeText", booking.showtime || "—");

  const seatsArr = Array.isArray(booking.selectedSeats) ? booking.selectedSeats : [];
  setText("ticketSeatsText", seatsArr.length > 0 ? seatsArr.join(", ") : "—");

  const breakdown = Array.isArray(booking.priceBreakdown) ? booking.priceBreakdown : [];
  const categorySummary = breakdown.reduce((acc, item) => {
    if (item && item.category) {
      acc[item.category] = (acc[item.category] || 0) + 1;
    }
    return acc;
  }, {});
  const categoriesLabel = Object.entries(categorySummary)
    .map(([cat, count]) => `${cat} (${count})`)
    .join(", ");
  setText("ticketCategoriesText", categoriesLabel || "Standard");

  const customerName =
    booking.customer?.fullName || booking.customer?.name || "Customer";
  setText("ticketCustomerName", customerName);
  setText(
    "ticketPaymentSummary",
    `₹${Number(booking.totalAmount || 0).toLocaleString("en-IN")} • Payment Method: ${paymentMethod}`
  );
  setText(
    "ticketPaymentStatusText",
    `Booking Status: ${bookingStatus} | Payment Status: ${paymentStatus}`
  );
  setText("ticketQrIdLabel", booking.bookingId);

  renderQrCodeOnCanvas(
    document.getElementById("ticketQrCanvas"),
    document.getElementById("qrFallbackMessage"),
    booking
  );
}

function triggerSafePrint() {
  try {
    if (typeof window.print === "function") {
      window.print();
    }
  } catch (err) {
    console.error("Print dialog error:", err);
  }
}

function initConfirmationPage() {
  try {
    renderNavbar("confirmation");
    renderStepIndicator(4);
    renderFooter();

    const params = new URLSearchParams(window.location.search);
    const hasIdParam = params.has("id");
    const requestedId = (params.get("id") || "").trim();
    const autoPrint = params.get("print") === "1";

    if (hasIdParam && !requestedId) {
      showNoBookingState(
        "Booking ID is missing in the URL. Please select a ticket from My Bookings."
      );
      return;
    }

    const activeBooking = requestedId
      ? getBookingById(requestedId)
      : getLatestBooking();

    if (!activeBooking || typeof activeBooking.bookingId !== "string") {
      showNoBookingState(
        requestedId
          ? `No booking record found for ID "${requestedId}". It may not exist or belong to another browser.`
          : "No confirmed booking records exist yet. Complete a booking to generate a ticket."
      );
      return;
    }

    let currentBooking = activeBooking;

    document.getElementById("noBookingErrorCard")?.classList.add("hidden");
    document.getElementById("confirmationContent")?.classList.remove("hidden");

    renderTicketView(currentBooking);

    const printBtn = document.getElementById("printTicketBtn");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        triggerSafePrint();
      });
    }

    const modalBackdrop = document.getElementById("cancelModalBackdrop");
    const modalRefEl = document.getElementById("cancelModalBookingRef");
    const dismissModalBtn = document.getElementById("dismissCancelModalBtn");
    const confirmCancelBtn = document.getElementById("confirmCancelBookingBtn");
    const cancelBtn = document.getElementById("cancelTicketBtn");

    const closeModal = () => {
      modalBackdrop?.classList.add("hidden");
    };

    cancelBtn?.addEventListener("click", () => {
      if (currentBooking.bookingStatus !== "CONFIRMED") return;
      if (modalRefEl) {
        modalRefEl.textContent = `Booking ID: ${currentBooking.bookingId} • ${currentBooking.movieTitle || currentBooking.movieId}`;
      }
      modalBackdrop?.classList.remove("hidden");
    });

    dismissModalBtn?.addEventListener("click", closeModal);

    modalBackdrop?.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });

    confirmCancelBtn?.addEventListener("click", () => {
      const outcome = cancelBookingById(currentBooking.bookingId);
      closeModal();
      if (outcome.ok && outcome.booking) {
        currentBooking = outcome.booking;
        renderTicketView(currentBooking);
      }
    });

    if (autoPrint) {
      window.setTimeout(() => {
        triggerSafePrint();
      }, 300);
    }
  } catch (error) {
    console.error("Error rendering confirmation ticket:", error);
    showNoBookingState(
      "Unable to display this ticket due to an unexpected data error. Please return to My Bookings."
    );
  }
}

document.addEventListener("DOMContentLoaded", initConfirmationPage);