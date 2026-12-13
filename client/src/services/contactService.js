import { supabase, isSupabaseConfigured } from './supabaseClient';

const VALID_STATUSES = ['unread', 'read', 'replied'];

export const contactService = {
  /**
   * Publicly callable by anonymous and authenticated visitors.
   * Uses column-level INSERT grant (name, email, subject, message only).
   * Note: We do NOT call .select() after insert because anonymous/non-admin
   * callers intentionally do not have SELECT permission under RLS.
   */
  async submitMessage({ name, email, subject = '', message }) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Contact service is not configured yet. Please try again later.');
    }

    const payload = {
      name: String(name || '').trim(),
      email: String(email || '').trim().toLowerCase(),
      subject: String(subject || '').trim().slice(0, 200),
      message: String(message || '').trim(),
    };

    const { error } = await supabase.from('contact_messages').insert(payload);
    if (error) throw error;
    return true;
  },

  /**
   * Admin-only (enforced server-side by RLS + public.is_admin()).
   */
  async getMessages() {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('contact_messages')
      .select('id, name, email, subject, message, status, created_at, updated_at')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return data || [];
  },

  /**
   * Admin-only status update (enforced server-side by RLS + column-level GRANT).
   */
  async updateMessageStatus(messageId, status) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    if (!VALID_STATUSES.includes(status)) {
      throw new Error('Invalid message status.');
    }
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', messageId)
      .select('id, status, updated_at')
      .single();
    if (error) throw error;
    return data;
  },
};
