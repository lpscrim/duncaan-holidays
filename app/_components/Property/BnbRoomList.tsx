import Link from "next/link";
import ContactButton from "@/_components/Contact/ContactButton";
import { bookingEnabled } from "@/lib/features";

interface Room {
  id: string;
  slug: string;
  name: string;
  nightlyRate: number;
  minNights: number;
  isActive: boolean;
}

export default function BnbRoomList({ rooms, contactPhone }: { rooms: Room[]; contactPhone?: string }) {
  if (rooms.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-16">
      <h2 className="text-2xl font-bold text-strong mb-8">Choose Your Room</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="border border-soft rounded-lg p-6 bg-accent hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-strong mb-2">{room.name}</h3>
            {room.nightlyRate > 0 && (
              <p className="text-muted text-sm mb-4">
                From{" "}
                <span className="font-semibold">
                  £{Math.round(room.nightlyRate / 100)}
                </span>{" "}
                / night
                {room.minNights > 1 && (
                  <> · {room.minNights} night minimum</>
                )}
              </p>
            )}
            {room.isActive ? (
              bookingEnabled ? (
                <Link
                  href={`/${room.slug}/book`}
                  className="inline-block bg-button text-accent px-5 py-2 rounded-md text-sm font-medium hover:bg-secondary transition-colors"
                >
                  Book this room
                </Link>
              ) : (
                <ContactButton
                  aria-label="Enquire"
                  className="inline-block bg-button text-accent px-5 py-2 rounded-md text-sm font-medium hover:bg-secondary transition-colors"
                  contactPhone={contactPhone}
                  propertyName={room.name}
                  minNights={room.minNights}
                >
                  Enquire
                </ContactButton>
              )
            ) : (
              <span className="text-sm text-subtle">Not currently available</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
