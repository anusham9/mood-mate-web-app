import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

export const StorageTest: React.FC = () => {
  const [status, setStatus] = useState<string>('Running test...');
  const [listData, setListData] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        // 1) Get current user
        const { data: auth, error: authErr } = await supabase.auth.getUser();
        if (authErr) throw authErr;
        const uid = auth.user?.id;
        if (!uid) throw new Error('No signed-in user');

        console.log('User ID:', uid);

        // 2) Build storage key
        const storageKey = `u_${uid}/test/ping.txt`;

        // 3) Upload test file
        const { error: upErr } = await supabase.storage
          .from('voice')
          .upload(storageKey, new Blob(['pong'], { type: 'text/plain' }), {
            upsert: true,
          });
        if (upErr) throw upErr;
        console.log('Upload successful:', storageKey);

        // 4) List files in the folder
        const { data: list, error: listErr } = await supabase.storage
          .from('voice')
          .list(`u_${uid}/test`);
        if (listErr) throw listErr;

        console.log('List result:', list);
        setListData(list ?? []);
        setStatus('✅ Test successful — see console for details.');
      } catch (err: any) {
        console.error(err);
        setStatus(`❌ Test failed: ${err.message ?? String(err)}`);
      }
    })();
  }, []);

  return (
    <div
      style={{ padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}
    >
      <h2>Storage Sanity Check</h2>
      <p>{status}</p>
      {listData.length > 0 && (
        <div>
          <h4>Files in test folder:</h4>
          <ul>
            {listData.map((item) => (
              <li key={item.name}>
                {item.name} — {item.metadata?.size ?? 0} bytes
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
