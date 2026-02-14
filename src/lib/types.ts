export interface User {
  id: string;
  email: string;
  display_name: string;
  created_at: string;
}

export interface Pairing {
  id: string;
  user1_id: string;
  user2_id: string | null;
  invite_code: string;
  status: 'pending' | 'active' | 'archived';
  created_at: string;
}

export interface PairingWithPartner extends Pairing {
  partner_name: string | null;
  match_count: number;
}

export interface MovieCard {
  tmdb_id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  genres: string[];
  runtime: number | null;
  rt_score: number | null;
  cast: string[];
}

export interface MovieCache {
  id: string;
  tmdb_id: number;
  data: MovieCard;
  cached_at: string;
}

export interface Swipe {
  id: string;
  pairing_id: string;
  user_id: string;
  tmdb_id: number;
  direction: 'left' | 'right' | 'up';
  created_at: string;
}

export type MatchStrength = 'both_super' | 'one_super' | 'both_interested';

export interface Match {
  id: string;
  pairing_id: string;
  tmdb_id: number;
  match_strength: MatchStrength;
  watched: boolean;
  created_at: string;
}

export interface MatchWithMovie extends Match {
  movie: MovieCard;
}

export interface FilterOptions {
  genres: number[];
  min_rt_score: number | null;
  min_year: number | null;
  max_year: number | null;
}

export interface FeedRequest {
  pairing_id: string;
  page?: number;
  filters?: FilterOptions;
}

export interface AuthPayload {
  userId: string;
  email: string;
}

export const GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};
