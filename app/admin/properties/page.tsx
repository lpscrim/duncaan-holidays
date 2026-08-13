import { getAllPropertiesAdmin } from "@/lib/data";
import Link from "next/link";

export const dynamic = "force-dynamic";

type PropertyAdminRow = Awaited<ReturnType<typeof getAllPropertiesAdmin>>[number];

const TYPE_LABELS: Record<string, string> = {
  property: "Property",
  group: "Group (B&B)",
  room: "Room",
};

export default async function PropertiesAdminPage() {
  const properties: PropertyAdminRow[] = await getAllPropertiesAdmin();
  const topLevel = properties.filter((p: PropertyAdminRow) => !p.parentId);
  const rooms = properties.filter((p: PropertyAdminRow) => p.parentId);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-strong">Properties</h1>
          <p className="text-muted text-sm mt-1">
            Manage your properties, iCal feeds, pricing and availability
          </p>
        </div>
        <Link href="/admin" className="text-sm text-muted hover:text-strong">
          ← Dashboard
        </Link>
      </div>

      <div className="space-y-4">
        {topLevel.map((property) => {
          const propertyRooms = rooms.filter((r) => r.parentId === property.id);
          return (
            <div key={property.id} className="bg-accent rounded-lg border border-soft overflow-hidden">
              <div className="flex items-center justify-between p-5">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      property.isActive ? "bg-primary" : "bg-surface-muted"
                    }`}
                  />
                  <div>
                    <h2 className="font-semibold text-strong">{property.name}</h2>
                    <p className="text-xs text-subtle">
                      /{property.slug} · {TYPE_LABELS[property.type] ?? property.type}
                      {!property.isActive && " · Inactive"}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/admin/properties/${property.slug}`}
                  className="text-sm font-medium text-muted border border-soft px-3 py-1.5 rounded-md hover:bg-surface-soft"
                >
                  Edit
                </Link>
              </div>

              {propertyRooms.length > 0 && (
                <div className="border-t border-soft divide-y divide-soft">
                  {propertyRooms.map((room) => (
                    <div key={room.id} className="flex items-center justify-between px-5 py-3 bg-surface-soft/60">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            room.isActive ? "bg-primary" : "bg-surface-muted"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-medium text-muted">{room.name}</p>
                          <p className="text-xs text-subtle">
                            /{room.slug}{!room.isActive && " · Inactive"}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/admin/properties/${room.slug}`}
                        className="text-xs font-medium text-muted border border-soft px-2.5 py-1 rounded-md hover:bg-accent"
                      >
                        Edit
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
