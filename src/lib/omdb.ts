const BASE_URL = 'https://www.omdbapi.com';

function apiKey() {
  return process.env.OMDB_API_KEY!;
}

interface OMDBRating {
  Source: string;
  Value: string;
}

interface OMDBResponse {
  Response: string;
  Ratings?: OMDBRating[];
}

export async function fetchRottenTomatoesScore(title: string, year?: string): Promise<number | null> {
  try {
    const params = new URLSearchParams({
      apikey: apiKey(),
      t: title,
      type: 'movie',
      ...(year && { y: year }),
    });

    const res = await fetch(`${BASE_URL}?${params}`);
    if (!res.ok) return null;

    const data: OMDBResponse = await res.json();
    if (data.Response !== 'True' || !data.Ratings) return null;

    const rt = data.Ratings.find((r) => r.Source === 'Rotten Tomatoes');
    if (!rt) return null;

    const score = parseInt(rt.Value.replace('%', ''), 10);
    return isNaN(score) ? null : score;
  } catch {
    return null;
  }
}
