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
        backgroundColor: 'transparent'
      }}
    >
      <div className="flex items-center gap-3">
        <span className="text-xl">🏅</span>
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
