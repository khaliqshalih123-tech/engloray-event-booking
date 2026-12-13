import { useEffect, useRef, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

/**
 * Subscribe to Supabase Realtime postgres_changes safely with:
 * - RLS enforced automatically by Supabase for the active session
 * - Ref-backed callback to prevent channel churn on re-renders
 * - Optional debounce to coalesce rapid bursts into a single refresh
 * - Automatic cleanup via supabase.removeChannel on unmount
 */
export function useSupabaseRealtime({
  channelName,
  subscriptions = [],
  onChange,
  enabled = true,
  debounceMs = 250,
}) {
  const onChangeRef = useRef(onChange);
  const timerRef = useRef(null);
  const [status, setStatus] = useState('IDLE');

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Serialize subscriptions so equivalent arrays do not recreate the channel
  const subsKey = JSON.stringify(subscriptions);

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured || !channelName || subscriptions.length === 0) {
      setStatus('IDLE');
      return () => {};
    }

    const parsedSubs = JSON.parse(subsKey);
    const channel = supabase.channel(channelName);

    const triggerChange = (payload) => {
      if (debounceMs <= 0) {
        onChangeRef.current?.(payload);
        return;
      }
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onChangeRef.current?.(payload);
      }, debounceMs);
    };

    parsedSubs.forEach((sub) => {
      const config = {
        event: sub.event || '*',
        schema: sub.schema || 'public',
        table: sub.table,
      };
      if (sub.filter) {
        config.filter = sub.filter;
      }
      channel.on('postgres_changes', config, triggerChange);
    });

    let hadDisconnect = false;
    channel.subscribe((nextStatus) => {
      setStatus(nextStatus);
      if (nextStatus === 'CHANNEL_ERROR' || nextStatus === 'TIMED_OUT' || nextStatus === 'CLOSED') {
        hadDisconnect = true;
      } else if (nextStatus === 'SUBSCRIBED' && hadDisconnect) {
        hadDisconnect = false;
        triggerChange({ eventType: 'RECONNECT' });
      }
    });

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      supabase.removeChannel(channel);
    };
  }, [channelName, subsKey, enabled, debounceMs]);

  return { status };
}
