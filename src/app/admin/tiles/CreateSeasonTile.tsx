'use client';

type CreateSeasonTileProps = {
  onTileClick: () => void;
};

export default function CreateSeasonTile({ onTileClick }: CreateSeasonTileProps) {
  return (
    <button
      onClick={onTileClick}
      className="w-full p-4 rounded-lg border text-left hover:opacity-80 transition-opacity"
      style={{ 
        borderColor: '#3A4A5E',
        background: 'linear-gradient(135deg, rgba(58, 74, 94, 0.3) 0%, rgba(26, 35, 50, 0.1) 100%)',
        backgroundColor: 'rgba(58, 74, 94, 0.15)'
      }}
    >
      <div className="flex items-center gap-3">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#B6F23C" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <div>
          <div className="font-semibold" style={{ color: '#E8EDF2' }}>
            Create/Edit Season
          </div>
          <div className="text-xs" style={{ color: '#8A97A6' }}>
            Create or manage seasons
          </div>
        </div>
      </div>
    </button>
  );
}
