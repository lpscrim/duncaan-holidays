/**
 * Feature flags read from environment variables.
 *
 * `NEXT_PUBLIC_BOOKING_ENABLED` — set to "false" to switch off the online
 * booking system site-wide. When disabled:
 *  - "Book Now" / "Book this room" buttons open the contact form instead of
 *    navigating to a booking page.
 *  - The "BOOK" nav link is hidden.
 *  - Booking-related options (nav link, dashboard cards, /admin/bookings)
 *    are hidden/redirected in the admin panel.
 *
 * Defaults to enabled (`true`) when unset.
 */
export const bookingEnabled = process.env.NEXT_PUBLIC_BOOKING_ENABLED !== "false";
