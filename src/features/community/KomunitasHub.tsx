import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  FolderPlus,
  HeartHandshake,
  Plus,
  Share2,
  Users,
  X,
} from 'lucide-react';
import type {
  ActivityHistoryRecord,
  Officer,
  OfficerRoleKey,
  RoleRotationQueue,
  TahlilSchedule,
} from '../../../shared/domain/models';
import { useAppStrings } from '../../data/i18n';
import { getLocaleExt } from '../../data/localeExtensions';
import type { AppLanguageCode } from '../../data/languages';
import type { CommunityWorkspaceStore } from '../../services/appStorageService';
import type { NashiraAuthUser } from '../../services/authService';
import { loadSecurityPreferences, loadUserProfile } from '../../services/profileService';
import {
  getProfileVerificationStatus,
  resolveEffectiveAvatarSrc,
} from '../../components/profile';
import type { PrayerAuthorContext } from '../../services/prayerRoomService';
import { ScheduleSyncBundleModal } from '../../components/ScheduleSyncBundleModal';
import { SlidingSegmentedPill } from '../../components/ui/SlidingSegmentedPill';
import { JadwalView, type JadwalSubView } from '../schedule/JadwalView';
import { PetugasView, type PetugasSubView } from '../officers/PetugasView';
import { PrayerRoomView } from './PrayerRoomView';

export type KomunitasSection = 'jadwal' | 'petugas';
export type KomunitasRoomTab = 'doa' | 'majelis';

interface KomunitasHubProps {
  language: AppLanguageCode;
  isActiveTab?: boolean;
  authUser?: NashiraAuthUser | null;
  locationLabel?: string;
  onRequireSignIn?: () => void;
  activeSection: KomunitasSection;
  onChangeSection: (section: KomunitasSection) => void;
  prayerRoomFocusSignal?: number;
  workspaceStore: CommunityWorkspaceStore;
  onSelectWorkspace: (workspaceId: string) => void;
  onCreateWorkspace: (name: string, description: string) => void;
  onLoadSampleWorkspace: () => void;
  jadwalSubView: JadwalSubView;
  onChangeJadwalSubView: (view: JadwalSubView) => void;
  petugasSubView: PetugasSubView;
  onChangePetugasSubView: (view: PetugasSubView) => void;
  schedules: TahlilSchedule[];
  history: ActivityHistoryRecord[];
  officers: Officer[];
  queues: Record<OfficerRoleKey, RoleRotationQueue>;
  onSaveSchedule: (data: {
    id?: string;
    title: string;
    dateISO: string;
    timeLocal: string;
    location: string;
    notes: string;
    tahlilVersionLabel?: string;
  }) => void;
  onUpdateScheduleStatus: (scheduleId: string, status: 'completed' | 'cancelled') => void;
  onDeleteSchedule: (scheduleId: string) => void;
  onOpenManualAssign: (scheduleId: string) => void;
  onSaveOfficer: (data: {
    id?: string;
    displayName: string;
    eligibleRoles: OfficerRoleKey[];
    isActive: boolean;
    notes: string;
  }) => { ok: boolean; error?: string };
  onDeleteOfficer: (officerId: string) => void;
  onToggleOfficerActive: (officerId: string) => void;
  onReorderQueue: (role: OfficerRoleKey, orderedIds: string[]) => void;
  onToggleSkipOfficer: (role: OfficerRoleKey, officerId: string) => void;
  onAdvanceRotationPreview: (role: OfficerRoleKey) => void;
  onAssignOfficer: (
    scheduleId: string,
    role: OfficerRoleKey,
    officerId: string,
    overrideReason: string | null
  ) => { ok: boolean; error?: string };
  onOpenOfficerGuides: () => void;
  onStartMajelisSession?: (schedule: TahlilSchedule) => void;
  onApplyMergedScheduleBundle?: (merged: {
    officers: Officer[];
    schedules: TahlilSchedule[];
    addedOfficersCount: number;
    addedSchedulesCount: number;
    updatedSchedulesCount: number;
  }) => void;
}

