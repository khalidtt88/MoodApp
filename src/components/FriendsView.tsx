import { Check, MessageSquare, UserCheck, UserPlus, X } from 'lucide-react';
import { MOOD_OPTIONS } from '../data/moroccanSeed';
import { useLanguage } from '../i18n/LanguageContext';
import type { FriendPerson } from '../types/mood';
import { UserAvatar } from './UserAvatar';

interface FriendsViewProps {
  friends: FriendPerson[];
  onAcceptRequest: (personId: string) => void;
  onDeclineRequest: (personId: string) => void;
  onAddFriend: (personId: string) => void;
  onCancelRequest: (personId: string) => void;
  onMessageFriend: (person: FriendPerson) => void;
}

export function FriendsView({
  friends,
  onAcceptRequest,
  onDeclineRequest,
  onAddFriend,
  onCancelRequest,
  onMessageFriend,
}: FriendsViewProps) {
  const { t } = useLanguage();
  const incomingRequests = friends.filter((f) => f.status === 'incoming_request');
  const suggestions = friends.filter(
    (f) => f.status === 'suggestion' || f.status === 'outgoing_request'
  );
  const connectedFriends = friends.filter((f) => f.status === 'friend');

  return (
    <div className="space-y-6">
      {/* Friend Requests */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-5 shadow-xs dark:shadow-none">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t.friends.requests}
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {incomingRequests.length} {t.friends.pending}
          </span>
        </div>

        {incomingRequests.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-3">
            {t.friends.noRequests}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {incomingRequests.map((person) => {
              const moodMeta = MOOD_OPTIONS.find((m) => m.id === person.lastMood);
              return (
                <div
                  key={person.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      src={person.avatarUrl}
                      name={person.name}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {person.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {person.city}
                        <span aria-hidden="true"> · </span>
                        {person.mutualFriends} {t.friends.mutual}
                        {moodMeta && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{moodMeta.emoji}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAcceptRequest(person.id)}
                      className="flex-1 min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.friends.confirm}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeclineRequest(person.id)}
                      className="flex-1 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.friends.delete}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* People You May Know */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-5 shadow-xs dark:shadow-none">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t.friends.peopleYouMayKnow}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t.friends.moroccoNetwork}
          </span>
        </div>

        {suggestions.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-3">
            {t.friends.noSuggestions}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {suggestions.map((person) => {
              const isSent = person.status === 'outgoing_request';
              const moodMeta = MOOD_OPTIONS.find((m) => m.id === person.lastMood);

              return (
                <div
                  key={person.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      src={person.avatarUrl}
                      name={person.name}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {person.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {person.city}
                        <span aria-hidden="true"> · </span>
                        {person.mutualFriends} {t.friends.mutual}
                        {moodMeta && ` · ${moodMeta.emoji}`}
                      </div>
                    </div>
                  </div>

                  {isSent ? (
                    <button
                      type="button"
                      onClick={() => onCancelRequest(person.id)}
                      className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                      <span>{t.friends.sent}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddFriend(person.id)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-blue-600/10 dark:bg-blue-600/15 border border-blue-500/30 dark:border-blue-500/40 text-blue-600 dark:text-blue-300 hover:bg-blue-600 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.friends.addFriend}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Connected Friends */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-5 shadow-xs dark:shadow-none">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t.friends.yourFriends}
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {connectedFriends.length} {t.friends.connected}
          </span>
        </div>

        {connectedFriends.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-3">
            {t.friends.noConnected}
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {connectedFriends.map((friend) => {
              const moodMeta = MOOD_OPTIONS.find((m) => m.id === friend.lastMood);
              return (
                <div
                  key={friend.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      src={friend.avatarUrl}
                      name={friend.name}
                      size="md"
                      online
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {friend.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {friend.city}
                        {moodMeta && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className={moodMeta.textClass}>
                              {moodMeta.emoji} {t.moods[moodMeta.id]}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onMessageFriend(friend)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" aria-hidden="true" />
                    <span>{t.friends.message}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
