import Link from 'next/link';
import SyncNowButton from '@/app/components/SyncNowButton';
import { ClassOption } from '@/lib/types';

export interface AttendanceRowDTO {
  id: number;
  studentName: string;
  studentCode: string;
  photoUrl: string | null;
  classCode: string;
  date: string; // ISO
  checkInAt: string | null;
  checkOutAt: string | null;
  status: 'PRESENT' | 'LATE' | 'LEFT_EARLY' | 'ABSENT';
}

export interface AttendanceStats {
  present: number;
  late: number;
  absent: number;
  total: number;
}

interface AttendanceViewProps {
  rows: AttendanceRowDTO[];
  stats: AttendanceStats;
  classes: ClassOption[];
  filters: { date: string; classId: string; month: string };
  page: number;
  totalPages: number;
  totalRecords: number;
}

const AVATAR_COLORS = [
  'bg-violet-500', 'bg-orange-500', 'bg-amber-500', 'bg-emerald-600',
  'bg-pink-500', 'bg-sky-500', 'bg-rose-500', 'bg-teal-500',
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const STATUS_BADGES: Record<AttendanceRowDTO['status'], { label: string; className: string }> = {
  PRESENT: { label: 'Present', className: 'text-emerald-400 bg-emerald-500/10' },
  LATE: { label: 'Late', className: 'text-orange-400 bg-orange-500/10' },
  LEFT_EARLY: { label: 'Left early', className: 'text-amber-300 bg-amber-500/10' },
  ABSENT: { label: 'Absent', className: 'text-rose-400 bg-rose-500/10' },
};

function initials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}

function formatTime(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function pageHref(filters: AttendanceViewProps['filters'], page: number): string {
  const params = new URLSearchParams();
  if (filters.date) params.set('date', filters.date);
  if (filters.classId) params.set('classId', filters.classId);
  if (filters.month) params.set('month', filters.month);
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return `/dashboard/attendance${qs ? `?${qs}` : ''}`;
}

export default function AttendanceView({
  rows, stats, classes, filters, page, totalPages, totalRecords,
}: AttendanceViewProps) {
  const year = new Date().getFullYear();

  const statCards = [
    {
      label: 'Present', value: stats.present, color: 'bg-emerald-500/10 text-emerald-400',
      icon: <path d="m5 13 4 4L19 7" />,
    },
    {
      label: 'Late', value: stats.late, color: 'bg-orange-500/10 text-orange-400',
      icon: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
    },
    {
      label: 'Absent', value: stats.absent, color: 'bg-rose-500/10 text-rose-400',
      icon: <><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" /></>,
    },
    {
      label: 'Total records', value: stats.total, color: 'bg-blue-500/10 text-blue-400',
      icon: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>,
    },
  ];

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Attendance</h1>
          <p className="text-gray-400 text-sm mt-1">
            Live check-in / check-out logs synced from your attendance device.
          </p>
        </div>
        <SyncNowButton />
      </div>

      {/* Filters */}
      <form method="get" className="bg-[#12141f] border border-[#1e2130] rounded-xl px-6 py-5 mb-8 flex flex-wrap items-end gap-5">
        <div>
          <label className="block text-[11px] tracking-widest text-gray-500 uppercase font-semibold mb-2">
            By date
          </label>
          <input
            type="date" name="date" defaultValue={filters.date}
            className="bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 text-white text-sm focus:outline-none focus:border-[#5b6af8] transition-colors [color-scheme:dark]"
          />
        </div>

        <div>
          <label className="block text-[11px] tracking-widest text-gray-500 uppercase font-semibold mb-2">
            By class
          </label>
          <select
            name="classId" defaultValue={filters.classId}
            className="bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 pr-8 text-white text-sm focus:outline-none focus:border-[#5b6af8] transition-colors min-w-[180px]"
          >
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] tracking-widest text-gray-500 uppercase font-semibold mb-2">
            By month
          </label>
          <select
            name="month" defaultValue={filters.month}
            className="bg-[#1b1e2e] border border-[#2a2d3e] rounded-lg py-2.5 px-4 pr-8 text-white text-sm focus:outline-none focus:border-[#5b6af8] transition-colors min-w-[150px]"
          >
            <option value="">All months</option>
            {MONTHS.map((m, i) => {
              const value = `${year}-${String(i + 1).padStart(2, '0')}`;
              return <option key={value} value={value}>{m} {year}</option>;
            })}
          </select>
        </div>

        <div className="flex gap-3 ml-auto">
          <button
            type="submit"
            className="flex items-center gap-2 bg-[#5b6af8] hover:bg-[#4a59e8] text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            Apply
          </button>
          <Link
            href="/dashboard/attendance"
            className="border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 font-medium px-5 py-2.5 rounded-lg transition-colors text-sm"
          >
            Clear
          </Link>
        </div>
      </form>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map(({ label, value, color, icon }) => (
          <div key={label} className="bg-[#12141f] border border-[#1e2130] rounded-xl p-5">
            <span className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {icon}
              </svg>
            </span>
            <div className="text-3xl font-bold text-white">{value}</div>
            <div className="text-gray-500 text-sm mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Logs table */}
      <div className="bg-[#12141f] border border-[#1e2130] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e2130]">
          <h2 className="text-white font-semibold">All logs</h2>
          <span className="text-xs text-gray-400 bg-[#1b1e2e] px-3 py-1 rounded-full">
            {totalRecords} records
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-14">
            No attendance records for this filter yet.
          </p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] tracking-widest text-gray-500 uppercase border-b border-[#1e2130]">
                <th className="px-6 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Check in</th>
                <th className="px-4 py-3 font-semibold">Check out</th>
                <th className="px-6 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const badge = STATUS_BADGES[r.status];
                return (
                  <tr key={r.id} className="border-b border-[#1e2130] last:border-0 hover:bg-[#161927] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${AVATAR_COLORS[r.id % AVATAR_COLORS.length]}`}>
                          {r.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={r.photoUrl} alt={r.studentName} className="w-full h-full object-cover" />
                          ) : (
                            initials(r.studentName)
                          )}
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{r.studentName}</p>
                          <p className="text-gray-500 text-xs">{r.studentCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-[#5b8ef8] text-xs font-semibold bg-[#1e2540] px-3 py-1 rounded-lg">
                        {r.classCode}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">{formatDate(r.date)}</td>
                    <td className="px-4 py-4 font-mono text-sm text-gray-300">
                      {formatTime(r.checkInAt) ?? <span className="text-gray-600">—</span>}
                    </td>
                    <td className="px-4 py-4 font-mono text-sm text-gray-300">
                      {formatTime(r.checkOutAt) ?? <span className="text-gray-600">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${badge.className}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-[#1e2130]">
            <span className="text-xs text-gray-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              {page > 1 ? (
                <Link
                  href={pageHref(filters, page - 1)}
                  className="border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 text-sm px-4 py-1.5 rounded-lg transition-colors"
                >
                  Previous
                </Link>
              ) : (
                <span className="border border-[#1e2130] text-gray-700 text-sm px-4 py-1.5 rounded-lg cursor-not-allowed">
                  Previous
                </span>
              )}
              {page < totalPages ? (
                <Link
                  href={pageHref(filters, page + 1)}
                  className="border border-[#2a2d3e] text-gray-300 hover:text-white hover:border-gray-500 text-sm px-4 py-1.5 rounded-lg transition-colors"
                >
                  Next
                </Link>
              ) : (
                <span className="border border-[#1e2130] text-gray-700 text-sm px-4 py-1.5 rounded-lg cursor-not-allowed">
                  Next
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
