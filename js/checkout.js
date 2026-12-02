import {
  FALLBACK_POSTER_SVG,
  MAX_SEATS_PER_BOOKING,
  buildShowKey,
  getMovieById,
  getSeatCategoryByRow,
  getTheatreById,
  getTheatresForMovie,
  isValidSeatId
} from "./data.js";
import { STORAGE_KEYS, readStorage } from "./storage.js";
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
import { confirmCurrentBooking } from "./bookings.js";

const VALID_PAYMENT_METHODS = ["UPI", "Debit/Credit Card", "Cash at Counter"];

let isProcessingPayment = false;
let activePaymentMethod = null;

function getLocalTodayIso() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getOccupiedSetForShow(state) {
  const showKey = buildShowKey(state.movieId, state.theatreId, state.date, state.showtime);
  const allSeatData = readStorage(STORAGE_KEYS.SEAT_DATA, {});
  const mapObj =
    allSeatData && typeof allSeatData === "object" && !Array.isArray(allSeatData)
      ? allSeatData
      : {};
  const list = Array.isArray(mapObj[showKey]) ? mapObj[showKey] : [];
  return new Set(list.filter((id) => isValidSeatId(id)));
}

function validateBookingPrerequisites(state) {
  const stepCheck = validateNavigationStep("checkout", state);
  if (!stepCheck.allowed) {
    return {
      ok: false,
      message: stepCheck.reason,
      redirectTo: stepCheck.redirectTo || "movie.html"
    };
  }

  const movie = getMovieById(state.movieId);
  if (!movie) {
    return {
      ok: false,
      message: "Selected movie is invalid. Please choose a movie again.",
      redirectTo: "index.html"
    };
  }

  const theatres = getTheatresForMovie(movie.id);
  const theatre =
    theatres.find((t) => t.id === state.theatreId) || getTheatreById(state.theatreId);
  if (!theatre) {
    return {
      ok: false,
      message: "Selected theatre is invalid for this movie.",
      redirectTo: `movie.html?id=${encodeURIComponent(movie.id)}`
    };
  }

  const todayIso = getLocalTodayIso();
  if (!state.date || state.date < todayIso) {
    return {
      ok: false,
      message: "Selected show date is missing or in the past.",
      redirectTo: `movie.html?id=${encodeURIComponent(movie.id)}`
    };
  }

  if (!Array.isArray(theatre.showtimes) || !theatre.showtimes.includes(state.showtime)) {
    return {
      ok: false,
      message: "Selected showtime is not available for this theatre.",
      redirectTo: `movie.html?id=${encodeURIComponent(movie.id)}`
    };
  }

  const seats = Array.isArray(state.selectedSeats) ? state.selectedSeats : [];
  if (seats.length === 0) {
    return {
      ok: false,
      message: "Please select at least one seat before checking out.",
      redirectTo: "seats.html"
    };
  }

  if (seats.length > MAX_SEATS_PER_BOOKING) {
    return {
      ok: false,
      message: `A maximum of ${MAX_SEATS_PER_BOOKING} seats is allowed per booking.`,
      redirectTo: "seats.html"
    };
  }

  const occupiedSet = getOccupiedSetForShow(state);
  const invalidOrOccupied = seats.filter(
    (seatId) => !isValidSeatId(seatId) || occupiedSet.has(seatId)
  );
  if (invalidOrOccupied.length > 0) {
    return {
      ok: false,
      message: `Some selected seats (${invalidOrOccupied.join(", ")}) are invalid or occupied.`,
      redirectTo: "seats.html"
    };
  }

  const recalculatedTotal = calculateSeatsTotal(seats);
  return {
    ok: true,
    movie,
    theatre,
    seats,
    recalculatedTotal
  };
}

function setFieldValidationState(inputEl, errorEl, errorMessage) {
  if (!inputEl || !errorEl) return;

  if (errorMessage) {
    inputEl.classList.add("is-invalid");
    inputEl.classList.remove("is-valid");
    inputEl.setAttribute("aria-invalid", "true");
    errorEl.textContent = errorMessage;
    errorEl.classList.remove("hidden");
  } else {
    inputEl.classList.remove("is-invalid");
    inputEl.classList.add("is-valid");
    inputEl.setAttribute("aria-invalid", "false");
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
  }
}

