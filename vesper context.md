# Vesper

A MERN movie watchlist app with personalized new releases and a friends feed.

## Goal

Build a simple app for an individual user to maintain a movie watchlist, discover newly released movies that match their preferences, and see what their friends are watching.

## Core Features

- **Authentication**: sign up, log in, log out (JWT)
- **Watchlist**: add, edit, remove, and mark movies as watched
- **New releases**: newly released movies shown based on the user's saved preferences (e.g. favorite genres)
- **Friends**: follow friends and view their watchlists

## Tech Stack

- **Frontend**: React
- **Backend**: Node.js and Express
- **Database**: MongoDB (Atlas free tier)
- **Movie data**: TMDB API
- **Hosting**: Render (web service for the API, static site for the React app)

## Constraints

- Keep it simple and suitable for a single developer
- Free tiers where possible
- Build in this order: auth, watchlist CRUD, preferences and new releases, friends

## Branding

- **Name**: Vesper
- **Tagline options**:
  - Your evening, curated.
  - Watch what fits your night.
- **Look**: dark theme with a warm amber accent, and a "Tonight" section on the home page for new releases
