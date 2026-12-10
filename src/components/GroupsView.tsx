import { Check, Plus, Users, X } from 'lucide-react';
import { useState } from 'react';
import type { MoodGroup } from '../types/mood';

interface GroupsViewProps {
  groups: MoodGroup[];
  onToggleJoin: (groupId: string) => void;
  onCreateGroup: (payload: {
    name: string;
    arabicTitle: string;
    category: string;
    description: string;
  }) => void;
}

export function GroupsView({
  groups,
  onToggleJoin,
  onCreateGroup,
}: GroupsViewProps) {
  const [filter, setFilter] = useState<'all' | 'joined'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [name, setName] = useState('');
  const [arabicTitle, setArabicTitle] = useState('');
  const [category, setCategory] = useState('Community');
  const [description, setDescription] = useState('');

  const visibleGroups =
    filter === 'joined' ? groups.filter((g) => g.joined) : groups;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateGroup({
      name: name.trim(),
      arabicTitle: arabicTitle.trim() || name.trim(),
      category,
      description:
        description.trim() || 'Moroccan community space on MOOD.',
    });
    setName('');
    setArabicTitle('');
    setDescription('');
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header & Create Group */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs dark:shadow-none">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Moroccan Communities &amp; Groups
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Join local interests or start a new space for friends across Morocco.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Group</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`min-h-[40px] px-4 rounded-xl border text-xs font-semibold transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-white dark:bg-[#131822] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Discover Groups ({groups.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('joined')}
          className={`min-h-[40px] px-4 rounded-xl border text-xs font-semibold transition-colors ${
            filter === 'joined'
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-white dark:bg-[#131822] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Joined ({groups.filter((g) => g.joined).length})
        </button>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleGroups.map((group) => (
          <article
            key={group.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] overflow-hidden flex flex-col justify-between shadow-xs dark:shadow-none"
          >
            <div>
              {group.coverImage ? (
                <div className="h-32 w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                  <img
                    src={group.coverImage}
                    alt={group.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="h-24 w-full bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 dark:from-slate-800 dark:via-[#172030] dark:to-blue-950/80 flex items-center px-5">
                  <Users className="h-7 w-7 text-blue-600/80 dark:text-blue-400/80" aria-hidden="true" />
                </div>
              )}

              <div className="p-5">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span>{group.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">
                    {group.membersCount.toLocaleString()} members
                  </span>
                </div>

                <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {group.name}
                </h3>
                <div dir="rtl" className="text-xs text-blue-600 dark:text-blue-400 mt-0.5 text-left">
                  {group.arabicTitle}
                </div>

                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {group.description}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                type="button"
                onClick={() => onToggleJoin(group.id)}
                className={`w-full min-h-[42px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  group.joined
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                    : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
              >
                {group.joined ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Joined Group</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Join Group</span>
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create Group"
          className="fixed inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Create a New Group
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Group Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tangier Runners Club"
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Arabic / Darija Subtitle (optional)
              </label>
              <input
                type="text"
                dir="auto"
                value={arabicTitle}
                onChange={(e) => setArabicTitle(e.target.value)}
                placeholder="نادي الجري ف طنجة"
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Community">Community</option>
                <option value="Travel & Outdoors">Travel &amp; Outdoors</option>
                <option value="Technology">Technology</option>
                <option value="Humor">Humor</option>
                <option value="Food & Culture">Food &amp; Culture</option>
                <option value="Sports">Sports</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this group about?"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white"
            >
              Create &amp; Join Group
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
