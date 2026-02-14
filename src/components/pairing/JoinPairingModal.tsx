'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface JoinPairingModalProps {
  open: boolean;
  onClose: () => void;
  onJoined: () => void;
}

export function JoinPairingModal({ open, onClose, onJoined }: JoinPairingModalProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/pairings/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inviteCode: code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
      } else {
        onJoined();
        setCode('');
        onClose();
      }
    } catch {
      setError('Failed to join pairing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Join a Pairing">
      <form onSubmit={handleJoin} className="space-y-4">
        <Input
          label="Invite Code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="REEL-XXXX"
          required
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">
          Join
        </Button>
      </form>
    </Modal>
  );
}