export function validateFullName(rawValue) {
  const trimmed = String(rawValue || "").trim();
  if (!trimmed) {
    return { valid: false, value: "", error: "Full name is required." };
  }
  if (trimmed.length < 2) {
    return {
      valid: false,
      value: trimmed,
      error: "Full name must contain at least 2 characters."
    };
  }
  if (!/[A-Za-z]/.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: "Full name cannot contain only numbers or symbols."
    };
  }
  return { valid: true, value: trimmed, error: "" };
}

export function validateEmail(rawValue) {
  const trimmed = String(rawValue || "").trim();
  if (!trimmed) {
    return { valid: false, value: "", error: "Email address is required." };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: "Enter a valid email address (e.g., name@example.com)."
    };
  }
  return { valid: true, value: trimmed, error: "" };
}

export function validateIndianMobile(rawValue) {
  const trimmed = String(rawValue || "").trim();
  if (!trimmed) {
    return { valid: false, value: "", error: "Mobile number is required." };
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: "Mobile number must contain digits only."
    };
  }
  if (!/^[6-9]\d{9}$/.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
    };
  }
  return { valid: true, value: trimmed, error: "" };
}

function validatePaymentDetails(method) {
  if (!method || !VALID_PAYMENT_METHODS.includes(method)) {
    return {
      valid: false,
      error: "Please select a payment method (UPI, Debit/Credit Card, or Cash at Counter)."
    };
  }

  if (method === "UPI") {
    const upiInput = document.getElementById("upiIdInput");
    const upiError = document.getElementById("upiIdError");
    const upiVal = String(upiInput?.value || "").trim();

    if (!upiVal) {
      setFieldValidationState(upiInput, upiError, "Demo UPI ID is required.");
      return { valid: false, error: "" };
    }
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/.test(upiVal)) {
      setFieldValidationState(
        upiInput,
        upiError,
        "Enter a valid demo UPI ID format (e.g., username@bank)."
      );
      return { valid: false, error: "" };
    }
    setFieldValidationState(upiInput, upiError, "");
    return { valid: true, error: "" };
  }

  if (method === "Debit/Credit Card") {
    const holderInput = document.getElementById("cardHolderInput");
    const holderError = document.getElementById("cardHolderError");
    const numInput = document.getElementById("cardNumberInput");
    const numError = document.getElementById("cardNumberError");
    const expInput = document.getElementById("cardExpiryInput");
    const expError = document.getElementById("cardExpiryError");
    const cvvInput = document.getElementById("cardCvvInput");
    const cvvError = document.getElementById("cardCvvError");

    const holderCheck = validateFullName(holderInput?.value || "");
    setFieldValidationState(
      holderInput,
      holderError,
      holderCheck.valid ? "" : "Cardholder name must be at least 2 letters."
    );

    const digitsOnlyCard = String(numInput?.value || "").replace(/\s+/g, "");
    let cardNumError = "";
    if (!/^\d{12,16}$/.test(digitsOnlyCard)) {
      cardNumError = "Enter a valid 12 to 16 digit demo card number.";
    }
    setFieldValidationState(numInput, numError, cardNumError);

    const expVal = String(expInput?.value || "").trim();
    let expiryError = "";
    const expMatch = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expVal);
    if (!expMatch) {
      expiryError = "Use MM/YY format (e.g., 08/28).";
    } else {
      const expMonth = Number(expMatch[1]);
      const expYear = 2000 + Number(expMatch[2]);
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
        expiryError = "Demo card expiry date is in the past.";
      }
    }
    setFieldValidationState(expInput, expError, expiryError);

    const cvvVal = String(cvvInput?.value || "").trim();
    let cvvErrorMsg = "";
    if (!/^\d{3,4}$/.test(cvvVal)) {
      cvvErrorMsg = "CVV must be 3 or 4 digits.";
    }
    setFieldValidationState(cvvInput, cvvError, cvvErrorMsg);

    const isCardValid =
      holderCheck.valid && !cardNumError && !expiryError && !cvvErrorMsg;

    return { valid: isCardValid, error: "" };
  }

  return { valid: true, error: "" };
}

