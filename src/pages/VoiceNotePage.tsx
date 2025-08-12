// src/pages/VoiceNotePage.tsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { VoiceRecorderWeb } from '@/components/VoiceRecorderWeb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

export default function VoiceNotePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [note, setNote] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from('entry')
        .select('text_note')
        .eq('id', id)
        .maybeSingle();
      if (!error && data) setNote(data.text_note ?? '');
      setLoading(false);
    })();
  }, [id]);

  const appendViaRpc = async (transcript: string) => {
    if (!id || !transcript?.trim()) return;
    const { data, error } = await supabase.rpc('append_transcript', {
      p_entry_id: id,
      p_text: transcript,
    });
    if (error) {
      toast({
        title: 'Failed to save transcript',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }
    setNote(data ?? '');
    toast({
      title: 'Transcript added',
      description: 'Your voice note was transcribed and appended.',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
          ← Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Add Voice Note</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Record a short note. We’ll transcribe it and append to this
              entry’s text.
            </p>

            {/* Record → upload → transcribe → append via RPC */}
            {id && (
              <VoiceRecorderWeb
                entryId={id}
                onDone={({ transcription }) => appendViaRpc(transcription)}
              />
            )}

            {loading ? (
              <p className="text-sm text-muted-foreground">
                Loading current text…
              </p>
            ) : (
              <div className="rounded-md border p-3 bg-muted/30">
                <div className="text-xs text-muted-foreground mb-1">
                  Current text
                </div>
                <pre className="whitespace-pre-wrap text-sm">{note || '—'}</pre>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
