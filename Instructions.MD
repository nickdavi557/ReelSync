# ReelSync — Project Specification

## Overview

ReelSync is a collaborative movie-picking app where two users are paired together and shown a feed of movies to swipe through. Each user independently swipes on movies (left to skip, right to express interest, or "super-like" for must-watches). When both users swipe right on the same movie, it's added to their shared "matched" list — giving them a curated watchlist they both want to see.

Think "Tinder for movies, but with your friend/partner."

---

## Platform

**V1: Progressive Web App (PWA)**

- Must work well on both desktop and mobile browsers.
- Should be installable as a PWA (add to home screen, offline shell, app-like feel).
- Responsive design — mobile-first, but functional on desktop.
- No native iOS/Android app for V1. The PWA approach avoids app store complexity while still feeling native on phones.

**Future consideration:** React Native or native mobile apps can be scoped later if the PWA proves the concept.

---

## Tech Stack Recommendations

These are suggestions — the implementing developer/AI can adjust based on preference, but should justify deviations.

- **Frontend:** Next.js with TypeScript, Tailwind CSS for styling. Framer Motion (or similar) for swipe animations.
- **Backend:** Next.js API routes (deployed on Vercel) + Supabase client SDK for database operations.
- **Database:** Supabase (managed PostgreSQL). Use Supabase's built-in Row Level Security (RLS) for data access control.
- **Auth:** Lightweight custom auth for V1 (display name + password, stored in Supabase). Spec full auth (email/password + Google/Apple OAuth via Supabase Auth) as a clearly marked V2 feature.
- **Movie Data:** TMDB API (primary — images, cast, descriptions, genres, popularity) + OMDB API (supplementary — Rotten Tomatoes scores).
- **Real-time:** Supabase Realtime (built-in) — subscribe to the Matches table so users get instant "It's a Match!" notifications when the other user swipes.
- **Hosting:**
  - **Vercel** — Hosts the Next.js app (frontend + API routes). Free tier supports hobby projects well.
  - **Supabase** — Hosts the PostgreSQL database, handles real-time subscriptions, and provides auth infrastructure. Free tier includes 500MB database, 50,000 monthly active users, and Realtime support.
  - Both services have generous free tiers, so there should be zero hosting cost during development and early usage.
  - **Environment variables:** TMDB API key, OMDB API key, and Supabase project URL + anon key should be stored as Vercel environment variables (never committed to source code).

---

## Core Features (V1)

### 1. User Accounts (Lightweight)

- User creates an account with just a **display name** and **password**.
- No email required for V1.
- Each user gets a unique user ID.
- Session-based or JWT auth to stay logged in.

**V2 (future):** Full auth with email/password, Google OAuth, Apple Sign-In, password reset, etc.

### 2. Pairing System

- A user can **create a pairing session** and receive a **unique invite code** (short, human-readable, e.g., `REEL-7X3K`).
- They share this code with their partner/friend via text, messaging app, etc.
- The second user enters the code to join the session.
- A user can be in **multiple pairings** (e.g., one with a partner, one with a friend).
- Each pairing has its own independent swipe history and match list.
- Users should be able to see a list of their active pairings and switch between them.

### 3. Movie Feed

#### Data Displayed Per Movie Card

Each movie card shown during swiping must display:

- **Movie title**
- **Poster image** (from TMDB)
- **Short description/synopsis** (2-3 sentences max on the card; expandable for full overview)
- **Primary cast members** (top 3-5 billed actors, with names)
- **Rotten Tomatoes score** (from OMDB API; display as the tomato percentage)
- **Release year**
- **Genre tags**
- **Runtime**

#### Feed Algorithm

The movie feed should use a **smart mix** approach:

- Blend popular/trending movies with lesser-known hidden gems.
- Suggested ratio: ~60% popular (high vote count on TMDB), ~40% lesser-known (lower vote count but decent rating).
- **Never show a movie the user has already swiped on** in this pairing.
- Respect any active filters (see below).
- Paginate/lazy-load — fetch the next batch of movies as the user swipes through the current batch.
- Shuffle order within the popularity tiers so it doesn't feel repetitive.

#### Filters

