// All 30-minute slots from 09:00 to 17:30 (last slot ends at 18:00)
export const ALL_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

export default function TimeSlotGrid({ bookedSlots, selectedSlot, onSelect }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {ALL_SLOTS.map((slot) => {
        const booked = bookedSlots.includes(slot);
        const selected = selectedSlot === slot;

        return (
          <button
            key={slot}
            disabled={booked}
            onClick={() => onSelect(slot)}
            className={[
              'py-3 rounded-lg text-sm font-medium transition-colors',
              booked
                ? 'bg-stone-100 text-stone-300 cursor-not-allowed'
                : 'border border-stone-200 hover:border-stone-400 text-stone-700',
              selected
                ? 'bg-stone-900 text-white border-stone-900 hover:border-stone-900 hover:bg-stone-800'
                : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {slot}
          </button>
        );
      })}
    </div>
  );
}
