import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { inviteCode } = await request.json();
  if (!inviteCode) {
    return NextResponse.json({ error: 'Invite code is required' }, { status: 400 });
  }

  const supabase = createServerClient();

  const { data: pairing, error } = await supabase
    .from('pairings')
    .select('*')
    .eq('invite_code', inviteCode.toUpperCase())
    .eq('status', 'pending')
    .single();

  if (error || !pairing) {
    return NextResponse.json({ error: 'Invalid or expired invite code' }, { status: 404 });
  }

  if (pairing.user1_id === auth.userId) {
    return NextResponse.json({ error: 'Cannot join your own pairing' }, { status: 400 });
  }

  const { data: updated, error: updateError } = await supabase
    .from('pairings')
    .update({ user2_id: auth.userId, status: 'active' })
    .eq('id', pairing.id)
    .select()
    .single();

  if (updateError) {
    return NextResponse.json({ error: 'Failed to join pairing' }, { status: 500 });
  }

  return NextResponse.json({ pairing: updated });
}
