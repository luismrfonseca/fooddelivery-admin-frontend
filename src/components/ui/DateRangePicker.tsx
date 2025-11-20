'use client';

import { useState } from 'react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

export interface DateRange {
  startDate: Date;
  endDate: Date;
  label: string;
}

interface DateRangePickerProps {
  /** Current selected range */
  value: DateRange;
  /** Callback when range changes */
  onChange: (range: DateRange) => void;
  /** Custom className */
  className?: string;
}

const PRESET_RANGES: DateRange[] = [
  {
    startDate: startOfDay(new Date()),
    endDate: endOfDay(new Date()),
    label: 'Today',
  },
  {
    startDate: startOfDay(subDays(new Date(), 1)),
    endDate: endOfDay(subDays(new Date(), 1)),
    label: 'Yesterday',
  },
  {
    startDate: startOfDay(subDays(new Date(), 6)),
    endDate: endOfDay(new Date()),
    label: 'Last 7 Days',
  },
  {
    startDate: startOfDay(subDays(new Date(), 29)),
    endDate: endOfDay(new Date()),
    label: 'Last 30 Days',
  },
  {
    startDate: startOfDay(subDays(new Date(), 89)),
    endDate: endOfDay(new Date()),
    label: 'Last 90 Days',
  },
];

/**
 * DateRangePicker Component
 *
 * Date range selector with preset options and custom date inputs
 *
 * @example
 * ```tsx
 * const [dateRange, setDateRange] = useState<DateRange>({
 *   startDate: startOfDay(subDays(new Date(), 7)),
 *   endDate: endOfDay(new Date()),
 *   label: 'Last 7 Days',
 * });
 *
 * <DateRangePicker value={dateRange} onChange={setDateRange} />
 * ```
 */
export function DateRangePicker({ value, onChange, className = '' }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customStart, setCustomStart] = useState(format(value.startDate, 'yyyy-MM-dd'));
  const [customEnd, setCustomEnd] = useState(format(value.endDate, 'yyyy-MM-dd'));
  const [showCustom, setShowCustom] = useState(false);

  const handlePresetSelect = (range: DateRange) => {
    onChange(range);
    setIsOpen(false);
    setShowCustom(false);
  };

  const handleCustomApply = () => {
    const startDate = startOfDay(new Date(customStart));
    const endDate = endOfDay(new Date(customEnd));

    if (startDate > endDate) {
      alert('Start date must be before end date');
      return;
    }

    onChange({
      startDate,
      endDate,
      label: `${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d, yyyy')}`,
    });
    setIsOpen(false);
    setShowCustom(false);
  };

  const formatDisplayDate = (range: DateRange) => {
    const { startDate, endDate, label } = range;
    const isPreset = PRESET_RANGES.some((preset) => preset.label === label);

    if (isPreset) {
      return label;
    }

    return `${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d, yyyy')}`;
  };

  return (
    <div className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <svg
          className="w-5 h-5 text-gray-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span className="text-sm font-medium">{formatDisplayDate(value)}</span>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />

          {/* Dropdown Content */}
          <div className="absolute z-20 mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
            {!showCustom ? (
              <>
                {/* Preset Ranges */}
                <div className="p-2">
                  {PRESET_RANGES.map((range, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handlePresetSelect(range)}
                      className={`
                        w-full text-left px-4 py-2 rounded-md text-sm transition-colors
                        ${value.label === range.label
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                        }
                      `}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>

                {/* Custom Range Button */}
                <div className="border-t border-gray-200 p-2">
                  <button
                    type="button"
                    onClick={() => setShowCustom(true)}
                    className="w-full text-left px-4 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Custom Range
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Custom Date Inputs */}
                <div className="p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      max={customEnd}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      min={customStart}
                      max={format(new Date(), 'yyyy-MM-dd')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Custom Actions */}
                <div className="border-t border-gray-200 p-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustom(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCustomApply}
                    className="flex-1 px-4 py-2 bg-blue-600 rounded-md text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
