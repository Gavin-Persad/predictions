'use client';

type ManagerOfTheMonthTileProps = {
  onTileClick: () => void;
};

export default function ManagerOfTheMonthTile({ onTileClick }: ManagerOfTheMonthTileProps) {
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
          <circle cx="12" cy="8" r="4"></circle>
          <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"></path>
          <path d="M17 11h6M20 8v6"></path>
        </svg>
        <div>
          <div className="font-semibold" style={{ color: '#E8EDF2' }}>
            Manager of the Month
          </div>
          <div className="text-xs" style={{ color: '#8A97A6' }}>
            Set months and winners
          </div>
        </div>
      </div>
    </button>
  );
}