Users can set filters that apply to their movie feed. Filters are set **per pairing** so both users can have different filter preferences, but only movies that pass through the filter are shown.

Available filters for V1:

- **Genre filter:** Multi-select from available genres (Action, Comedy, Drama, Horror, Sci-Fi, Romance, Thriller, Documentary, Animation, etc.). If no genres selected, show all.
- **Minimum Rotten Tomatoes score:** Slider or input, e.g., "Only show movies with 70%+ RT score." Default: no minimum.

### 4. Swiping Interaction

Three-tier swiping system:

| Action | Gesture / Button | Meaning |
|---|---|---|
| **Skip** | Swipe left, or tap ✕ button | Not interested |
| **Interested** | Swipe right, or tap ✓ button | Would watch this |
| **Super-like / Must Watch** | Swipe up, or tap ⭐ button | Really want to watch this |

- Swiping should feel smooth and satisfying with animations (card physics, spring animations).
- Include an **undo button** to reverse the last swipe (at least 1 undo available).
- Include an **"Already Seen"** button (separate from skip) — this marks the movie as already watched and not interested in re-watching. It should be visually distinct from "skip." These movies are excluded from the feed going forward and do NOT count toward matching.

### 5. Matching

- A **match** occurs when both users in a pairing swipe **right (interested)** or **super-like** on the same movie.
- When a match happens:
  - Show a **"It's a Match!" style animation/overlay** with the movie poster, title, and a celebratory visual effect.
  - The movie is **added to the shared matched list**.
  - If both users super-liked, visually indicate this on the match screen and in the list (e.g., a ⭐ badge or "You both LOVED this!").

#### Match Priority

In the shared matched list, indicate match strength:

- 🔥 **Both super-liked** — top priority, both users are very excited about this one.
- ✅ **Both interested** — standard match.
- ⭐ **One super-liked, one interested** — one person is more excited than the other.

### 6. Shared Matched List

- Both users in a pairing can view the same matched movies list.
- The list should display: movie poster thumbnail, title, release year, RT score, and match strength indicator.
- **Sorting options:** By match strength, by RT score, by release year, alphabetical.
- Users can **mark a movie as "Watched"** — this moves it to a separate "Watched" section/tab within the list. Both users see this status.
- Users can **remove a movie** from the matched list if they change their mind.

### 7. User Dashboard / Home Screen

When a user opens the app, they should see:

