export const BRAND_CONFIG = Object.freeze({
  name: "Silver Screen",
  shortMark: "SS",
  logoSrc: "assets/images/posters/silver-screen.jpg",
  logoAlt: "Silver Screen logo",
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

export const MAX_SEATS_PER_BOOKING = 6;

export const SEAT_LAYOUT_CONFIG = Object.freeze({
  rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  seatsPerRow: 10,
  aisleAfterSeat: 5
});

export const SEAT_CATEGORIES = Object.freeze({
  Standard: {
    key: "Standard",
    label: "Standard",
    price: 180,
    rows: ["A", "B", "C", "D"]
  },
  Premium: {
    key: "Premium",
    label: "Premium",
    price: 250,
    rows: ["E", "F", "G"]
  },
  Recliner: {
    key: "Recliner",
    label: "Recliner",
    price: 350,
    rows: ["H", "I", "J"]
  }
});

// Centralized 6-movie catalog (all active and bookable)
export const MOVIES = [
  {
    id: "godzilla-minus-zero",
    imdbId: null,
    title: "Godzilla Minus Zero",
    year: 2026,
    genre: "Sci-Fi",
    genres: ["Sci-Fi", "Action"],
    duration: 135,
    durationMins: 135,
    language: "Japanese",
    rating: 8.3,
    imdbScore: 8.3,
    certification: "PG-13",
    availability: "Now Showing",
    releaseDate: "2026-11-03",
    director: "Takashi Yamazaki",
    cast: ["Ryunosuke Kamiki", "Minami Hamabe"],
    poster: "assets/images/posters/godzilla-minus-zero.jpg",
    description:
      "In 1949, two years after surviving Godzilla's previous attack, the Shikishima family faces another devastating catastrophe involving the legendary monster.",
    synopsis:
      "Set in post-war Japan in 1949, the Shikishima family must confront a new catastrophe as Godzilla returns, threatening the fragile recovery of a nation still dealing with the aftermath of destruction.",
    theatreIds: ["thr-pvr-amb", "thr-inox-rc"]
  },
  {
    id: "dune-3",
    imdbId: null,
    title: "Dune: Part Three",
    year: 2026,
    genre: "Sci-Fi",
    genres: ["Sci-Fi", "Adventure"],
    duration: 150,
    durationMins: 150,
    language: "English",
    rating: 8.8,
    imdbScore: 8.8,
    certification: "PG-13",
    availability: "Now Showing",
    releaseDate: "2026-12-18",
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Florence Pugh", "Robert Pattinson"],
    poster: "assets/images/posters/dune-3.jpg",
    description:
      "Emperor Paul Atreides faces the consequences of his rise to power as political conspiracies and a galaxy-wide holy war threaten the future he foresees.",
    synopsis:
      "Following his rise as Emperor, Paul Atreides must confront the consequences of his expanding influence. Political conspiracies and a devastating religious war threaten the future of the universe, forcing Paul to face the consequences of the path he has chosen.",
    theatreIds: ["thr-pvr-amb", "thr-inox-rc", "thr-cine-cp"]
  },
  {
    id: "avengers-doomsday",
    imdbId: null,
    title: "Avengers: Doomsday",
    year: 2026,
    genre: "Action",
    genres: ["Action", "Sci-Fi"],
    duration: 150,
    durationMins: 150,
    language: "English",
    rating: 8.6,
    imdbScore: 8.6,
    certification: "PG-13",
    availability: "Now Showing",
    releaseDate: "2026-12-18",
    director: "Anthony Russo, Joe Russo",
    cast: ["Robert Downey Jr."],
    poster: "assets/images/posters/avengers-doomsday.jpg",
    description:
      "Heroes from three different worlds must unite to face a catastrophic threat capable of destroying everything they know.",
    synopsis:
      "A major threat emerges that puts multiple worlds at risk. Heroes from different universes must come together to confront a danger that could change everything and threaten the existence of their worlds.",
    theatreIds: ["thr-pvr-amb", "thr-inox-rc", "thr-cine-cp"]
  },
  {
    id: "the-batman",
    imdbId: "tt1877830",
    title: "The Batman",
    year: 2022,
    genre: "Action",
    genres: ["Action", "Crime", "Drama"],
    duration: 176,
    durationMins: 176,
    language: "English",
    rating: 7.8,
    imdbScore: 7.8,
    certification: "PG-13",
    availability: "Now Showing",
    releaseDate: "2022-03-04",
    director: "Matt Reeves",
    cast: ["Robert Pattinson", "Zoë Kravitz", "Jeffrey Wright"],
    poster: "assets/images/posters/the-batman.jpg",
    description:
      "Batman investigates a series of murders targeting Gotham's powerful figures, uncovering corruption and secrets connected to his own family.",
    synopsis:
      "During his second year fighting crime in Gotham, Bruce Wayne investigates a series of brutal murders committed by the Riddler. As he follows the clues, he uncovers deep-rooted corruption throughout the city and begins questioning his family's connection to its dark history.",
    theatreIds: ["thr-pvr-amb", "thr-inox-rc", "thr-cine-cp"]
  },
  {
    id: "project-hail-mary",
    imdbId: null,
    title: "Project Hail Mary",
    year: 2026,
    genre: "Sci-Fi",
    genres: ["Sci-Fi", "Drama"],
    duration: 156,
    durationMins: 156,
    language: "English",
    rating: 8.5,
    imdbScore: 8.5,
    certification: "PG-13",
    availability: "Now Showing",
    releaseDate: "2026-03-20",
    director: "Phil Lord, Christopher Miller",
    cast: ["Ryan Gosling", "Sandra Hüller"],
    poster: "assets/images/posters/project-hail-mary.jpg",
    description:
      "A science teacher wakes up alone aboard a spaceship with no memory of his mission. As his memories return, he discovers he must find a way to save Earth's dying sun, with an unexpected friendship offering hope.",
    synopsis:
      "Ryland Grace, a middle-school science teacher, awakens aboard a spacecraft light-years away from Earth with no recollection of how he got there. Gradually recovering his memories, he discovers that he has been sent on a desperate mission to investigate a mysterious phenomenon threatening the Sun. An unexpected encounter in the depths of space may provide the key to saving humanity.",
    theatreIds: ["thr-pvr-amb", "thr-cine-cp"]
  },
  {
    id: "interstellar",
    imdbId: "tt0816692",
    title: "Interstellar",
    year: 2014,
    genre: "Sci-Fi",
    genres: ["Sci-Fi", "Adventure", "Drama"],
    duration: 169,
    durationMins: 169,
    language: "English",
    rating: 8.7,
    imdbScore: 8.7,
    certification: "PG-13",
    availability: "Now Showing",
    releaseDate: "2014-11-07",
    director: "Christopher Nolan",
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    poster: "assets/images/posters/interstellar.jpg",
    description:
      "As Earth approaches environmental collapse, a team of astronauts travels through a newly discovered wormhole in search of a habitable world for humanity.",
    synopsis:
      "In a future where Earth is becoming increasingly uninhabitable, former pilot Cooper joins a mission beyond the solar system to find a new home for humanity. Using a mysterious wormhole, the team explores distant worlds while confronting the limits of time, space and human survival.",
    theatreIds: ["thr-pvr-amb", "thr-inox-rc", "thr-cine-cp"]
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

export function isMovieComingSoon(movie) {
  if (!movie) return false;
  return String(movie.availability || "").trim().toLowerCase() === "coming soon";
}

export function formatMovieRating(movie) {
  const raw = movie?.rating ?? movie?.imdbScore ?? null;
  if (raw === null || raw === undefined || raw === "") {
    return isMovieComingSoon(movie) ? "Rating Pending" : "Not Rated";
  }
  const num = Number(raw);
  if (Number.isNaN(num)) {
    return isMovieComingSoon(movie) ? "Rating Pending" : "Not Rated";
  }
  return `★ ${num.toFixed(1)} / 10`;
}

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
  if (!movie || isMovieComingSoon(movie)) return [];
  return THEATRES.filter((theatre) => movie.theatreIds.includes(theatre.id));
}

export function getUniqueGenres() {
  const allGenres = MOVIES.flatMap((movie) =>
    Array.isArray(movie.genres) && movie.genres.length > 0
      ? movie.genres
      : [movie.genre].filter(Boolean)
  );
  return [...new Set(allGenres)];
}

export function filterMovies(moviesList = MOVIES, searchQuery = "", selectedGenre = "ALL") {
  const normalizedQuery = String(searchQuery || "").trim().toLowerCase();
  const normalizedGenre = selectedGenre || "ALL";

  return moviesList.filter((movie) => {
    const movieGenres =
      Array.isArray(movie.genres) && movie.genres.length > 0
        ? movie.genres
        : [movie.genre].filter(Boolean);

    const matchesGenre =
      normalizedGenre === "ALL" ||
      movieGenres.some((g) => String(g).toLowerCase() === normalizedGenre.toLowerCase());

    const matchesTitle =
      normalizedQuery === "" ||
      String(movie.title || "").toLowerCase().includes(normalizedQuery);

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

export function isValidSeatId(seatId) {
  if (typeof seatId !== "string") return false;
  const match = /^([A-J])(\d{1,2})$/.exec(seatId.trim().toUpperCase());
  if (!match) return false;
  const row = match[1];
  const num = Number(match[2]);
  return (
    SEAT_LAYOUT_CONFIG.rows.includes(row) &&
    Number.isInteger(num) &&
    num >= 1 &&
    num <= SEAT_LAYOUT_CONFIG.seatsPerRow
  );
}

export function buildShowKey(movieId, theatreId, date, showtime) {
  return `${movieId}|${theatreId}|${date}|${showtime}`;
}