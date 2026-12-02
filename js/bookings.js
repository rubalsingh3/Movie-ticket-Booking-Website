import {
  MAX_SEATS_PER_BOOKING,
  buildShowKey,
  getMovieById,
  getSeatCategoryByRow,
  getSeatPrice,
  getTheatreById,
  getTheatresForMovie,
  isValidSeatId
} from "./data.js";
import { STORAGE_KEYS, readStorage, writeStorage } from "./storage.js";
import {
  calculateSeatsTotal,
  clearBookingState,
  getBookingState
} from "./state.js";

const VALID_PAYMENT_METHODS = ["UPI", "Debit/Credit Card", "Cash at Counter"];
const ID_CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function resolveInitialPaymentStatus(paymentMethod) {
  return paymentMethod === "Cash at Counter" ? "PENDING" : "SUCCESS";
}

function getLocalTodayIso() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getAllBookings() {
  const raw = readStorage(STORAGE_KEYS.CONFIRMED_BOOKINGS, []);
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item) => item && typeof item === "object" && typeof item.bookingId === "string")
    .slice()
    .sort((a, b) => {
      const timeA = Date.parse(a.createdAt || "") || 0;
      const timeB = Date.parse(b.createdAt || "") || 0;
      return timeB - timeA;
    });
}

export function getBookingById(bookingId) {
  if (!bookingId || typeof bookingId !== "string") return null;
  const trimmed = bookingId.trim();
  return getAllBookings().find((b) => b.bookingId === trimmed) || null;
}

export function getLatestBooking() {
  const all = getAllBookings();
  return all.length > 0 ? all[0] : null;
}

