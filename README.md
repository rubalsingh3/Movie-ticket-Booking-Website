# CinePulse — Movie Ticket Booking System

A multipage frontend Movie Ticket Booking System built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES Modules)** for our Frontend Development course project.

## Tech Stack
- **Markup & Styling:** Semantic HTML5, CSS3 (Custom Properties, Flexbox, CSS Grid, `@media print`)
- **Scripting:** Vanilla JavaScript (ES6+ Modules, `import`/`export`, DOM APIs, Array methods)
- **Persistence:** Browser `localStorage`
- **Dev Server:** VS Code Live Server

## Implemented Features (Days 1–2)
- **Homepage & Discovery (`index.html`, `js/app.js`):** Dynamic movie cards, live title search (`filter()`), genre filter, filter reset, match counter, and empty-state view.
- **Movie Details & Showtimes (`movie.html`, `js/movie.js`, `css/movie.css`):** URL `?id=` movie lookup with invalid-ID fallback, poster fallback behavior, dynamic 7-day date selector blocking past dates, theatre cards, showtime selection, live summary bar, and validated **Continue to Seat Selection** navigation.
- **Centralized Booking State & Persistence (`js/state.js`, `js/storage.js`, `js/navigation.js`):** Shared `bookingState` persisted under `currentBooking` in `localStorage` with cascading state invalidation when switching movies, theatres, dates, or showtimes.
- **Seat Selection Route (`seats.html`):** Minimal Day 3 placeholder page for navigation testing prior to seat grid implementation.

## Upcoming Features (Days 3–5)
- **Day 3:** Interactive cinema seating grid, seat categories (`Silver`, `Gold`, `Recliner`), seat selection/deselection, seat limit, and dynamic `reduce()` pricing (`seats.html`, `js/seats.js`).
- **Day 4:** Customer validation form and simulated payment flow (`checkout.html`, `js/checkout.js`).
- **Day 5:** Booking confirmation, QR reference, printable ticket (`window.print()`), booking history, and booking cancellation (`confirmation.html`, `history.html`).

## Folder Structure

movie-ticket-booking/
├── .gitignore
├── README.md
├── index.html
├── movie.html
├── seats.html
├── css/
│   ├── global.css
│   └── responsive.css
│   └── movie.css
├── js/
│   ├── data.js
│   ├── storage.js
│   ├── state.js
│   ├── navigation.js
│   ├── app.js
│   └── movie.js
└── assets/
    └── posters/