interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "agent" | "admin";
  phone?: string;
  avatar?: string;
  createdAt?: string;
}

interface ProfileResponse {
  success: boolean;
  data: {
    user: User;
  };
  message?: string;
}

interface UpdateProfileData {
  name: string;
  phone?: string;
}

interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}

class AuthService {
  private baseURL = 'http://localhost:5000/api/auth';

  private getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  async getProfile(): Promise<User> {
    try {
      const response = await fetch(`${this.baseURL}/profile`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token is invalid, clear local storage
          localStorage.removeItem('authToken');
          localStorage.removeItem('userData');
          throw new Error('Authentication expired. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ProfileResponse = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch profile');
      }

      return data.data.user;
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw error;
    }
  }

  async updateProfile(profileData: UpdateProfileData): Promise<User> {
    try {
      const response = await fetch(`${this.baseURL}/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(profileData)
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('userData');
          throw new Error('Authentication expired. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: UpdateProfileResponse = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to update profile');
      }

      return data.data.user;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/logout`, {
        method: 'POST',
        headers: this.getAuthHeaders()
      });

      // Even if the request fails, we should clear local storage
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');

      if (!response.ok) {
        console.warn('Logout request failed, but local storage cleared');
        return;
      }

      const data = await response.json();
      console.log('Logout successful:', data.message);
    } catch (error) {
      console.error('Error during logout:', error);
      // Still clear local storage even if request fails
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
    }
  }
}

export const authService = new AuthService();
export type { User, UpdateProfileData };