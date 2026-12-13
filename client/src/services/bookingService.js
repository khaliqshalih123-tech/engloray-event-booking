import { supabase, isSupabaseConfigured } from './supabaseClient';

export const bookingService = {
  async createBooking({ eventId, ticketQuantity }) {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured. Add credentials to client/.env for live database reservations.');
    }
    // Calls secure atomic PostgreSQL RPC (server-side price + seat locking!)
    const { data, error } = await supabase.rpc('create_booking_atomic', {
      p_event_id: eventId,
      p_ticket_quantity: ticketQuantity,
    });
    if (error) throw error;
    return data;
  },

  async getMyBookings() {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('bookings')
      .select('*, events(title, event_date, start_time, venue, city, image_url, slug)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getBookingByCode(bookingCode) {
    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase
      .from('bookings')
      .select('*, events(title, event_date, start_time, venue, city, image_url)')
      .eq('booking_code', bookingCode)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async cancelBooking(bookingId) {
    if (!isSupabaseConfigured) throw new Error('Supabase not configured.');
    const { data, error } = await supabase.rpc('cancel_booking_atomic', {
      p_booking_id: bookingId,
    });
    if (error) throw error;
    return data;
  },
};
