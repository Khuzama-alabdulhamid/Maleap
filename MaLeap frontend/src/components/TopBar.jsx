import { Search, Bell, User } from 'lucide-react';
import { Input } from '../components/Input';

export function TopBar() {
  return (
    <div className="bg-[#1A1F36] border-b border-white/10 px-8 py-4 flex items-center justify-between">
      <div className="flex-1 max-w-md">
        <Input
          placeholder="ابحث..."
          icon={<Search className="w-5 h-5" />}
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-white/70 hover:text-white transition-colors">
          <Bell className="w-6 h-6" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#FF5A5F] rounded-full"></span>
        </button>

        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#7B61FF] to-[#00D1FF] flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}
