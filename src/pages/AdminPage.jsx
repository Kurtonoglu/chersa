import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import AdminLogin from '../components/admin/AdminLogin';
import AppointmentList from '../components/admin/AppointmentList';
import BlockedDaysManager from '../components/admin/BlockedDaysManager';

export default function AdminPage() {
  const { t } = useTranslation();
  const [session, setSession] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [blockedDays, setBlockedDays] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      loadAppointments();
      loadBlockedDays();
    }
  }, [session]);

  const loadAppointments = async () => {
    const { data } = await supabase
      .from('appointments')
      .select('*')
      .order('date', { ascending: true })
      .order('time_slot', { ascending: true });
    if (data) setAppointments(data);
  };

  const loadBlockedDays = async () => {
    const { data } = await supabase
      .from('blocked_days')
      .select('*')
      .order('date');
    if (data) setBlockedDays(data);
  };

  const handleCancel = async (id) => {
    if (!window.confirm(t('cancel_confirm'))) return;
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', id);
    if (error) {
      toast.error(t('error_generic'));
    } else {
      toast.success(t('cancel_success'));
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a))
      );
    }
  };

  const handleBlock = async (date, reason) => {
    const { error } = await supabase
      .from('blocked_days')
      .insert({ date, reason: reason || null });
    if (error) {
      toast.error(t('error_generic'));
    } else {
      toast.success(t('date_blocked_success'));
      await loadBlockedDays();
    }
  };

  const handleUnblock = async (id) => {
    const { error } = await supabase.from('blocked_days').delete().eq('id', id);
    if (error) {
      toast.error(t('error_generic'));
    } else {
      toast.success(t('date_unblocked_success'));
      setBlockedDays((prev) => prev.filter((d) => d.id !== id));
    }
  };

  const handleSignOut = () => supabase.auth.signOut();

  if (!session) {
    return <AdminLogin onLogin={setSession} />;
  }

  const tabs = ['appointments', 'blocked_days'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Admin</h1>
        <button
          onClick={handleSignOut}
          className="text-sm text-stone-400 hover:text-stone-700 transition-colors"
        >
          {t('admin_sign_out')}
        </button>
      </div>

      <div className="flex border-b border-stone-200 -mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            {t(`admin_${tab}`)}
          </button>
        ))}
      </div>

      <div className="pt-2">
        {activeTab === 'appointments' && (
          <AppointmentList appointments={appointments} onCancel={handleCancel} />
        )}
        {activeTab === 'blocked_days' && (
          <BlockedDaysManager
            blockedDays={blockedDays}
            onBlock={handleBlock}
            onUnblock={handleUnblock}
          />
        )}
      </div>
    </div>
  );
}
