import { LayoutDashboard, TrendingUp, PlayCircle, AlertTriangle, Lightbulb, Settings, Wallet } from 'lucide-react';
import logo from '../assets/اخر لوغو ماLeap (1).png';

export function Sidebar({ activeScreen, onNavigate }) {
  const menuItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'myexpenses', label: 'مصاريفي', icon: Wallet },
    { id: 'analytics', label: 'تحليل السلوك', icon: TrendingUp },
    { id: 'simulation', label: 'المحاكاة', icon: PlayCircle },
    { id: 'risk', label: 'المخاطر', icon: AlertTriangle },
    { id: 'recommendations', label: 'التوصيات', icon: Lightbulb },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="w-64 bg-[#1A1F36] border-r border-white/10 h-screen flex flex-col p-6">
      <div className="mb-12">
        <img src={logo} alt="ماLeap Logo" className="w-40 h-auto" />
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-right ${
                isActive
                  ? 'bg-gradient-to-r from-[#7B61FF] to-[#00D1FF] text-white shadow-[0_0_20px_rgba(123,97,255,0.3)]'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}