'use client';

import { useRouter } from 'next/navigation';
import PitchBackground from '../../stylecomponents/background';

type EditManageroftheMonthProps = {
  seasonId: string;
  onClose: () => void;
};

export default function EditManageroftheMonth({ seasonId, onClose }: EditManageroftheMonthProps) {
  const router = useRouter();

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{ backgroundColor: '#0B0F14' }}
    >
      <PitchBackground className="pointer-events-none fixed inset-0 opacity-70" />
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-5 md:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-2 hover:opacity-80 transition-opacity"
            style={{ color: '#8A97A6' }}
          >
            ← Back
          </button>
          <div>
            <div
              className="mb-2 text-xs font-semibold uppercase tracking-widest"
              style={{ color: '#8A97A6', letterSpacing: '0.06em' }}
            >
              Admin
            </div>
            <div className="text-lg font-semibold" style={{ color: '#E8EDF2' }}>
              Manager of the Month
            </div>
          </div>
        </div>

        {/* Placeholder Content */}
        <div
          className="p-8 rounded-lg border text-center"
          style={{ borderColor: '#3A4A5E', backgroundColor: 'rgba(58, 74, 94, 0.1)' }}
        >
          <p style={{ color: '#8A97A6' }}>Manager of the Month Management - Coming Soon</p>
        </div>
      </div>
    </main>
  );
}