export function generateUniqueBookingId(existingBookings = null) {
  const list = Array.isArray(existingBookings) ? existingBookings : getAllBookings();
  const existingIds = new Set(list.map((b) => b.bookingId));
  const year = new Date().getFullYear();

  for (let attempt = 0; attempt < 50; attempt += 1) {
    let suffix = "";
    for (let i = 0; i < 6; i += 1) {
      const randIdx = Math.floor(Math.random() * ID_CHARSET.length);
      suffix += ID_CHARSET[randIdx];
    }
    const candidate = `CINE-${year}-${suffix}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }

  return `CINE-${year}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function getSeatMapStorage() {
  const raw = readStorage(STORAGE_KEYS.SEAT_DATA, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  return { ...raw };
}

export function getOccupiedSeatsForShow(showKey) {
  if (!showKey) return [];
  const mapObj = getSeatMapStorage();
  const list = Array.isArray(mapObj[showKey]) ? mapObj[showKey] : [];
  return [...new Set(list.filter((id) => isValidSeatId(id)))];
}

export function occupySeatsForShow(showKey, seatIds = []) {
  if (!showKey || !Array.isArray(seatIds) || seatIds.length === 0) return;
  const mapObj = getSeatMapStorage();
  const current = new Set(
    Array.isArray(mapObj[showKey])
      ? mapObj[showKey].filter((id) => isValidSeatId(id))
      : []
  );

  seatIds.forEach((id) => {
    if (isValidSeatId(id)) current.add(id);
  });

  mapObj[showKey] = [...current];
  writeStorage(STORAGE_KEYS.SEAT_DATA, mapObj);
}

export function releaseCancelledBookingSeats(bookingId) {
  const all = getAllBookings();
  const target = all.find((b) => b.bookingId === bookingId);
  if (!target) return;

  const showKey =
    target.showKey ||
    buildShowKey(target.movieId, target.theatreId, target.date, target.showtime);

  const stillOccupiedByOthers = new Set();
  all.forEach((b) => {
    if (b.bookingId === target.bookingId) return;
    if (b.bookingStatus !== "CONFIRMED") return;
    const otherKey =
      b.showKey || buildShowKey(b.movieId, b.theatreId, b.date, b.showtime);
    if (otherKey === showKey && Array.isArray(b.selectedSeats)) {
      b.selectedSeats.forEach((s) => stillOccupiedByOthers.add(s));
    }
  });

  const targetSeatsSet = new Set(
    Array.isArray(target.selectedSeats) ? target.selectedSeats : []
  );
  const mapObj = getSeatMapStorage();
  const existingShowSeats = Array.isArray(mapObj[showKey]) ? mapObj[showKey] : [];

  const remainingSeats = existingShowSeats.filter((seatId) => {
    if (!targetSeatsSet.has(seatId)) return true;
    return stillOccupiedByOthers.has(seatId);
  });

  mapObj[showKey] = [...new Set(remainingSeats.filter((id) => isValidSeatId(id)))];
  writeStorage(STORAGE_KEYS.SEAT_DATA, mapObj);
}

function validateCustomerRecord(customer) {
  const fullName = String(customer?.fullName || "").trim();
  const email = String(customer?.email || "").trim();
  const mobile = String(customer?.mobile || "").trim();

  if (!fullName || fullName.length < 2 || !/[A-Za-z]/.test(fullName)) {
    return { ok: false, error: "Valid customer name is required." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: "Valid customer email is required." };
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { ok: false, error: "Valid 10-digit Indian mobile number is required." };
  }

  return { ok: true, customer: { fullName, email, mobile } };
}

export function confirmCurrentBooking(paymentSucceeded = false, overrides = {}) {
  if (!paymentSucceeded) {
    return {
      ok: false,
      error: "Payment simulation did not succeed; confirmed booking was not created."
    };
  }

  const state = getBookingState();
  const mergedState = {
    ...state,
    customer: {
      ...state.customer,
      ...(overrides.customer && typeof overrides.customer === "object"
        ? overrides.customer
        : {})
    },
    paymentMethod: overrides.paymentMethod || state.paymentMethod
  };

  const movie = getMovieById(mergedState.movieId);
  if (!movie) {
    return { ok: false, error: "Invalid movie selection." };
  }

  const theatres = getTheatresForMovie(movie.id);
  const theatre =
    theatres.find((t) => t.id === mergedState.theatreId) ||
    getTheatreById(mergedState.theatreId);
  if (!theatre) {
    return { ok: false, error: "Invalid theatre selection." };
  }

  const todayIso = getLocalTodayIso();
  if (!mergedState.date || mergedState.date < todayIso) {
    return { ok: false, error: "Invalid or past show date." };
  }

  if (
    !mergedState.showtime ||
    !Array.isArray(theatre.showtimes) ||
    !theatre.showtimes.includes(mergedState.showtime)
  ) {
    return { ok: false, error: "Invalid showtime for selected theatre." };
  }

  const seats = Array.isArray(mergedState.selectedSeats)
    ? [...new Set(mergedState.selectedSeats)]
    : [];
  if (seats.length === 0 || seats.length > MAX_SEATS_PER_BOOKING) {
    return { ok: false, error: "Selected seats count must be between 1 and 6." };
  }

  const showKey = buildShowKey(
    movie.id,
    theatre.id,
    mergedState.date,
    mergedState.showtime
  );
  const alreadyOccupied = new Set(getOccupiedSeatsForShow(showKey));

  for (const seatId of seats) {
    if (!isValidSeatId(seatId)) {
      return { ok: false, error: `Invalid seat ID: ${seatId}.` };
    }
    if (alreadyOccupied.has(seatId)) {
      return { ok: false, error: `Seat ${seatId} is already occupied for this show.` };
    }
  }

  const customerCheck = validateCustomerRecord(mergedState.customer);
  if (!customerCheck.ok) {
    return { ok: false, error: customerCheck.error };
  }

  if (
    !mergedState.paymentMethod ||
    !VALID_PAYMENT_METHODS.includes(mergedState.paymentMethod)
  ) {
    return { ok: false, error: "Valid payment method is required." };
  }

  const priceBreakdown = seats.map((seatId) => {
    const cat = getSeatCategoryByRow(seatId.charAt(0));
    const unitPrice = getSeatPrice(seatId);
    return {
      seatId,
      category: cat.label,
      price: unitPrice
    };
  });

  const totalAmount = calculateSeatsTotal(seats);
  const existingBookings = getAllBookings();
  const bookingId = generateUniqueBookingId(existingBookings);
  const paymentStatus = resolveInitialPaymentStatus(mergedState.paymentMethod);

  const confirmedRecord = {
    bookingId,
    showKey,
    movieId: movie.id,
    movieTitle: movie.title,
    movieGenre: movie.genre,
    movieCertification: movie.certification || "UA 13+",
    movieDuration: movie.duration ?? movie.durationMins ?? 0,
    movieLanguage: movie.language || "English",
    moviePoster: movie.poster,
    theatreId: theatre.id,
    theatreName: theatre.name,
    theatreLocation: theatre.location || theatre.city || "",
    date: mergedState.date,
    showtime: mergedState.showtime,
    selectedSeats: seats,
    priceBreakdown,
    customer: customerCheck.customer,
    paymentMethod: mergedState.paymentMethod,
    paymentStatus,
    bookingStatus: "CONFIRMED",
    totalAmount,
    createdAt: new Date().toISOString(),
    cancelledAt: null
  };

  const updatedList = [confirmedRecord, ...existingBookings];
  writeStorage(STORAGE_KEYS.CONFIRMED_BOOKINGS, updatedList);
  occupySeatsForShow(showKey, seats);
  clearBookingState();

  return { ok: true, booking: confirmedRecord };
}

export function cancelBookingById(bookingId) {
  if (!bookingId || typeof bookingId !== "string") {
    return { ok: false, error: "Booking ID is missing." };
  }

  const rawList = readStorage(STORAGE_KEYS.CONFIRMED_BOOKINGS, []);
  if (!Array.isArray(rawList)) {
    return { ok: false, error: "Booking history is unavailable." };
  }

  const targetIndex = rawList.findIndex(
    (item) => item && item.bookingId === bookingId.trim()
  );

  if (targetIndex === -1) {
    return { ok: false, error: `No booking found with ID "${bookingId}".` };
  }

  const currentRecord = rawList[targetIndex];
  if (currentRecord.bookingStatus === "CANCELLED") {
    return {
      ok: false,
      error: "This booking has already been cancelled."
    };
  }

  if (currentRecord.bookingStatus !== "CONFIRMED") {
    return {
      ok: false,
      error: "Only confirmed bookings can be cancelled."
    };
  }

  // Keep paymentStatus independent from bookingStatus
  const updatedRecord = {
    ...currentRecord,
    bookingStatus: "CANCELLED",
    cancelledAt: new Date().toISOString()
  };

  rawList[targetIndex] = updatedRecord;
  writeStorage(STORAGE_KEYS.CONFIRMED_BOOKINGS, rawList);
  releaseCancelledBookingSeats(updatedRecord.bookingId);

  return { ok: true, booking: updatedRecord };
}

/**
 * Builds non-sensitive QR payload from a booking record.
 * Includes paymentStatus ("PENDING" or "SUCCESS") without exposing email, mobile, or payment credentials.
 */
export function buildQrPayload(booking) {
  if (!booking || typeof booking !== "object" || !booking.bookingId) {
    return null;
  }

  return JSON.stringify({
    bookingId: String(booking.bookingId),
    movie: String(booking.movieTitle || booking.movieId || ""),
    theatre: String(booking.theatreName || booking.theatreId || ""),
    date: String(booking.date || ""),
    showtime: String(booking.showtime || ""),
    seats: Array.isArray(booking.selectedSeats) ? [...booking.selectedSeats] : [],
    bookingStatus: String(booking.bookingStatus || "CONFIRMED"),
    paymentStatus: String(booking.paymentStatus || "PENDING")
  });
}

const QR_VERSIONS_L = [
  { v: 1, size: 21, cap: 17, totalCw: 26, ecCw: 7, blocks: [[1, 19]], align: [] },
  { v: 2, size: 25, cap: 32, totalCw: 44, ecCw: 10, blocks: [[1, 34]], align: [6, 18] },
  { v: 3, size: 29, cap: 53, totalCw: 70, ecCw: 15, blocks: [[1, 55]], align: [6, 22] },
  { v: 4, size: 33, cap: 78, totalCw: 100, ecCw: 20, blocks: [[1, 80]], align: [6, 26] },
  { v: 5, size: 37, cap: 106, totalCw: 134, ecCw: 26, blocks: [[1, 108]], align: [6, 30] },
  { v: 6, size: 41, cap: 134, totalCw: 172, ecCw: 18, blocks: [[2, 68]], align: [6, 34] },
  { v: 7, size: 45, cap: 154, totalCw: 196, ecCw: 20, blocks: [[2, 78]], align: [6, 22, 38] },
  { v: 8, size: 49, cap: 192, totalCw: 242, ecCw: 24, blocks: [[2, 97]], align: [6, 24, 42] },
  { v: 9, size: 53, cap: 230, totalCw: 292, ecCw: 30, blocks: [[2, 116]], align: [6, 26, 46] },
  { v: 10, size: 57, cap: 271, totalCw: 346, ecCw: 18, blocks: [[2, 68], [2, 69]], align: [6, 28, 50] }
];

const GF_EXP = new Array(256).fill(0);
const GF_LOG = new Array(256).fill(0);
(() => {
  let val = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = val;
    GF_LOG[val] = i;
    val <<= 1;
    if (val & 0x100) val ^= 0x11d;
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[(GF_LOG[a] + GF_LOG[b]) % 255];
}

function computeRsEcc(dataCw, ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i += 1) {
    const term = [1, GF_EXP[i]];
    const next = new Array(poly.length + 1).fill(0);
    for (let r = 0; r < poly.length; r += 1) {
      for (let c = 0; c < term.length; c += 1) {
        next[r + c] ^= gfMul(poly[r], term[c]);
      }
    }
    poly = next;
  }

  const ecc = new Array(ecLen).fill(0);
  for (const byteVal of dataCw) {
    const factor = byteVal ^ ecc[0];
    ecc.shift();
    ecc.push(0);
    for (let i = 0; i < ecLen; i += 1) {
      ecc[i] ^= gfMul(poly[i + 1], factor);
    }
  }
  return ecc;
}

function applyMaskBit(maskId, r, c) {
  switch (maskId) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (r + c) % 2 === 0;
  }
}

export function generateQrMatrix(payloadText) {
  if (typeof payloadText !== "string" || payloadText.length === 0) {
    return null;
  }

  const dataBytes = new TextEncoder().encode(payloadText);
  const spec = QR_VERSIONS_L.find((entry) => dataBytes.length <= entry.cap);
  if (!spec) {
    return null;
  }

  const countBits = spec.v <= 9 ? 8 : 16;
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4);
  pushBits(dataBytes.length, countBits);
  for (const b of dataBytes) {
    pushBits(b, 8);
  }

  const dataCwCount = spec.blocks.reduce(
    (sum, [count, cwPerBlock]) => sum + count * cwPerBlock,
    0
  );
  const maxDataBits = dataCwCount * 8;
  const termLen = Math.min(4, Math.max(0, maxDataBits - bits.length));
  if (termLen > 0) pushBits(0, termLen);
  while (bits.length % 8 !== 0 && bits.length < maxDataBits) {
    bits.push(0);
  }

  const dataCodewords = [];
  for (let i = 0; i + 8 <= bits.length && dataCodewords.length < dataCwCount; i += 8) {
    let byteVal = 0;
    for (let k = 0; k < 8; k += 1) {
      byteVal = (byteVal << 1) | bits[i + k];
    }
    dataCodewords.push(byteVal);
  }

  const padBytes = [0xec, 0x11];
  let padIndex = 0;
  while (dataCodewords.length < dataCwCount) {
    dataCodewords.push(padBytes[padIndex % 2]);
    padIndex += 1;
  }

  const dataBlocks = [];
  const eccBlocks = [];
  let offset = 0;
  for (const [blockCount, cwLen] of spec.blocks) {
    for (let b = 0; b < blockCount; b += 1) {
      const slice = dataCodewords.slice(offset, offset + cwLen);
      offset += cwLen;
      dataBlocks.push(slice);
      eccBlocks.push(computeRsEcc(slice, spec.ecCw));
    }
  }

  const interleaved = [];
  const maxDataLen = Math.max(...dataBlocks.map((blk) => blk.length));
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecCw; i += 1) {
    for (const ecc of eccBlocks) {
      if (i < ecc.length) interleaved.push(ecc[i]);
    }
  }

  const finalBits = [];
  for (const cw of interleaved) {
    for (let i = 7; i >= 0; i -= 1) {
      finalBits.push((cw >> i) & 1);
    }
  }

  const size = spec.size;
  const baseMatrix = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (topR, leftC) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = topR + r;
        const cc = leftC + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        baseMatrix[rr][cc] = inside && (border || center);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    const dark = i % 2 === 0;
    baseMatrix[6][i] = dark;
    reserved[6][i] = true;
    baseMatrix[i][6] = dark;
    reserved[i][6] = true;
  }

  if (spec.align.length > 0) {
    const lastAlign = spec.align[spec.align.length - 1];
    for (const rC of spec.align) {
      for (const cC of spec.align) {
        if (
          (rC === 6 && cC === 6) ||
          (rC === 6 && cC === lastAlign) ||
          (rC === lastAlign && cC === 6)
        ) {
          continue;
        }
        for (let dr = -2; dr <= 2; dr += 1) {
          for (let dc = -2; dc <= 2; dc += 1) {
            const rr = rC + dr;
            const cc = cC + dc;
            reserved[rr][cc] = true;
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            baseMatrix[rr][cc] = dist === 2 || dist === 0;
          }
        }
      }
    }
  }

  for (let i = 0; i < 9; i += 1) {
    if (i < size) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8][size - 1 - i] = true;
    reserved[size - 1 - i][8] = true;
  }
  baseMatrix[size - 8][8] = true;
  reserved[size - 8][8] = true;

  if (spec.v >= 7) {
    let vRem = spec.v;
    for (let i = 0; i < 12; i += 1) {
      vRem = (vRem << 1) ^ ((vRem >> 11) * 0x1f25);
    }
    const vBits = (spec.v << 12) | vRem;
    for (let i = 0; i < 18; i += 1) {
      const bit = ((vBits >> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      reserved[r][c] = true;
      reserved[c][r] = true;
      baseMatrix[r][c] = bit;
      baseMatrix[c][r] = bit;
    }
  }

  const maskId = 0;
  const matrix = baseMatrix.map((row) => [...row]);
  let bitIdx = 0;
  let upward = true;

  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    const rowOrder = upward
      ? Array.from({ length: size }, (_, idx) => size - 1 - idx)
      : Array.from({ length: size }, (_, idx) => idx);

    for (const r of rowOrder) {
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (c < 0 || reserved[r][c]) continue;
        const bit = bitIdx < finalBits.length ? finalBits[bitIdx] : 0;
        bitIdx += 1;
        matrix[r][c] = (applyMaskBit(maskId, r, c) ? bit ^ 1 : bit) === 1;
      }
    }
    upward = !upward;
  }

  const fmtData = (0b01 << 3) | maskId;
  let rem = fmtData << 10;
  const genPoly = 0b10100110111;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >> i) & 1) rem ^= genPoly << (i - 10);
  }
  const fmtBits = (((fmtData << 10) | rem) ^ 0b101010000010010) & 0x7fff;

  const hCoords = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
    [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  const vCoords = [
    [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
    [size - 5, 8], [size - 6, 8], [size - 7, 8],
    [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5],
    [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
  ];

  for (let i = 0; i < 15; i += 1) {
    const bit = ((fmtBits >> (14 - i)) & 1) === 1;
    const [hr, hc] = hCoords[i];
    const [vr, vc] = vCoords[i];
    matrix[hr][hc] = bit;
    matrix[vr][vc] = bit;
  }

  return matrix;
}