export function KomunitasHub({
  language,
  isActiveTab = true,
  authUser = null,
  locationLabel,
  onRequireSignIn,
  activeSection,
  onChangeSection,
  prayerRoomFocusSignal = 0,
  workspaceStore,
  onSelectWorkspace,
  onCreateWorkspace,
  onLoadSampleWorkspace,
  jadwalSubView,
  onChangeJadwalSubView,
  petugasSubView,
  onChangePetugasSubView,
  schedules,
  history,
  officers,
  queues,
  onSaveSchedule,
  onUpdateScheduleStatus,
  onDeleteSchedule,
  onOpenManualAssign,
  onSaveOfficer,
  onDeleteOfficer,
  onToggleOfficerActive,
  onReorderQueue,
  onToggleSkipOfficer,
  onAdvanceRotationPreview,
  onAssignOfficer,
  onOpenOfficerGuides,
  onStartMajelisSession,
  onApplyMergedScheduleBundle,
}: KomunitasHubProps) {
  const t = useAppStrings(language);
  const isEn = language === 'EN';
  const [roomTab, setRoomTab] = useState<KomunitasRoomTab>('doa');
  const [creatingWorkspace, setCreatingWorkspace] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [newWsDesc, setNewWsDesc] = useState('');
  const [profileTick, setProfileTick] = useState(0);

  useEffect(() => {
    const bump = () => setProfileTick((v) => v + 1);
    window.addEventListener('nashira-profile-updated', bump);
    return () => window.removeEventListener('nashira-profile-updated', bump);
  }, []);

  useEffect(() => {
    if (prayerRoomFocusSignal > 0) {
      setRoomTab('doa');
    }
  }, [prayerRoomFocusSignal]);

  // Build author context for Ruang Doa from live auth + saved profile
  let currentPrayerUser: PrayerAuthorContext | null = null;
  if (authUser?.uid) {
    void profileTick; // reactive re-eval when profile updates
    const profile = loadUserProfile(authUser.email ?? '');
    const sec = loadSecurityPreferences();
    const isGoogleLinked = authUser.provider === 'google';
    const resolvedAvatar = resolveEffectiveAvatarSrc(profile, authUser.photoURL || undefined);
    const verification = getProfileVerificationStatus(profile, {
      isGoogleLinked,
      appPasscodeEnabled: sec.appPasscodeEnabled,
      avatarUrl: resolvedAvatar,
    });
    currentPrayerUser = {
      userId: authUser.uid,
      displayName: profile.fullName.trim() || authUser.displayName || 'Jamaah',
      username: profile.username?.trim() || undefined,
      email: authUser.email ?? undefined,
      emailVerified: Boolean(authUser.isVerifiedEmail),
      photoUrl: resolvedAvatar,
      frameId: profile.avatarFrameId ?? 'none',
      isVerified: verification.isVerified,
      locationLabel: profile.city?.trim() || locationLabel || undefined,
    };
  }

  const ext = getLocaleExt(language);

  const activeWorkspace =
    workspaceStore.workspaces.find((w) => w.id === workspaceStore.activeWorkspaceId) ??
    workspaceStore.workspaces[0] ??
    null;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Primary Unified Sliding Segmented Pill: Ruang Doa (default) | Ruang Majelis */}
      <SlidingSegmentedPill
        fullWidth
        ariaLabel={isEn ? 'Community room switcher' : 'Pilih ruang komunitas'}
        value={roomTab}
        onChange={setRoomTab}
        options={[
          {
            value: 'doa',
            label: ext.prayerRoom.tabPrayerRoom,
            icon: <HeartHandshake className="w-4 h-4 shrink-0" />,
          },
          {
            value: 'majelis',
            label: ext.prayerRoom.tabMajelisRoom,
            icon: <Users className="w-4 h-4 shrink-0" />,
          },
        ]}
      />

      {roomTab === 'doa' ? (
        <PrayerRoomView
          language={language}
          isVisible={isActiveTab && roomTab === 'doa'}
          currentUser={currentPrayerUser}
          onRequireSignIn={() => onRequireSignIn?.()}
        />
      ) : (
        <div className="space-y-5">
          {/* Workspace Selector Card — Strictly scoped inside Ruang Majelis */}
          <section
            aria-label="Workspace Selector Komunitas"
            data-komunitas-workspace-selector="true"
            className="rounded-3xl border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="text-xs font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                  {t.komunitas.workspaceEyebrow}
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                  {activeWorkspace ? activeWorkspace.name : t.komunitas.noWorkspaceTitle}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
                  {activeWorkspace
                    ? activeWorkspace.description ||
                      t.komunitas.activeWorkersAndSchedules(
                        officers.filter((o) => o.isActive).length,
                        schedules.filter((s) => s.status === 'scheduled').length
                      )
                    : t.komunitas.noWorkspaceDesc}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {workspaceStore.workspaces.length === 0 && (
                  <button
                    type="button"
                    onClick={onLoadSampleWorkspace}
                    className="nashira-tap min-h-[42px] px-4 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      borderColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    <FolderPlus className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.komunitas.loadSampleBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSyncModalOpen(true)}
                  aria-label="Sinkronisasi jadwal offline antar-anggota"
                  className="nashira-tap min-h-[42px] px-3.5 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span>Sinkron Offline</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreatingWorkspace((prev) => !prev)}
                  className="nashira-tap min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  {creatingWorkspace ? (
                    <>
                      <X className="w-3.5 h-3.5" />
                      <span>{t.komunitas.closeBtn}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.komunitas.createWorkspaceBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Workspace Switcher Chips (only shown when more than one workspace exists) */}
            {workspaceStore.workspaces.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {workspaceStore.workspaces.map((ws) => {
                  const selected = activeWorkspace?.id === ws.id;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onSelectWorkspace(ws.id)}
                      className="nashira-tap min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: selected
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-surface-container)',
                        borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                        color: selected
                          ? 'var(--nashira-on-primary-container)'
                          : 'var(--nashira-text)',
                      }}
                    >
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span className="truncate max-w-[220px]">{ws.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Inline Create Workspace Form */}
            {creatingWorkspace && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanName = newWsName.trim();
                  if (!cleanName) return;
                  onCreateWorkspace(cleanName, newWsDesc.trim());
                  setNewWsName('');
                  setNewWsDesc('');
                  setCreatingWorkspace(false);
                }}
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">{t.komunitas.workspaceNameLabel}</span>
                    <input
                      type="text"
                      required
                      value={newWsName}
                      onChange={(e) => setNewWsName(e.target.value)}
                      placeholder="Contoh: Majelis Yasin & Tahlil RW 05"
                      className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold">{t.komunitas.workspaceDescLabel}</span>
                    <input
                      type="text"
                      value={newWsDesc}
                      onChange={(e) => setNewWsDesc(e.target.value)}
                      placeholder="Contoh: Rutin Malam Jumat"
                      className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    />
                  </label>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="nashira-tap min-h-[40px] px-5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    {t.komunitas.saveWorkspaceBtn}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Contextual Feature Switcher inside Ruang Majelis using Unified Sliding Segmented Pill */}
          <div className="flex flex-nowrap items-center justify-between gap-2">
            <SlidingSegmentedPill
              size="sm"
              ariaLabel={isEn ? 'Majelis view switcher' : 'Tampilan Ruang Majelis'}
              value={activeSection}
              onChange={onChangeSection}
              options={[
                {
                  value: 'jadwal',
                  label: t.komunitas.jadwalTahlilTab,
                  icon: <Calendar className="w-3.5 h-3.5 shrink-0" />,
                },
                {
                  value: 'petugas',
                  label: t.komunitas.petugasRotasiTab,
                  icon: <Users className="w-3.5 h-3.5 shrink-0" />,
                },
              ]}
            />

            <button
              type="button"
              onClick={onOpenOfficerGuides}
              title={t.komunitas.roleGuidesBtn}
              aria-label={t.komunitas.roleGuidesBtn}
              className="nashira-tap min-h-[36px] px-2.5 sm:px-3.5 py-1 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <span className="hidden min-[420px]:inline">{t.komunitas.roleGuidesBtn}</span>
              <span className="min-[420px]:hidden">4 Peran</span>
            </button>
          </div>

          {/* Preserved Legacy JadwalView & PetugasView */}
          {activeSection === 'jadwal' ? (
            <JadwalView
              language={language}
              activeWorkspaceName={activeWorkspace?.name ?? null}
              subView={jadwalSubView}
              onChangeSubView={onChangeJadwalSubView}
              schedules={schedules}
              history={history}
              onSaveSchedule={onSaveSchedule}
              onUpdateScheduleStatus={onUpdateScheduleStatus}
              onDeleteSchedule={onDeleteSchedule}
              onOpenManualAssign={onOpenManualAssign}
              onStartMajelisSession={onStartMajelisSession}
            />
          ) : (
            <PetugasView
              language={language}
              subView={petugasSubView}
              onChangeSubView={onChangePetugasSubView}
              officers={officers}
              schedules={schedules}
              queues={queues}
              onSaveOfficer={onSaveOfficer}
              onDeleteOfficer={onDeleteOfficer}
              onToggleOfficerActive={onToggleOfficerActive}
              onReorderQueue={onReorderQueue}
              onToggleSkipOfficer={onToggleSkipOfficer}
              onAdvanceRotationPreview={onAdvanceRotationPreview}
              onAssignOfficer={onAssignOfficer}
            />
          )}

          <ScheduleSyncBundleModal
            open={syncModalOpen}
            onClose={() => setSyncModalOpen(false)}
            workspaceName={activeWorkspace?.name ?? 'Majelis Tahlil'}
            workspaceDescription={activeWorkspace?.description}
            officers={officers}
            schedules={schedules}
            history={history}
            queues={queues}
            onApplyMergedBundle={(merged) => {
              onApplyMergedScheduleBundle?.(merged);
            }}
          />
        </div>
      )}
    </div>
  );
}
