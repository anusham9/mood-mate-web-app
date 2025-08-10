import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { BottomNavigation } from '@/components/BottomNavigation';
import { Bell, User, Settings, Shield, Moon, Mic, MicOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [voiceNotesEnabled, setVoiceNotesEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const navigate = useNavigate();

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'journal') {
      navigate('/journal');
    } else if (tab === 'profile') {
      navigate('/profile');
    } else if (tab === 'trends') {
      navigate('/trends');
    } else if (tab === 'home') {
      navigate('/');
    } else {
      toast({
        title: `${tab.charAt(0).toUpperCase() + tab.slice(1)} section`,
        description: 'This feature is coming soon!',
      });
    }
  };

  const profileStats = [
    { label: 'Journal Entries', value: '42' },
    { label: 'Current Streak', value: '7 days' },
    { label: 'Total Moods', value: '156' },
    { label: 'Average Rating', value: '7.2/10' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600 pb-20">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Profile</h1>
          <p className="text-purple-100 text-lg">
            Manage your account and preferences
          </p>
        </div>

        {/* Profile Card */}
        <Card className="mb-6 bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback className="bg-purple-100 text-purple-600 text-xl font-semibold">
                  JD
                </AvatarFallback>
              </Avatar>
            </div>
            <CardTitle className="text-2xl text-gray-800">Jane Doe</CardTitle>
            <p className="text-gray-600">jane.doe@example.com</p>
            <div className="flex justify-center gap-2 mt-3">
              <Badge
                variant="secondary"
                className="bg-purple-100 text-purple-700"
              >
                Premium Member
              </Badge>
              <Badge
                variant="outline"
                className="border-green-300 text-green-700"
              >
                7-day streak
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
              Settings & Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Voice Notes Toggle */}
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
              <Switch
                checked={voiceNotesEnabled}
                onCheckedChange={setVoiceNotesEnabled}
              />
            </div>

            {/* Notifications Toggle */}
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
              <Switch
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </div>

            {/* Dark Mode Toggle */}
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
