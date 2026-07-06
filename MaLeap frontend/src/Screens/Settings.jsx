import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { User, Bell, Globe, Moon } from 'lucide-react';
import { fetchUserProfile, fetchUserSettings, updateUserProfile, updateUserSettings } from '../api/settings';

export function Settings() {
  const [settings, setSettings] = useState({
    currency: 'SAR',
    monthly_budget: 0,
    saving_goal: 0,
    notification_enabled: true,
    dark_mode: true,
    language: 'ar',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone_number: '',
  });
  const [isProfileSaving, setIsProfileSaving] = useState(false);

  const languageLabel = useMemo(() => (
    settings.language === 'en' ? 'English' : 'العربية'
  ), [settings.language]);

  const currencyLabel = useMemo(() => {
    switch (settings.currency) {
      case 'USD':
        return 'دولار أمريكي (USD)';
      case 'EUR':
        return 'يورو (EUR)';
      default:
        return 'ريال سعودي (SAR)';
    }
  }, [settings.currency]);

  useEffect(() => {
    const loadSettings = async () => {
      setIsLoading(true);
      setError('');
      try {
        const [data, profileData] = await Promise.all([
          fetchUserSettings(),
          fetchUserProfile(),
        ]);
        setSettings({
          currency: data.currency || 'SAR',
          monthly_budget: data.monthly_budget ?? 0,
          saving_goal: data.saving_goal ?? 0,
          notification_enabled: Boolean(data.notification_enabled),
          dark_mode: Boolean(data.dark_mode),
          language: data.language || 'ar',
        });
        setProfile({
          full_name: profileData.full_name || '',
          email: profileData.email || '',
          phone_number: profileData.phone_number || '',
        });
      } catch (loadError) {
        setError(loadError.message || 'تعذر تحميل الإعدادات');
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setError('');
    setSaveMessage('');
    try {
      await updateUserSettings({
        currency: settings.currency,
        monthly_budget: Number(settings.monthly_budget) || 0,
        saving_goal: Number(settings.saving_goal) || 0,
        notification_enabled: settings.notification_enabled,
        dark_mode: settings.dark_mode,
        language: settings.language,
      });
      setSaveMessage('تم حفظ الإعدادات بنجاح');
    } catch (saveError) {
      setError(saveError.message || 'تعذر حفظ الإعدادات');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsProfileSaving(true);
    setError('');
    setSaveMessage('');
    try {
      await updateUserProfile({
        full_name: profile.full_name,
        email: profile.email,
        phone_number: profile.phone_number,
      });
      setSaveMessage('تم حفظ البيانات الشخصية بنجاح');
    } catch (saveError) {
      setError(saveError.message || 'تعذر حفظ البيانات الشخصية');
    } finally {
      setIsProfileSaving(false);
    }
  };

  const toggleClass = (isOn) => (
    isOn
      ? 'bg-gradient-to-r from-[#7B61FF] to-[#00D1FF]'
      : 'bg-[#E5E7EB]'
  );

  const knobClass = (isOn) => (
    isOn ? 'right-1' : 'left-1'
  );

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl text-white mb-2">الإعدادات</h1>
        <p className="text-white/70">إدارة حسابك وتفضيلاتك</p>
      </div>

      {error ? (
        <div className="p-4 rounded-xl border border-[#FF5A5F] bg-[#FF5A5F]/10 text-[#1A1F36]">
          {error}
        </div>
      ) : null}

      {saveMessage ? (
        <div className="p-4 rounded-xl border border-[#00C48C] bg-[#00C48C]/10 text-[#1A1F36]">
          {saveMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-6">
          <Card>
            <div className="flex items-center gap-3 mb-6">
              <User className="w-5 h-5 text-[#7B61FF]" />
              <h3 className="text-[#1A1F36]">المعلومات الشخصية</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[#6B7280] text-sm mb-2">الاسم الكامل</label>
                <Input
                  value={profile.full_name}
                  onChange={(value) => setProfile((prev) => ({
                    ...prev,
                    full_name: value,
                  }))}
                />
              </div>

              <div>
                <label className="block text-[#6B7280] text-sm mb-2">البريد الإلكتروني</label>
                <Input
                  type="email"
                  value={profile.email}
                  onChange={(value) => setProfile((prev) => ({
                    ...prev,
                    email: value,
                  }))}
                />
              </div>

              <div>
                <label className="block text-[#6B7280] text-sm mb-2">رقم الجوال</label>
                <Input
                  value={profile.phone_number}
                  onChange={(value) => setProfile((prev) => ({
                    ...prev,
                    phone_number: value,
                  }))}
                />
              </div>

              <Button
                className="w-full"
                onClick={handleSaveProfile}
                disabled={isLoading || isProfileSaving}
              >
                {isProfileSaving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
              </Button>
            </div>
          </Card>
        </div>

        <div className="col-span-6">
          <Card>
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-5 h-5 text-[#7B61FF]" />
              <h3 className="text-[#1A1F36]">الإشعارات</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-[#F3F4F6] rounded-xl">
                <div>
                  <p className="text-[#1A1F36] font-medium">توصيات جديدة</p>
                  <p className="text-[#6B7280] text-sm">عند توفر نصائح مالية جديدة</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('notification_enabled')}
                  className={`w-12 h-6 ${toggleClass(settings.notification_enabled)} rounded-full relative transition-colors`}
                >
                  <div className={`absolute ${knobClass(settings.notification_enabled)} top-1 w-4 h-4 bg-white rounded-full transition-all`} />
                </button>
              </div>
            </div>
          </Card>
        </div>


        <div className="col-span-6">
          <Card>
            <div className="flex items-center gap-3 mb-6">
              <Globe className="w-5 h-5 text-[#7B61FF]" />
              <h3 className="text-[#1A1F36]">التفضيلات</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[#6B7280] text-sm mb-2">اللغة</label>
                <select
                  value={settings.language}
                  onChange={(event) => setSettings((prev) => ({
                    ...prev,
                    language: event.target.value,
                  }))}
                  className="w-full bg-[#F3F4F6] text-[#1A1F36] rounded-xl px-4 py-3 border border-gray-200 focus:border-[#7B61FF] focus:outline-none"
                >
                  <option value="ar">العربية</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div>
                <label className="block text-[#6B7280] text-sm mb-2">العملة</label>
                <select
                  value={settings.currency}
                  onChange={(event) => setSettings((prev) => ({
                    ...prev,
                    currency: event.target.value,
                  }))}
                  className="w-full bg-[#F3F4F6] text-[#1A1F36] rounded-xl px-4 py-3 border border-gray-200 focus:border-[#7B61FF] focus:outline-none"
                >
                  <option value="SAR">ريال سعودي (SAR)</option>
                  <option value="USD">دولار أمريكي (USD)</option>
                  <option value="EUR">يورو (EUR)</option>
                </select>
              </div>

              <div>
                <label className="block text-[#6B7280] text-sm mb-2">الميزانية الشهرية</label>
                <Input
                  type="number"
                  value={settings.monthly_budget}
                  onChange={(value) => setSettings((prev) => ({
                    ...prev,
                    monthly_budget: value,
                  }))}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-[#6B7280] text-sm mb-2">هدف الادخار</label>
                <Input
                  type="number"
                  value={settings.saving_goal}
                  onChange={(value) => setSettings((prev) => ({
                    ...prev,
                    saving_goal: value,
                  }))}
                  placeholder="0"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-[#F3F4F6] rounded-xl">
                <div className="flex items-center gap-3">
                  <Moon className="w-5 h-5 text-[#7B61FF]" />
                  <p className="text-[#1A1F36] font-medium">الوضع الداكن</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('dark_mode')}
                  className={`w-12 h-6 ${toggleClass(settings.dark_mode)} rounded-full relative transition-colors`}
                >
                  <div className={`absolute ${knobClass(settings.dark_mode)} top-1 w-4 h-4 bg-white rounded-full transition-all`} />
                </button>
              </div>

              <Button
                className="w-full"
                onClick={handleSaveSettings}
                disabled={isLoading || isSaving}
              >
                {isSaving ? 'جارٍ الحفظ...' : 'حفظ التفضيلات'}
              </Button>

              <p className="text-xs text-[#6B7280]">
                {isLoading ? 'جارٍ تحميل الإعدادات...' : `اللغة الحالية: ${languageLabel} · العملة الحالية: ${currencyLabel}`}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
