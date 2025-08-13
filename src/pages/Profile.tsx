import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { BottomNavigation } from '@/components/BottomNavigation';
import {
  Bell,
  User,
  Settings,
  Shield,
  Moon,
  Mic,
  MicOff,
  ArrowLeft,
  HardDrive, // ✅ NEW
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

type SettingsRow = {
  user_id: string;
  voice_enabled: boolean | null;
  store_audio: boolean | null;
  timezone: string | null;
  push_reminders: boolean | null;
};

type EntryRow = {
  created_at: string; // timestamptz
  mood_score: number; // 1..5
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState('profile');

  // Auth / profile display
  const [userEmail, setUserEmail] = useState<string>('');
  const [initials, setInitials] = useState<string>('MM');

  // Settings (from public.settings)
  const [voiceNotesEnabled, setVoiceNotesEnabled] = useState<boolean>(true);
  const [storeAudioEnabled, setStoreAudioEnabled] = useState<boolean>(false); // ✅ NEW
  const [notificationsEnabled, setNotificationsEnabled] =
    useState<boolean>(true);
  // Dark mode is local-only in this example
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  // Stats
  const [journalEntries, setJournalEntries] = useState<number>(0);
  const [avgMood, setAvgMood] = useState<number | null>(null); // 1..5
  const [streakDays, setStreakDays] = useState<number>(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<'voice' | 'notif' | 'store' | null>(
    null
  ); // ✅ EXTENDED
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'journal') {
      navigate('/journal');
    } else if (tab === 'trends') {
      navigate('/trends');
    } else if (tab === 'profile') {
      navigate('/profile');
    } else if (tab === 'home') {
      navigate('/');
    } else {
      toast({
        title: `${tab.charAt(0).toUpperCase() + tab.slice(1)} section`,
        description: 'This feature is coming soon!',
      });
    }
  };

  // Compute initials from email (fallback)
  const computeInitials = (email?: string | null) => {
    if (!email) return 'MM';
    const name = email.split('@')[0] || '';
    const parts = name
      .replace(/[^a-zA-Z0-9 ]/g, ' ')
      .trim()
      .split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  // Simple streak calculator: count consecutive unique days up to today
  const calcStreak = (entries: EntryRow[]) => {
    if (!entries.length) return 0;
    // Unique day strings (yyyy-MM-dd), sorted desc
    const days = Array.from(
      new Set(entries.map((e) => format(new Date(e.created_at), 'yyyy-MM-dd')))
    ).sort((a, b) => (a > b ? -1 : 1));

    let streak = 0;
    for (let i = 0; i < days.length; i++) {
      if (i === 0) {
        // first day must be today to start counting
        const isToday = format(new Date(), 'yyyy-MM-dd') === days[0];
        if (!isToday) break;
        streak++;
        continue;
      }
      const prev = new Date(days[i - 1]);
      const curr = new Date(days[i]);
      const diff = Math.round(
        (prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diff === 1) streak++;
      else break;
    }
    return streak;
  };

  // Load user, settings, and entry stats
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setErrorMsg(null);

      const { data: authData, error: authErr } = await supabase.auth.getUser();
      if (authErr || !authData.user) {
        setErrorMsg(authErr?.message || 'Not signed in.');
        setLoading(false);
        return;
      }

      const userId = authData.user.id;
      const email = authData.user.email ?? '';
      setUserEmail(email);
      setInitials(computeInitials(email));

      // Ensure a settings row exists (upsert default if missing)
      const { data: settingsData, error: settingsErr } = await supabase
        .from('settings')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle<SettingsRow>();

      if (settingsErr) {
        setErrorMsg(settingsErr.message);
        setLoading(false);
        return;
      }

      if (!settingsData) {
        // create defaults on first view
        const { data: upsertData, error: upsertErr } = await supabase
          .from('settings')
          .upsert({
            user_id: userId,
            voice_enabled: true,
            store_audio: false, // ✅ default off
            timezone: 'America/Los_Angeles',
            push_reminders: true,
          })
          .select()
          .maybeSingle<SettingsRow>();
        if (upsertErr) {
          setErrorMsg(upsertErr.message);
          setLoading(false);
          return;
        }
        if (upsertData) {
          setVoiceNotesEnabled(!!upsertData.voice_enabled);
          setStoreAudioEnabled(!!upsertData.store_audio); // ✅ NEW
          setNotificationsEnabled(!!upsertData.push_reminders);
        }
      } else {
        setVoiceNotesEnabled(!!settingsData.voice_enabled);
        setStoreAudioEnabled(!!settingsData.store_audio); // ✅ NEW
        setNotificationsEnabled(!!settingsData.push_reminders);
      }

      // Stats: total entries + avg mood + streak
      const { data: entries, error: entriesErr } = (await supabase
        .from('entry')
        .select('created_at, mood_score')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })) as unknown as {
        data: EntryRow[] | null;
        error: any;
      };

      if (entriesErr) {
        setErrorMsg(entriesErr.message);
        setLoading(false);
        return;
      }

      const list = entries ?? [];
      setJournalEntries(list.length);
      if (list.length) {
        const avg =
          list.reduce((sum, e) => sum + (Number(e.mood_score) || 0), 0) /
          list.length;
        setAvgMood(Number(avg.toFixed(2)));
      } else {
        setAvgMood(null);
      }
      setStreakDays(calcStreak(list));

      setLoading(false);
    };

    load();
  }, []);

  // Toggle handlers (optimistic UI)
  const updateSettings = async (
    patch: Partial<SettingsRow>,
    which: 'voice' | 'notif' | 'store' // ✅ EXTENDED
  ) => {
    setSaving(which);
    setErrorMsg(null);

    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) {
      setErrorMsg('Not signed in.');
      setSaving(null);
      return;
    }

    const { error } = await supabase
      .from('settings')
      .upsert({ user_id: userId, ...patch });

    if (error) {
      setErrorMsg(error.message);
      // revert optimistic toggle
      if (which === 'voice') setVoiceNotesEnabled((v) => !v);
      if (which === 'notif') setNotificationsEnabled((v) => !v);
      if (which === 'store') setStoreAudioEnabled((v) => !v); // ✅ revert
    }

    setSaving(null);
  };

  const onToggleVoice = (checked: boolean) => {
    // optimistic
    setVoiceNotesEnabled(checked);
    // If voice is turned off, also turn off store_audio locally (no point keeping it on)
    if (!checked && storeAudioEnabled) {
      setStoreAudioEnabled(false);
      updateSettings({ voice_enabled: checked, store_audio: false }, 'voice');
      return;
    }
    updateSettings({ voice_enabled: checked }, 'voice');
  };

  const onToggleStoreAudio = (checked: boolean) => {
    // optimistic
    setStoreAudioEnabled(checked);
    updateSettings({ store_audio: checked }, 'store');
  };

  const onToggleNotifications = (checked: boolean) => {
    // optimistic
    setNotificationsEnabled(checked);
    updateSettings({ push_reminders: checked }, 'notif');
  };

  // Build stats UI values
  const profileStats = useMemo(
    () => [
      { label: 'Journal Entries', value: String(journalEntries) },
      // {
      //   label: 'Current Streak',
      //   value:
      //     streakDays > 0
      //       ? `${streakDays} day${streakDays > 1 ? 's' : ''}`
      //       : '—',
      // },
      // { label: 'Average Mood', value: avgMood ? `${avgMood}/5` : '—' },
      { label: 'Timezone', value: 'America/Los_Angeles' }, // could fetch from settings if you surface it
    ],
    [journalEntries, streakDays, avgMood]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600 pb-20">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-1">Profile</h1>
            <p className="text-purple-100 text-sm">
              Manage your account and preferences
            </p>
          </div>
          <Button variant="ghost" size="icon" className="text-white/90">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </div>

        {/* Errors / Loading */}
        {errorMsg && (
          <div className="mb-4 text-sm text-red-100 bg-red-500/30 border border-red-300 rounded px-3 py-2">
            {errorMsg}
          </div>
        )}

        {/* Profile Card */}
        <Card className="mb-6 bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback className="bg-purple-100 text-purple-600 text-xl font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
            <CardTitle className="text-2xl text-gray-800">
              {userEmail || 'Signed in user'}
            </CardTitle>
            <p className="text-gray-600">Member since —</p>
            <div className="flex justify-center gap-2 mt-3">
              <Badge
                variant="secondary"
                className="bg-purple-100 text-purple-700"
              >
                Free
              </Badge>
              <Badge
                variant="outline"
                className="border-green-300 text-green-700"
              >
                {streakDays > 0
                  ? `${streakDays}-day streak`
                  : 'No current streak'}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {profileStats.map((stat, index) => (
            <Card
              key={index}
              className="bg-white/90 backdrop-blur-sm border-0 shadow-lg"
            >
              <CardContent className="text-center p-4">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Settings */}
        <Card className="mb-6 bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-800">
              <Settings className="h-5 w-5" />
              Settings & Preferences{' '}
              {loading && (
                <span className="text-xs text-gray-400 ml-2">Loading…</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Voice Notes Toggle -> settings.voice_enabled */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {voiceNotesEnabled ? (
                  <Mic className="h-5 w-5 text-purple-600" />
                ) : (
                  <MicOff className="h-5 w-5 text-gray-400" />
                )}
                <div>
                  <div className="font-medium text-gray-800">Voice Notes</div>
                  <div className="text-sm text-gray-600">
                    {voiceNotesEnabled
                      ? 'Voice recording enabled'
                      : 'Voice recording disabled'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {saving === 'voice' && (
                  <span className="text-xs text-gray-500">Saving…</span>
                )}
                <Switch
                  checked={voiceNotesEnabled}
                  onCheckedChange={onToggleVoice}
                  disabled={saving === 'voice'}
                />
              </div>
            </div>

            {/* Save Audio Toggle -> settings.store_audio (dependent on voice) */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <HardDrive
                  className={`h-5 w-5 ${
                    voiceNotesEnabled ? 'text-purple-600' : 'text-gray-400'
                  }`}
                />
                <div>
                  <div className="font-medium text-gray-800">Save Audio</div>
                  <div className="text-sm text-gray-600">
                    {storeAudioEnabled
                      ? 'Store voice recordings (opt-in)'
                      : 'Do not store audio'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {saving === 'store' && (
                  <span className="text-xs text-gray-500">Saving…</span>
                )}
                <Switch
                  checked={storeAudioEnabled}
                  onCheckedChange={onToggleStoreAudio}
                  disabled={saving === 'store' || !voiceNotesEnabled}
                />
              </div>
            </div>

            {/* Notifications Toggle -> settings.push_reminders */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-medium text-gray-800">Notifications</div>
                  <div className="text-sm text-gray-600">
                    Daily reminders and updates
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {saving === 'notif' && (
                  <span className="text-xs text-gray-500">Saving…</span>
                )}
                <Switch
                  checked={notificationsEnabled}
                  onCheckedChange={onToggleNotifications}
                  disabled={saving === 'notif'}
                />
              </div>
            </div>

            {/* Dark Mode Toggle (local-only here) */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Moon className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-medium text-gray-800">Dark Mode</div>
                  <div className="text-sm text-gray-600">
                    Switch to dark theme
                  </div>
                </div>
              </div>
              <Switch
                checked={darkModeEnabled}
                onCheckedChange={setDarkModeEnabled}
              />
            </div>
          </CardContent>
        </Card>

        {/* Account Section */}
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-800">
              <Shield className="h-5 w-5" />
              Account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-medium text-gray-800">
                    Personal Information
                  </div>
                  <div className="text-sm text-gray-600">
                    Update your profile details
                  </div>
                </div>
              </div>
              <div className="text-purple-600 text-sm font-medium">Edit</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-medium text-gray-800">
                    Privacy & Security
                  </div>
                  <div className="text-sm text-gray-600">
                    Manage your data and security
                  </div>
                </div>
              </div>
              <div className="text-purple-600 text-sm font-medium">Manage</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default Profile;
