import { redirect } from "next/navigation";

/**
 * The generic /rooms route no longer exists � rooms are per-property.
 * Redirect visitors to the property selector on the home page.
 */
export default function RoomsPage() {
  redirect("/");
}

