import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { bs, enUS } from 'date-fns/locale';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import DatePicker from '../components/booking/DatePicker';
import TimeSlotGrid, { ALL_SLOTS } from '../components/booking/TimeSlotGrid';
import BookingForm from '../components/booking/BookingForm';
import PhoneVerification from '../components/booking/PhoneVerification';

export default function BookingPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'bs' ? bs : enUS;

  const [step, setStep] = useState('select'); // select | details | verify | confirmed
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [blockedDays, setBlockedDays] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null); // { name, phone }

  useEffect(() => {
    loadBlockedDays();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      setSelectedSlot(null);
      loadBookedSlots(selectedDate);
    }
  }, [selectedDate]);

  const loadBlockedDays = async () => {
    const { data } = await supabase.from('blocked_days').select('date');
    if (data) setBlockedDays(data);
  };

  const loadBookedSlots = async (date) => {
    setLoadingSlots(true);
    const dateStr = format(date, 'yyyy-MM-dd');
    const { data } = await supabase
      .from('appointments')
      .select('time_slot')
      .eq('date', dateStr)
      .eq('status', 'confirmed');
    if (data) setBookedSlots(data.map((d) => d.time_slot.slice(0, 5)));
    setLoadingSlots(false);
  };

  const handleDetailsSubmit = async ({ name, phone }) => {
    setLoading(true);
    try {
      const { error } = await supabase.functions.invoke('send-otp', {
        body: { phone },
      });
      if (error) throw error;
      setBooking({ name, phone });
      setStep('verify');
    } catch {
      toast.error(t('error_generic'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (otp) => {
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const { data, error } = await supabase.functions.invoke('create-booking', {
        body: {
          phone: booking.phone,
          code: otp,
          name: booking.name,
          date: dateStr,
          time_slot: selectedSlot,
        },
      });

      if (error) throw error;

      if (!data.success) {
        if (data.error === 'invalid_otp') {
          toast.error(t('error_otp_invalid'));
        } else if (data.error === 'slot_taken') {
          toast.error(t('error_slot_taken'));
          await loadBookedSlots(selectedDate);
          setStep('select');
        } else {
          toast.error(t('error_generic'));
        }
        return;
      }

      setStep('confirmed');
    } catch {
      toast.error(t('error_generic'));
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      await supabase.functions.invoke('send-otp', { body: { phone: booking.phone } });
      toast.success(t('otp_sent', { phone: booking.phone }));
    } catch {
      toast.error(t('error_generic'));
    }
  };

  const reset = () => {
    setStep('select');
    setSelectedDate(null);
    setSelectedSlot(null);
    setBooking(null);
    setBookedSlots([]);
  };

  const allSlotsFull = bookedSlots.length >= ALL_SLOTS.length;

  return (
    <div>
      {step === 'select' && (
        <div className="space-y-8">
          <div>
            <h1 className="font-semibold text-2xl mb-1">{t('app_title')}</h1>
            <p className="text-stone-500 text-sm">{t('tagline')}</p>
          </div>

          <div>
            <h2 className="font-medium text-base mb-3">{t('step_date')}</h2>
            <DatePicker
              selectedDate={selectedDate}
              blockedDays={blockedDays}
              onSelect={setSelectedDate}
            />
          </div>

          {selectedDate && (
            <div>
              <h2 className="font-medium text-base mb-3">{t('step_time')}</h2>
              {loadingSlots ? (
                <p className="text-sm text-stone-400">{t('loading')}</p>
              ) : allSlotsFull ? (
                <p className="text-sm text-stone-500">{t('no_slots_available')}</p>
              ) : (
                <TimeSlotGrid
                  bookedSlots={bookedSlots}
                  selectedSlot={selectedSlot}
                  onSelect={setSelectedSlot}
                />
              )}
            </div>
          )}

          {selectedDate && selectedSlot && (
            <button
              onClick={() => setStep('details')}
              className="w-full bg-stone-900 text-white py-3 rounded-lg font-medium hover:bg-stone-700 transition-colors"
            >
              {t('step_details')} →
            </button>
          )}
        </div>
      )}

      {step === 'details' && (
        <div>
          <h2 className="font-semibold text-lg mb-6">{t('step_details')}</h2>
          <BookingForm
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            onSubmit={handleDetailsSubmit}
            onBack={() => setStep('select')}
            loading={loading}
          />
        </div>
      )}

      {step === 'verify' && (
        <div>
          <h2 className="font-semibold text-lg mb-6">{t('step_verify')}</h2>
          <PhoneVerification
            phone={booking.phone}
            onVerify={handleVerify}
            onResend={handleResendOtp}
            onBack={() => setStep('details')}
            loading={loading}
          />
        </div>
      )}

      {step === 'confirmed' && (
        <div className="text-center space-y-4 py-12">
          <div className="w-16 h-16 bg-stone-900 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="font-semibold text-xl">{t('booking_confirmed')}</h2>
          <p className="text-stone-600 text-sm">
            {t('booking_details', {
              date: format(selectedDate, 'EEEE, d MMMM yyyy', { locale }),
              time: selectedSlot,
            })}
          </p>
          <button
            onClick={reset}
            className="mt-4 text-sm text-stone-500 hover:text-stone-800 underline underline-offset-2 transition-colors"
          >
            {t('book_another')}
          </button>
        </div>
      )}
    </div>
  );
}
