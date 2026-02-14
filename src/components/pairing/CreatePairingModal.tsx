'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface CreatePairingModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreatePairingModal({ open, onClose, onCreated }: CreatePairingModalProps) {
  const [loading, setLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  const handleCreate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pairings', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setInviteCode(data.pairing.invite_code);
        onCreated();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setInviteCode(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Create New Pairing">
      {inviteCode ? (
        <div className="space-y-4">
          <p className="text-zinc-400 text-sm">
            Share this code with your movie partner:
          </p>
          <div className="flex items-center justify-center gap-3">
            <code className="text-2xl font-mono text-indigo-400 bg-zinc-800 px-4 py-2 rounded-lg">
              {inviteCode}
            </code>
            <button
              onClick={() => navigator.clipboard.writeText(inviteCode)}
              className="text-sm text-zinc-500 hover:text-zinc-300"
            >
              Copy
            </button>
          </div>
          <Button variant="secondary" className="w-full" onClick={handleClose}>
            Done
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-zinc-400 text-sm">
            Create a pairing and share the invite code with someone to start swiping on movies together.
          </p>
          <Button loading={loading} className="w-full" onClick={handleCreate}>
            Create Pairing
          </Button>
        </div>
      )}
    </Modal>
  );
}
