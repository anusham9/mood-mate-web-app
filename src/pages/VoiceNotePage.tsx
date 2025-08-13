import React, { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { createEntry } from '@/features/journal/api';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

const LOCAL_STT =
  import.meta.env.VITE_LOCAL_TRANSCRIBE_URL ||
  'http://127.0.0.1:8000/transcribe';

export default function VoiceNoteQuickCapture() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const [isRec, setIsRec] = useState(false);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState('Record');
  const [transcript, setTranscript] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [storeAudio, setStoreAudio] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id;
      if (!userId) return;

      const { data: st } = await supabase
        .from('settings')
        .select('voice_enabled, store_audio')
        .eq('user_id', userId)
        .maybeSingle();
      if (st) {
        setVoiceEnabled(st.voice_enabled ?? true);
        setStoreAudio(!!st.store_audio);
      }
    })();
  }, []);

  const start = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('getUserMedia not supported in this browser.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const mr = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mr;

      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstart = () => {
        setIsRec(true);
        setLabel('Recording… Click to stop');
      };
      mr.onstop = async () => {
        setIsRec(false);
        setLabel('Processing…');
        setBusy(true);
        try {
          const blob = new Blob(chunksRef.current, {
            type: mr.mimeType || 'audio/webm',
          });
          await processVoice(blob);
          setLabel('Done');
        } catch (e: any) {
          console.error(e);
          setLabel(`Error: ${e?.message ?? e}`);
          toast({
            title: 'Transcription failed',
            description: String(e),
            variant: 'destructive',
          });
        } finally {
          setBusy(false);
          // stop tracks
          stream.getTracks().forEach((t) => t.stop());
        }
      };

      mr.start();
    } catch (e: any) {
      toast({
        title: 'Microphone error',
        description: String(e),
        variant: 'destructive',
      });
    }
  };

  const stop = () => mediaRecorderRef.current?.stop();

  const processVoice = async (blob: Blob) => {
    // Who’s the user?
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) throw new Error('Not signed in');

    // 1) Send to local MLX server
    const webmFile = new File([blob], `voice-note.webm`, {
      type: 'audio/webm',
    });
    const form = new FormData();
    form.append('file', webmFile);

    const resp = await fetch(LOCAL_STT, { method: 'POST', body: form });
    if (!resp.ok) {
      const msg = await resp.text();
      throw new Error(`Local transcription failed: ${msg}`);
    }
    const { text = '' } = await resp.json();
    setTranscript(text ?? '');

    // 2) Create the entry with transcript text
    // pick a default mood (1..10). Change to your UI input if you want.
    const defaultMood = 6;
    const newEntry = await createEntry({
      mood_score: defaultMood,
      emoji: '🎙️',
      text_note: text ?? '',
      tags: ['voice'],
    });

    // 3) If the user opted to store audio: upload + link voice_asset
    if (storeAudio) {
      const storageKey = `u_${userId}/entries/${newEntry.id}.webm`;
      const { error: upErr } = await supabase.storage
        .from('voice')
        .upload(storageKey, webmFile, {
          contentType: webmFile.type,
          upsert: true,
        });
      if (upErr) throw upErr;

      // avoid duplicates from retries
      const { error: vaErr } = await supabase.from('voice_asset').upsert(
        {
          user_id: userId,
          entry_id: newEntry.id,
          storage_key: storageKey,
          is_deleted: false,
        },
        { onConflict: 'entry_id' }
      );
      if (vaErr) throw vaErr;
    }

    toast({
      title: 'Entry saved',
      description: 'Transcript added to your journal.',
    });
    // Navigate wherever you want (journal list / entry detail)
    navigate('/journal');
  };

  console.log('voiceEnabled', voiceEnabled);

  if (!voiceEnabled) {
    return (
      <div className="p-4">
        <p className="text-sm text-muted-foreground">
          Voice notes are disabled in Settings. Enable them to record.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Quick Voice Note</h1>

      <Button
        onClick={isRec ? stop : start}
        disabled={busy}
        className={`${busy ? 'opacity-60 cursor-not-allowed' : ''}`}
      >
        {busy ? 'Processing…' : isRec ? 'Stop' : 'Record'}
      </Button>

      {transcript && (
        <div className="mt-6 p-4 rounded border bg-card">
          <h3 className="font-medium mb-2">Transcript preview</h3>
          <p className="whitespace-pre-wrap text-sm text-foreground/90">
            {transcript}
          </p>
        </div>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Processed locally via MLX Whisper. Audio is{' '}
        {storeAudio ? 'stored in your account.' : 'not uploaded.'}
      </p>
    </div>
  );
}
