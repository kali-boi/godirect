import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function UserReviewsPage() {
  const [reviews] = useState([]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">My reviews</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Feedback you&apos;ve shared after completed stays and property inspections.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Reviews submitted', value: reviews.length },
          { label: 'Average rating', value: avgRating },
          { label: 'Helpful votes', value: reviews.reduce((a, r) => a + (r.helpfulCount || 0), 0) }
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-1">
            <span className="text-xs font-medium text-neutral-500">{s.label}</span>
            <div className="text-2xl font-bold text-[#122525]">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center space-y-2">
            <Star className="w-7 h-7 text-neutral-300 mx-auto" />
            <p className="text-sm font-semibold text-[#122525]">No reviews yet</p>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Once you complete a stay or inspection, you&apos;ll be able to rate the property and landlord here.
            </p>
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-3">
              <div className="flex items-center gap-3.5">
                <img src={r.image} alt={r.property} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-sm text-[#122525] truncate">{r.property}</h4>
                  <p className="text-xs text-neutral-500">
                    {r.host} · {r.stayDate}
                  </p>
                  <div className="flex items-center gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < r.rating ? 'text-[#CC9955] fill-[#CC9955]' : 'text-neutral-200 fill-neutral-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed">{r.review}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
