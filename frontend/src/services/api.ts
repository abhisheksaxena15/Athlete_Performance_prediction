const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Helper to get auth token from localStorage
function getAuthToken(): string | null {
  return localStorage.getItem('authToken');
}

// Helper to set auth token
export function setAuthToken(token: string): void {
  localStorage.setItem('authToken', token);
}

// Helper to remove auth token
export function removeAuthToken(): void {
  localStorage.removeItem('authToken');
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  
  // Public endpoints that do not require auth
  const isPublicEndpoint =
    endpoint.startsWith('/auth/') ||
    endpoint.startsWith('/diets/') ||
    endpoint.startsWith('/plans/') ||
    endpoint.startsWith('/injury/') ||
    endpoint === '/health';

  // Proactively block protected requests without a token to avoid backend 401 "No token provided"
  if (!isPublicEndpoint && !token) {
    throw new Error('Authentication required. Please sign in to continue.');
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      // Try to parse error payload
      const payload = await response.json().catch(() => ({ error: 'Request failed' }));

      // Handle unauthorized responses consistently
      if (response.status === 401) {
        // If token is invalid/expired or missing, clear it and hint the UI to redirect
        removeAuthToken();
        throw new Error(payload.error || 'Authentication required. Please sign in again.');
      }

      throw new Error(payload.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    // Handle network errors (backend not running, CORS, etc.)
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        `Cannot connect to backend server. Please ensure the backend is running on ${API_BASE_URL.replace('/api', '')}`
      );
    }
    // Re-throw other errors
    throw error;
  }
}

// Auth API
export const authAPI = {
  register: async (data: {
    name: string;
    email?: string;
    phone?: string;
    password?: string;
    authProvider: 'email' | 'phone' | 'google';
  }) => {
    const response = await apiRequest<{
      message: string;
      user: any;
      token: string;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  login: async (data: {
    email?: string;
    phone?: string;
    password: string;
  }) => {
    const response = await apiRequest<{
      message: string;
      user: any;
      token: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  logout: () => {
    removeAuthToken();
  },
};


// Diet Plan API
export const dietPlanAPI = {
  generate: async (payload: {
    goal: string;
    diet_type: string; // e.g., Balanced, Vegetarian
    meals_per_day: number;
    calories?: number;
    restrictions?: string; // allergies or avoid list
    preferences?: string; // likes/dislikes or cuisine
  }) => {
    return apiRequest<{ plan: string }>(`/diets/generate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

// Profile API
export const profileAPI = {
  getProfile: async () => {
    return apiRequest<{
      user: any;
      profile: any;
    }>('/profile/me');
  },

  updateProfile: async (data: any) => {
    return apiRequest<{
      message: string;
      profile: any;
    }>('/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteAccount: async () => {
    return apiRequest<{
      message: string;
    }>('/profile/me', {
      method: 'DELETE',
    });
  },
};

// Workout API
export const workoutAPI = {
  createWorkout: async (data: any) => {
    return apiRequest<{
      message: string;
      workout: any;
    }>('/workouts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getWorkouts: async (limit?: number, offset?: number) => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    const query = params.toString();
    return apiRequest<{
      workouts: any[];
      count: number;
    }>(`/workouts${query ? `?${query}` : ''}`);
  },

  getWorkout: async (id: string) => {
    return apiRequest<{
      workout: any;
    }>(`/workouts/${id}`);
  },

  updateWorkout: async (id: string, data: any) => {
    return apiRequest<{
      message: string;
      workout: any;
    }>(`/workouts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteWorkout: async (id: string) => {
    return apiRequest<{
      message: string;
    }>(`/workouts/${id}`, {
      method: 'DELETE',
    });
  },
};

// Sleep API
export const sleepAPI = {
  createSleepLog: async (data: any) => {
    return apiRequest<{
      message: string;
      sleepLog: any;
    }>('/sleep', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getSleepLogs: async (limit?: number, offset?: number) => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    const query = params.toString();
    return apiRequest<{
      sleepLogs: any[];
      count: number;
    }>(`/sleep${query ? `?${query}` : ''}`);
  },

  getSleepLog: async (id: string) => {
    return apiRequest<{
      sleepLog: any;
    }>(`/sleep/${id}`);
  },

  updateSleepLog: async (id: string, data: any) => {
    return apiRequest<{
      message: string;
      sleepLog: any;
    }>(`/sleep/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteSleepLog: async (id: string) => {
    return apiRequest<{
      message: string;
    }>(`/sleep/${id}`, {
      method: 'DELETE',
    });
  },
};

// Performance API
export const performanceAPI = {
  getAnalysis: async (sportType: 'running' | 'cycling' | 'weightlifting', timeRange: 'week' | 'month' | 'quarter' | 'year' = 'month') => {
    return apiRequest<{
      metrics: any;
      trends: any[];
      comparisons: any[];
      predictions: any[];
      period: {
        start: string;
        end: string;
        range: string;
      };
    }>(`/performance/analysis?sportType=${sportType}&timeRange=${timeRange}`);
  },

  getTrends: async (sportType: 'running' | 'cycling' | 'weightlifting', timeRange: 'week' | 'month' | 'quarter' | 'year' = 'month') => {
    return apiRequest<{
      trends: any[];
    }>(`/performance/trends?sportType=${sportType}&timeRange=${timeRange}`);
  },
};



// Training Plan API
export const trainingPlanAPI = {
  generate: async (payload: {
    goal: string;
    activity_type: string;
    fitness_level: 'Beginner' | 'Intermediate' | 'Advanced' | string;
    training_experience?: string;
    training_days: number;
    session_duration: number;
    program_duration: number;
    equipment?: string;
    limitations?: string;
    training_style?: string;
  }) => {
    return apiRequest<{
      plan: string;
      source?: 'openai' | 'fallback';
      category?: string;
    }>(`/plans/generate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

