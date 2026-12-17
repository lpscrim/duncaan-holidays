/**
 * Feature flags read from environment variables.
 *
 * `NEXT_PUBLIC_BOOKING_ENABLED` — the online booking system (Stripe payments,
 * Beds24 webhook, booking admin) is off unless this is exactly "true". The code
 * is kept for future use. When disabled:
 *  - "Book Now" / "Book this room" buttons open the contact form instead of
 *    navigating to a booking page.
 *  - The "BOOK" nav link is hidden.
 *  - Booking-related options (nav link, dashboard cards, /admin/bookings)
 *    are hidden/redirected in the admin panel.
 *  - The payment, Stripe webhook and Beds24 webhook endpoints return 404, the
 *    booking success pages redirect, and bookings can't be cancelled/refunded.
 *
 * Enquiries, the calendar, seasonal prices and iCal availability are separate
 * and always on.
 *
 * Before switching it back on, set the Stripe keys and BEDS24_WEBHOOK_SECRET
 * (the Beds24 webhook rejects everything without it), then redeploy.
 */
export const bookingEnabled = process.env.NEXT_PUBLIC_BOOKING_ENABLED === "true";
