'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../../../../supabaseClient';
import PitchBackground from '../../stylecomponents/background';

type Player = { id: string; username: string };

type ExistingAward = {
  id: string;
  season_id: string;
  category: string;
  sub_type: string | null;
  group_key: string | null;
  position: number | null;
  active: boolean;
  prize: number | null;
  winner_id: string | null;
  sequence?: number | null;
};

type LeagueRow = { tempId: string; awardId?: string; position: number; prize?: number; winner_id?: string | null; active: boolean };
type CupRow = { tempId: string; awardId?: string; cupName: string; sub_type: 'winner' | 'runner_up'; prize?: number; winner_id?: string | null; active: boolean };
type MotmRow = { tempId: string; awardId?: string; monthLabel: string; prize?: number; winner_id?: string | null; active: boolean };
type SpecialRow = { tempId: string; awardId?: string; title: string; prize?: number; winners?: string[]; active: boolean; note?: string };

type EditAwardsProps = {
  seasonId: string;
  onClose: () => void;
};

export default function EditAwards({ seasonId, onClose }: EditAwardsProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentSeasonName, setCurrentSeasonName] = useState<string>('');
  const [leagueCount, setLeagueCount] = useState<number>(0);
  const [leagueRows, setLeagueRows] = useState<LeagueRow[]>([]);
  const [cupRows, setCupRows] = useState<CupRow[]>([]);
  const [motmRows, setMotmRows] = useState<MotmRow[]>([]);
  const [specialRows, setSpecialRows] = useState<SpecialRow[]>([]);
  const [removedAwardIds, setRemovedAwardIds] = useState<string[]>([]);
  const [removedNoteIds, setRemovedNoteIds] = useState<string[]>([]);
  const [message, setMessage] = useState<string>('');

  const uuid = () => crypto.randomUUID();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch season name
        const { data: seasonData } = await supabase
          .from('seasons')
          .select('name')
          .eq('id', seasonId)
          .single();
        if (seasonData) setCurrentSeasonName(seasonData.name);

        // Fetch season players
        const { data: playersData } = await supabase
          .from('season_players')
          .select('profiles(id, username)')
          .eq('season_id', seasonId);

        if (playersData) {
          const playerList = playersData
            .map((sp: any) => ({
              id: sp.profiles?.id || '',
              username: sp.profiles?.username || 'Unknown',
            }))
            .filter((p) => p.id) // Filter out any without IDs
            .sort((a, b) => a.username.localeCompare(b.username));
          setPlayers(playerList);
        }

        // Fetch game weeks count
        const { data: weeksData } = await supabase
          .from('game_weeks')
          .select('id', { count: 'exact' })
          .eq('season_id', seasonId);
        if (weeksData) setLeagueCount(weeksData.length);

        // Fetch existing awards
        const { data: awardsData } = await supabase
          .from('season_awards')
          .select('*')
          .eq('season_id', seasonId);

        if (!awardsData || awardsData.length === 0) {
          setLoading(false);
          return;
        }

        const awardIds = awardsData.map((a: ExistingAward) => a.id);

        // Fetch all winners for these awards - FILTER by award_ids
        let winnersData = null;
        try {
          const result = await supabase
            .from('season_award_winners')
            .select('award_id, winner_id')
            .in('award_id', awardIds);
          winnersData = result.data;
          if (result.error && result.error.code !== '42P01') {
            console.error('Error fetching winners:', result.error);
          }
        } catch (err) {
          console.warn('Exception fetching winners:', err);
        }

        // Fetch notes for special awards
        let notesData = null;
        try {
          const result = await supabase
            .from('special_award_notes')
            .select('award_id, note')
            .in('award_id', awardIds);
          notesData = result.data;
        } catch (err) {
          console.warn('Exception fetching notes:', err);
        }

        // Create a map of award_id -> [winner_ids]
        const winnersMap = new Map<string, string[]>();
        if (winnersData) {
          winnersData.forEach((w) => {
            if (!winnersMap.has(w.award_id)) {
              winnersMap.set(w.award_id, []);
            }
            if (w.winner_id) {
              winnersMap.get(w.award_id)!.push(w.winner_id);
            }
          });
        }

        // Create a map of award_id -> note
        const notesMap = new Map<string, string>();
        if (notesData) {
          notesData.forEach((n) => {
            notesMap.set(n.award_id, n.note);
          });
        }

        const leagues: LeagueRow[] = [];
        const cups: CupRow[] = [];
        const motms: MotmRow[] = [];
        const specials: SpecialRow[] = [];

        awardsData.forEach((award: ExistingAward) => {
          const tempId = award.id;
          const awardWinners = winnersMap.get(award.id) || [];
          const firstWinner = awardWinners.length > 0 ? awardWinners[0] : undefined;

          if (award.category === 'league_position') {
            leagues.push({
              tempId,
              awardId: award.id,
              position: award.position || 0,
              prize: award.prize || undefined,
              winner_id: firstWinner,
              active: award.active,
            });
          } else if (award.category === 'cup') {
            cups.push({
              tempId,
              awardId: award.id,
              cupName: award.group_key || 'Cup',
              sub_type: award.sub_type as 'winner' | 'runner_up' || 'winner',
              prize: award.prize || undefined,
              winner_id: firstWinner,
              active: award.active,
            });
          } else if (award.category === 'motm') {
            motms.push({
              tempId,
              awardId: award.id,
              monthLabel: award.group_key || 'Month',
              prize: award.prize || undefined,
              winner_id: firstWinner,
              active: award.active,
            });
          } else if (award.category === 'special') {
            specials.push({
              tempId,
              awardId: award.id,
              title: award.group_key || 'Special',
              prize: award.prize || undefined,
              winners: awardWinners,
              active: award.active,
              note: notesMap.get(award.id) || '',
            });
          }
        });

        // Sort MOTM by sequence
        motms.sort((a, b) => {
          const aSeq = awardsData.find((aw: ExistingAward) => aw.id === a.awardId)?.sequence || 0;
          const bSeq = awardsData.find((aw: ExistingAward) => aw.id === b.awardId)?.sequence || 0;
          return aSeq - bSeq;
        });

        setLeagueRows(leagues);
        setCupRows(cups);
        setMotmRows(motms);
        setSpecialRows(specials);

        // Ensure players list contains any referenced winners (critical for displaying selected winners in dropdowns)
        try {
          const allWinnerIds = new Set<string>();
          [...leagues, ...cups, ...motms].forEach(r => {
            if (r.winner_id) allWinnerIds.add(r.winner_id);
          });
          specials.forEach(r => {
            if (r.winners) r.winners.forEach(id => id && allWinnerIds.add(id));
          });

          if (allWinnerIds.size > 0) {
            const { data: extraProfiles } = await supabase
              .from('profiles')
              .select('id, username')
              .in('id', Array.from(allWinnerIds));

            if (extraProfiles && extraProfiles.length > 0) {
              setPlayers(prev => {
                const map = new Map(prev.map(p => [p.id, p]));
                extraProfiles.forEach((p: any) => {
                  map.set(p.id, { id: p.id, username: p.username });
                });
                const list = Array.from(map.values());
                list.sort((a, b) => a.username.localeCompare(b.username));
                return list;
              });
            }
          }
        } catch (err) {
          console.warn('Could not fetch extra winner profiles:', err);
        }
      } catch (error) {
        console.error('Error fetching awards data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [seasonId]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage('');

      // Delete removed awards and their winners
      if (removedAwardIds.length > 0) {
        for (const awardId of removedAwardIds) {
          await supabase.from('season_award_winners').delete().eq('award_id', awardId);
          await supabase.from('season_awards').delete().eq('id', awardId);
        }
      }

      // Save League Awards
      for (const row of leagueRows) {
        const payload = {
          category: 'league_position',
          position: row.position,
          prize: row.prize || null,
          active: row.active,
          season_id: seasonId,
          sub_type: null,
          group_key: 'league',
        };

        let awardId = row.awardId;

        if (awardId) {
          await supabase.from('season_awards').update(payload).eq('id', awardId);
        } else {
          const { data: inserted } = await supabase.from('season_awards').insert(payload).select('id').single();
          awardId = inserted?.id;
        }

        // Update winners
        if (awardId) {
          await supabase.from('season_award_winners').delete().eq('award_id', awardId);
          if (row.winner_id) {
            await supabase.from('season_award_winners').insert({
              award_id: awardId,
              winner_id: row.winner_id,
            });
          }
        }
      }

      // Save Cup Awards (cupName in group_key, type in sub_type)
      for (const row of cupRows) {
        const payload = {
          category: 'cup',
          sub_type: row.sub_type,
          group_key: row.cupName,
          prize: row.prize || null,
          active: row.active,
          season_id: seasonId,
          position: null,
        };

        let awardId = row.awardId;

        if (awardId) {
          await supabase.from('season_awards').update(payload).eq('id', awardId);
        } else {
          const { data: inserted } = await supabase.from('season_awards').insert(payload).select('id').single();
          awardId = inserted?.id;
        }

        // Update winners
        if (awardId) {
          await supabase.from('season_award_winners').delete().eq('award_id', awardId);
          if (row.winner_id) {
            await supabase.from('season_award_winners').insert({
              award_id: awardId,
              winner_id: row.winner_id,
            });
          }
        }
      }

      // Save MOTM Awards (with sequence, month in group_key)
      for (let i = 0; i < motmRows.length; i++) {
        const row = motmRows[i];
        const payload = {
          category: 'motm',
          sub_type: null,
          group_key: row.monthLabel,
          prize: row.prize || null,
          sequence: i + 1,
          active: row.active,
          season_id: seasonId,
          position: null,
        };

        let awardId = row.awardId;

        if (awardId) {
          await supabase.from('season_awards').update(payload).eq('id', awardId);
        } else {
          const { data: inserted } = await supabase.from('season_awards').insert(payload).select('id').single();
          awardId = inserted?.id;
        }

        // Update winners
        if (awardId) {
          await supabase.from('season_award_winners').delete().eq('award_id', awardId);
          if (row.winner_id) {
            await supabase.from('season_award_winners').insert({
              award_id: awardId,
              winner_id: row.winner_id,
            });
          }
        }
      }

      // Save Special Awards (with title in group_key, can have multiple winners)
      for (const row of specialRows) {
        const payload = {
          category: 'special',
          sub_type: null,
          group_key: row.title,
          prize: row.prize || null,
          active: row.active,
          season_id: seasonId,
          position: null,
        };

        let awardId = row.awardId;

        if (awardId) {
          await supabase.from('season_awards').update(payload).eq('id', awardId);
        } else {
          const { data: inserted } = await supabase.from('season_awards').insert(payload).select('id').single();
          awardId = inserted?.id;
        }

        // Update winners (special awards can have multiple)
        if (awardId) {
          await supabase.from('season_award_winners').delete().eq('award_id', awardId);
          if (row.winners && row.winners.length > 0) {
            const winnersToInsert = row.winners
              .filter((w) => w) // Filter out empty strings
              .map((winner_id) => ({
                award_id: awardId,
                winner_id,
              }));
            if (winnersToInsert.length > 0) {
              await supabase.from('season_award_winners').insert(winnersToInsert);
            }
          }

          // Update notes
          if (row.note) {
            const { data: existingNote } = await supabase
              .from('special_award_notes')
              .select('id')
              .eq('award_id', awardId)
              .single();

            if (existingNote) {
              await supabase.from('special_award_notes').update({ note: row.note }).eq('award_id', awardId);
            } else {
              await supabase.from('special_award_notes').insert({
                award_id: awardId,
                note: row.note,
              });
            }
          } else {
            // Delete note if empty
            await supabase.from('special_award_notes').delete().eq('award_id', awardId);
          }
        }
      }

      setMessage('Awards saved successfully!');
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      console.error('Error saving awards:', error);
      setMessage('Error saving awards');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="relative min-h-screen overflow-hidden" style={{ backgroundColor: '#0B0F14' }}>
        <PitchBackground className="pointer-events-none fixed inset-0 opacity-70" />
        <div className="relative z-10 p-8 text-center" style={{ color: '#8A97A6' }}>
          Loading...
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ backgroundColor: '#0B0F14' }}>
      <PitchBackground className="pointer-events-none fixed inset-0 opacity-70" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-5 md:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="p-2 hover:opacity-80 transition-opacity"
              style={{ color: '#8A97A6' }}
            >
              ← Back
            </button>
            <div>
              <div className="text-sm font-semibold uppercase" style={{ color: '#B6F23C' }}>
                {currentSeasonName}
              </div>
              <div className="text-lg font-bold" style={{ color: '#E8EDF2' }}>
                Awards Management
              </div>
            </div>
          </div>
        </div>

        {message && (
          <div
            className="mb-4 p-3 rounded text-sm text-center"
            style={{ backgroundColor: 'rgba(182, 242, 60, 0.1)', color: '#B6F23C' }}
          >
            {message}
          </div>
        )}

        <div className="space-y-6">
          {/* League Awards Section */}
          <section>
            <h2 className="text-lg font-bold mb-4" style={{ color: '#E8EDF2' }}>
              League Table Prizes
            </h2>
            <div className="space-y-3">
              {leagueRows.map((row, idx) => (
                <div
                  key={row.tempId}
                  className="p-4 rounded-lg border"
                  style={{ borderColor: '#3A4A5E', backgroundColor: 'rgba(58, 74, 94, 0.2)' }}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Position
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={leagueCount}
                        value={row.position}
                        onChange={(e) => {
                          const newRows = [...leagueRows];
                          newRows[idx].position = parseInt(e.target.value) || 1;
                          setLeagueRows(newRows);
                        }}
                        className="w-full p-2 rounded bg-transparent border mt-1"
                        style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Prize
                      </label>
                      <input
                        type="number"
                        value={row.prize || ''}
                        onChange={(e) => {
                          const newRows = [...leagueRows];
                          newRows[idx].prize = e.target.value ? parseInt(e.target.value) : undefined;
                          setLeagueRows(newRows);
                        }}
                        className="w-full p-2 rounded bg-transparent border mt-1"
                        style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Winner
                      </label>
                      <select
                        value={row.winner_id || ''}
                        onChange={(e) => {
                          const newRows = [...leagueRows];
                          newRows[idx].winner_id = e.target.value || null;
                          setLeagueRows(newRows);
                        }}
                        className="w-full p-2 rounded border mt-1"
                        style={{
                          borderColor: '#3A4A5E',
                          color: '#E8EDF2',
                          backgroundColor: '#1A2332',
                        }}
                      >
                        <option value="">Select Winner</option>
                        {players.map((p) => (
                          <option key={p.id} value={p.id} style={{ backgroundColor: '#1A2332', color: '#E8EDF2' }}>
                            {p.username}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => {
                          if (row.awardId) setRemovedAwardIds([...removedAwardIds, row.awardId]);
                          setLeagueRows(leagueRows.filter((_, i) => i !== idx));
                        }}
                        className="p-2 hover:opacity-70"
                        style={{ color: '#E8EDF2' }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setLeagueRows([...leagueRows, { tempId: uuid(), position: leagueRows.length + 1, active: true }]);
              }}
              className="mt-3 w-full p-2 rounded border border-dashed hover:opacity-80"
              style={{ borderColor: '#B6F23C', color: '#B6F23C' }}
            >
              + Add League Prize
            </button>
          </section>

          {/* Cup Competitions Section */}
          <section>
            <h2 className="text-lg font-bold mb-4" style={{ color: '#E8EDF2' }}>
              Cup Competitions
            </h2>
            <div className="space-y-3">
              {cupRows.map((row, idx) => (
                <div
                  key={row.tempId}
                  className="p-4 rounded-lg border"
                  style={{ borderColor: '#3A4A5E', backgroundColor: 'rgba(58, 74, 94, 0.2)' }}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Cup Name
                      </label>
                      <input
                        type="text"
                        value={row.cupName}
                        onChange={(e) => {
                          const newRows = [...cupRows];
                          newRows[idx].cupName = e.target.value;
                          setCupRows(newRows);
                        }}
                        className="w-full p-2 rounded bg-transparent border mt-1"
                        style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Type
                      </label>
                      <select
                        value={row.sub_type}
                        onChange={(e) => {
                          const newRows = [...cupRows];
                          newRows[idx].sub_type = e.target.value as 'winner' | 'runner_up';
                          setCupRows(newRows);
                        }}
                        className="w-full p-2 rounded border mt-1"
                        style={{
                          borderColor: '#3A4A5E',
                          color: '#E8EDF2',
                          backgroundColor: '#1A2332',
                        }}
                      >
                        <option value="winner" style={{ backgroundColor: '#1A2332', color: '#E8EDF2' }}>Winner</option>
                        <option value="runner_up" style={{ backgroundColor: '#1A2332', color: '#E8EDF2' }}>Runner Up</option>
                      </select>
                    </div>
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Prize
                      </label>
                      <input
                        type="number"
                        value={row.prize || ''}
                        onChange={(e) => {
                          const newRows = [...cupRows];
                          newRows[idx].prize = e.target.value ? parseInt(e.target.value) : undefined;
                          setCupRows(newRows);
                        }}
                        className="w-full p-2 rounded bg-transparent border mt-1"
                        style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Winner
                      </label>
                      <select
                        value={row.winner_id || ''}
                        onChange={(e) => {
                          const newRows = [...cupRows];
                          newRows[idx].winner_id = e.target.value || null;
                          setCupRows(newRows);
                        }}
                        className="w-full p-2 rounded border mt-1"
                        style={{
                          borderColor: '#3A4A5E',
                          color: '#E8EDF2',
                          backgroundColor: '#1A2332',
                        }}
                      >
                        <option value="">Select Winner</option>
                        {players.map((p) => (
                          <option key={p.id} value={p.id} style={{ backgroundColor: '#1A2332', color: '#E8EDF2' }}>
                            {p.username}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => {
                          if (row.awardId) setRemovedAwardIds([...removedAwardIds, row.awardId]);
                          setCupRows(cupRows.filter((_, i) => i !== idx));
                        }}
                        className="p-2 hover:opacity-70"
                        style={{ color: '#E8EDF2' }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setCupRows([...cupRows, { tempId: uuid(), cupName: '', sub_type: 'winner', active: true }]);
              }}
              className="mt-3 w-full p-2 rounded border border-dashed hover:opacity-80"
              style={{ borderColor: '#B6F23C', color: '#B6F23C' }}
            >
              + Add Cup
            </button>
          </section>

          {/* Manager of the Month Section */}
          <section>
            <h2 className="text-lg font-bold mb-4" style={{ color: '#E8EDF2' }}>
              Manager of the Month
            </h2>
            <div className="space-y-3">
              {motmRows.map((row, idx) => (
                <div
                  key={row.tempId}
                  className="p-4 rounded-lg border"
                  style={{ borderColor: '#3A4A5E', backgroundColor: 'rgba(58, 74, 94, 0.2)' }}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Month
                      </label>
                      <input
                        type="text"
                        value={row.monthLabel}
                        onChange={(e) => {
                          const newRows = [...motmRows];
                          newRows[idx].monthLabel = e.target.value;
                          setMotmRows(newRows);
                        }}
                        className="w-full p-2 rounded bg-transparent border mt-1"
                        style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                        placeholder="e.g., August 2024"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Prize
                      </label>
                      <input
                        type="number"
                        value={row.prize || ''}
                        onChange={(e) => {
                          const newRows = [...motmRows];
                          newRows[idx].prize = e.target.value ? parseInt(e.target.value) : undefined;
                          setMotmRows(newRows);
                        }}
                        className="w-full p-2 rounded bg-transparent border mt-1"
                        style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Winner
                      </label>
                      <select
                        value={row.winner_id || ''}
                        onChange={(e) => {
                          const newRows = [...motmRows];
                          newRows[idx].winner_id = e.target.value || null;
                          setMotmRows(newRows);
                        }}
                        className="w-full p-2 rounded border mt-1"
                        style={{
                          borderColor: '#3A4A5E',
                          color: '#E8EDF2',
                          backgroundColor: '#1A2332',
                        }}
                      >
                        <option value="">Select Winner</option>
                        {players.map((p) => (
                          <option key={p.id} value={p.id} style={{ backgroundColor: '#1A2332', color: '#E8EDF2' }}>
                            {p.username}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (idx > 0) {
                            const newRows = [...motmRows];
                            [newRows[idx], newRows[idx - 1]] = [newRows[idx - 1], newRows[idx]];
                            setMotmRows(newRows);
                          }
                        }}
                        disabled={idx === 0}
                        className="p-2 hover:opacity-70 disabled:opacity-30"
                        style={{ color: '#8A97A6' }}
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => {
                          if (idx < motmRows.length - 1) {
                            const newRows = [...motmRows];
                            [newRows[idx], newRows[idx + 1]] = [newRows[idx + 1], newRows[idx]];
                            setMotmRows(newRows);
                          }
                        }}
                        disabled={idx === motmRows.length - 1}
                        className="p-2 hover:opacity-70 disabled:opacity-30"
                        style={{ color: '#8A97A6' }}
                      >
                        ↓
                      </button>
                      <button
                        onClick={() => {
                          if (row.awardId) setRemovedAwardIds([...removedAwardIds, row.awardId]);
                          setMotmRows(motmRows.filter((_, i) => i !== idx));
                        }}
                        className="p-2 hover:opacity-70"
                        style={{ color: '#E8EDF2' }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setMotmRows([...motmRows, { tempId: uuid(), monthLabel: '', active: true }]);
              }}
              className="mt-3 w-full p-2 rounded border border-dashed hover:opacity-80"
              style={{ borderColor: '#B6F23C', color: '#B6F23C' }}
            >
              + Add Month
            </button>
          </section>

          {/* Special Awards Section */}
          <section>
            <h2 className="text-lg font-bold mb-4" style={{ color: '#E8EDF2' }}>
              Special Awards
            </h2>
            <div className="space-y-3">
              {specialRows.map((row, idx) => (
                <div
                  key={row.tempId}
                  className="p-4 rounded-lg border"
                  style={{ borderColor: '#3A4A5E', backgroundColor: 'rgba(58, 74, 94, 0.2)' }}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1">
                        <label className="text-sm" style={{ color: '#8A97A6' }}>
                          Award Title
                        </label>
                        <input
                          type="text"
                          value={row.title}
                          onChange={(e) => {
                            const newRows = [...specialRows];
                            newRows[idx].title = e.target.value;
                            setSpecialRows(newRows);
                          }}
                          className="w-full p-2 rounded bg-transparent border mt-1"
                          style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                          placeholder="e.g., Best Value Buy"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-sm" style={{ color: '#8A97A6' }}>
                          Prize
                        </label>
                        <input
                          type="number"
                          value={row.prize || ''}
                          onChange={(e) => {
                            const newRows = [...specialRows];
                            newRows[idx].prize = e.target.value ? parseInt(e.target.value) : undefined;
                            setSpecialRows(newRows);
                          }}
                          className="w-full p-2 rounded bg-transparent border mt-1"
                          style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          onClick={() => {
                            if (row.awardId) setRemovedAwardIds([...removedAwardIds, row.awardId]);
                            setSpecialRows(specialRows.filter((_, i) => i !== idx));
                          }}
                          className="p-2 hover:opacity-70"
                          style={{ color: '#E8EDF2' }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Winners (can add multiple)
                      </label>
                      <div className="mt-2 space-y-2">
                        {row.winners && row.winners.map((winner_id, wIdx) => (
                          <div key={wIdx} className="flex gap-2 items-center">
                            <select
                              value={winner_id || ''}
                              onChange={(e) => {
                                const newRows = [...specialRows];
                                if (newRows[idx].winners) {
                                  newRows[idx].winners[wIdx] = e.target.value;
                                  setSpecialRows(newRows);
                                }
                              }}
                              className="flex-1 p-2 rounded border"
                              style={{
                                borderColor: '#3A4A5E',
                                color: '#E8EDF2',
                                backgroundColor: '#1A2332',
                              }}
                            >
                              <option value="">Select Winner</option>
                              {players.map((p) => (
                                <option key={p.id} value={p.id} style={{ backgroundColor: '#1A2332', color: '#E8EDF2' }}>
                                  {p.username}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => {
                                const newRows = [...specialRows];
                                if (newRows[idx].winners) {
                                  newRows[idx].winners = newRows[idx].winners!.filter((_, i) => i !== wIdx);
                                  setSpecialRows(newRows);
                                }
                              }}
                              className="p-2 hover:opacity-70"
                              style={{ color: '#8A97A6' }}
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          const newRows = [...specialRows];
                          if (!newRows[idx].winners) {
                            newRows[idx].winners = [];
                          }
                          newRows[idx].winners!.push('');
                          setSpecialRows(newRows);
                        }}
                        className="mt-2 text-sm p-1.5 rounded border border-dashed hover:opacity-80"
                        style={{ borderColor: '#B6F23C', color: '#B6F23C' }}
                      >
                        + Add Winner
                      </button>
                    </div>
                    <div>
                      <label className="text-sm" style={{ color: '#8A97A6' }}>
                        Notes
                      </label>
                      <textarea
                        value={row.note || ''}
                        onChange={(e) => {
                          const newRows = [...specialRows];
                          newRows[idx].note = e.target.value;
                          setSpecialRows(newRows);
                        }}
                        className="w-full p-2 rounded bg-transparent border mt-1 text-sm"
                        style={{ borderColor: '#3A4A5E', color: '#E8EDF2' }}
                        placeholder="e.g., Details about this award"
                        rows={2}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setSpecialRows([...specialRows, { tempId: uuid(), title: '', active: true, winners: [] }]);
              }}
              className="mt-3 w-full p-2 rounded border border-dashed hover:opacity-80"
              style={{ borderColor: '#B6F23C', color: '#B6F23C' }}
            >
              + Add Special Award
            </button>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 flex gap-4 justify-center">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg border hover:opacity-80 transition-opacity"
            style={{ borderColor: '#8A97A6', color: '#8A97A6' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
            style={{ backgroundColor: '#B6F23C', color: '#0B0F14' }}
          >
            {saving ? 'Saving...' : 'Save Awards'}
          </button>
        </div>
      </div>
    </main>
  );
}
