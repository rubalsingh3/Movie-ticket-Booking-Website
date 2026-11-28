import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import { getSeatPrice } from "./data.js";

export function createInitialCustomer() {
  return {
    fullName: "",
    email: "",
    mobile: ""
  };
}

export function createInitialBookingState() {
  return {
    movieId: null,
    theatreId: null,
    date: null,
    showtime: null,
    selectedSeats: [],
    customer: createInitialCustomer(),
    paymentMethod: null,
    totalAmount: 0
  };
}

export function calculateSeatsTotal(selectedSeats = []) {
  if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
    return 0;
  }

  return selectedSeats.reduce((sum, seatCode) => {
    const price = Number(getSeatPrice(seatCode)) || 0;
    return sum + price;
  }, 0);
}

function normalizeCustomer(rawCustomer) {
  return {
    fullName: typeof rawCustomer?.fullName === "string" ? rawCustomer.fullName : "",
    email: typeof rawCustomer?.email === "string" ? rawCustomer.email : "",
    mobile: typeof rawCustomer?.mobile === "string" ? rawCustomer.mobile : ""
  };
}

function normalizeBookingState(rawState) {
  const initial = createInitialBookingState();
  if (!rawState || typeof rawState !== "object" || Array.isArray(rawState)) {
    return initial;
  }

  const seats = Array.isArray(rawState.selectedSeats) ? [...rawState.selectedSeats] : [];

  return {
    movieId: rawState.movieId ?? null,
    theatreId: rawState.theatreId ?? null,
    date: rawState.date ?? null,
    showtime: rawState.showtime ?? null,
    selectedSeats: seats,
    customer: normalizeCustomer(rawState.customer),
    paymentMethod: rawState.paymentMethod ?? null,
    totalAmount: calculateSeatsTotal(seats)
  };
}

function clearCheckoutFields(state) {
  return {
    ...state,
    selectedSeats: [],
    customer: createInitialCustomer(),
    paymentMethod: null,
    totalAmount: 0
  };
}

/**
 * Centralized cascading reset when a booking dimension changes.
 * - "movie": resets theatreId, date, showtime, seats, and checkout info
 * - "theatre": resets showtime, seats, and checkout info
 * - "date": resets showtime, seats, and checkout info
 * - "showtime": resets seats and checkout info
 */
export function applyCascadingInvalidation(baseState, changeLevel) {
  let next = normalizeBookingState(baseState);

  if (changeLevel === "movie") {
    next = {
      ...next,
      theatreId: null,
      date: null,
      showtime: null
    };
    next = clearCheckoutFields(next);
  } else if (changeLevel === "theatre" || changeLevel === "date") {
    next = {
      ...next,
      showtime: null
    };
    next = clearCheckoutFields(next);
  } else if (changeLevel === "showtime") {
    next = clearCheckoutFields(next);
  }

  return normalizeBookingState(next);
}

export function getBookingState() {
  const saved = readStorage(STORAGE_KEYS.CURRENT_BOOKING, null);
  return normalizeBookingState(saved);
}

export function resetBookingForMovie(newMovieId) {
  const freshState = applyCascadingInvalidation(
    {
      ...createInitialBookingState(),
      movieId: newMovieId ?? null
    },
    "movie"
  );
  writeStorage(STORAGE_KEYS.CURRENT_BOOKING, freshState);
  return freshState;
}

export function updateBookingState(partialUpdates = {}) {
  const current = getBookingState();

  const movieChanged =
    "movieId" in partialUpdates && partialUpdates.movieId !== current.movieId;

  if (movieChanged) {
    const resetMovieState = applyCascadingInvalidation(
      {
        ...current,
        movieId: partialUpdates.movieId ?? null
      },
      "movie"
    );
    writeStorage(STORAGE_KEYS.CURRENT_BOOKING, resetMovieState);
    return resetMovieState;
  }

  const theatreChanged =
    "theatreId" in partialUpdates && partialUpdates.theatreId !== current.theatreId;
  const dateChanged =
    "date" in partialUpdates && partialUpdates.date !== current.date;
  const showtimeChanged =
    "showtime" in partialUpdates && partialUpdates.showtime !== current.showtime;

  let workingState = normalizeBookingState({
    ...current,
    ...partialUpdates,
    customer: {
      ...current.customer,
      ...(partialUpdates.customer && typeof partialUpdates.customer === "object"
        ? partialUpdates.customer
        : {})
    }
  });

  if (theatreChanged) {
    workingState = applyCascadingInvalidation(workingState, "theatre");
  } else if (dateChanged) {
    workingState = applyCascadingInvalidation(workingState, "date");
  } else if (showtimeChanged) {
    workingState = applyCascadingInvalidation(workingState, "showtime");
  }

  writeStorage(STORAGE_KEYS.CURRENT_BOOKING, workingState);
  return workingState;
}

export function clearBookingState() {
  const freshState = createInitialBookingState();
  writeStorage(STORAGE_KEYS.CURRENT_BOOKING, freshState);
  return freshState;
}