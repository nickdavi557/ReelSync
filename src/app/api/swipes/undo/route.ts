import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { pairingId } = await request.json();

  if (!pairingId) {
    return NextResponse.json({ error: 'pairingId is required' }, { status: 400 });
  }

  const supabase = createServerClient();

  // Get the last swipe
  const { data: lastSwipe } = await supabase
    .from('swipes')
    .select('*')
    .eq('pairing_id', pairingId)
    .eq('user_id', auth.userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (!lastSwipe) {
    return NextResponse.json({ error: 'No swipe to undo' }, { status: 404 });
  }

  // Delete associated match if any
  await supabase
    .from('matches')
    .delete()
    .eq('pairing_id', pairingId)
    .eq('tmdb_id', lastSwipe.tmdb_id);

  // Delete the swipe
  await supabase
    .from('swipes')
    .delete()
    .eq('id', lastSwipe.id);

  return NextResponse.json({ success: true, undoneSwipe: lastSwipe });
}
