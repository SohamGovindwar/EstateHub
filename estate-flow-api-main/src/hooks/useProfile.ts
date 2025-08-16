import { useState, useEffect } from 'react';
import { authService, type User } from '@/services/authService';
import { useAuth } from '@/contexts/AuthContext';

interface UseProfileResult {
  profile: User | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  clearError: () => void;
}

export const useProfile = (): UseProfileResult => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    if (!user || user.id === 'admin') {
      setProfile(null);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const profileData = await authService.getProfile();
      setProfile(profileData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch profile';
      setError(errorMessage);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
    clearError
  };
};