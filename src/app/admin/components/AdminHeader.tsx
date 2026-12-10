'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../../../supabaseClient';
import { useRouter } from 'next/navigation';

type Season = {
  id: string;
  name: string;
  created_at: string;
};

type AdminHeaderProps = {
  currentSeasonId: string | null;
  onSeasonChange: (seasonId: string) => void;
};

export default function AdminHeader({ currentSeasonId, onSeasonChange }: AdminHeaderProps) {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [currentSeason, setCurrentSeason] = useState<Season | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchSeasons = async () => {
      try {
        const { data, error } = await supabase
          .from('seasons')
          .select('id, name, created_at')
          .order('start_date', { ascending: false });

        if (error) {
          console.error('Error fetching seasons:', error);
          return;
        }

        if (data) {
          setSeasons(data as Season[]);
          
          if (currentSeasonId) {
            const current = data.find((s: Season) => s.id === currentSeasonId);
            setCurrentSeason(current as Season || null);
          } else if (data.length > 0) {
            setCurrentSeason(data[0] as Season);
          }
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSeasons();
  }, [currentSeasonId]);

  const handleSeasonChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const seasonId = e.target.value;
    onSeasonChange(seasonId);
    
    const selected = seasons.find(s => s.id === seasonId);
    if (selected) {
      setCurrentSeason(selected);
    }
  };

  return (
    <header
      className="border-b"
      style={{ backgroundColor: '#0B0F14', borderColor: '#3A4A5E' }}
    >
      <div className="mx-auto max-w-[1280px] px-4 py-5 md:px-6 lg:px-8">
        {/* Title Section */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <div
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ color: '#8A97A6', letterSpacing: '0.06em' }}
            >
              Admin
            </div>
            <div className="text-lg font-semibold" style={{ color: '#E8EDF2' }}>
              Administration
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/')}
            className="text-sm font-medium px-3 py-1.5 rounded-lg border"
            style={{ 
              color: '#B6F23C',
              borderColor: '#3A4A5E',
              backgroundColor: 'transparent'
            }}
          >
            Switch to player view
          </button>
        </div>

        {/* Season Selector */}
        <div className="flex items-center gap-4">
          <label
            className="text-sm font-medium"
            style={{ color: '#8A97A6' }}
            htmlFor="season-select"
          >
            Season:
          </label>
          <select
            id="season-select"
            value={currentSeasonId || ''}
            onChange={handleSeasonChange}
            disabled={loading}
            className="px-3 py-2 rounded-lg border text-sm"
            style={{
              backgroundColor: '#1a2332',
              borderColor: '#3A4A5E',
              color: '#E8EDF2'
            }}
          >
            <option value="">Select a season...</option>
            {seasons.map((season) => (
              <option key={season.id} value={season.id}>
                {season.name}
              </option>
            ))}
          </select>
          {currentSeason && (
            <div style={{ color: '#8A97A6' }} className="text-sm">
              {currentSeason.name}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
