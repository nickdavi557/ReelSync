-- ReelSync Initial Schema

-- Users table (custom auth, not Supabase Auth)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Pairings table
CREATE TABLE pairings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID NOT NULL REFERENCES users(id),
  user2_id UUID REFERENCES users(id),
  invite_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'archived')),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_pairings_invite_code ON pairings(invite_code);
CREATE INDEX idx_pairings_user1 ON pairings(user1_id);
CREATE INDEX idx_pairings_user2 ON pairings(user2_id);

-- Swipes table
CREATE TABLE swipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pairing_id UUID NOT NULL REFERENCES pairings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  tmdb_id INTEGER NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('left', 'right', 'up')),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX idx_swipes_pairing_user_movie ON swipes(pairing_id, user_id, tmdb_id);
CREATE INDEX idx_swipes_pairing_movie ON swipes(pairing_id, tmdb_id);

-- Matches table
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pairing_id UUID NOT NULL REFERENCES pairings(id) ON DELETE CASCADE,
  tmdb_id INTEGER NOT NULL,
  match_strength TEXT NOT NULL CHECK (match_strength IN ('both_super', 'one_super', 'both_interested')),
  watched BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX idx_matches_pairing_movie ON matches(pairing_id, tmdb_id);

-- Movie cache table
CREATE TABLE movie_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id INTEGER UNIQUE NOT NULL,
  data JSONB NOT NULL,
  cached_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_movie_cache_tmdb_id ON movie_cache(tmdb_id);

-- Enable RLS (bypassed via service role key)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pairings ENABLE ROW LEVEL SECURITY;
ALTER TABLE swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE movie_cache ENABLE ROW LEVEL SECURITY;

-- Enable realtime for matches table
ALTER PUBLICATION supabase_realtime ADD TABLE matches;
