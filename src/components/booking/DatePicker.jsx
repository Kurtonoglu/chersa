import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isBefore,
  isToday,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  startOfDay,
} from 'date-fns';
import { bs, enUS } from 'date-fns/locale';

const DAY_LABELS = {
  bs: ['Po', 'Ut', 'Sr', 'Če', 'Pe', 'Su', 'Ne'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
};

export default function DatePicker({ selectedDate, blockedDays, onSelect }) {
  const { i18n } = useTranslation();
  const locale = i18n.language === 'bs' ? bs : enUS;
  const today = startOfDay(new Date());
  const [viewDate, setViewDate] = useState(today);

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const isBlocked = (day) =>
    blockedDays.some((bd) => isSameDay(new Date(bd.date + 'T00:00:00'), day));
  const isPast = (day) => isBefore(day, today);
  const isDisabled = (day) => isPast(day) || isBlocked(day);

  const canGoPrev =
    viewDate.getMonth() !== today.getMonth() ||
    viewDate.getFullYear() !== today.getFullYear();

  const labels = DAY_LABELS[i18n.language === 'bs' ? 'bs' : 'en'];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setViewDate(subMonths(viewDate, 1))}
          disabled={!canGoPrev}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-stone-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-stone-600"
        >
          ‹
        </button>
        <span className="font-medium capitalize text-sm">
          {format(viewDate, 'MMMM yyyy', { locale })}
        </span>
        <button
          onClick={() => setViewDate(addMonths(viewDate, 1))}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-stone-100 transition-colors text-stone-600"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {labels.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-stone-400 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const disabled = isDisabled(day);
          const selected = selectedDate && isSameDay(day, selectedDate);
          const todayDay = isToday(day);
          const inMonth = day.getMonth() === viewDate.getMonth();
          const blocked = isBlocked(day);

          return (
            <button
              key={day.toISOString()}
              disabled={disabled}
              onClick={() => onSelect(day)}
              className={[
                'h-9 w-full rounded-lg text-sm transition-colors',
                !inMonth ? 'text-stone-300' : '',
                disabled && !blocked ? 'text-stone-300 cursor-not-allowed' : '',
                blocked && inMonth ? 'text-stone-300 line-through cursor-not-allowed' : '',
                !disabled ? 'hover:bg-stone-100 cursor-pointer' : '',
                todayDay && !selected ? 'font-semibold text-amber-600' : '',
                selected
                  ? 'bg-stone-900 text-white font-semibold hover:bg-stone-800'
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
}
