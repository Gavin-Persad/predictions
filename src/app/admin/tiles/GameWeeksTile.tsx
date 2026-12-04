'use client';

type GameWeeksTileProps = {
  onTileClick: () => void;
};

export default function GameWeeksTile({ onTileClick }: GameWeeksTileProps) {
  return (
    <button
      onClick={onTileClick}
      className="p-4 rounded-lg border text-left hover:opacity-80 transition-opacity"
      style={{ 
        borderColor: '#3A4A5E',
        backgroundColor: 'transparent'
      }}
    >
      <div className="flex items-center gap-3">
        <span className="text-xl">📅</span>
        <div>
          <div className="font-semibold" style={{ color: '#E8EDF2' }}>
            Game weeks
          </div>
          <div className="text-xs" style={{ color: '#8A97A6' }}>
            Create or edit weeks
          </div>
        </div>
      </div>
    </button>
  );
}
