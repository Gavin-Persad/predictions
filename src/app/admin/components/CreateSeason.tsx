'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../../../supabaseClient';
import PitchBackground from '../../stylecomponents/background';

type Season = {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  created_at: string;
};

type CreateSeasonProps = {
  onClose: () => void;
};

export default function CreateSeason({ onClose }: CreateSeasonProps) {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [seasonStats, setSeasonStats] = useState<Record<string, { players: number; weeks: number }>>({});

  // Modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInputValue, setDeleteInputValue] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
  });

  const [formError, setFormError] = useState('');

  useEffect(() => {
    const fetchSeasons = async () => {
      try {
        const { data: seasonsData, error: seasonsError } = await supabase
          .from('seasons')
          .select('*')
          .order('start_date', { ascending: false });

        if (seasonsError) throw seasonsError;

        setSeasons(seasonsData || []);

        // Fetch stats for each season
        if (seasonsData && seasonsData.length > 0) {
          const stats: Record<string, { players: number; weeks: number }> = {};

          for (const season of seasonsData) {
            const { count: playerCount } = await supabase
              .from('season_players')
              .select('*', { count: 'exact', head: true })
              .eq('season_id', season.id);

            const { count: weekCount } = await supabase
              .from('game_weeks')
              .select('*', { count: 'exact', head: true })
              .eq('season_id', season.id);

            stats[season.id] = {
              players: playerCount || 0,
              weeks: weekCount || 0,
            };
          }

          setSeasonStats(stats);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching seasons:', error);
        setLoading(false);
      }
    };

    fetchSeasons();
  }, []);

  const getStatus = (season: Season) => {
    const today = new Date().toISOString().split('T')[0];
    if (season.start_date > today) return { label: 'Upcoming', class: 'upcoming' };
    if (season.end_date < today) return { label: 'Past', class: 'past' };
    return { label: 'Current', class: 'current' };
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const openEditModal = (seasonId?: string) => {
    setFormError('');
    if (seasonId) {
      setEditingId(seasonId);
      const season = seasons.find((s) => s.id === seasonId);
      if (season) {
        setFormData({
          name: season.name,
          startDate: season.start_date,
          endDate: season.end_date,
        });
      }
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        startDate: '',
        endDate: '',
      });
    }
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingId(null);
    setFormData({
      name: '',
      startDate: '',
      endDate: '',
    });
    setFormError('');
  };

  const saveSeason = async () => {
    setFormError('');
    const name = formData.name.trim();

    if (!name) {
      setFormError('Enter a season name, for example 2027/28.');
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      setFormError('Choose both a start date and an end date.');
      return;
    }
    if (formData.endDate <= formData.startDate) {
      setFormError('The end date must be after the start date.');
      return;
    }

    const isDuplicate = seasons.some(
      (s) => s.id !== editingId && s.name.toLowerCase() === name.toLowerCase()
    );
    if (isDuplicate) {
      setFormError(`A season called "${name}" already exists. Choose a different name.`);
      return;
    }

    try {
      if (editingId) {
        const { error } = await supabase
          .from('seasons')
          .update({
            name,
            start_date: formData.startDate,
            end_date: formData.endDate,
          })
          .eq('id', editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('seasons').insert([
          {
            name,
            start_date: formData.startDate,
            end_date: formData.endDate,
          },
        ]);

        if (error) throw error;
      }

      // Refetch seasons
      const { data: seasonsData, error: seasonsError } = await supabase
        .from('seasons')
        .select('*')
        .order('start_date', { ascending: false });

      if (seasonsError) throw seasonsError;
      setSeasons(seasonsData || []);
      closeEditModal();
    } catch (error) {
      console.error('Error saving season:', error);
      setFormError('Error saving season. Please try again.');
    }
  };

  const openDeleteModal = (seasonId: string) => {
    setDeletingId(seasonId);
    setDeleteInputValue('');
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeletingId(null);
    setDeleteInputValue('');
  };

  const deleteSeason = async () => {
    if (!deletingId) return;

    const season = seasons.find((s) => s.id === deletingId);
    if (!season || deleteInputValue !== season.name) return;

    try {
      const { error } = await supabase.from('seasons').delete().eq('id', deletingId);

      if (error) throw error;

      setSeasons(seasons.filter((s) => s.id !== deletingId));
      closeDeleteModal();
    } catch (error) {
      console.error('Error deleting season:', error);
    }
  };

  if (loading) {
    return (
      <div
        className="relative min-h-screen overflow-hidden flex items-center justify-center"
        style={{ backgroundColor: '#0B0F14' }}
      >
        <p style={{ color: '#8A97A6' }}>Loading...</p>
      </div>
    );
  }

  const selectedSeason = deletingId ? seasons.find((s) => s.id === deletingId) : null;
  const canDelete =
    selectedSeason && deleteInputValue.trim() === selectedSeason.name;

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{ backgroundColor: '#0B0F14' }}
    >
      <PitchBackground className="pointer-events-none fixed inset-0 opacity-70" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-5 md:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={onClose}
          className="mb-6 inline-flex items-center gap-2 text-sm"
          style={{ color: '#8A97A6' }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
          Back to admin
        </button>

        {/* Title */}
        <h1 className="mb-2 text-3xl font-semibold" style={{ color: '#E8EDF2' }}>
          Seasons
        </h1>
        <p className="mb-6" style={{ color: '#8A97A6', fontSize: '14px' }}>
          Open a season to edit its name and dates. Create a new one at the start of each year.
        </p>

        {/* Seasons List */}
        <div className="space-y-3">
          {/* Create New Season Button */}
          <button
            onClick={() => openEditModal()}
            className="w-full flex items-center gap-4 p-5 rounded-xl"
            style={{
              borderRadius: '12px',
              border: '1.5px dashed #3A4A5E',
              background: 'transparent',
              color: '#E8EDF2',
              cursor: 'pointer',
              textAlign: 'left',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget.style as any).borderColor = '#B6F23C';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget.style as any).borderColor = '#3A4A5E';
            }}
          >
            <div
              className="flex items-center justify-center flex-shrink-0"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#1F2E14',
                color: '#B6F23C',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>Create new season</div>
              <div style={{ color: '#8A97A6', fontSize: '13px' }}>
                Name it and set the start and end dates
              </div>
            </div>
          </button>

          {/* Existing Seasons */}
          {seasons.map((season) => {
            const status = getStatus(season);
            const stats = seasonStats[season.id] || { players: 0, weeks: 0 };

            return (
              <div
                key={season.id}
                className="flex items-stretch rounded-xl overflow-hidden"
                style={{
                  backgroundColor: '#141B24',
                  border: '0.5px solid #243040',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget.style as any).borderColor = '#3A4A5E';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget.style as any).borderColor = '#243040';
                }}
              >
                <button
                  onClick={() => openEditModal(season.id)}
                  className="flex-1 flex items-center justify-between gap-4 p-4"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div
                      className="flex items-center gap-2 flex-wrap mb-1"
                      style={{ color: '#E8EDF2', fontWeight: 600, fontSize: '17px' }}
                    >
                      {season.name}
                      <span
                        className="text-xs font-medium px-2.5 py-0.5 rounded-full border-0.5"
                        style={{
                          borderRadius: '99px',
                          borderWidth: '0.5px',
                          color:
                            status.class === 'current'
                              ? '#B6F23C'
                              : status.class === 'upcoming'
                                ? '#FFB020'
                                : '#8A97A6',
                          borderColor:
                            status.class === 'current'
                              ? '#3F5A1A'
                              : status.class === 'upcoming'
                                ? '#5A4A1A'
                                : '#3A4A5E',
                          backgroundColor:
                            status.class === 'current'
                              ? '#1F2E14'
                              : status.class === 'upcoming'
                                ? '#2A2010'
                                : 'transparent',
                        }}
                      >
                        {status.label}
                      </span>
                    </div>
                    <div style={{ color: '#8A97A6', fontSize: '13px' }}>
                      {formatDate(season.start_date)} to {formatDate(season.end_date)}
                    </div>
                  </div>

                  <div
                    style={{
                      color: '#8A97A6',
                      fontSize: '13px',
                      textAlign: 'right',
                      whiteSpace: 'nowrap',
                      minWidth: '120px',
                    }}
                  >
                    <div>{stats.players} players</div>
                    <div>
                      {stats.weeks} game {stats.weeks === 1 ? 'week' : 'weeks'}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => openDeleteModal(season.id)}
                  className="px-3 flex items-center justify-center"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderLeft: '0.5px solid #243040',
                    color: '#8A97A6',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget.style as any).color = '#FF7B7B';
                    (e.currentTarget.style as any).backgroundColor = '#2A1517';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget.style as any).color = '#8A97A6';
                    (e.currentTarget.style as any).backgroundColor = 'transparent';
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(5, 8, 12, 0.72)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEditModal();
          }}
        >
          <div
            className="w-full max-w-md max-h-screen overflow-y-auto rounded-2xl p-6"
            style={{
              backgroundColor: '#141B24',
              border: '0.5px solid #3A4A5E',
            }}
          >
            <h2 className="mb-1 text-xl font-semibold" style={{ color: '#E8EDF2' }}>
              {editingId ? 'Edit season' : 'Create new season'}
            </h2>
            <p className="mb-4" style={{ color: '#8A97A6', fontSize: '14px' }}>
              {editingId
                ? 'Change the name or dates. Players and game weeks stay as they are.'
                : 'Name the season and set when it starts and ends.'}
            </p>

            {formError && (
              <div
                className="mb-4 p-3 rounded-lg text-sm"
                style={{
                  backgroundColor: '#2A1517',
                  border: '0.5px solid #5A2A2E',
                  color: '#FF7B7B',
                }}
              >
                {formError}
              </div>
            )}

            <div className="mb-4">
              <label className="mb-1.5 block text-sm" style={{ color: '#8A97A6' }}>
                Season name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="2027/28"
                style={{
                  width: '100%',
                  backgroundColor: '#0F151C',
                  color: '#E8EDF2',
                  border: '0.5px solid #3A4A5E',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm" style={{ color: '#8A97A6' }}>
                  Start date
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  style={{
                    width: '100%',
                    backgroundColor: '#0F151C',
                    color: '#E8EDF2',
                    border: '0.5px solid #3A4A5E',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm" style={{ color: '#8A97A6' }}>
                  End date
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  style={{
                    width: '100%',
                    backgroundColor: '#0F151C',
                    color: '#E8EDF2',
                    border: '0.5px solid #3A4A5E',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <div className="mb-6 flex justify-end gap-2">
              <button
                onClick={closeEditModal}
                style={{
                  backgroundColor: 'transparent',
                  border: '0.5px solid #3A4A5E',
                  color: '#E8EDF2',
                  padding: '10px 18px',
                  borderRadius: '8px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={saveSeason}
                style={{
                  backgroundColor: '#B6F23C',
                  color: '#0B0F14',
                  padding: '10px 18px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: 'none',
                }}
              >
                {editingId ? 'Save changes' : 'Create season'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedSeason && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(5, 8, 12, 0.72)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDeleteModal();
          }}
        >
          <div
            className="w-full max-w-md max-h-screen overflow-y-auto rounded-2xl p-6"
            style={{
              backgroundColor: '#141B24',
              border: '0.5px solid #3A4A5E',
            }}
          >
            <div className="mb-4 flex items-center gap-3">
              <div
                className="flex items-center justify-center flex-shrink-0"
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#2A1517',
                  color: '#FF7B7B',
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 9v4M12 17h.01" />
                  <path d="M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold" style={{ color: '#E8EDF2', margin: 0 }}>
                Delete season {selectedSeason.name}?
              </h2>
            </div>

            <div
              className="mb-4 p-3 rounded-xl text-sm"
              style={{
                backgroundColor: '#2A1517',
                border: '0.5px solid #5A2A2E',
                color: '#E8EDF2',
              }}
            >
              <strong>This cannot be undone.</strong> Deleting this season also removes everything
              inside it:
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px', color: '#F2B8B8' }}>
                <li>
                  {seasonStats[selectedSeason.id]?.weeks || 0} game{' '}
                  {(seasonStats[selectedSeason.id]?.weeks || 0) === 1 ? 'week' : 'weeks'}, with
                  their fixtures and results
                </li>
                <li>
                  {seasonStats[selectedSeason.id]?.players || 0} player sign-ups, with all
                  predictions and scores
                </li>
                <li>The George Cup, Lavery Cup, Manager of the Month and awards</li>
              </ul>
            </div>

            <div className="mb-4">
              <label className="mb-1.5 block text-sm" style={{ color: '#8A97A6' }}>
                To confirm, type{' '}
                <span
                  style={{
                    backgroundColor: '#0F151C',
                    border: '0.5px solid #3A4A5E',
                    padding: '1px 8px',
                    borderRadius: '6px',
                    fontWeight: 600,
                  }}
                >
                  {selectedSeason.name}
                </span>{' '}
                below
              </label>
              <input
                type="text"
                value={deleteInputValue}
                onChange={(e) => setDeleteInputValue(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0F151C',
                  color: '#E8EDF2',
                  border: '0.5px solid #3A4A5E',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={closeDeleteModal}
                style={{
                  backgroundColor: 'transparent',
                  border: '0.5px solid #3A4A5E',
                  color: '#E8EDF2',
                  padding: '10px 18px',
                  borderRadius: '8px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Keep season
              </button>
              <button
                onClick={deleteSeason}
                disabled={!canDelete}
                style={{
                  backgroundColor: canDelete ? '#D93B3B' : 'rgba(217, 59, 59, 0.35)',
                  color: '#fff',
                  padding: '10px 18px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: canDelete ? 'pointer' : 'not-allowed',
                  border: 'none',
                }}
              >
                Delete season
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
