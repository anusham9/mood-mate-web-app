// components/VoiceRecorderWeb.tsx
import React, { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

type Props = {
  entryId: string; // link the recording to an existing entry
  onDone?: (args: {
    voiceAssetId: string | null;
    transcription: string;
  }) => void;
};

export const VoiceRecorderWeb: React.FC<Props> = ({ entryId, onDone }) => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [isRec, setIsRec] = useState(false);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState('Record');

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [storeAudio, setStoreAudio] = useState(false);

  // Local STT URL (FastAPI + mlx-whisper). You can set this in .env:
  // VITE_LOCAL_TRANSCRIBE_URL=http://127.0.0.1:8000/transcribe
  const LOCAL_STT =
    import.meta.env.VITE_LOCAL_TRANSCRIBE_URL ||
    'http://127.0.0.1:8000/transcribe';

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
          await uploadAndTranscribe(blob, stream);
          setLabel('Saved');
        } catch (e: any) {
          setLabel(`Error: ${e?.message ?? e}`);
        } finally {
          setBusy(false);
          // Always stop tracks
          stream.getTracks().forEach((t) => t.stop());
        }
      };

      mr.start();
    } catch (e: any) {
      setLabel(`Error: ${e?.message ?? e}`);
    }
  };

  const stop = () => {
    mediaRecorderRef.current?.stop();
  };

  const uploadAndTranscribe = async (blob: Blob, stream: MediaStream) => {
    // 1) Who’s the user?
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) throw new Error('Not signed in');

    // 2) Send to local MLX server for transcription
    const form = new FormData();
    const webmFile = new File([blob], `entry-${entryId}.webm`, {
      type: 'audio/webm',
    });
    form.append('file', webmFile);

    const resp = await fetch(LOCAL_STT, { method: 'POST', body: form });
    if (!resp.ok) {
      const msg = await resp.text();
      throw new Error(`Local transcription failed: ${msg}`);
    }
    const { text = '' } = await resp.json();

    // 3) Append transcript to the same entry (server-side RPC: safe + atomic)
    await supabase.rpc('append_transcript', {
      p_entry_id: entryId,
      p_text: text ?? '',
    });

    // 4) (Optional) If the user opted to keep audio, upload + link voice_asset
    let voiceAssetId: string | null = null;
    if (storeAudio) {
      const storageKey = `u_${userId}/entries/${entryId}.webm`;

      const { error: upErr } = await supabase.storage
        .from('voice')
        .upload(storageKey, webmFile, {
          contentType: webmFile.type,
          upsert: true,
        });
      if (upErr) throw upErr;

      // Upsert on entry_id to avoid duplicates from retries
      const { data: va, error: vaErr } = await supabase
        .from('voice_asset')
        .upsert(
          {
            user_id: userId,
            entry_id: entryId,
            storage_key: storageKey,
            is_deleted: false,
          },
          { onConflict: 'entry_id' }
        )
        .select('id')
        .single();

      if (vaErr) throw vaErr;
      voiceAssetId = va?.id ?? null;
    }

    // 5) Notify parent (if needed in your UI)
    onDone?.({ voiceAssetId, transcription: text ?? '' });
  };

  if (!voiceEnabled) {
    return (
      <button disabled className="px-4 py-2 rounded bg-gray-200 text-gray-500">
        Voice disabled in Settings
      </button>
    );
  }

  return (
    <button
      onClick={isRec ? stop : start}
      disabled={busy}
      className={`px-4 py-2 rounded text-white ${
        busy
          ? 'bg-gray-400 cursor-not-allowed'
          : isRec
          ? 'bg-red-500'
          : 'bg-purple-600 hover:bg-purple-700'
      }`}
      title={busy ? 'Processing…' : isRec ? 'Click to stop' : 'Click to record'}
    >
      {busy ? 'Processing…' : label}
    </button>
  );
};
