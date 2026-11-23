import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  CheckCircle2,
  MapPin,
  UserCheck,
  Video,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createInspectionRequest } from '../services/supabaseService';

const INSPECTION_FORMATS = [
  {
    id: 'physical_escort',
    label: 'In-Person Walkthrough',
    price: 0,
    priceLabel: 'Free',
    summary: 'Meet a GoDirect field inspector at the property to inspect together.'
  },
  {
    id: 'live_video_walkthrough',
    label: 'Live Video & Photo Report',
    price: 25000,
    priceLabel: '₦25,000',
    summary: 'Inspector visits for you, runs a live WhatsApp/Zoom call & sends photos.'
  }
];

const TIME_SLOTS = [
  '09:30 AM (WAT)',
  '11:00 AM (WAT)',
  '01:30 PM (WAT)',
  '03:00 PM (WAT)',
  '04:30 PM (WAT)'
];

export default function ScheduleTourModal({
  isOpen,
  onClose,
  property,
  onTourScheduled
}) {
  const { user, profile } = useAuth();

  const [serviceTier, setServiceTier] = useState('physical_escort');
  const [tourDate, setTourDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [tourTime, setTourTime] = useState(TIME_SLOTS[1]);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  useEffect(() => {
    if (user || profile) {
      setClientName(user?.user_metadata?.full_name || profile?.full_name || '');
      setClientEmail(user?.email || profile?.email || '');
      setClientPhone(user?.user_metadata?.phone || profile?.phone || '');
    }
  }, [user, profile]);

  useEffect(() => {
    if (isOpen) {
      setSubmittedRequest(null);
    }
  }, [isOpen, property?.id]);

  if (!isOpen || !property) return null;

  const activeFormat =
    INSPECTION_FORMATS.find((f) => f.id === serviceTier) || INSPECTION_FORMATS[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await createInspectionRequest({
      userId: user?.id || null,
      propertySource: 'platform',
      propertyId: property.id,
      serviceTier,
      externalAddress: property.address || property.location,
      externalCity: property.location,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      preferredDate: tourDate,
      preferredTime: tourTime,
      notes: notes.trim(),
      feeAmount: activeFormat.price
    });

    const record = result.success ? result.data : result.fallbackData;
    setSubmittedRequest(record);
    setIsSubmitting(false);
    if (onTourScheduled) onTourScheduled(record);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 flex flex-col max-h-[95dvh] sm:max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-[#122525] text-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#CC9955] shrink-0" />
            <h3 className="font-bold text-sm tracking-tight truncate">
              Book Property Inspection
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors shrink-0"
            aria-label="Close inspection modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!submittedRequest ? (
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto">
            {/* Property Summary */}
            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-neutral-50 border border-neutral-200">
              <img
                src={
                  property.images?.[0] ||
                  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80'
                }
                alt={property.title}
                className="w-16 h-14 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-sm text-[#122525] truncate">
                  {property.title}
                </h4>
                <p className="text-xs text-neutral-500 truncate flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-neutral-400 shrink-0" />
                  <span className="truncate">{property.location}</span>
                </p>
              </div>
            </div>

            {/* Walkthrough Format */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-700 block">
                Inspection format
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {INSPECTION_FORMATS.map((fmt) => {
                  const isSelected = serviceTier === fmt.id;
                  const Icon = fmt.id === 'live_video_walkthrough' ? Video : UserCheck;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setServiceTier(fmt.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-[#018F8B] bg-[#018F8B]/[0.05] ring-1 ring-[#018F8B]'
                          : 'border-neutral-200 bg-white hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-[#122525]">
                          <Icon
                            className={`w-4 h-4 ${
                              isSelected ? 'text-[#018F8B]' : 'text-neutral-400'
                            }`}
                          />
                          <span>{fmt.label}</span>
                        </span>
                        <span className="text-xs font-bold text-[#018F8B] shrink-0">
                          {fmt.priceLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-snug">
                        {fmt.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Preferred date *</span>
                </label>
                <input
                  type="date"
                  value={tourDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setTourDate(e.target.value)}
                  className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-xl px-3 text-xs font-medium text-[#122525] outline-none focus:bg-white focus:border-[#018F8B]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Time slot *</span>
                </label>
                <select
                  value={tourTime}
                  onChange={(e) => setTourTime(e.target.value)}
                  className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-xl px-3 text-xs font-medium text-[#122525] outline-none focus:bg-white focus:border-[#018F8B]"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 block">
                  Your name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-xl px-3 text-xs text-[#122525] outline-none focus:bg-white focus:border-[#018F8B]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 block">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-xl px-3 text-xs text-[#122525] outline-none focus:bg-white focus:border-[#018F8B]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 block">
                  WhatsApp / Phone *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+234 80..."
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-xl px-3 text-xs text-[#122525] outline-none focus:bg-white focus:border-[#018F8B]"
                />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-700 block">
                What should our inspector check? (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Water pressure, inverter/generator, street access, AC units..."
                rows={2}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#122525] outline-none focus:bg-white focus:border-[#018F8B] resize-none"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#018F8B] hover:bg-[#017774] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Scheduling inspection...</span>
                </>
              ) : (
                <span>
                  Confirm {activeFormat.label} ({activeFormat.priceLabel})
                </span>
              )}
            </button>
          </form>
        ) : (
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#018F8B]/10 text-[#018F8B] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-[#122525]">Inspection requested</h3>
              <p className="text-xs text-neutral-600">
                We&apos;ll confirm your inspector for <strong>{property.title}</strong> on{' '}
                <strong>{tourDate}</strong> at <strong>{tourTime}</strong>.
              </p>
            </div>

            <div className="max-w-sm mx-auto text-left bg-neutral-50 border border-neutral-200 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-neutral-500">Reference</span>
                <span className="font-mono font-semibold text-[#122525]">
                  {submittedRequest?.request_code || 'INS-CONFIRMED'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-neutral-500">Format</span>
                <span className="font-semibold text-[#122525]">{activeFormat.label}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-neutral-500">Contact</span>
                <span className="font-semibold text-[#122525]">{clientPhone}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-neutral-200">
                <span className="text-neutral-500">Fee</span>
                <span className="font-bold text-[#018F8B]">{activeFormat.priceLabel}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-[#122525] hover:bg-[#1c3737] text-white text-xs font-semibold transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
