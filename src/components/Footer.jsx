import React from 'react';

export default function Footer({ setActiveView, onOpenHostPortal }) {
  return (
    <footer className="bg-[#122525] text-white py-12 border-t border-white/10">
      <div className="container space-y-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          {/* Brand */}
          <div className="space-y-3 max-w-sm">
            <div className="inline-flex bg-white px-2.5 py-1.5 rounded-lg">
              <img
                src="/images/logo.png"
                alt="GoDirect"
                className="h-6 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              Direct short-lets and annual rentals across Lagos, Abuja, and Port Harcourt with 24-hour check-in escrow.
            </p>
          </div>

          {/* Simple Navigation Columns */}
          <div className="flex flex-wrap gap-12 text-sm">
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                Browse
              </h4>
              <ul className="space-y-2 text-white/80">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('explore');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    All properties
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('short-lets');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Short-lets
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('rentals');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Annual rentals
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                Landlords
              </h4>
              <ul className="space-y-2 text-white/80">
                <li>
                  <button
                    type="button"
                    onClick={onOpenHostPortal}
                    className="hover:text-white transition-colors"
                  >
                    List a property
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenHostPortal}
                    className="hover:text-white transition-colors"
                  >
                    Host portal
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-white/10 text-xs text-white/55">
          <div>© {new Date().getFullYear()} GoDirect Technologies Ltd. All rights reserved.</div>
          <div>NGN (₦) · RC 7291840 · Nigeria</div>
        </div>
      </div>
    </footer>
  );
}
