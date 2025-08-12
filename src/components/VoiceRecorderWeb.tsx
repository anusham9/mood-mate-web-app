// components/VoiceRecorderWeb.tsx
import React, { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

type Props = {
  entryId: string; // link the recording to an existing entry
  onDone?: (args: { voiceAssetId: string; transcription: string }) => void;
};

export const VoiceRecorderWeb: React.FC<Props> = ({ entryId, onDone }) => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [isRec, setIsRec] = useState(false);
  const [label, setLabel] = useState('Record');
  const [voiceEnabled, setVoiceEnabled] = useState(true); // read from settings

  // Load user + settings.voice_enabled
  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id;
      if (!userId) return;
      const { data: st } = await supabase
        .from('settings')
        .select('voice_enabled')
        .eq('user_id', userId)
        .maybeSingle();
      if (st) setVoiceEnabled(!!st.voice_enabled);
    })();
  }, []);

  const start = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('getUserMedia not supported in this browser.');
      }
      // Ask for mic
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Prefer webm/opus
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
        setLabel('Uploading…');
        try {
          // Combine chunks into one Blob
          const blob = new Blob(chunksRef.current, {
            type: mr.mimeType || 'audio/webm',
          });
          await uploadAndTranscribe(blob);
          setLabel('Saved');
        } catch (e: any) {
          setLabel(`Error: ${e?.message ?? e}`);
        } finally {
          // stop tracks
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

  const uploadAndTranscribe = async (blob: Blob) => {
    // 1) Who’s the user?
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) throw new Error('Not signed in');

    // 2) Storage key under u_{uid}/...
    const storageKey = `u_${userId}/entries/${entryId}.webm`;

    // 3) Upload
    const file = new File([blob], `entry-${entryId}.webm`, {
      type: 'audio/webm',
    });
    const { error: upErr } = await supabase.storage
      .from('voice')
      .upload(storageKey, file, { contentType: file.type, upsert: true });
    if (upErr) throw upErr;

    // 4) Create/Upsert voice_asset (link audio -> entry)
    const { data: va, error: vaErr } = await supabase
      .from('voice_asset')
      .upsert({
        user_id: userId,
        entry_id: entryId,
        storage_key: storageKey,
        is_deleted: false,
      })
      .select('id')
      .single();
    if (vaErr) throw vaErr;

    // 5) Transcribe (Edge Function handles store/delete)
    const { data: trData, error: trErr } = await supabase.functions.invoke(
      'transcribe-web',
      { body: { voice_asset_id: va.id } }
    );
    if (trErr) throw trErr;

    // OPTIONAL: append transcript to entry server-side via RPC (safer)
    // await supabase.rpc('append_transcript', { p_entry_id: entryId, p_text: trData?.text ?? '' });

    // 6) Notify parent
    onDone?.({ voiceAssetId: va.id, transcription: trData?.text ?? '' });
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
      className={`px-4 py-2 rounded text-white ${
        isRec ? 'bg-red-500' : 'bg-purple-600 hover:bg-purple-700'
      }`}
    >
      {label}
    </button>
  );
};
