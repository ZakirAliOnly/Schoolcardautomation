const stats = [
  { label: 'Students Enrolled', value: '1,240', change: '+12 this week', icon: GraduationIcon, color: 'bg-blue-500/10 text-blue-400' },
  { label: 'Active Classes', value: '32', change: '4 new this term', icon: BookIcon, color: 'bg-purple-500/10 text-purple-400' },
  { label: 'ID Cards Printed', value: '986', change: '+28 today', icon: CardIcon, color: 'bg-emerald-500/10 text-emerald-400' },
  { label: 'Sync Uptime', value: '99.9%', change: 'Last 30 days', icon: SignalIcon, color: 'bg-orange-500/10 text-orange-400' },
];

const recentActivity = [
  { name: 'Zakir Ali Yarbuzdar', action: 'ID card printed', time: '2 min ago', status: 'success' },
  { name: 'Sara Ahmed', action: 'Attendance marked — Present', time: '5 min ago', status: 'success' },
  { name: 'Omar Khan', action: 'Attendance marked — Absent', time: '8 min ago', status: 'error' },
  { name: 'Fatima Malik', action: 'New student registered', time: '15 min ago', status: 'info' },
  { name: 'Ali Hassan', action: 'ID card printed', time: '22 min ago', status: 'success' },
];

export default function DashboardPage() {
  return (
    <div className="px-8 py-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Overview of your school attendance system.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {stats.map(({ label, value, change, icon: Icon, color }) => (
          <div key={label} className="bg-[#12141f] border border-[#1e2130] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400 text-sm">{label}</span>
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                <Icon />
              </span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{value}</div>
            <div className="text-gray-500 text-xs">{change}</div>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div className="bg-[#12141f] border border-[#1e2130] rounded-xl p-6">
        <h2 className="font-semibold text-white mb-5">Recent Activity</h2>
        <div className="space-y-4">
          {recentActivity.map(({ name, action, time, status }) => (
            <div key={name + time} className="flex items-center justify-between py-3 border-b border-[#1e2130] last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1e2130] flex items-center justify-center text-xs font-semibold text-gray-300">
                  {name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{name}</div>
                  <div className="text-xs text-gray-500">{action}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  status === 'success' ? 'bg-emerald-500/10 text-emerald-400'
                  : status === 'error' ? 'bg-red-500/10 text-red-400'
                  : 'bg-blue-500/10 text-blue-400'
                }`}>
                  {status === 'success' ? 'Done' : status === 'error' ? 'Absent' : 'New'}
                </span>
                <span className="text-gray-600 text-xs">{time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GraduationIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

function SignalIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 4v16" />
    </svg>
  );
}
