import React, { useState } from 'react';
import { Star, MessageSquare } from 'lucide-react';

export default function LandlordReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [replyDraft, setReplyDraft] = useState({});
  const [replyOpen, setReplyOpen] = useState(null);

  const submitReply = (id) => {
    if (!replyDraft[id]) return;
    setReviews(reviews.map((r) => (r.id === id ? { ...r, hostReply: replyDraft[id] } : r)));
    setReplyOpen(null);
    setReplyDraft({ ...replyDraft, [id]: '' });
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Reviews</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Read and respond to verified guest feedback across your properties.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Average rating', value: avgRating },
          { label: 'Total reviews', value: reviews.length },
          { label: '5-star reviews', value: reviews.filter((r) => r.rating === 5).length }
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
            <p className="text-sm font-semibold text-[#122525]">No guest reviews yet</p>
            <p className="text-xs text-neutral-500">
              Reviews submitted after completed stays will appear here.
            </p>
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="bg-white p-5 rounded-xl border border-neutral-200 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-sm text-[#122525]">{r.guestName}</h4>
                  <p className="text-xs text-neutral-500">
                    {r.property} · {r.date}
                  </p>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array(r.rating)
                    .fill(null)
                    .map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-[#CC9955] fill-[#CC9955]" />
                    ))}
                </div>
              </div>

              <p className="text-sm text-neutral-700 leading-relaxed">{r.review}</p>

              {r.hostReply ? (
                <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3.5 text-xs space-y-1">
                  <span className="font-semibold text-[#018F8B] block">Your reply</span>
                  <p className="text-neutral-700">{r.hostReply}</p>
                </div>
              ) : replyOpen === r.id ? (
                <div className="space-y-2 pt-2 border-t border-neutral-100">
                  <textarea
                    rows={3}
                    placeholder="Write a public response..."
                    value={replyDraft[r.id] || ''}
                    onChange={(e) => setReplyDraft({ ...replyDraft, [r.id]: e.target.value })}
                    className="w-full text-sm p-3 rounded-lg border border-neutral-200 outline-none focus:border-[#018F8B] resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setReplyOpen(null)}
                      className="px-3.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => submitReply(r.id)}
                      className="px-4 py-1.5 rounded-lg bg-[#122525] text-white text-xs font-semibold"
                    >
                      Post reply
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setReplyOpen(r.id)}
                  className="text-xs font-semibold text-[#018F8B] hover:underline inline-flex items-center gap-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
