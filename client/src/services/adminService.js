import { supabase, isSupabaseConfigured } from './supabaseClient';

export const adminService = {
  async createEvent(payload) {
    if (!isSupabaseConfigured) throw new Error('Supabase not configured.');
    const { data, error } = await supabase.from('events').insert(payload).select().single();
    if (error) throw error;
    return data;
  },

  async updateEvent(eventId, payload) {
    if (!isSupabaseConfigured) throw new Error('Supabase not configured.');
    const { data, error } = await supabase
      .from('events')
      .update(payload)
      .eq('id', eventId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteEvent(eventId) {
    if (!isSupabaseConfigured) throw new Error('Supabase not configured.');
    const { error } = await supabase.from('events').delete().eq('id', eventId);
    if (error) throw error;
  },

  async uploadEventImage(file) {
    if (!isSupabaseConfigured) throw new Error('Supabase not configured.');
    if (!['image/webp', 'image/jpeg', 'image/png'].includes(file.type)) {
      throw new Error('Only WebP, JPEG, or PNG images are allowed.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB.');
    }
    const ext = file.name.split('.').pop();
    const path = `events/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('event-images').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw error;
    const { data } = supabase.storage.from('event-images').getPublicUrl(path);
    return data.publicUrl;
  },

  async getAllBookings() {
    if (!isSupabaseConfigured) throw new Error('Supabase not configured.');
    const { data, error } = await supabase
      .from('bookings')
      .select('*, events(title, event_date, start_time, venue, city, slug), profiles(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data || [];
  },

  async getActivityLogs() {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('admin_activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data || [];
  },

  async verifyTicket(codeOrToken, markUsed = true) {
    if (!isSupabaseConfigured) throw new Error('Supabase not configured.');
    const { data, error } = await supabase.rpc('verify_ticket_atomic', {
      p_code_or_token: codeOrToken,
      p_mark_used: markUsed,
    });
    if (error) throw error;
    return data;
  },

  async getDashboardStats() {
    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase.rpc('get_admin_dashboard_stats');
    if (error) throw error;
    return data;
  },
};
