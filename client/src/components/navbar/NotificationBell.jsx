import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/notificationService';
import { isSupabaseConfigured } from '../../services/supabaseClient';

export function NotificationBell() {
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !isSupabaseConfigured || !user?.id) {
      setItems([]);
      setErrorMsg('');
      return;
    }

    let active = true;
    const loadNotifications = () =>
      notificationService
        .getMyNotifications()
        .then((data) => {
          if (active) {
            setItems(data);
            setErrorMsg('');
          }
        })
        .catch(() => {
          if (active) {
            setErrorMsg('Could not sync notifications.');
          }
        });

    loadNotifications();

    const unsubscribe = notificationService.subscribeToNotifications(
      user.id,
      (newItem) => {
        if (!newItem?.id) return;
        setItems((prev) =>
          prev.some((item) => item.id === newItem.id) ? prev : [newItem, ...prev]
        );
      },
      (updatedItem) => {
        if (!updatedItem?.id) return;
        setItems((prev) =>
          prev.map((item) => (item.id === updatedItem.id ? { ...item, ...updatedItem } : item))
        );
      },
      () => {
        if (active) loadNotifications();
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [isAuthenticated, user?.id]);

  if (!isAuthenticated) return null;

  const unreadCount = items.filter((n) => !n.is_read).length;

  const handleMarkRead = async (id) => {
    const previous = items;
    setErrorMsg('');
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    try {
      await notificationService.markAsRead(id);
    } catch {
      setItems(previous);
      setErrorMsg('Failed to mark notification as read. Please try again.');
    }
  };

  const handleMarkAll = async () => {
    const previous = items;
    setErrorMsg('');
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    try {
      await notificationService.markAllAsRead();
    } catch {
      setItems(previous);
      setErrorMsg('Failed to mark all notifications as read. Please try again.');
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => setOpen((p) => !p)}
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-subtle bg-surface text-secondary transition-all hover:border-[#00D4FF] hover:text-accent sm:h-9 sm:w-9 cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7] px-1 text-[9px] font-bold text-white shadow-[0_0_10px_rgba(0,212,255,0.6)]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="glass-nav absolute right-0 top-full z-50 mt-3 w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-glow shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-subtle px-4 py-3">
              <span className="font-heading text-xs font-bold uppercase tracking-wider text-main">
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="border-b border-red-500/30 bg-red-500/10 px-4 py-2 text-[11px] text-red-300"
              >
                {errorMsg}
              </div>
            )}

            <div className="max-h-72 divide-y divide-subtle overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-muted">
                  {isSupabaseConfigured
                    ? 'No notifications yet.'
                    : 'Connect Supabase key in client/.env for realtime notifications.'}
                </p>
              ) : (
                items.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleMarkRead(n.id)}
                    className={`block w-full px-4 py-3 text-left transition-colors hover:bg-accent-soft cursor-pointer ${
                      n.is_read ? 'opacity-65' : ''
                    }`}
                  >
                    <p className="text-xs font-semibold text-main">{n.title}</p>
                    <p className="mt-0.5 text-[11px] text-secondary">{n.message}</p>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
