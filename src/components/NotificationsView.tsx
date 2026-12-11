import { CheckCheck, Heart, MessageCircle, UserPlus, Users } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { NavTab, NotificationItem } from '../types/mood';
import { UserAvatar } from './UserAvatar';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClickNotification: (notifId: string, targetTab: NavTab) => void;
}

export function NotificationsView({
  notifications,
  onMarkAllRead,
  onClickNotification,
}: NotificationsViewProps) {
  const { t } = useLanguage();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like':
        return <Heart className="h-3.5 w-3.5 text-rose-400 fill-current" />;
      case 'comment':
        return <MessageCircle className="h-3.5 w-3.5 text-blue-400" />;
      case 'request':
        return <UserPlus className="h-3.5 w-3.5 text-emerald-400" />;
      case 'group':
        return <Users className="h-3.5 w-3.5 text-amber-400" />;
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] overflow-hidden shadow-xs dark:shadow-none">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t.notifications.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
            {unreadCount} {t.notifications.unreadUpdates}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <CheckCheck
              className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400"
              aria-hidden="true"
            />
            <span>{t.notifications.markAllRead}</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.notifications.empty}
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onClickNotification(item.id, item.targetTab)}
              className={`w-full text-start p-4 flex items-start gap-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                !item.read ? 'bg-blue-500/5 dark:bg-blue-600/10' : ''
              }`}
            >
              <div className="relative">
                <UserAvatar
                  src={item.actorAvatar}
                  name={item.actorName}
                  size="md"
                />
                <span className="absolute -bottom-1 -end-1 h-5 w-5 rounded-full bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                  {renderIcon(item.type)}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <p
                  dir="auto"
                  className="text-sm text-slate-700 dark:text-slate-200 leading-snug"
                >
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    {item.actorName}
                  </strong>{' '}
                  {item.text}
                </p>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {item.timeAgo}
                  {!item.read && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="text-blue-600 dark:text-blue-400 font-medium">
                        {t.notifications.unread}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
