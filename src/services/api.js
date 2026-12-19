// ============================================================
// SINGLE-LINE BACKEND CONFIGURATION
// ============================================================
export const API_CONFIG = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
};

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('quickfix_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'x-auth-token': token } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_CONFIG.API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const apiService = {
  // 1. OTP Send & Verify (User aur Worker dono ke liye)
  async sendOtp(email, mobile) {
    return request('/otp/send', {
      method: 'POST',
      body: JSON.stringify({ email, mobile }),
    });
  },

  async verifyOtp(email, otp) {
    return request('/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },

  // 2. Signup (/worker/signup ya /user/signup)
  async signupUser(payload) {
    const endpoint = payload.role === 'worker' ? '/worker/signup' : '/user/signup';
    return request(endpoint, {
      method: 'POST',
      body: JSON.stringify({ ...payload, role: payload.role || 'user' }),
    });
  },

  // 3. Login (/worker/login ya /user/login)
  async login(email, password, role) {
    const endpoint = role === 'worker' ? '/worker/login' : '/user/login';
    return request(endpoint, {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });
  },

  // 4. Services
  async getServices() {
    const res = await request('/services');
    return res.data || res;
  },

  async addService(service) {
    return request('/services', {
      method: 'POST',
      body: JSON.stringify(service),
    });
  },

  async getWorkerProfile() {
  const res = await request('/worker/me');
  return res.data || res;
},
  // 5. Workers list (/worker?approved=true ya /admin/workers)
  async getWorkers(approvedOnly = false) {
    const endpoint = approvedOnly ? '/worker?approved=true' : '/admin/workers';
    const res = await request(endpoint);
    return res.data || res;
  },

  // 6. Admin Approve / Reject Worker & View Users/Bookings
  async updateWorkerApproval(workerId, approved) {
    return request(`/admin/workers/${workerId}`, {
      method: 'PATCH',
      body: JSON.stringify({ approved }),
    });
  },

  async getAllUsers() {
    const res = await request('/admin/users');
    return res.data || res;
  },

  async getAllBookings() {
    const res = await request('/admin/bookings');
    return res.data || res;
  },

  // 7. Bookings
  async getUserBookings() {
    const res = await request('/bookings/me');
    return res.data || res;
  },

  async getWorkerBookings() {
    const res = await request('/bookings/worker');
    return res.data || res;
  },

  async createBooking(booking) {
    const res = await request('/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
    return res.data || res;
  },

  async updateBookingStatus(bookingId, status) {
    const res = await request(`/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.data || res;
  },

  async cancelBooking(bookingId) {
    const res = await request(`/bookings/${bookingId}/cancel`, { method: 'PATCH' });
    return res.data || res;
  },

  async createComplaint(payload) {
    const res = await request('/complaints', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data || res;
  },

  async getAllComplaints() {
    const res = await request('/complaints');
    return res.data || res;
  },

  async resolveComplaint(id) {
    const res = await request(`/complaints/${id}/resolve`, { method: 'PATCH' });
    return res.data || res;
  },

  // 8. FCM Token Backend par save karne ke liye
  async saveFcmToken(fcmToken, role) {
    const endpoint = role === 'worker' ? '/worker/fcm-token' : '/user/fcm-token';
    return request(endpoint, {
      method: 'POST', // Agar backend mein PATCH hai to 'PATCH' kar dein
      body: JSON.stringify({ fcmToken }),
    });
  },
};