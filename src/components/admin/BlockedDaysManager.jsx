import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format, parseISO } from 'date-fns';
import { bs, enUS } from 'date-fns/locale';

export default function BlockedDaysManager({ blockedDays, onBlock, onUnblock }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'bs' ? bs : enUS;
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');

  const today = format(new Date(), 'yyyy-MM-dd');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date) return;
    onBlock(date, reason);
    setDate('');
    setReason('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2 flex-wrap">
        <div className="flex-1 min-w-32">
          <label className="block text-xs font-medium text-stone-500 mb-1">
            {t('block_date_label')}
          </label>
          <input
            type="date"
            value={date}
            min={today}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
          />
        </div>
        <div className="flex-1 min-w-40 flex flex-col justify-end">
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t('block_reason_placeholder')}
            className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={!date}
            className="bg-stone-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-40"
          >
            {t('block_date')}
          </button>
        </div>
      </form>

      {blockedDays.length > 0 && (
        <div className="space-y-2">
          {[...blockedDays]
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((bd) => (
              <div
                key={bd.id}
                className="flex items-center justify-between bg-white border border-stone-200 rounded-lg px-4 py-2.5"
              >
                <div className="text-sm">
                  <span className="font-medium">
                    {format(parseISO(bd.date + 'T00:00:00'), 'd MMMM yyyy', { locale })}
                  </span>
                  {bd.reason && (
                    <span className="text-stone-400 ml-2">— {bd.reason}</span>
                  )}
                </div>
                <button
                  onClick={() => onUnblock(bd.id)}
                  className="text-xs text-stone-400 hover:text-red-600 font-medium transition-colors"
                >
                  {t('unblock_date')}
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
