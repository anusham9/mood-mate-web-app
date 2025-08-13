import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Journal from './pages/JournalPage';
import NewEntry from './pages/NewEntry';
import Trends from './pages/Trends';
import MoodChart from './pages/MoodChart';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import DevLogin from './features/auth/DevLogin';
import { AuthProvider } from './features/auth/AuthProvider';
import VoiceNoteQuickCapture from './pages/VoiceNotePage';
import DebugPage from '@/pages/DebugPage';

const queryClient = new QueryClient();

const App = () => (
  <AuthProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<DevLogin />} />
            <Route path="/" element={<Home />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/new-entry" element={<NewEntry />} />
            <Route path="/trends" element={<Trends />} />
            <Route path="/mood-chart" element={<MoodChart />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/voice/quick" element={<VoiceNoteQuickCapture />} />
            <Route path="/debug" element={<DebugPage />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </AuthProvider>
);

export default App;