- A list of their **active pairings** (partner's display name, number of matches, last activity).
- Quick action to **create a new pairing** or **join with an invite code**.
- Tapping a pairing opens the **swiping screen** for that pairing, with a tab/nav to switch to the **matched list**.

---

## UI/UX Guidelines

- **Mobile-first** responsive design. The swiping experience should feel native on a phone.
- The swipe card should take up most of the viewport on mobile.
- Use a **dark theme** as the default (movies/posters pop better on dark backgrounds). Optional: light mode toggle.
- Smooth, physics-based swipe animations. The card should follow the user's finger/cursor and rotate slightly as it's dragged.
- The "It's a Match!" animation should be delightful but dismissible (tap anywhere to close).
- Clear visual hierarchy on movie cards — poster is dominant, title is prominent, metadata is secondary.
- Skeleton loading states while movie data loads.
- Empty states with helpful messaging (e.g., "No matches yet — keep swiping!" or "Waiting for your partner to join...").

---

## API Integration Details

### TMDB API

- **Base URL:** `https://api.themoviedb.org/3`
- **Requires:** Free API key (register at themoviedb.org).
- **Endpoints to use:**
  - `/discover/movie` — Main feed with filters (genre, sort by popularity, vote count, etc.).
  - `/movie/{id}` — Detailed movie info.
  - `/movie/{id}/credits` — Cast information.
  - `/configuration` — Image base URLs.
- **Image URLs:** Construct from `https://image.tmdb.org/t/p/{size}/{path}` (use `w500` for card posters, `w200` for thumbnails).

### OMDB API

- **Base URL:** `http://www.omdbapi.com/`
- **Requires:** Free API key (register at omdbapi.com). Free tier is 1,000 requests/day.
- **Use for:** Rotten Tomatoes scores (in the `Ratings` array of the response).
- **Lookup by:** IMDB ID (available from TMDB's movie details as `imdb_id`).
- **Caching:** Cache RT scores in the database to avoid redundant API calls. RT scores don't change frequently, so a cache TTL of 7-30 days is fine.

### Rate Limiting & Caching Strategy

- Cache TMDB responses server-side (movie details, cast, images). Movies don't change often.
- Cache OMDB/RT scores aggressively (7+ days).
- Pre-fetch the next batch of movies while the user is swiping through the current batch.
- Handle API failures gracefully — if OMDB is unavailable, show the movie without the RT score rather than failing entirely.

---

## Data Model (Conceptual)

### Users
- `id` (unique)
- `display_name`
- `password_hash`
- `created_at`

### Pairings
- `id` (unique)
- `invite_code` (unique, human-readable)
- `user_1_id` (foreign key → Users)
- `user_2_id` (foreign key → Users, nullable until partner joins)
- `created_at`
- `status` (pending, active, archived)

### Swipes
- `id`
- `pairing_id` (foreign key → Pairings)
- `user_id` (foreign key → Users)
- `movie_id` (TMDB movie ID)
- `action` (skip, interested, super_like, already_seen)
- `created_at`

### Matches
- `id`
- `pairing_id` (foreign key → Pairings)
- `movie_id` (TMDB movie ID)
- `user_1_action` (interested or super_like)
- `user_2_action` (interested or super_like)
- `match_strength` (derived: both_super, one_super, both_interested)
- `watched` (boolean, default false)
- `created_at`

### Movie Cache
- `tmdb_id`
- `title`
- `overview`
- `poster_path`
- `release_date`
- `genres` (JSON array)
- `runtime`
- `imdb_id`
- `cast` (JSON array of top 5)
- `rt_score` (nullable)
- `cached_at`

---

## Non-Functional Requirements

- **Performance:** Movie cards should load instantly while swiping. Pre-fetch the next 5-10 movies.
- **Real-time:** Match notifications should appear in near-real-time (within a few seconds) if the other user is also online.
- **Security:** Passwords must be hashed (bcrypt or similar). Invite codes should be unguessable (6+ alphanumeric characters). API keys must never be exposed to the client.
- **Error handling:** Graceful degradation if external APIs (TMDB/OMDB) are unavailable. Informative error messages for users.
- **Accessibility:** Basic accessibility — semantic HTML, keyboard navigation for desktop, sufficient color contrast.

---

## Out of Scope for V1 (Future Ideas)

These are explicitly NOT part of V1 but could be added later:

- Full authentication (email/password, Google/Apple OAuth, password reset)
- TV show support (just movies for V1)
- In-app chat/messaging between paired users
- Streaming platform availability (where to watch)
- Decade/year range filter
- Native iOS/Android apps
- Social features (more than 2 users in a group, public profiles)
- Movie recommendations based on swipe history
- Push notifications
- Sharing matched list externally (e.g., export to Letterboxd)
- "Movie night" scheduling feature
- Trailer playback on movie cards

---

## Getting Started Checklist

1. Register for a **TMDB API key** at [themoviedb.org](https://www.themoviedb.org/settings/api).
2. Register for an **OMDB API key** at [omdbapi.com](https://www.omdbapi.com/apikey.aspx).
3. Create a **Supabase project** at [supabase.com](https://supabase.com) — note the project URL and anon key.
4. Create a **Vercel account** at [vercel.com](https://vercel.com).
5. Initialize a Next.js + TypeScript project and connect it to a GitHub repo.
6. Add environment variables (TMDB key, OMDB key, Supabase URL, Supabase anon key) to Vercel.
7. Set up the database schema in Supabase (tables for Users, Pairings, Swipes, Matches, Movie Cache).
8. Enable Supabase Realtime on the Matches table.
9. Build the movie feed API (TMDB integration + caching in Supabase).
10. Build the swipe UI with animations (Framer Motion).
11. Implement the pairing/invite system.
12. Implement match detection and the "It's a Match!" animation with Supabase Realtime.
13. Build the shared matched list.
14. Add filters (genre, RT score).
15. Add the "already seen" and "undo" functionality.
16. Deploy to Vercel as a PWA.
17. Test with two users on mobile devices.