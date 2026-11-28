export const BRAND_CONFIG = Object.freeze({
  name: "CinePulse",
  shortMark: "CP",
  tagline: "Frontend Movie Ticket Booking Demo"
});

export const FALLBACK_POSTER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
      <rect width="400" height="600" fill="#161f33"/>
      <rect x="24" y="24" width="352" height="552" rx="14" fill="none" stroke="#334155" stroke-width="2"/>
      <text x="200" y="286" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="22" font-weight="600" text-anchor="middle">Movie Poster</text>
      <text x="200" y="318" fill="#64748b" font-family="Inter, sans-serif" font-size="14" text-anchor="middle">Fallback Preview</text>
    </svg>`
  );

export const MOVIES = [
  {
    id: "interstellar",
    title: "Interstellar",
    genre: "Sci-Fi",
    duration: 169,
    durationMins: 169,
    language: "English",
    rating: 8.7,
    imdbScore: "8.7",
    certification: "UA 13+",
    releaseDate: "2014-11-07",
    poster: "assets/posters/interstellar.jpg",
    description:
      "A team of explorers travels through a wormhole in space in an attempt to ensure humanity's survival.",
    synopsis:
      "A team of explorers travels through a wormhole in space in an attempt to ensure humanity's survival.",
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    theatreIds: ["thr-pvr-amb", "thr-inox-rc", "thr-cine-cp"]
  },
  {
    id: "the-dark-knight",
    title: "The Dark Knight",
    genre: "Action",
    duration: 152,
    durationMins: 152,
    language: "English",
    rating: 9.0,
    imdbScore: "9.0",
    certification: "UA 13+",
    releaseDate: "2008-07-18",
    poster: "assets/posters/the-dark-knight.jpg",
    description:
      "Batman raises the stakes in his war on crime as the Joker plunges Gotham City into anarchy.",
    synopsis:
      "Batman raises the stakes in his war on crime as the Joker plunges Gotham City into anarchy.",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    theatreIds: ["thr-pvr-amb", "thr-inox-rc"]
  },
  {
    id: "3-idiots",
    title: "3 Idiots",
    genre: "Comedy",
    duration: 170,
    durationMins: 170,
    language: "Hindi",
    rating: 8.4,
    imdbScore: "8.4",
    certification: "U",
    releaseDate: "2009-12-25",
    poster: "assets/posters/3-idiots.jpg",
    description:
      "Two friends embark on a quest to track down their long-lost college companion while reflecting on friendship and learning.",
    synopsis:
      "Two friends embark on a quest to track down their long-lost college companion while reflecting on friendship and learning.",
    cast: ["Aamir Khan", "R. Madhavan", "Sharman Joshi"],
    theatreIds: ["thr-inox-rc", "thr-cine-cp"]
  },
  {
    id: "inception",
    title: "Inception",
    genre: "Sci-Fi",
    duration: 148,
    durationMins: 148,
    language: "English",
    rating: 8.8,
    imdbScore: "8.8",
    certification: "UA 13+",
    releaseDate: "2010-07-16",
    poster: "assets/posters/inception.jpg",
    description:
      "A skilled thief who steals corporate secrets through dream-sharing technology is tasked with planting an idea.",
    synopsis:
      "A skilled thief who steals corporate secrets through dream-sharing technology is tasked with planting an idea.",
    cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"],
    theatreIds: ["thr-pvr-amb", "thr-cine-cp"]
  },
  {
    id: "drishyam",
    title: "Drishyam",
    genre: "Thriller",
    duration: 163,
    durationMins: 163,
    language: "Hindi",
    rating: 8.2,
    imdbScore: "8.2",
    certification: "UA 13+",
    releaseDate: "2015-07-31",
    poster: "assets/posters/drishyam.jpg",
    description:
      "A cable operator goes to extreme lengths to protect his family after an unexpected confrontation.",
    synopsis:
      "A cable operator goes to extreme lengths to protect his family after an unexpected confrontation.",
    cast: ["Ajay Devgn", "Tabu", "Shriya Saran"],
    theatreIds: ["thr-pvr-amb", "thr-inox-rc", "thr-cine-cp"]
  },
  {
    id: "zindagi-na-milegi-dobara",
    title: "Zindagi Na Milegi Dobara",
    genre: "Drama",
    duration: 155,
    durationMins: 155,
    language: "Hindi",
    rating: 8.2,
    imdbScore: "8.2",
    certification: "U",
    releaseDate: "2011-07-15",
    poster: "assets/posters/znmd.jpg",
    description:
      "Three childhood friends take a transformative road trip across Spain before one of them ties the knot.",
    synopsis:
      "Three childhood friends take a transformative road trip across Spain before one of them ties the knot.",
    cast: ["Hrithik Roshan", "Farhan Akhtar", "Abhay Deol"],
    theatreIds: ["thr-inox-rc", "thr-cine-cp"]
  }
];

export const THEATRES = [
  {
    id: "thr-pvr-amb",
    name: "PVR Director's Cut, Ambience Mall",
    location: "Gurugram",
    city: "Gurugram",
    formats: ["2D", "IMAX"],
    screenType: "IMAX",
    showtimes: ["10:00 AM", "01:30 PM", "06:00 PM", "09:00 PM"]
  },
  {
    id: "thr-inox-rc",
    name: "INOX Megaplex, Phoenix Marketcity",
    location: "Mumbai",
    city: "Mumbai",
    formats: ["2D", "Dolby Atmos"],
    screenType: "Dolby Atmos",
    showtimes: ["10:30 AM", "02:15 PM", "06:45 PM", "10:15 PM"]
  },
  {
    id: "thr-cine-cp",
    name: "PVR Plaza Multiplex, Connaught Place",
    location: "New Delhi",
    city: "New Delhi",
    formats: ["2D"],
    screenType: "2D Digital",
    showtimes: ["09:45 AM", "01:15 PM", "05:30 PM", "08:45 PM"]
  }
];

export const SEAT_CATEGORIES = {
  Standard: {
    label: "Silver",
    price: 220,
    rows: ["A", "B", "C"]
  },
  Premium: {
    label: "Gold",
    price: 340,
    rows: ["D", "E", "F"]
  },
  VIP: {
    label: "Recliner",
    price: 520,
    rows: ["G", "H"]
  }
};

export function getMovieById(movieId) {
  if (!movieId) return null;
  return MOVIES.find((movie) => String(movie.id) === String(movieId)) || null;
}

export function getTheatreById(theatreId) {
  if (!theatreId) return null;
  return THEATRES.find((theatre) => theatre.id === theatreId) || null;
}

export function getTheatresForMovie(movieId) {
  const movie = getMovieById(movieId);
  if (!movie) return [];
  return THEATRES.filter((theatre) => movie.theatreIds.includes(theatre.id));
}

export function getUniqueGenres() {
  const genres = MOVIES.map((movie) => movie.genre);
  return [...new Set(genres)];
}

export function filterMovies(moviesList = MOVIES, searchQuery = "", selectedGenre = "ALL") {
  const normalizedQuery = String(searchQuery || "").trim().toLowerCase();
  const normalizedGenre = selectedGenre || "ALL";

  return moviesList.filter((movie) => {
    const matchesGenre =
      normalizedGenre === "ALL" ||
      movie.genre.toLowerCase() === normalizedGenre.toLowerCase();

    const matchesTitle =
      normalizedQuery === "" ||
      movie.title.toLowerCase().includes(normalizedQuery);

    return matchesGenre && matchesTitle;
  });
}

export function getSeatCategoryByRow(rowLetter) {
  const upperRow = String(rowLetter || "").toUpperCase();
  for (const [categoryKey, config] of Object.entries(SEAT_CATEGORIES)) {
    if (config.rows.includes(upperRow)) {
      return { key: categoryKey, ...config };
    }
  }
  return { key: "Standard", ...SEAT_CATEGORIES.Standard };
}

export function getSeatPrice(seatCode) {
  const rowLetter = String(seatCode || "").charAt(0);
  return getSeatCategoryByRow(rowLetter).price;
}