//app/admin/page.tsx

"use client";

import { useState, useEffect } from 'react';
import { supabase } from '../../../supabaseClient';
import { useRouter } from 'next/navigation';
import { AppHeader, AppFooter } from '../headerandfooter';
import PitchBackground from '../stylecomponents/background';
import ChooseSeasonModal from '../dashboard/components/ChooseSeason';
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

type Season = {
  id: string;
  name: string;
};

export default function AdminPage() {
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(null);
  const [currentSeasonId, setCurrentSeasonId] = useState<string | null>(null);
  const [currentSeasonName, setCurrentSeasonName] = useState<string | undefined>();
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReadyForScores, setShowReadyForScores] = useState(false);
  const [activeComponent, setActiveComponent] = useState<string | null>(null);
  const [showChooseSeason, setShowChooseSeason] = useState(false);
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

      // Fetch all seasons
      const { data: seasonsData, error: seasonsError } = await supabase
        .from('seasons')
        .select('id, name')
        .order('created_at', { ascending: false });

      if (!seasonsError && seasonsData) {
        setSeasons(seasonsData as Season[]);

        // Set the first (latest) season as current
        if (seasonsData.length > 0) {
          setCurrentSeasonId(seasonsData[0].id);
          setCurrentSeasonName(seasonsData[0].name);
        }
      }

      setLoading(false);
    };

    void checkHostAccess();
  }, [router]);

  const handleSelectSeason = (season: Season) => {
    setCurrentSeasonId(season.id);
    setCurrentSeasonName(season.name);
    setShowChooseSeason(false);
  };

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
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setShowReadyForScores(false)}
        />
        <ReadyForScores
          seasonId={currentSeasonId}
          onClose={() => setShowReadyForScores(false)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  if (activeComponent === 'gameweeks' && currentSeasonId) {
    return (
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setActiveComponent(null)}
        />
        <EditGameWeeks
          seasonId={currentSeasonId}
          onClose={() => setActiveComponent(null)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  if (activeComponent === 'players' && currentSeasonId) {
    return (
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setActiveComponent(null)}
        />
        <EditPlayers
          seasonId={currentSeasonId}
          onClose={() => setActiveComponent(null)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  if (activeComponent === 'george-cup' && currentSeasonId) {
    return (
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setActiveComponent(null)}
        />
        <EditGeorgeCup
          seasonId={currentSeasonId}
          onClose={() => setActiveComponent(null)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  if (activeComponent === 'lavery-cup' && currentSeasonId) {
    return (
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setActiveComponent(null)}
        />
        <EditLaveryCup
          seasonId={currentSeasonId}
          onClose={() => setActiveComponent(null)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  if (activeComponent === 'manager-of-month' && currentSeasonId) {
    return (
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setActiveComponent(null)}
        />
        <EditManageroftheMonth
          seasonId={currentSeasonId}
          onClose={() => setActiveComponent(null)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  if (activeComponent === 'awards' && currentSeasonId) {
    return (
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setActiveComponent(null)}
        />
        <EditAwards
          seasonId={currentSeasonId}
          onClose={() => setActiveComponent(null)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  if (activeComponent === 'create-season') {
    return (
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => setActiveComponent(null)}
        />
        <CreateSeason
          onClose={() => setActiveComponent(null)}
        />
        <AppFooter onOpenProfileSettings={() => {}} />
      </div>
    );
  }

  return (
    <>
      <div
        className="relative min-h-screen overflow-hidden"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <PitchBackground className="pointer-events-none fixed inset-0 opacity-70" />
        <AppHeader
          profileName={currentProfile?.username}
          seasonName={currentSeasonName}
          onOpenProfileSettings={() => {}}
          onHome={() => {}}
        />
        <main
          className="relative overflow-hidden"
          style={{ backgroundColor: '#0B0F14' }}
        >
          <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-5 md:px-6 lg:px-8">
            {/* Title and Button Section */}
            <div className="mb-6 flex items-center justify-between">
              <h1 className="text-2xl font-bold" style={{ color: '#E8EDF2' }}>Admin Page</h1>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowChooseSeason(true)}
                  className="px-4 py-2 rounded-lg border text-sm font-medium"
                  style={{
                    borderColor: '#3A4A5E',
                    color: '#B6F23C',
                    backgroundColor: 'transparent'
                  }}
                >
                  Choose Season
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/')}
                  className="text-sm font-medium px-3 py-2 rounded-lg border"
                  style={{ 
                    color: '#B6F23C',
                    borderColor: '#3A4A5E',
                    backgroundColor: 'transparent'
                  }}
                >
                  Back to player view
                </button>
              </div>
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
        <AppFooter onOpenProfileSettings={() => {}} />

        {/* Choose Season Modal */}
        <ChooseSeasonModal
          isOpen={showChooseSeason}
          seasons={seasons}
          selectedSeasonId={currentSeasonId}
          onSelectSeason={handleSelectSeason}
          onClose={() => setShowChooseSeason(false)}
        />
      </div>
    </>
  );
}
