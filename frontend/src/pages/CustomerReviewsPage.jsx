import { useMemo, useState } from 'react';
import { CheckCircle2, EyeOff, Globe, Star } from 'lucide-react';

const SEED_REVIEWS = [
  {
    id: 'REV-01',
    bookingId: '#RES-8832',
    customerName: 'Tharushi Bandara',
    vehicle: 'Suzuki Swift GLX',
    rating: 5.0,
    status: 'Published',
    comment:
      'Pickup at Colombo Airport was fast and smooth. The car was spotless and fuel-efficient for our Kandy trip.',
  },
  {
    id: 'REV-02',
    bookingId: '#RES-8827',
    customerName: 'Sahan Wickramasinghe',
    vehicle: 'Toyota RAV4 Hybrid',
    rating: 4.5,
    status: 'Pending Review',
    comment:
      'Great hybrid SUV for family travel. Digital agreement signing saved us 15 minutes at the counter.',
  },
];

export default function CustomerReviewsPage({
  reservations = [],
  onAddReview,
}) {
  const initialReviews = useMemo(() => {
    const fromBookings = reservations
      .filter((r) => r.review && String(r.review).trim().length > 0)
      .map((r, idx) => ({
        id: `BOOK-${r.id || idx}`,
        bookingId: r.refLabel || `#${r.id}`,
        customerName: r.customer?.fullName || 'Customer',
        vehicle: r.vehicle || 'Toyota RAV4 Hybrid',
        rating: Number(r.rating || 5),
        status: r.reviewStatus || 'Published',
        comment: r.review,
      }));

    const existingIds = new Set(fromBookings.map((item) => item.bookingId));
    const extras = SEED_REVIEWS.filter((s) => !existingIds.has(s.bookingId));
    return [...fromBookings, ...extras];
  }, [reservations]);

  const [reviews, setReviews] = useState(initialReviews);
  const [selectedId, setSelectedId] = useState(reservations[0]?.id || '');
  const [rating, setRating] = useState('5.0');
  const [comment, setComment] = useState('');
  const [toast, setToast] = useState('');

  const allReviews = useMemo(() => {
    const map = new Map();
    initialReviews.forEach((r) => map.set(r.id, r));
    reviews.forEach((r) => map.set(r.id, r));
    return Array.from(map.values());
  }, [initialReviews, reviews]);

  const pendingCount = allReviews.filter((r) => r.status === 'Pending Review').length;

  const updateModeration = (id, nextStatus) => {
    setReviews((prev) => {
      const base = prev.length ? prev : allReviews;
      const exists = base.some((r) => r.id === id);
      if (exists) {
        return base.map((r) => (r.id === id ? { ...r, status: nextStatus } : r));
      }
      return allReviews.map((r) => (r.id === id ? { ...r, status: nextStatus } : r));
    });
    setToast(
      nextStatus === 'Published'
        ? 'Review published to fleet listing.'
        : 'Review hidden from public view.'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const booking = reservations.find((r) => r.id === selectedId) || reservations[0];
    const newItem = {
      id: `REV-${Date.now()}`,
      bookingId: booking ? `#${booking.id}` : '#RES-8850',
      customerName: booking?.customer?.fullName || 'Customer',
      vehicle: booking?.vehicle || 'Toyota RAV4 Hybrid',
      rating: Number(rating) || 5,
      status: 'Pending Review',
      comment: comment.trim(),
    };
    setReviews((prev) => [newItem, ...prev]);
    if (booking && onAddReview) {
      onAddReview(booking.id, Number(rating) || 5, comment.trim());
    }
    setComment('');
    setToast('Feedback submitted for moderation.');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold text-[#0F172A]">
          Customer Feedback, Ratings &amp; Reviews
        </h1>
        <p className="text-[13px] text-[#64748B]">
          Monitor post-return customer satisfaction, vehicle ratings, and moderate published reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <div className="text-[12px] font-medium text-[#64748B]">Average Fleet Rating</div>
          <div className="text-[26px] font-bold text-[#2563EB] mt-1">4.8 / 5.0</div>
          <div className="text-[12px] text-[#64748B] mt-1">Based on 142 completed rentals</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <div className="text-[12px] font-medium text-[#64748B]">5-Star Reviews</div>
          <div className="text-[26px] font-bold text-[#0F172A] mt-1">84%</div>
          <div className="text-[12px] text-[#64748B] mt-1">119 five-star submissions</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <div className="text-[12px] font-medium text-[#64748B]">Pending Moderation</div>
          <div className="text-[26px] font-bold text-[#0F172A] mt-1">{pendingCount}</div>
          <div className="text-[12px] text-[#64748B] mt-1">Ready for agent approval</div>
        </div>
      </div>

      {toast && (
        <div className="bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] rounded-[8px] px-4 py-2.5 text-[13px] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="text-xs font-medium underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-3.5">
        {allReviews.map((item) => {
          const isPublished = item.status === 'Published';
          return (
            <article
              key={item.id}
              className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="font-semibold text-[#0F172A]">{item.customerName}</span>
                  <span className="text-[#2563EB] font-medium text-[12px]">{item.bookingId}</span>
                  <span className="text-[#64748B] text-[12px]">{item.vehicle}</span>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                    isPublished
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  <Star className="w-3 h-3 fill-current" />
                  <span>
                    {Number(item.rating).toFixed(1)} · {item.status}
                  </span>
                </span>
              </div>

              <p className="text-[13px] text-[#334155]">{item.comment}</p>

              {!isPublished && (
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => updateModeration(item.id, 'Hidden')}
                    className="h-[34px] px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-[#334155] text-[12px] font-medium flex items-center gap-1.5 hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide Review</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateModeration(item.id, 'Published')}
                    className="h-[34px] px-3.5 rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[12px] font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Publish Review</span>
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-3"
      >
        <h2 className="text-[15px] font-semibold text-[#0F172A]">Log Post-Return Feedback</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px]"
          >
            {reservations.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} — {r.customer?.fullName || 'Customer'}
              </option>
            ))}
          </select>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px]"
          >
            {['5.0', '4.5', '4.0', '3.5', '3.0'].map((val) => (
              <option key={val} value={val}>
                {val} Stars
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="h-[40px] px-4 rounded-[6px] bg-[#2563EB] text-white text-[13px] font-medium cursor-pointer"
          >
            Submit Review
          </button>
        </div>
        <textarea
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add customer review comment..."
          className="w-full p-3 rounded-[6px] border border-[#CBD5E1] text-[13px]"
        />
      </form>
    </div>
  );
}