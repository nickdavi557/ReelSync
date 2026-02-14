import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { createServerClient } from '@/lib/supabase/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ pairingId: string }> }
) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { pairingId } = await params;
  const supabase = createServerClient();

  const { data: pairing, error } = await supabase
    .from('pairings')
    .select('*')
    .eq('id', pairingId)
    .single();

  if (error || !pairing) {
    return NextResponse.json({ error: 'Pairing not found' }, { status: 404 });
  }

  if (pairing.user1_id !== auth.userId && pairing.user2_id !== auth.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  // Get partner info
  const partnerId = pairing.user1_id === auth.userId ? pairing.user2_id : pairing.user1_id;
  let partnerName: string | null = null;
  if (partnerId) {
    const { data: partner } = await supabase
      .from('users')
      .select('display_name')
      .eq('id', partnerId)
      .single();
    partnerName = partner?.display_name || null;
  }

  const { count } = await supabase
    .from('matches')
    .select('*', { count: 'exact', head: true })
    .eq('pairing_id', pairing.id);

  return NextResponse.json({
    pairing: { ...pairing, partner_name: partnerName, match_count: count || 0 },
  });
}
