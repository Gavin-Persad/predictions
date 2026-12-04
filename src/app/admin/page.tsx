//app/admin/page.tsx

"use client";

import { useState, useEffect } from 'react';
import { supabase } from '../../../supabaseClient';
import { useRouter } from 'next/navigation';
import ForScoresTile from './components/ForScoresTile';
import ReadyForScores from './components/ReadyForScores';
import GameWeeksTile from './tiles/GameWeeksTile';
import PlayersTile from './tiles/PlayersTile';
import GeorgeCupTile from './tiles/GeorgeCupTile';
import LaveryCupTile from './tiles/LaveryCupTile';
import ManagerOfTheMonthTile from './tiles/ManagerOfTheMonthTile';
import AwardsTile from './tiles/AwardsTile';
import CreateSeasonTile from './tiles/CreateSeasonTile';
import EditGameWeeks from './components/EditGameWeeks';
import EditPlayers from './components/EditPlayers';
import EditGeorgeCup from './components/EditGeorgeCup';
import EditLaveryCup from './components/EditLaveryCup';
import EditManageroftheMonth from './components/EditManageroftheMonth';
import EditAwards from './components/EditAwards';
import CreateSeason from './components/CreateSeason';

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
  const [activeComponent, setActiveComponent] = useState<string | null>(null);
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

  if (activeComponent === 'gameweeks' && currentSeasonId) {
    return (
      <EditGameWeeks
        seasonId={currentSeasonId}
        onClose={() => setActiveComponent(null)}
      />
    );
  }

  if (activeComponent === 'players' && currentSeasonId) {
    return (
      <EditPlayers
        seasonId={currentSeasonId}
        onClose={() => setActiveComponent(null)}
      />
    );
  }

  if (activeComponent === 'george-cup' && currentSeasonId) {
    return (
      <EditGeorgeCup
        seasonId={currentSeasonId}
        onClose={() => setActiveComponent(null)}
      />
    );
  }

  if (activeComponent === 'lavery-cup' && currentSeasonId) {
    return (
      <EditLaveryCup
        seasonId={currentSeasonId}
        onClose={() => setActiveComponent(null)}
      />
    );
  }

  if (activeComponent === 'manager-of-month' && currentSeasonId) {
    return (
      <EditManageroftheMonth
        seasonId={currentSeasonId}
        onClose={() => setActiveComponent(null)}
      />
    );
  }

  if (activeComponent === 'awards' && currentSeasonId) {
    return (
      <EditAwards
        seasonId={currentSeasonId}
        onClose={() => setActiveComponent(null)}
      />
    );
  }

  if (activeComponent === 'create-season') {
    return (
      <CreateSeason
        onClose={() => setActiveComponent(null)}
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
            <GameWeeksTile onTileClick={() => setActiveComponent('gameweeks')} />
            <PlayersTile onTileClick={() => setActiveComponent('players')} />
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
            <GeorgeCupTile onTileClick={() => setActiveComponent('george-cup')} />
            <LaveryCupTile onTileClick={() => setActiveComponent('lavery-cup')} />
            <ManagerOfTheMonthTile onTileClick={() => setActiveComponent('manager-of-month')} />
            <AwardsTile onTileClick={() => setActiveComponent('awards')} />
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
          <CreateSeasonTile onTileClick={() => setActiveComponent('create-season')} />
        </div>
      </div>
    </main>
  );
}
