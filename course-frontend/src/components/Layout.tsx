// Fixed Layout.tsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  User, 
  LogOut, 
  Home, 
  Users,
  Settings,
  CreditCard,
  FileText,
  Menu,
  X
} from 'lucide-react';
import { UserProfile } from '@/types';
import { ApiService } from '@/services/api.service';
import { toast } from 'sonner';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // State to hold the full user profile fetched from the API
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  useEffect(() => {
    // Fetch the user's full profile when the component mounts or the user changes
    const fetchUserProfile = async () => {
      if (user) {
        setIsLoadingProfile(true);
        try {
          // CRITICAL FIX: Handle the wrapped response structure
          const response = await ApiService.getCurrentUserProfile();
          
          // The API returns { userProfile: UserProfile }, not just UserProfile
          if (response.userProfile) {
            setProfile(response.userProfile);
          } else {
            console.error('Invalid profile response structure:', response);
            throw new Error('Invalid profile response');
          }
        } catch (error: any) {
          console.error('Failed to load user profile:', error);
          toast.error("Failed to load user profile. Please log in again.");
          
          // Only logout if it's an authentication error
          if (error?.message?.includes('401') || error?.message?.includes('unauthorized')) {
            logout();
          }
        } finally {
          setIsLoadingProfile(false);
        }
      }
    };

    fetchUserProfile();
  }, [user, logout]);

  // Early return for unauthenticated users
  if (!user) {
    navigate('/login');
    return null;
  }

  const isActive = (path: string) => location.pathname === path;

  const studentNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/courses', label: 'Courses', icon: BookOpen }
  ];

  const adminNavItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: Home },
    { path: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
    { path: '/admin/students', label: 'Students', icon: Users },
    { path: '/admin/payments', label: 'Payments', icon: CreditCard },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
    { path: '/admin/portal', label: 'Portal Content', icon: FileText }
  ];

  const navItems = user.role === 'ADMIN' ? adminNavItems : studentNavItems;

  const closeSidebar = () => setSidebarOpen(false);

  // Safe function to get display name
  const getDisplayName = () => {
    if (profile?.firstName) {
      return profile.firstName;
    }
    if (user?.username) {
      return user.username;
    }
    return 'User';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white shadow-lg border-r
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="p-4 lg:p-6 border-b">
          <div className="flex items-center justify-between">
            <Link 
              to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} 
              className="flex items-center space-x-2" 
              onClick={closeSidebar}
            >
              <BookOpen className="h-6 lg:h-8 w-6 lg:w-8 text-blue-600" />
              <span className="font-bold text-lg lg:text-xl text-gray-900">
                Departmental Portal
              </span>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={closeSidebar}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-4 pb-20">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Profile and Logout - Fixed positioning */}
        <div className="absolute bottom-0 left-0 w-full p-4 border-t bg-white">
          <Link
            to="/profile"
            onClick={closeSidebar}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors mb-2 ${
              isActive('/profile')
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <User className="h-5 w-5 flex-shrink-0" />
            <span>Profile</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900 hidden sm:block">
              {user.role === 'ADMIN' ? 'Admin Portal' : 'Student Portal'}
            </h1>
          </div>
          
          <div className="flex items-center space-x-2 lg:space-x-4">
            <div className="hidden sm:block text-right">
              <span className="text-sm text-gray-600">
                Welcome, {getDisplayName()}
              </span>
              {user.role === 'ADMIN' && (
                <span className="block text-xs text-blue-600">(Admin)</span>
              )}
              {isLoadingProfile && (
                <span className="block text-xs text-gray-400">Loading profile...</span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4 mr-0 lg:mr-2" />
              <span className="hidden lg:inline">Logout</span>
            </Button>
          </div>
        </header>
        
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};