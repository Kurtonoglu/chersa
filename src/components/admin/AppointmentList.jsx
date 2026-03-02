import { useTranslation } from 'react-i18next';
import { format, parseISO } from 'date-fns';
import { bs, enUS } from 'date-fns/locale';

export default function AppointmentList({ appointments, onCancel }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'bs' ? bs : enUS;

  if (appointments.length === 0) {
    return <p className="text-sm text-stone-500">{t('admin_no_appointments')}</p>;
  }

  // Group by date
  const grouped = appointments.reduce((acc, apt) => {
    if (!acc[apt.date]) acc[apt.date] = [];
    acc[apt.date].push(apt);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort();

  return (
    <div className="space-y-6">
      {sortedDates.map((dateStr) => (
        <div key={dateStr}>
          <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">
            {format(parseISO(dateStr), 'EEEE, d MMMM yyyy', { locale })}
          </h3>
          <div className="space-y-2">
            {grouped[dateStr]
              .sort((a, b) => a.time_slot.localeCompare(b.time_slot))
              .map((apt) => (
                <div
                  key={apt.id}
                  className={`flex items-center justify-between border rounded-lg px-4 py-3 ${
                    apt.status === 'cancelled'
                      ? 'bg-stone-50 border-stone-100'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="text-sm flex items-center gap-2 flex-wrap">
                    <span className="font-semibold tabular-nums">
                      {apt.time_slot.slice(0, 5)}
                    </span>
                    <span className="text-stone-300">·</span>
                    <span className={apt.status === 'cancelled' ? 'line-through text-stone-400' : ''}>
                      {apt.client_name}
                    </span>
                    <span className="text-stone-300">·</span>
                    <span className="text-stone-400">{apt.phone}</span>
                  </div>
                  {apt.status === 'confirmed' ? (
                    <button
                      onClick={() => onCancel(apt.id)}
                      className="text-xs text-red-500 hover:text-red-700 font-medium ml-2 shrink-0"
                    >
                      {t('cancel_appointment')}
                    </button>
                  ) : (
                    <span className="text-xs text-stone-400 ml-2 shrink-0">
                      {t('cancelled')}
                    </span>
                  )}
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
