import { redirect } from "next/navigation";

/**
 * The generic /book route no longer exists — bookings are per-property.
 * Redirect visitors to the property selector on the home page.
 */
export default function BookPage() {
  redirect("/");
}
