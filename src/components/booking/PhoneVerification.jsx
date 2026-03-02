import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const OTP_TTL = 120;

export default function PhoneVerification({ phone, onVerify, onResend, onBack, loading }) {
  const { t } = useTranslation();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(OTP_TTL);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleResend = () => {
    setOtp('');
    setError('');
    setTimeLeft(OTP_TTL);
    onResend();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError(t('error_otp_invalid'));
      return;
    }
    setError('');
    onVerify(otp);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-sm text-stone-600">{t('otp_sent', { phone })}</p>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          {t('otp_label')}
        </label>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          placeholder={t('otp_placeholder')}
          autoFocus
          className={`w-full border rounded-lg px-3 py-3 text-center tracking-[0.5em] text-lg font-mono focus:outline-none focus:ring-2 focus:ring-stone-400 ${
            error ? 'border-red-400' : 'border-stone-300'
          }`}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>

      <div className="flex items-center justify-between text-xs text-stone-400">
        <span>{t('code_expires_in', { seconds: timeLeft })}</span>
        {timeLeft === 0 && (
          <button
            type="button"
            onClick={handleResend}
            className="text-stone-600 hover:underline font-medium"
          >
            {t('resend_code')}
          </button>
        )}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 border border-stone-300 text-stone-600 py-2.5 rounded-lg text-sm font-medium hover:bg-stone-50 transition-colors"
        >
          {t('back')}
        </button>
        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="flex-1 bg-stone-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-stone-700 transition-colors disabled:opacity-50"
        >
          {loading ? t('loading') : t('verify')}
        </button>
      </div>
    </form>
  );
}
