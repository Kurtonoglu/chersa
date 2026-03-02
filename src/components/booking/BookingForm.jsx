import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { bs, enUS } from 'date-fns/locale';

export default function BookingForm({ selectedDate, selectedSlot, onSubmit, onBack, loading }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'bs' ? bs : enUS;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = t('error_name_required');
    const rawPhone = phone.replace(/[\s\-]/g, '');
    if (!rawPhone || !/^\+?[0-9]{8,15}$/.test(rawPhone)) {
      errs.phone = t('error_phone_invalid');
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    // Normalize: prepend +387 if no country code
    const raw = phone.replace(/[\s\-]/g, '');
    const normalized = raw.startsWith('+') ? raw : `+387${raw.replace(/^0/, '')}`;
    onSubmit({ name: name.trim(), phone: normalized });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="bg-stone-100 rounded-lg px-4 py-3 text-sm text-stone-600 font-medium">
        {format(selectedDate, 'EEEE, d MMMM yyyy', { locale })} · {selectedSlot}
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          {t('name_label')}
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('name_placeholder')}
          className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400 ${
            errors.name ? 'border-red-400' : 'border-stone-300'
          }`}
        />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          {t('phone_label')}
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={t('phone_placeholder')}
          className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400 ${
            errors.phone ? 'border-red-400' : 'border-stone-300'
          }`}
        />
        {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 border border-stone-300 text-stone-600 py-2.5 rounded-lg text-sm font-medium hover:bg-stone-50 transition-colors"
        >
          {t('back')}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-stone-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-50"
        >
          {loading ? t('loading') : t('send_code')}
        </button>
      </div>
    </form>
  );
}
