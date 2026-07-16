// ═══════════════════════════════════════════════════
// Mission100 — API Client for Doctor Portal
// ═══════════════════════════════════════════════════

const API_BASE = '/api';

interface ApiOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;
    const token = this.getToken();

    const config: RequestInit = {
      method,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, config);

    if (!response.ok && response.status !== 304) {
      console.warn(`[api] ${options.method || 'GET'} ${endpoint} → ${response.status} ${response.statusText}`);
    }

    if (response.status === 401) {
      console.error('[api] 401 received — clearing auth and redirecting to /login');
      let data: any = {};
      try {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        // Ignored
      }
      if (data.code === 'TOKEN_EXPIRED') {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          return this.request(endpoint, options);
        }
      }
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      throw new Error('Authentication required');
    }

    let data: any;
    const text = await response.text();
    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}...`);
    }

    if (!response.ok) {
      const err: any = new Error(data.error || data.message || `API Error: ${response.status} ${response.statusText}`);
      if (data.details) {
        err.details = data.details;
      }
      throw err;
    }

    return data;
  }

  private async refreshToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return false;

    try {
      const response = await fetch(`${API_BASE}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const text = await response.text();
        const data = text ? JSON.parse(text) : null;
        if (data && data.data) {
          localStorage.setItem('accessToken', data.data.accessToken);
          localStorage.setItem('refreshToken', data.data.refreshToken);
          return true;
        }
      }
    } catch {
      // Refresh failed
    }
    return false;
  }

  login(email: string, password: string) {
    return this.request<any>('/auth/login', { method: 'POST', body: { email, password } });
  }

  register(data: any) {
    return this.request<any>('/auth/register', { method: 'POST', body: data });
  }

  getMe() {
    return this.request<any>('/auth/me');
  }

  logout() {
    return this.request<any>('/auth/logout', { method: 'POST' });
  }

  getDoctorDashboard() {
    return this.request<any>('/doctors/me/dashboard');
  }

  getMyPatients() {
    return this.request<any>('/doctors/me/patients');
  }

  getMySchedules() {
    return this.request<any>('/doctors/me/schedules');
  }

  getMyDoctorProfile() {
    return this.request<any>('/doctors/me/profile');
  }

  getMyConsultations() {
    return this.request<any>('/doctors/me/consultations');
  }

  updateDoctorProfile(data: any) {
    return this.request<any>('/doctors/profile', { method: 'PUT', body: data });
  }

  addSchedule(data: any) {
    return this.request<any>('/doctors/schedule', { method: 'POST', body: data });
  }

  deleteSchedule(id: string) {
    return this.request<any>(`/doctors/schedule/${id}`, { method: 'DELETE' });
  }

  createPrescription(data: any) {
    return this.request<any>('/prescriptions', { method: 'POST', body: data });
  }

  startConsultation(id: string) {
    return this.request<any>(`/consultations/${id}/start`, { method: 'POST' });
  }

  endConsultation(id: string) {
    return this.request<any>(`/consultations/${id}/end`, { method: 'POST' });
  }

  getAppointments(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/appointments?${query}`);
  }

  getPrescriptions() {
    return this.request<any>('/prescriptions/my-prescriptions');
  }

  createZoomMeeting(data: { appointmentId: string; doctorId: string; patientId: string; topic?: string; duration?: number; startTime?: string }) {
    return this.request<any>('/zoom/meetings', { method: 'POST', body: data });
  }

  joinZoomMeeting(appointmentId: string) {
    return this.request<any>(`/zoom/meetings/${appointmentId}/join`);
  }

  startZoomMeeting(appointmentId: string) {
    return this.request<any>(`/zoom/meetings/${appointmentId}/start`, { method: 'POST' });
  }

  endZoomMeeting(appointmentId: string) {
    return this.request<any>(`/zoom/meetings/${appointmentId}/end`, { method: 'POST' });
  }
}

export const api = new ApiClient();
export default api;
