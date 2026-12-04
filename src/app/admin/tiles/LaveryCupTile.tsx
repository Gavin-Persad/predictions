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
        backgroundColor: 'transparent'
      }}
    >
      <div className="flex items-center gap-3">
        <span className="text-xl">🎯</span>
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
