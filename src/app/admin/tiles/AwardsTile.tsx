'use client';

type AwardsTileProps = {
  onTileClick: () => void;
};

export default function AwardsTile({ onTileClick }: AwardsTileProps) {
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
          <path d="M6 9H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-2"></path>
          <path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2H6V5z"></path>
          <circle cx="9" cy="15" r="1.5" fill="#B6F23C"></circle>
          <circle cx="12" cy="15" r="1.5" fill="#B6F23C"></circle>
          <circle cx="15" cy="15" r="1.5" fill="#B6F23C"></circle>
        </svg>
        <div>
          <div className="font-semibold" style={{ color: '#E8EDF2' }}>
            Awards
          </div>
          <div className="text-xs" style={{ color: '#8A97A6' }}>
            Mark winners for everyone to see
          </div>
        </div>
      </div>
    </button>
  );
}
