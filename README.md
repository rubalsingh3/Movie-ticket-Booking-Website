# Silver Screen — Movie Ticket Booking System

A responsive, multipage **Movie Ticket Booking System** built using **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+ Modules)** for our Frontend Development course project.

Inspired by modern cinema ticketing platforms such as BookMyShow and PVR INOX, **Silver Screen** features the official **Silver Screen** gold film-strip logo (`assets/silver-screen.jpg`) across a dark cinematic interface and demonstrates component-style UI rendering, centralized state management, cascading state invalidation, dynamic seat pricing, form validation, simulated payment processing, scannable QR code generation, printable e-tickets, and persistent browser-based booking history.

---

## Table of Contents
1. [Project Overview & Objectives](#project-overview--objectives)
2. [Technology Stack & Constraints](#technology-stack--constraints)
3. [Implemented Features & Course Modules](#implemented-features--course-modules)
4. [Folder Structure](#folder-structure)
5. [Multipage Architecture & Data Flow](#multipage-architecture--data-flow)
6. [LocalStorage & Data Schemas](#localstorage--data-schemas)
7. [QR Code & Print Ticket Implementation](#qr-code--print-ticket-implementation)
8. [Setup & Running Locally](#setup--running-locally)
9. [Known Limitations & Academic Disclaimer](#known-limitations--academic-disclaimer)
10. [Team Structure & Git Workflow](#team-structure--git-workflow)

---

## Project Overview & Objectives

**Silver Screen** guides users through an end-to-end cinema ticket booking workflow:
1. **Discover Movies:** Browse active catalog titles (*Godzilla Minus Zero*, *Dune: Part Three*, *Avengers: Doomsday*, *The Batman*, *Project Hail Mary*, and *Interstellar*), search by title, and filter by genre.
2. **Select Show:** View movie details, pick an upcoming date from a 7-day selector, and choose a theatre and showtime.
3. **Select Seats:** Pick up to 6 seats from an interactive `A`–`J` cinema seating layout with category-based pricing (`Standard` ₹180, `Premium` ₹250, `Recliner` ₹350) and real-time `reduce()` calculation.
4. **Checkout & Simulated Payment:** Enter and validate customer details (Full Name, Email Address, 10-digit Indian Mobile Number) and complete a simulated checkout using `UPI`, `Debit/Credit Card`, or `Cash at Counter`.
5. **Digital E-Ticket & QR Pass:** View a confirmed digital pass with a unique booking ID, a dynamically generated scannable QR code, and an A4 print-friendly layout (`window.print()`).
6. **Booking History & Cancellation:** View all past bookings sorted newest-first, reprint tickets, and perform simulated cancellations that update booking status to `CANCELLED` and release unheld seats.

---

## Technology Stack & Constraints

* **Markup:** Semantic HTML5
* **Styling:** CSS3 (Custom Properties / CSS Variables, CSS Grid, Flexbox, Responsive Media Queries, `@media print`)
* **Scripting:** Vanilla JavaScript (ES6+ Modules via `import`/`export`, DOM APIs, `addEventListener`, `URLSearchParams`, Array methods: `map()`, `filter()`, `find()`, `forEach()`, `reduce()`)
* **Persistence:** Browser `localStorage`
* **Local Development Server:** VS Code Live Server

**Strictly Excluded (Frontend-Only Project):** No React, Angular, Vue, Next.js, TypeScript, Tailwind CSS, Bootstrap, Node.js, PHP, Python, backend APIs, or SQL databases.

---

## Implemented Features & Course Modules

### Module 1: Forms and Validation (`checkout.html`, `js/checkout.js`)
* Customer checkout form collecting **Full Name**, **Email Address**, **10-digit Indian Mobile Number**, and an optional **Booking Note**.
* Combines HTML5 validation attributes (`required`, `type`, `minlength`, `maxlength`, `inputmode`) with JavaScript validation rules.
* Displays accessible inline error messages (`role="alert"`, `aria-invalid`), highlights invalid fields, clears errors live as inputs are corrected, preserves valid fields across navigation/refresh, and blocks submission when validation fails.

### Module 2: Components, Props, and Lists (`js/data.js`, `js/app.js`, `js/movie.js`)
* Uses reusable rendering functions (`createMovieCardElement`, `renderDateSelector`, `renderTheatresAndShowtimes`) that accept structured data objects as arguments—demonstrating props-driven component composition in pure Vanilla JavaScript.
* Uses `map()`, `filter()`, `find()`, and `forEach()` to render movie cards, filter by title and genre, populate dropdowns, and match theatres per movie (`theatreIds`).

### Module 3: State and Event Logic (`js/state.js`, `js/seats.js`)
* Centralized `bookingState` persisted in `localStorage` under `currentBooking`.
* **Cascading State Invalidation:** Changing the movie resets theatre, date, showtime, seats, and checkout details; changing theatre or date resets showtime and downstream selections; changing showtime resets seats and checkout details.
* Interactive `10 × 10` seating grid (Rows `A`–`J` with central aisle), maximum 6 seats per booking, occupied seat blocking, and dynamic price calculation using `Array.prototype.reduce()`.

### Module 4: Layout, Styling, and Summary (`confirmation.html`, `history.html`, `css/*.css`)
* Dark navy/charcoal theme with electric blue (`#2563eb`) primary accents, purple (`#8b5cf6`) highlights, green (`#10b981`) success/confirmed badges, amber (`#f59e0b`) pending payment badges, and red (`#ef4444`) error/cancelled indicators.
* Consistent navigation bar and digital ticket header featuring the **Silver Screen** logo (`assets/silver-screen.jpg`), 4-step booking progress bar, responsive layouts for desktop/tablet/mobile, A4 print-optimized e-ticket, scannable QR code, booking history, and simulated cancellation.

---

## Folder Structure

```text
movie-ticket-booking/
├── .gitignore
├── README.md
├── index.html                  # Homepage: movie discovery, live search, genre filter
├── movie.html                  # Movie details, 7-day date selector, theatre & showtimes
├── seats.html                  # Interactive cinema seating layout & dynamic pricing
├── checkout.html               # Customer form, validation & simulated payment
├── confirmation.html           # Booking confirmation, digital e-ticket, QR & print
├── history.html                # My Bookings: history list, view/print ticket, cancel
├── css/
│   ├── global.css              # Design tokens, shared layout, navbar, logo, footer, @media print
│   ├── responsive.css          # Global tablet & mobile breakpoints
│   ├── movie.css               # Movie details, date grid, theatre & showtime cards
│   ├── seats.css               # Screen indicator, legend, aisle seat matrix & summary
│   ├── checkout.css            # Two-column checkout form, payment panels & spinner
│   ├── confirmation.css        # Digital cinema pass, QR stub & cancellation modal
│   └── history.css             # Booking history cards & status badges
├── js/
│   ├── data.js                 # Brand config, movie catalog, theatres, seat categories & helpers
│   ├── storage.js              # Safe try/catch LocalStorage read/write/remove utilities
│   ├── state.js                # Centralized bookingState, cascading resets & reduce() totals
│   ├── navigation.js           # Shared navbar, step progress indicator & route guards
│   ├── app.js                  # Homepage controller (cards, search, genre filter, reset)
│   ├── movie.js                # Movie details & showtime controller (URLSearchParams, 7-day dates)
│   ├── seats.js                # Seat grid rendering, 6-seat limit & show-keyed occupancy
│   ├── checkout.js             # Form validation, payment method UI & simulated payment
│   ├── bookings.js             # Booking confirmation, unique IDs, cancellation & QR encoder
│   ├── confirmation.js         # Digital ticket rendering, QR canvas drawing & print trigger
│   └── history.js              # Booking history sorting, rendering & cancellation modal
└── assets/
    ├── silver-screen.jpg       # Official Silver Screen logo image
    └── images/
        └── posters/            # Movie poster assets (.jpg) with SVG fallback on error
            ├── godzilla-minus-zero.jpg
            ├── dune-3.jpg
            ├── avengers-doomsday.jpg
            ├── the-batman.jpg
            ├── project-hail-mary.jpg
            └── interstellar.jpg