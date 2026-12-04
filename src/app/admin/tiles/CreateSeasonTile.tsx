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
        backgroundColor: 'transparent'
      }}
    >
      <div className="flex items-center gap-3">
        <span className="text-xl">➕</span>
        <div>
          <div className="font-semibold" style={{ color: '#E8EDF2' }}>
            Create new season
          </div>
          <div className="text-xs" style={{ color: '#8A97A6' }}>
            Done once a year
          </div>
        </div>
      </div>
    </button>
  );
}