function validateCustomerForm(persistValidCustomer = true) {
  const nameInput = document.getElementById("customerFullName");
  const emailInput = document.getElementById("customerEmail");
  const mobileInput = document.getElementById("customerMobile");
  const badgeEl = document.getElementById("formValidityBadge");

  const nameRes = validateFullName(nameInput?.value || "");
  const emailRes = validateEmail(emailInput?.value || "");
  const mobileRes = validateIndianMobile(mobileInput?.value || "");

  setFieldValidationState(nameInput, document.getElementById("fullNameError"), nameRes.error);
  setFieldValidationState(emailInput, document.getElementById("emailError"), emailRes.error);
  setFieldValidationState(mobileInput, document.getElementById("mobileError"), mobileRes.error);

  const allValid = nameRes.valid && emailRes.valid && mobileRes.valid;

  if (badgeEl) {
    badgeEl.textContent = allValid ? "Customer Details Valid" : "Check Required Fields";
    badgeEl.className = `status-pill ${allValid ? "status-valid" : "status-pending"}`;
  }

  if (persistValidCustomer) {
    updateBookingState({
      customer: {
        fullName: nameRes.valid ? nameRes.value : String(nameInput?.value || "").trim(),
        email: emailRes.valid ? emailRes.value : String(emailInput?.value || "").trim(),
        mobile: mobileRes.valid ? mobileRes.value : String(mobileInput?.value || "").trim()
      }
    });
  }

  return {
    valid: allValid,
    customer: {
      fullName: nameRes.value,
      email: emailRes.value,
      mobile: mobileRes.value
    },
    firstInvalidEl: !nameRes.valid
      ? nameInput
      : !emailRes.valid
        ? emailInput
        : !mobileRes.valid
          ? mobileInput
          : null
  };
}

function renderSummarySidebar(movie, theatre, state, seats, recalculatedTotal) {
  const posterEl = document.getElementById("checkoutMoviePoster");
  const titleEl = document.getElementById("checkoutMovieTitle");
  const metaEl = document.getElementById("checkoutMovieMeta");
  const theatreEl = document.getElementById("checkoutTheatreName");
  const dateEl = document.getElementById("checkoutDateText");
  const timeEl = document.getElementById("checkoutShowtimeText");
  const seatsEl = document.getElementById("checkoutSeatsList");
  const linesEl = document.getElementById("checkoutPriceLines");
  const totalEl = document.getElementById("checkoutTotalAmount");

  if (posterEl) {
    posterEl.src = movie.poster;
    posterEl.alt = `${movie.title} poster`;
    posterEl.addEventListener("error", () => {
      posterEl.src = FALLBACK_POSTER_SVG;
    });
  }

  if (titleEl) titleEl.textContent = movie.title;
  if (metaEl) {
    const dur = movie.duration ?? movie.durationMins ?? 0;
    const cert = movie.certification ?? "UA 13+";
    metaEl.textContent = `${movie.genre} • ${cert} • ${dur} mins • ${movie.language}`;
  }

  if (theatreEl) theatreEl.textContent = theatre.name;
  if (dateEl) dateEl.textContent = state.date;
  if (timeEl) timeEl.textContent = state.showtime;
  if (seatsEl) seatsEl.textContent = seats.join(", ");

  if (linesEl) {
    const grouped = seats.reduce((acc, seatId) => {
      const cat = getSeatCategoryByRow(seatId.charAt(0));
      if (!acc[cat.key]) {
        acc[cat.key] = { label: cat.label, price: cat.price, count: 0 };
      }
      acc[cat.key].count += 1;
      return acc;
    }, {});

    linesEl.innerHTML = Object.values(grouped)
      .map(
        (item) => `
          <div class="breakdown-row">
            <span>${item.label} (${item.count} × ₹${item.price})</span>
            <span>₹${(item.count * item.price).toLocaleString("en-IN")}</span>
          </div>
        `
      )
      .join("");
  }

  if (totalEl) {
    totalEl.textContent = `₹${recalculatedTotal.toLocaleString("en-IN")}`;
  }
}

