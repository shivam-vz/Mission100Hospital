// ═══════════════════════════════════════════════════
// Mission100 — API Client
// ═══════════════════════════════════════════════════

const getApiBase = () => {
  if (typeof window !== 'undefined') {
    // Production: Admin panel on Render, API on Hostinger
    if (window.location.hostname.includes('onrender.com')) {
      return 'https://ivory-mongoose-548300.hostingersite.com/api';
    }
  }
  return (import.meta as any).env?.VITE_API_URL || '/api';
};

const API_BASE = getApiBase();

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

    // DEBUG: Trace all non-2xx responses
    if (!response.ok && response.status !== 304) {
      console.warn(`[api] ${options.method || 'GET'} ${endpoint} → ${response.status} ${response.statusText}`);
    }

    // Handle token expiry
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
      // Clear auth and redirect to login
      console.error('[api] Hard redirect triggered — pathname:', window.location.pathname);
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

  // Auth — Email/Password
  login(email: string, password: string) {
    return this.request<any>('/auth/login', { method: 'POST', body: { email, password } });
  }

  register(data: any) {
    return this.request<any>('/auth/register', { method: 'POST', body: data });
  }

  // Auth — Google
  googleLogin(credential: string) {
    return this.request<any>('/auth/google', { method: 'POST', body: { credential } });
  }

  // Auth — Phone OTP
  requestOTP(phone: string) {
    return this.request<any>('/auth/otp/request', { method: 'POST', body: { phone } });
  }

  verifyOTP(phone: string, otp: string) {
    return this.request<any>('/auth/otp/verify', { method: 'POST', body: { phone, otp } });
  }

  // Auth — Email Verification (public, post-registration)
  sendEmailOTP(email: string) {
    return this.request<any>('/auth/send-email-otp', { method: 'POST', body: { email } });
  }

  verifyEmail(email: string, otp: string) {
    return this.request<any>('/auth/verify-email', { method: 'POST', body: { email, otp } });
  }

  getMe() {
    return this.request<any>('/auth/me');
  }

  logout() {
    return this.request<any>('/auth/logout', { method: 'POST' });
  }

  // Auth — Password Reset
  forgotPassword(email: string) {
    return this.request<any>('/auth/forgot-password', { method: 'POST', body: { email } });
  }

  resetPassword(email: string, otp: string, newPassword: string) {
    return this.request<any>('/auth/reset-password', { method: 'POST', body: { email, otp, newPassword } });
  }

  // Users
  getProfile() {
    return this.request<any>('/users/profile');
  }

  updateProfile(data: any) {
    return this.request<any>('/users/profile', { method: 'PUT', body: data });
  }

  getDashboard() {
    return this.request<any>('/users/dashboard');
  }

  getMedicalHistory() {
    return this.request<any>('/users/medical-history');
  }

  addMedicalHistory(data: any) {
    return this.request<any>('/users/medical-history', { method: 'POST', body: data });
  }

  getAllergies() {
    return this.request<any>('/users/allergies');
  }

  getMedications() {
    return this.request<any>('/users/medications');
  }

  // Doctors
  searchDoctors(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/doctors/search?${query}`);
  }

  getDoctorById(id: string) {
    return this.request<any>(`/doctors/${id}`);
  }

  generateDoctorShareToken() {
    return this.request<any>('/doctors/me/share', { method: 'POST' });
  }

  generateDoctorShareTokenById(doctorId: string) {
    return this.request<any>(`/doctors/${doctorId}/share`, { method: 'POST' });
  }

  getDoctorByShareToken(token: string) {
    return this.request<any>(`/doctors/shared/${token}`);
  }

  getAvailableSlots(doctorId: string, date: string) {
    return this.request<any>(`/doctors/${doctorId}/slots?date=${date}`);
  }

  getSpecializations() {
    return this.request<any>('/doctors/specializations');
  }

  // Doctor Panel (authenticated doctor endpoints)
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

  updateSchedule(id: string, data: any) {
    return this.request<any>(`/doctors/schedule/${id}`, { method: 'PUT', body: data });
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

  // Appointments
  bookAppointment(data: any) {
    return this.request<any>('/appointments', { method: 'POST', body: data });
  }

  getAppointments(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/appointments?${query}`);
  }

  getAppointmentById(id: string) {
    return this.request<any>(`/appointments/${id}`);
  }

  cancelAppointment(id: string, reason?: string) {
    return this.request<any>(`/appointments/${id}/cancel`, { method: 'POST', body: { reason } });
  }

  // Consultations
  getConsultation(id: string) {
    return this.request<any>(`/consultations/${id}`);
  }

  createVideoRoom(consultationId: string) {
    return this.request<any>(`/consultations/${consultationId}/room`, { method: 'POST' });
  }

  // Prescriptions
  getPrescriptions() {
    return this.request<any>('/prescriptions/my-prescriptions');
  }

  getPrescriptionById(id: string) {
    return this.request<any>(`/prescriptions/${id}`);
  }

  // Payments
  createPaymentOrder(data: any) {
    return this.request<any>('/payments/create-order', { method: 'POST', body: data });
  }

  verifyPayment(data: any) {
    return this.request<any>('/payments/verify', { method: 'POST', body: data });
  }

  getPayments() {
    return this.request<any>('/payments');
  }

  // Notifications
  getNotifications() {
    return this.request<any>('/notifications');
  }

  markNotificationRead(id: string) {
    return this.request<any>(`/notifications/${id}/read`, { method: 'PUT' });
  }

  // AI
  sendAIMessage(data: any) {
    return this.request<any>('/ai/chat', { method: 'POST', body: data });
  }

  getAIConversations() {
    return this.request<any>('/ai/conversations');
  }

  submitSymptomAssessment(data: any) {
    return this.request<any>('/ai/symptom-assessment', { method: 'POST', body: data });
  }

  getSuggestedDoctors(assessmentId: string) {
    return this.request<any>(`/ai/suggest-doctors/${assessmentId}`);
  }

  getAIAssessments() {
    return this.request<any>('/ai/assessments');
  }

  // Health & Wellness
  getWellnessGoals() {
    return this.request<any>('/health/goals?active=true');
  }

  // Wellness (New)
  getFitnessData() {
    return this.request<any>('/wellness/fitness');
  }

  updateFitnessData(data: any) {
    return this.request<any>('/wellness/fitness', { method: 'PUT', body: data });
  }

  getDietPlan() {
    return this.request<any>('/wellness/diet');
  }

  createDietPlan(data: any) {
    return this.request<any>('/wellness/diet', { method: 'POST', body: data });
  }

  getHappinessIndex(days = 30) {
    return this.request<any>(`/wellness/happiness?days=${days}`);
  }

  submitHappiness(data: any) {
    return this.request<any>('/wellness/happiness', { method: 'POST', body: data });
  }

  getAyurvedaProfile() {
    return this.request<any>('/wellness/ayurveda');
  }

  submitAyurvedaAssessment(data: any) {
    return this.request<any>('/wellness/ayurveda', { method: 'POST', body: data });
  }

  getLongevityProfile() {
    return this.request<any>('/wellness/longevity');
  }

  updateLongevityProfile(data: any) {
    return this.request<any>('/wellness/longevity', { method: 'PUT', body: data });
  }

  createGoal(data: any) {
    return this.request<any>('/health/goals', { method: 'POST', body: data });
  }

  updateGoalProgress(id: string, current: number) {
    return this.request<any>(`/health/goals/${id}/progress`, { method: 'PUT', body: { current } });
  }

  // Content
  getContent(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/content?${query}`);
  }

  getContentById(id: string) {
    return this.request<any>(`/content/${id}`);
  }

  // Admin
  getAdminDashboard() {
    return this.request<any>('/admin/dashboard');
  }

  getAdminUsers(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/admin/users?${query}`);
  }

  updateUser(id: string, data: any) {
    return this.request<any>(`/admin/users/${id}`, { method: 'PUT', body: data });
  }

  getAdminDoctors(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/admin/doctors?${query}`);
  }

  verifyDoctor(id: string) {
    return this.request<any>(`/admin/doctors/${id}/verify`, { method: 'PUT' });
  }

  getAdminAppointments(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/admin/appointments?${query}`);
  }

  getAdminPayments(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/admin/payments?${query}`);
  }

  getRevenueReport(months = 6) {
    return this.request<any>(`/admin/reports/revenue?months=${months}`);
  }

  getDoctorReport() {
    return this.request<any>('/admin/reports/doctors');
  }

  getAILogs(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/admin/ai-logs?${query}`);
  }

  getAuditLogs(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/admin/audit?${query}`);
  }

  // Health Plans (Admin)
  getPlans() {
    return this.request<any>('/admin/plans');
  }

  createPlan(data: any) {
    return this.request<any>('/admin/plans', { method: 'POST', body: data });
  }

  updatePlan(id: string, data: any) {
    return this.request<any>(`/admin/plans/${id}`, { method: 'PUT', body: data });
  }

  deletePlan(id: string) {
    return this.request<any>(`/admin/plans/${id}`, { method: 'DELETE' });
  }

  assignPlan(userId: string, planId: string) {
    return this.request<any>(`/admin/users/${userId}/plans`, { method: 'POST', body: { planId } });
  }

  // Admin Health Checkups
  getHealthCheckups() {
    return this.request<any>('/admin/health-checkups');
  }

  updateHealthCheckupStatus(id: string, status: string) {
    return this.request<any>(`/admin/health-checkups/${id}/status`, { method: 'PUT', body: { status } });
  }

  // Zoom Meetings
  createZoomMeeting(data: { appointmentId: string; doctorId: string; patientId: string; topic?: string; duration?: number; startTime?: string }) {
    return this.request<any>('/zoom/meetings', { method: 'POST', body: data });
  }

  getZoomSignature(meetingNumber: string, role: number = 0) {
    return this.request<any>('/zoom/signature', { method: 'POST', body: { meetingNumber, role } });
  }

  getZoomMeeting(appointmentId: string) {
    return this.request<any>(`/zoom/meetings/${appointmentId}`);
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

  cancelZoomMeeting(appointmentId: string) {
    return this.request<any>(`/zoom/meetings/${appointmentId}/cancel`, { method: 'POST' });
  }

  getZoomRecording(appointmentId: string) {
    return this.request<any>(`/zoom/meetings/${appointmentId}/recording`);
  }

  getDoctorZoomMeetings(doctorId: string, params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/zoom/meetings/doctor/${doctorId}?${query}`);
  }

  getPatientZoomMeetings(patientId: string, params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/zoom/meetings/patient/${patientId}?${query}`);
  }
}

export const api = new ApiClient();
export default api;
