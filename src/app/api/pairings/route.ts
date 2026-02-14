import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { createServerClient } from '@/lib/supabase/server';
import { generateInviteCode } from '@/lib/invite-code';

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createServerClient();

  const { data: pairings, error } = await supabase
    .from('pairings')
    .select('*')
    .or(`user1_id.eq.${auth.userId},user2_id.eq.${auth.userId}`)
    .neq('status', 'archived')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch pairings' }, { status: 500 });
  }

  // Enrich with partner names and match counts
  const enriched = await Promise.all(
    (pairings || []).map(async (p) => {
      const partnerId = p.user1_id === auth.userId ? p.user2_id : p.user1_id;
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
        .eq('pairing_id', p.id);

      return { ...p, partner_name: partnerName, match_count: count || 0 };
    })
  );

  return NextResponse.json({ pairings: enriched });
}

export async function POST() {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createServerClient();
  const inviteCode = generateInviteCode();

  const { data: pairing, error } = await supabase
    .from('pairings')
    .insert({
      user1_id: auth.userId,
      invite_code: inviteCode,
      status: 'pending',
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: 'Failed to create pairing' }, { status: 500 });
  }

  return NextResponse.json({ pairing });
}
