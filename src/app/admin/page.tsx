//app/admin/page.tsx

"use client";

import { useState, useEffect } from 'react';
import { supabase } from '../../../supabaseClient';
import { useRouter } from 'next/navigation';
import ForScoresTile from './components/ForScoresTile';
import ReadyForScores from './components/ReadyForScores';

type UserProfile = {
  id: string;
  username: string;
  is_host: boolean;
};

export default function AdminPage() {
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(null);
  const [currentSeasonId, setCurrentSeasonId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReadyForScores, setShowReadyForScores] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkHostAccess = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        router.push('/');
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, username, is_host')
        .eq('id', user.id)
        .single();

      if (profileError || !profile?.is_host) {
        router.push('/');
        return;
      }

      setCurrentProfile(profile);

      const { data: seasonData, error: seasonError } = await supabase
        .from('seasons')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!seasonError && seasonData) {
        setCurrentSeasonId(seasonData.id);
      }

      setLoading(false);
    };

    void checkHostAccess();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: '#0B0F14' }}>
        <p className="text-sm" style={{ color: '#8A97A6' }}>Loading...</p>
      </div>
    );
  }

  if (!currentProfile?.is_host) {
    return null;
  }

  if (showReadyForScores && currentSeasonId) {
    return (
      <ReadyForScores
        seasonId={currentSeasonId}
        onClose={() => setShowReadyForScores(false)}
      />
    );
  }

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{ backgroundColor: '#0B0F14' }}
    >
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-5 md:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div
              className="mb-2 text-xs font-semibold uppercase tracking-widest"
              style={{ color: '#8A97A6', letterSpacing: '0.06em' }}
            >
              Admin home
            </div>
            <div className="text-lg font-semibold" style={{ color: '#E8EDF2' }}>
              {currentProfile?.username}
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

        {/* Ready for Scores Tile */}
        {currentSeasonId && (
          <ForScoresTile
            seasonId={currentSeasonId}
            onEnterScoresClick={() => setShowReadyForScores(true)}
          />
        )}

        {/* Every Week Section */}
        <div className="mt-8 mb-8">
          <div
            className="mb-4 text-sm font-semibold uppercase tracking-wide"
            style={{ color: '#8A97A6', letterSpacing: '0.06em' }}
          >
            Every Week
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/admin/gameweeks')}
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

            <button
              onClick={() => router.push('/admin/players')}
              className="p-4 rounded-lg border text-left hover:opacity-80 transition-opacity"
              style={{ 
                borderColor: '#3A4A5E',
                backgroundColor: 'transparent'
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">👥</span>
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
          </div>
        </div>

        {/* Competitions and Awards Section */}
        <div className="mt-8 mb-8">
          <div
            className="mb-4 text-sm font-semibold uppercase tracking-wide"
            style={{ color: '#8A97A6', letterSpacing: '0.06em' }}
          >
            Competitions and awards
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/admin/george-cup')}
              className="p-4 rounded-lg border text-left hover:opacity-80 transition-opacity"
              style={{ 
                borderColor: '#3A4A5E',
                backgroundColor: 'transparent'
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">🏆</span>
                <div>
                  <div className="font-semibold" style={{ color: '#E8EDF2' }}>
                    George Cup
                  </div>
                  <div className="text-xs" style={{ color: '#8A97A6' }}>
                    Draw and manage rounds
                  </div>
                </div>
              </div>
            </button>

            <button
              onClick={() => router.push('/admin/lavery-cup')}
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

            <button
              onClick={() => router.push('/admin/manager-of-month')}
              className="p-4 rounded-lg border text-left hover:opacity-80 transition-opacity"
              style={{ 
                borderColor: '#3A4A5E',
                backgroundColor: 'transparent'
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">🎖️</span>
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

            <button
              onClick={() => router.push('/admin/awards')}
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
          </div>
        </div>

        {/* Create and Edit Season Section */}
        <div className="mt-8">
          <div
            className="mb-4 text-sm font-semibold uppercase tracking-wide"
            style={{ color: '#8A97A6', letterSpacing: '0.06em' }}
          >
            Season
          </div>
          <button
            onClick={() => router.push('/admin/create-season')}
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
        </div>
      </div>
    </main>
  );
}
