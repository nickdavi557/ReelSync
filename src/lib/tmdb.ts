import type { MovieCard } from './types';
import { GENRE_MAP } from './types';

const BASE_URL = 'https://api.themoviedb.org/3';

function apiKey() {
  return process.env.TMDB_API_KEY!;
}

interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  runtime?: number | null;
}

interface TMDBResponse {
  results: TMDBMovie[];
  total_pages: number;
}

export async function fetchPopularMovies(page = 1): Promise<TMDBMovie[]> {
  const res = await fetch(
    `${BASE_URL}/movie/popular?api_key=${apiKey()}&page=${page}&language=en-US`
  );
  if (!res.ok) throw new Error('TMDB API error');
  const data: TMDBResponse = await res.json();
  return data.results;
}

export async function fetchTopRatedMovies(page = 1): Promise<TMDBMovie[]> {
  const res = await fetch(
    `${BASE_URL}/movie/top_rated?api_key=${apiKey()}&page=${page}&language=en-US`
  );
  if (!res.ok) throw new Error('TMDB API error');
  const data: TMDBResponse = await res.json();
  return data.results;
}

export async function discoverMovies(params: {
  page?: number;
  with_genres?: string;
  vote_average_gte?: number;
  primary_release_date_gte?: string;
  primary_release_date_lte?: string;
  sort_by?: string;
}): Promise<TMDBMovie[]> {
  const query = new URLSearchParams({
    api_key: apiKey(),
    language: 'en-US',
    page: String(params.page || 1),
    ...(params.with_genres && { with_genres: params.with_genres }),
    ...(params.vote_average_gte && { 'vote_average.gte': String(params.vote_average_gte) }),
    ...(params.primary_release_date_gte && { 'primary_release_date.gte': params.primary_release_date_gte }),
    ...(params.primary_release_date_lte && { 'primary_release_date.lte': params.primary_release_date_lte }),
    ...(params.sort_by && { sort_by: params.sort_by }),
  });

  const res = await fetch(`${BASE_URL}/discover/movie?${query}`);
  if (!res.ok) throw new Error('TMDB API error');
  const data: TMDBResponse = await res.json();
  return data.results;
}

export async function fetchMovieDetails(tmdbId: number): Promise<TMDBMovie> {
  const res = await fetch(
    `${BASE_URL}/movie/${tmdbId}?api_key=${apiKey()}&language=en-US`
  );
  if (!res.ok) throw new Error('TMDB API error');
  return res.json();
}

export async function fetchMovieCast(tmdbId: number): Promise<string[]> {
  try {
    const res = await fetch(
      `${BASE_URL}/movie/${tmdbId}/credits?api_key=${apiKey()}&language=en-US`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.cast || [])
      .slice(0, 5)
      .map((c: { name: string }) => c.name);
  } catch {
    return [];
  }
}

export function toMovieCard(movie: TMDBMovie, rtScore?: number | null, cast?: string[]): MovieCard {
  return {
    tmdb_id: movie.id,
    title: movie.title,
    overview: movie.overview,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    genre_ids: movie.genre_ids || [],
    genres: (movie.genre_ids || []).map((id) => GENRE_MAP[id]).filter(Boolean),
    runtime: movie.runtime || null,
    rt_score: rtScore ?? null,
    cast: cast || [],
  };
}

export function posterUrl(path: string | null, size = 'w500'): string {
  if (!path) return '/placeholder-poster.svg';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
