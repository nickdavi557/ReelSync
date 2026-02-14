'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import type { PairingWithPartner } from '@/lib/types';

interface PairingCardProps {
  pairing: PairingWithPartner;
}

export function PairingCard({ pairing }: PairingCardProps) {
  const isPending = pairing.status === 'pending';

  return (
    <Card className="hover:border-zinc-700 transition-colors">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {isPending ? (
              <span className="text-sm text-amber-400">Waiting for partner...</span>
            ) : (
              <span className="text-white font-medium">
                You & {pairing.partner_name}
              </span>
            )}
          </div>

          {isPending && (
            <div className="flex items-center gap-2">
              <code className="text-sm bg-zinc-800 px-2 py-1 rounded text-indigo-400 font-mono">
                {pairing.invite_code}
              </code>
              <button
                onClick={() => navigator.clipboard.writeText(pairing.invite_code)}
                className="text-xs text-zinc-500 hover:text-zinc-300"
              >
                Copy
              </button>
            </div>
          )}
          {!isPending && (
            <p className="text-sm text-zinc-400">
              {pairing.match_count} {pairing.match_count === 1 ? 'match' : 'matches'}
            </p>
          )}
        </div>

        <Link
          href={`/pairing/${pairing.id}`}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Swipe
        </Link>
      </div>
    </Card>
  );
}
