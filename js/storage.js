export const STORAGE_KEYS = Object.freeze({
  CURRENT_BOOKING: "currentBooking",
  CONFIRMED_BOOKINGS: "confirmedBookings",
  SEAT_DATA: "seatData",
  THEME: "theme"
});

export function readStorage(key, fallbackValue = null) {
  try {
    const rawValue = window.localStorage.getItem(key);
    if (rawValue === null || rawValue === undefined) {
      return fallbackValue;
    }
    return JSON.parse(rawValue);
  } catch (error) {
    console.warn(`Failed to read LocalStorage key "${key}":`, error);
    return fallbackValue;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Failed to write LocalStorage key "${key}":`, error);
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`Failed to remove LocalStorage key "${key}":`, error);
    return false;
  }
}