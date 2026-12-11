import { ArrowLeft, MessageSquarePlus, Search, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { ChatThread, FriendPerson, UserProfile } from '../types/mood';
import { UserAvatar } from './UserAvatar';

interface MessagesViewProps {
  currentUser: UserProfile;
  threads: ChatThread[];
  friends: FriendPerson[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string | null) => void;
  onStartChatWithFriend: (friend: FriendPerson) => void;
  onSendMessage: (threadId: string, text: string) => void;
}

export function MessagesView({
  currentUser,
  threads,
  friends,
  activeThreadId,
  onSelectThread,
  onStartChatWithFriend,
  onSendMessage,
}: MessagesViewProps) {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [draft, setDraft] = useState('');
  const [showFriendPicker, setShowFriendPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const visibleThreads = threads.filter(
    (item) => item.participantId !== currentUser.id
  );

  const filteredThreads = visibleThreads.filter((item) =>
    item.participantName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const connectedFriends = friends.filter(
    (f) => f.status === 'friend' && f.id !== currentUser.id
  );

  const activeThread =
    visibleThreads.find((item) => item.id === activeThreadId) ?? null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.id, activeThread?.messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
    inputRef.current?.focus();
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px] shadow-xs dark:shadow-none">
      {/* Chat List Column */}
      <div
        className={`md:col-span-5 md:border-e border-slate-200 dark:border-slate-800/90 flex flex-col ${
          activeThread ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {t.messages.title}
            </h2>
            <button
              type="button"
              onClick={() => setShowFriendPicker((prev) => !prev)}
              aria-label={showFriendPicker ? t.messages.close : t.messages.newChat}
              title={t.messages.chooseFriend}
              className={`min-h-[36px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                showFriendPicker
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {showFriendPicker ? (
                <>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.messages.close}</span>
                </>
              ) : (
                <>
                  <MessageSquarePlus
                    className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>{t.messages.newChat}</span>
                </>
              )}
            </button>
          </div>

          {showFriendPicker ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-2 space-y-1 max-h-48 overflow-y-auto">
              <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t.messages.chooseFriend}
              </div>
              {connectedFriends.length === 0 ? (
                <p className="px-2 py-2 text-xs text-slate-500">
                  {t.messages.noFriendsYet}
                </p>
              ) : (
                connectedFriends.map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    onClick={() => {
                      onStartChatWithFriend(friend);
                      setShowFriendPicker(false);
                    }}
                    className="w-full p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800/70 flex items-center gap-2.5 text-start transition-colors"
                  >
                    <UserAvatar
                      src={friend.avatarUrl}
                      name={friend.name}
                      size="xs"
                      online
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {friend.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {friend.city}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : (
            <div className="relative">
              <Search
                className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                dir="auto"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.messages.searchChats}
                className="w-full h-10 ps-9 pe-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800/60">
          {filteredThreads.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {t.messages.noConversations}
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              const isSelected = activeThread?.id === thread.id;

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className={`w-full text-start p-4 flex items-center gap-3 transition-colors ${
                    isSelected
                      ? 'bg-blue-500/10 dark:bg-blue-600/15'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <UserAvatar
                    src={thread.participantAvatar}
                    name={thread.participantName}
                    size="md"
                    online={thread.online}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {thread.participantName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 shrink-0">
                        {lastMsg?.timestamp ?? ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p
                        dir="auto"
                        className={`text-xs truncate ${
                          thread.unreadCount > 0
                            ? 'text-slate-900 dark:text-slate-100 font-medium'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {lastMsg
                          ? lastMsg.senderId === currentUser.id
                            ? `${t.messages.youPrefix} ${lastMsg.text}`
                            : lastMsg.text
                          : thread.lastMessageText || t.messages.startConversation}
                      </p>
                      {thread.unreadCount > 0 && (
                        <span className="h-5 min-w-5 px-1.5 rounded-full bg-blue-600 text-white text-[10px] font-mono font-semibold flex items-center justify-center shrink-0">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 1-to-1 Chat Window */}
      <div
        className={`md:col-span-7 flex flex-col bg-slate-50/70 dark:bg-[#0B0E14]/50 ${
          activeThread ? 'flex' : 'hidden md:flex'
        }`}
      >
        {!activeThread ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.messages.selectFriendPrompt}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {t.messages.selectFriendHint}
            </p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#131822] flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectThread(null)}
                aria-label={t.messages.backToList}
                className="md:hidden min-h-[40px] min-w-[40px] rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              </button>

              <UserAvatar
                src={activeThread.participantAvatar}
                name={activeThread.participantName}
                size="sm"
                online={activeThread.online}
              />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {activeThread.participantName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {activeThread.online ? t.messages.activeNow : t.messages.offline}
                  <span aria-hidden="true"> · </span>
                  {activeThread.participantCity}
                </div>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px]">
              {activeThread.messages.map((msg) => {
                const isMine = msg.senderId === currentUser.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        isMine
                          ? 'bg-blue-600 text-white rounded-ee-xs'
                          : 'bg-white dark:bg-[#1C2331] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-es-xs'
                      }`}
                    >
                      <p dir="auto">{msg.text}</p>
                      <div
                        className={`mt-1 text-[10px] font-mono ${
                          isMine ? 'text-blue-100/80 text-end' : 'text-slate-400'
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form
              onSubmit={handleSend}
              className="p-3 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#131822] flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                dir="auto"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`${t.messages.placeholderPrefix} ${activeThread.participantName.split(' ')[0]}...`}
                className="flex-1 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label={t.messages.send}
                className="min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                <span className="hidden sm:inline">{t.messages.send}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