function setPaymentStatusBanner(type, message) {
  const banner = document.getElementById("paymentStatusBanner");
  if (!banner) return;

  if (!message) {
    banner.textContent = "";
    banner.className = "payment-status hidden";
    return;
  }

  banner.textContent = message;
  banner.className = `payment-status ${type}`;
}

function setProcessingState(processing) {
  isProcessingPayment = processing;
  const payBtn = document.getElementById("payNowBtn");
  const backBtn = document.getElementById("backToSeatsBtn");
  const spinner = document.getElementById("paySpinner");
  const label = document.getElementById("payNowLabel");

  if (payBtn) payBtn.disabled = processing;
  if (backBtn) backBtn.style.pointerEvents = processing ? "none" : "";
  if (spinner) spinner.classList.toggle("hidden", !processing);
  if (label) {
    label.textContent = processing
      ? "Processing..."
      : activePaymentMethod === "Cash at Counter"
        ? "Confirm Counter Booking"
        : "Pay Now";
  }
}

function switchPaymentMethodUI(method) {
  activePaymentMethod = method;

  const cards = document.querySelectorAll(".payment-option-card");
  cards.forEach((card) => {
    const cardMethod = card.getAttribute("data-method");
    const isSelected = cardMethod === method;
    card.classList.toggle("selected", isSelected);
    const radio = card.querySelector('input[type="radio"]');
    if (radio) radio.checked = isSelected;
  });

  document.getElementById("upiFieldsPanel")?.classList.toggle("hidden", method !== "UPI");
  document
    .getElementById("cardFieldsPanel")
    ?.classList.toggle("hidden", method !== "Debit/Credit Card");
  document
    .getElementById("cashFieldsPanel")
    ?.classList.toggle("hidden", method !== "Cash at Counter");

  const label = document.getElementById("payNowLabel");
  if (label && !isProcessingPayment) {
    label.textContent =
      method === "Cash at Counter" ? "Confirm Counter Booking" : "Pay Now";
  }

  const methodErr = document.getElementById("paymentMethodError");
  if (methodErr && method) {
    methodErr.textContent = "";
    methodErr.classList.add("hidden");
  }

  if (method) {
    updateBookingState({ paymentMethod: method });
  }
}

function simulatePaymentExecution(customerData, method) {
  return new Promise((resolve) => {
    const forceFailure = Boolean(
      document.getElementById("simulateFailureCheckbox")?.checked
    );

    window.setTimeout(() => {
      if (forceFailure) {
        resolve({
          success: false,
          message:
            "Payment Status: FAILED (simulated). No confirmed booking was created and your selection remains intact—please retry."
        });
        return;
      }

      const confirmedResult = confirmCurrentBooking(true, {
        customer: customerData,
        paymentMethod: method
      });

      if (!confirmedResult.ok) {
        resolve({
          success: false,
          message: confirmedResult.error || "Unable to confirm booking."
        });
        return;
      }

      const statusMsg =
        method === "Cash at Counter"
          ? "Booking Confirmed – Payment Pending. Opening your digital ticket..."
          : "Simulated payment approved. Opening your digital ticket...";

      resolve({
        success: true,
        booking: confirmedResult.booking,
        message: statusMsg
      });
    }, 850);
  });
}

function showCheckoutGuard(message, redirectTo) {
  document.getElementById("checkoutWorkspace")?.classList.add("hidden");
  const guardCard = document.getElementById("checkoutGuardCard");
  const msgEl = document.getElementById("checkoutGuardMessage");
  const actionLink = document.getElementById("checkoutGuardActionLink");

  guardCard?.classList.remove("hidden");
  if (msgEl) msgEl.textContent = message;
  if (actionLink && redirectTo) actionLink.href = redirectTo;
}

