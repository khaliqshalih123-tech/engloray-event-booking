import { supabase, isSupabaseConfigured } from './supabaseClient';

export const notificationService = {
  async getMyNotifications() {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(40);
    if (error) throw error;
    return data || [];
  },

  async markAsRead(notificationId) {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
    if (error) throw error;
  },

  async markAllAsRead() {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('is_read', false);
    if (error) throw error;
  },

  subscribeToNotifications(userId, onNewNotification, onUpdateNotification, onReconnect) {
    if (!isSupabaseConfigured || !userId) return () => {};
    let hadDisconnect = false;

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => onNewNotification?.(payload.new)
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => onUpdateNotification?.(payload.new)
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          hadDisconnect = true;
        } else if (status === 'SUBSCRIBED' && hadDisconnect) {
          hadDisconnect = false;
          // Refetch missed notifications after recovering from a disconnect
          onReconnect?.();
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
