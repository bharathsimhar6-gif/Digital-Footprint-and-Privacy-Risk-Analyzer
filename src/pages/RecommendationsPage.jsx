import { useEffect, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Search,
  Square,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

function priorityBadge(priority) {
  if (priority === 'Critical') {
    return 'bg-[#FF4D6D]/15 text-[#E11D48] dark:text-[#FF4D6D] border-[#FF4D6D]/40';
  }
  if (priority === 'High') {
    return 'bg-[#FFB020]/15 text-[#B45309] dark:text-[#FFB020] border-[#FFB020]/40';
  }
  return 'bg-[#00B8FF]/15 text-[#0284C7] dark:text-[#00B8FF] border-[#00B8FF]/40';
}

export default function RecommendationsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    apiRequest('/recommendations')
      .then((data) => setItems(data.recommendations || []))
      .finally(() => setLoading(false));
  }, []);

  const toggleItem = async (rec) => {
    const nextCompleted = !rec.completed;
    setItems((prev) =>
      prev.map((item) => (item.id === rec.id ? { ...item, completed: nextCompleted } : item))
    );
    try {
      await apiRequest(`/recommendations/${rec.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: nextCompleted }),
      });
      notify(
        nextCompleted
          ? `Completed "${rec.title}" (+${rec.impactPoints} posture points).`
          : `Reopened "${rec.title}".`,
        nextCompleted ? 'success' : 'info'
      );
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const completedCount = items.filter((i) => i.completed).length;
  const progressPct = items.length ? Math.round((completedCount / items.length) * 100) : 0;

  const filtered = items.filter((item) => {
    const matchPrio = priorityFilter === 'All' || item.priority === priorityFilter;
    const matchSearch =
      !search.trim() ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    return matchPrio && matchSearch;
  });

  if (loading) {
    return <div className="h-64 glass-card rounded-2xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Security Recommendations
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Prioritized action items to reduce digital exposure and strengthen your privacy score.
          </p>
        </div>

        <div className="glass-card rounded-2xl px-4 py-3 flex items-center gap-4 min-w-[230px]">
          <Lightbulb className="w-5 h-5 text-[#00E5A8] shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Hardening Progress</span>
              <span className="font-mono text-[#00E5A8]">
                {completedCount}/{items.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recommendations..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl glass-card focus:border-[#00E5A8] focus:ring-0"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Critical', 'High', 'Medium'].map((prio) => (
            <button
              key={prio}
              onClick={() => setPriorityFilter(prio)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                priorityFilter === prio
                  ? 'bg-[#00E5A8]/20 border-[#00E5A8] text-[#009970] dark:text-[#00E5A8]'
                  : 'glass-card text-slate-600 dark:text-slate-300 hover:border-[#00B8FF]/50'
              }`}
            >
              {prio}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendation Cards */}
      <div className="space-y-3">
        {filtered.map((rec) => {
          const isOpen = expandedId === rec.id;
          return (
            <div
              key={rec.id}
              className={`glass-card rounded-2xl p-5 transition-all ${
                rec.completed ? 'opacity-80 border-[#00E5A8]/35' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleItem(rec)}
                  className="mt-0.5 text-slate-400 hover:text-[#00E5A8] transition-colors"
                  aria-label={`Mark ${rec.title} complete`}
                >
                  {rec.completed ? (
                    <CheckSquare className="w-5 h-5 text-[#00E5A8]" />
                  ) : (
                    <Square className="w-5 h-5" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3
                      className={`font-display font-semibold text-base ${
                        rec.completed
                          ? 'line-through text-slate-500 dark:text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {rec.title}
                    </h3>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {rec.category}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${priorityBadge(
                          rec.priority
                        )}`}
                      >
                        {rec.priority}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[#00E5A8]/10 text-[#00A87A] dark:text-[#00E5A8]">
                        +{rec.impactPoints} pts
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {rec.description}
                  </p>

                  {rec.steps?.length > 0 && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : rec.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#00B8FF] hover:underline"
                      >
                        <span>{isOpen ? 'Hide Action Steps' : 'View Action Steps'}</span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {isOpen && (
                        <ol className="mt-2.5 space-y-1.5 pl-4 list-decimal text-xs text-slate-600 dark:text-slate-300">
                          {rec.steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
