import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Mic, Edit3, ArrowLeft } from 'lucide-react';
import { createEntry } from '@/features/journal/api';
import { createClient } from '@supabase/supabase-js';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

const NewEntry = () => {
  const [selectedMood, setSelectedMood] = useState<number>(0);
  const [moodValue, setMoodValue] = useState([5]); // default mid (1..10)
  const [entryText, setEntryText] = useState('');
  const [entryMode, setEntryMode] = useState<'select' | 'text'>('select');
  const [storeAudio, setStoreAudio] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const { toast } = useToast();
  const navigate = useNavigate();

  // ✅ make moods stateful (so we can append custom emojis)
  const [moods, setMoods] = useState([
    { emoji: '😢', label: 'Sad' },
    { emoji: '😰', label: 'Worried' },
    { emoji: '😐', label: 'Neutral' },
    { emoji: '😊', label: 'Happy' },
    { emoji: '😄', label: 'Very Happy' },
  ]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id;
      if (!userId) return;

      const { data: st } = await supabase
        .from('settings')
        .select('store_audio, voice_enabled')
        .eq('user_id', userId)
        .maybeSingle();

      if (st) {
        setStoreAudio(!!st.store_audio);
        setVoiceEnabled(st.voice_enabled ?? true);
      }
    })();
  }, []);

  // Add a custom emoji once, then select it
  const handleEmojiPicked = (e: any) => {
    const char = e?.native || '';
    if (!char) return;

    setMoods((prev) => {
      const existingIdx = prev.findIndex((m) => m.emoji === char);
      if (existingIdx !== -1) {
        setSelectedMood(existingIdx);
        return prev;
      }
      const next = [...prev, { emoji: char, label: 'Custom' }];
      setSelectedMood(next.length - 1);
      return next;
    });
    setShowEmojiPicker(false);
  };

  const handleMoodSelect = (index: number) => {
    setSelectedMood(index);
  };

  const moodScore1to10 = Math.min(10, Math.max(1, Math.round(moodValue[0])));
  // ✅ DB expects 1..5; compute once and reuse
  const moodScore1to5 = Math.min(
    5,
    Math.max(1, Math.round((moodValue[0] / 10) * 4) + 1)
  );

  const handleAddToJournal = async () => {
    if (entryMode === 'text' && !entryText.trim()) {
      toast({
        title: 'Please write something',
        description: 'Your journal entry cannot be empty.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await createEntry({
        mood_score: moodScore1to5,
        emoji: moods[selectedMood]?.emoji ?? null,
        text_note: entryText || null,
        tags: [],
      });

      toast({
        title: 'Entry added!',
        description: 'Your journal entry has been saved.',
      });
      navigate('/');
    } catch (err: any) {
      toast({
        title: 'Error adding entry',
        description: err.message ?? String(err),
        variant: 'destructive',
      });
    }
  };

  const handleCancel = () => navigate('/');

  const handleVoiceNote = async () => {
    if (!voiceEnabled) {
      toast({
        title: 'Voice notes are disabled',
        description: 'Enable voice notes in Settings to record.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // ✅ also save 1..5 for voice entries (schema check)
      await createEntry({
        mood_score: moodScore1to5,
        emoji: moods[selectedMood]?.emoji ?? '🎙️',
        text_note: null,
        tags: ['voice'],
      });
      navigate(`/voice/quick`);
    } catch (err: any) {
      toast({
        title: 'Error starting voice note',
        description: err.message ?? String(err),
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-background p-4">
        <div className="flex items-center gap-3 mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            className="h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-medium text-muted-foreground">Journal</h1>
        </div>
      </div>

      {/* Greeting Card */}
      <div className="px-4 mb-6">
        <div className="bg-gradient-to-br from-journal-primary to-journal-secondary rounded-2xl p-6 text-foreground relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 text-purple">
                Good Morning
              </h2>
              <p className="text-gray-60 text-lg">How are you feeling today?</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-300 to-orange-400 rounded-full flex items-center justify-center text-white font-medium">
                😊
              </div>
            </div>
          </div>
        </div>
      </div>

      {entryMode === 'select' && (
        <>
          {/* Mood Selection */}
          <div className="px-4 mb-6">
            <div className="flex justify-center gap-4 mb-4">
              {moods.map((mood, index) => (
                <button
                  key={`${mood.emoji}-${index}`}
                  onClick={() => handleMoodSelect(index)}
                  className={`w-12 h-12 rounded-full text-2xl transition-all duration-200 ${
                    selectedMood === index
                      ? 'bg-journal-accent/20 ring-2 ring-journal-accent scale-110'
                      : 'hover:bg-muted/50'
                  }`}
                  title={mood.label}
                >
                  {mood.emoji}
                </button>
              ))}

              {/* More emojis -> opens searchable picker */}
              <button
                onClick={() => setShowEmojiPicker(true)}
                className="w-12 h-12 rounded-full text-xl font-bold transition-all duration-200 hover:bg-muted/50"
                title="More emojis"
                aria-label="More emojis"
              >
                +
              </button>
            </div>

            {/* Mood Slider (1..10) */}
            <div className="mb-2">
              <Slider
                value={moodValue}
                onValueChange={setMoodValue}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
            </div>
            <p className="text-center text-muted-foreground text-sm">
              Current mood: {moodScore1to10}/10
            </p>
          </div>

          {voiceEnabled && (
            <div className="px-4 mb-4">
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-3 text-sm">
                {storeAudio
                  ? 'Voice notes will be stored securely in your account.'
                  : 'Voice notes will be deleted after transcription for your privacy.'}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="px-4 mb-8">
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 border-2"
                onClick={handleVoiceNote}
                disabled={!voiceEnabled}
              >
                <Mic className="h-6 w-6" />
                <span>Voice Note</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 border-2"
                onClick={() => setEntryMode('text')}
              >
                <Edit3 className="h-6 w-6" />
                <span>Text Entry</span>
              </Button>
            </div>
          </div>
        </>
      )}

      {entryMode === 'text' && (
        <div className="px-4">
          {/* Text Entry Section */}
          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-2 text-center">
              Text Entry
            </h3>
            <p className="text-muted-foreground text-center mb-4">
              What's on your mind?
            </p>
            <Textarea
              placeholder="Placeholder"
              value={entryText}
              onChange={(e) => setEntryText(e.target.value)}
              className="min-h-[120px] resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            <Button
              className="bg-journal-accent hover:bg-journal-accent/90 text-white"
              onClick={handleAddToJournal}
            >
              Add to Journal
            </Button>
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* ✅ Emoji picker overlay */}
      {showEmojiPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={() => setShowEmojiPicker(false)}
        >
          <div
            className="bg-white rounded-2xl p-2 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Picker
              data={data}
              onEmojiSelect={handleEmojiPicked}
              theme="light"
              previewPosition="none"
              navPosition="bottom"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default NewEntry;