function initCheckoutPage() {
  renderNavbar("checkout");
  renderStepIndicator(3);
  renderFooter();

  let state = getBookingState();
  const prereq = validateBookingPrerequisites(state);

  if (!prereq.ok) {
    showCheckoutGuard(prereq.message, prereq.redirectTo);
    return;
  }

  if (state.totalAmount !== prereq.recalculatedTotal) {
    state = updateBookingState({
      selectedSeats: prereq.seats,
      totalAmount: prereq.recalculatedTotal
    });
  }

  document.getElementById("checkoutGuardCard")?.classList.add("hidden");
  document.getElementById("checkoutWorkspace")?.classList.remove("hidden");

  renderSummarySidebar(
    prereq.movie,
    prereq.theatre,
    state,
    prereq.seats,
    prereq.recalculatedTotal
  );

  const nameInput = document.getElementById("customerFullName");
  const emailInput = document.getElementById("customerEmail");
  const mobileInput = document.getElementById("customerMobile");

  if (nameInput && state.customer?.fullName) nameInput.value = state.customer.fullName;
  if (emailInput && state.customer?.email) emailInput.value = state.customer.email;
  if (mobileInput && state.customer?.mobile) mobileInput.value = state.customer.mobile;

  if (state.paymentMethod && VALID_PAYMENT_METHODS.includes(state.paymentMethod)) {
    switchPaymentMethodUI(state.paymentMethod);
  }

  nameInput?.addEventListener("input", () => validateCustomerForm(true));
  emailInput?.addEventListener("input", () => validateCustomerForm(true));
  mobileInput?.addEventListener("input", () => validateCustomerForm(true));

  document.querySelectorAll(".payment-option-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (isProcessingPayment) return;
      const chosen = card.getAttribute("data-method");
      switchPaymentMethodUI(chosen);
      setPaymentStatusBanner("", "");
    });
  });

  document.getElementById("upiIdInput")?.addEventListener("input", () => {
    if (activePaymentMethod === "UPI") validatePaymentDetails("UPI");
  });
  document.getElementById("cardHolderInput")?.addEventListener("input", () => {
    if (activePaymentMethod === "Debit/Credit Card") validatePaymentDetails("Debit/Credit Card");
  });
  document.getElementById("cardNumberInput")?.addEventListener("input", () => {
    if (activePaymentMethod === "Debit/Credit Card") validatePaymentDetails("Debit/Credit Card");
  });
  document.getElementById("cardExpiryInput")?.addEventListener("input", () => {
    if (activePaymentMethod === "Debit/Credit Card") validatePaymentDetails("Debit/Credit Card");
  });
  document.getElementById("cardCvvInput")?.addEventListener("input", () => {
    if (activePaymentMethod === "Debit/Credit Card") validatePaymentDetails("Debit/Credit Card");
  });

  const payBtn = document.getElementById("payNowBtn");
  payBtn?.addEventListener("click", async () => {
    if (isProcessingPayment) return;

    const latestState = getBookingState();
    const check = validateBookingPrerequisites(latestState);
    if (!check.ok) {
      showCheckoutGuard(check.message, check.redirectTo);
      return;
    }

    const formCheck = validateCustomerForm(true);
    const methodErrEl = document.getElementById("paymentMethodError");

    if (!activePaymentMethod) {
      if (methodErrEl) {
        methodErrEl.textContent = "Please choose a payment method before paying.";
        methodErrEl.classList.remove("hidden");
      }
    } else if (methodErrEl) {
      methodErrEl.classList.add("hidden");
    }

    const paymentCheck = validatePaymentDetails(activePaymentMethod);

    if (!formCheck.valid || !paymentCheck.valid) {
      setPaymentStatusBanner(
        "error",
        "Please fix the highlighted fields before completing simulated payment."
      );
      formCheck.firstInvalidEl?.focus();
      return;
    }

    setProcessingState(true);
    setPaymentStatusBanner("processing", "Simulating payment processing...");

    const result = await simulatePaymentExecution(
      formCheck.customer,
      activePaymentMethod
    );

    if (!result.success) {
      setProcessingState(false);
      setPaymentStatusBanner("error", result.message);
      return;
    }

    setPaymentStatusBanner("success", result.message);
    window.location.href = `confirmation.html?id=${encodeURIComponent(result.booking.bookingId)}`;
  });
}

document.addEventListener("DOMContentLoaded", initCheckoutPage);

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    initCheckoutPage();
  }
});