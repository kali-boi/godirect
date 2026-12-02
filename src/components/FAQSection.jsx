import React, { useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';

export default function FAQSection({ onOpenHostPortal }) {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: 'How does renting without agency fees work?',
      a: 'You message, inspect, and book directly with verified property owners on GoDirect — there is no 10% broker commission added to your rent.',
    },
    {
      q: 'How does the 24-hour check-in escrow protect me?',
      a: 'For short-let bookings, your payment stays in escrow until 24 hours after check-in so you can confirm the property matches the listing.',
    },
    {
      q: 'Can I inspect a property before paying?',
      a: 'Yes. Tap "Inspect" on any listing to schedule a free in-person walkthrough with a GoDirect inspector, or request a live video walkthrough if you are away.',
    },
    {
      q: 'How do I list my property as a landlord?',
      a: 'Click "List property" at the top of the page, add your property details and ownership verification, and publish once approved.',
    },
  ];

  return (
    <section className="py-14 bg-white border-t border-neutral-200/80">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl font-bold text-[#122525] tracking-tight">
              Common questions
            </h2>

            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {faqs.map((faq, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={idx} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="w-full text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#122525] hover:text-[#018F8B] transition-colors"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-neutral-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#018F8B]' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <p className="pt-2.5 text-sm text-neutral-600 leading-relaxed pr-6">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FAFAFA] border border-neutral-200 p-6 sm:p-7 rounded-2xl space-y-4">
            <h3 className="text-xl font-bold text-[#122525]">
              Have a property to rent out?
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              List directly on GoDirect, connect with verified tenants and short-let guests, and receive payouts straight to your bank account.
            </p>
            <button
              type="button"
              onClick={onOpenHostPortal}
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 rounded-xl bg-[#122525] hover:bg-[#1c3737] text-white font-semibold text-sm transition-colors"
            >
              <span>List your property</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
