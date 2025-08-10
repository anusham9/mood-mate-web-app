// src/features/auth/DevLogin.tsx
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function DevLogin() {
  const [email, setEmail] = useState('');

  async function sendLink() {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: 'http://localhost:8080' },
    });
    if (error) alert(error.message);
    else alert('Check your email for the magic link!');
  }

  return (
    <div style={{ padding: 16 }}>
      <input
        placeholder="you@domain.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button onClick={sendLink}>Send magic link</button>
    </div>
  );
}
