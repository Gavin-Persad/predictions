'use client';

type PlayersTileProps = {
  onTileClick: () => void;
};

export default function PlayersTile({ onTileClick }: PlayersTileProps) {
  return (
    <button
      onClick={onTileClick}
      className="p-4 rounded-lg border text-left hover:opacity-80 transition-opacity"
      style={{ 
        borderColor: '#3A4A5E',
        background: 'linear-gradient(135deg, rgba(58, 74, 94, 0.3) 0%, rgba(26, 35, 50, 0.1) 100%)',
        backgroundColor: 'rgba(58, 74, 94, 0.15)'
      }}
    >
      <div className="flex items-center gap-3">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#B6F23C" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
        <div>
          <div className="font-semibold" style={{ color: '#E8EDF2' }}>
            Players
          </div>
          <div className="text-xs" style={{ color: '#8A97A6' }}>
            Season sign-ups and admins
          </div>
        </div>
      </div>
    </button>
  );
}
