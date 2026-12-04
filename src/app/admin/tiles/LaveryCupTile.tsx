'use client';

type LaveryCupTileProps = {
  onTileClick: () => void;
};

export default function LaveryCupTile({ onTileClick }: LaveryCupTileProps) {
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
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 7v5l3.5 3.5"></path>
        </svg>
        <div>
          <div className="font-semibold" style={{ color: '#E8EDF2' }}>
            Lavery Cup
          </div>
          <div className="text-xs" style={{ color: '#8A97A6' }}>
            Selections and results
          </div>
        </div>
      </div>
    </button>
  );
}
