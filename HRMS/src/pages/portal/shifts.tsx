import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, WifiOff, AlertCircle } from 'lucide-react';
import api from '../../api/mockInterceptors';
import ShiftWeekGrid from '../../components/portal/ShiftWeekGrid';
import type { WeekSchedule } from '../../types/portal.types';

function addWeeks(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n * 7);
  return d;
}

function getMondayOf(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  return d;
}

function isoWeekOf(monday: Date): { week: number; year: number } {
  const thu = new Date(monday);
  thu.setDate(monday.getDate() + 3);
  const year = thu.getFullYear();
  const jan4 = new Date(year, 0, 4);
  const week1Mon = getMondayOf(jan4);
  const week = Math.round((monday.getTime() - week1Mon.getTime()) / (7 * 86_400_000)) + 1;
  return { week, year };
}

function formatWeekLabel(monday: Date): string {
  const sunday = addWeeks(monday, 1);
  sunday.setDate(sunday.getDate() - 1);
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return `${fmt(monday)} – ${fmt(sunday)}`;
}

const MAX_AHEAD = 4;

export default function ShiftsPage() {
  const todayMonday = getMondayOf(new Date());
  const [currentMonday, setCurrentMonday] = useState<Date>(todayMonday);
  const [isOffline, setIsOffline]         = useState(!navigator.onLine);

  useEffect(() => {
    const goOnline  = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online',  goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online',  goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const { week, year } = isoWeekOf(currentMonday);

  const { data, isLoading, isError, refetch } = useQuery<WeekSchedule>({
    queryKey: ['shifts', year, week],
    queryFn: async () => {
      const { data } = await api.get(
        `/shifts/my-schedule?week=${year}-W${String(week).padStart(2, '0')}`
      );
      return data;
    },
    staleTime: 5 * 60_000,
  });

  const weekDelta = Math.round(
    (currentMonday.getTime() - todayMonday.getTime()) / (7 * 86_400_000)
  );

  const goPrev = () => setCurrentMonday(d => addWeeks(d, -1));

  const goNext = () => {
    if (weekDelta >= MAX_AHEAD) return;
    setCurrentMonday(d => addWeeks(d, 1));
  };

  const jumpToToday = () => setCurrentMonday(getMondayOf(new Date()));

  const isAtMaxAhead = weekDelta >= MAX_AHEAD;
  const weekLabel    = formatWeekLabel(currentMonday);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4">
      {isOffline && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <WifiOff className="w-4 h-4 flex-shrink-0 text-amber-600" />
          <span>You are offline. Showing cached schedule.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-gray-900">My Shift Schedule</h1>
          <p className="text-xs text-gray-400 mt-0.5">View your weekly assignments</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={goPrev}
            className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-semibold text-gray-700 min-w-[180px] text-center">
            {weekLabel}
          </span>

          <button
            onClick={goNext}
            disabled={isAtMaxAhead}
            className={`p-1.5 rounded-lg border border-gray-200 transition-colors ${
              isAtMaxAhead
                ? 'opacity-40 cursor-not-allowed bg-gray-50'
                : 'hover:bg-gray-50 text-gray-600'
            }`}
            aria-label="Next week"
            title={isAtMaxAhead ? 'Cannot view more than 4 weeks ahead' : ''}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {weekDelta !== 0 && (
            <button
              onClick={jumpToToday}
              className="px-2.5 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {isLoading && (
        <div className="h-48 flex items-center justify-center text-sm text-gray-400 animate-pulse">
          Loading schedule…
        </div>
      )}

      {isError && (
        <div className="h-48 flex flex-col items-center justify-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-400" />
          <p className="text-sm text-red-500">Failed to load schedule.</p>
          <button
            onClick={() => refetch()}
            className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {data && !isLoading && (
        <ShiftWeekGrid assignments={data.assignments} />
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        {[
          { label: 'Morning', bg: 'bg-blue-100',   text: 'text-blue-700'   },
          { label: 'Evening', bg: 'bg-amber-100',  text: 'text-amber-700'  },
          { label: 'Night',   bg: 'bg-purple-100', text: 'text-purple-700' },
          { label: 'Day Off', bg: 'bg-green-100',  text: 'text-green-700'  },
        ].map(({ label, bg, text }) => (
          <span key={label} className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${bg} ${text}`}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}