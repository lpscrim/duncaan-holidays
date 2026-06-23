import { getAllPropertiesAdmin } from "@/lib/data";
import Link from "next/link";

export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<string, string> = {
  property: "Property",
  group: "Group (B&B)",
  room: "Room",
};

export default async function PropertiesAdminPage() {
  const properties = await getAllPropertiesAdmin();
  const topLevel = properties.filter((p) => !p.parentId);
  const rooms = properties.filter((p) => p.parentId);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage your properties, iCal feeds, pricing and availability
          </p>
        </div>
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700">
          ← Dashboard
        </Link>
      </div>

      <div className="space-y-4">
        {topLevel.map((property) => {
          const propertyRooms = rooms.filter((r) => r.parentId === property.id);
          return (
            <div key={property.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between p-5">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      property.isActive ? "bg-green-500" : "bg-gray-300"
                    }`}
                  />
                  <div>
                    <h2 className="font-semibold text-gray-900">{property.name}</h2>
                    <p className="text-xs text-gray-400">
                      /{property.slug} · {TYPE_LABELS[property.type] ?? property.type}
                      {!property.isActive && " · Inactive"}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/admin/properties/${property.slug}`}
                  className="text-sm font-medium text-gray-700 border border-gray-200 px-3 py-1.5 rounded-md hover:bg-gray-50"
                >
                  Edit
                </Link>
              </div>

              {propertyRooms.length > 0 && (
                <div className="border-t border-gray-100 divide-y divide-gray-100">
                  {propertyRooms.map((room) => (
                    <div key={room.id} className="flex items-center justify-between px-5 py-3 bg-gray-50/60">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            room.isActive ? "bg-green-400" : "bg-gray-300"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-700">{room.name}</p>
                          <p className="text-xs text-gray-400">
                            /{room.slug}{!room.isActive && " · Inactive"}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/admin/properties/${room.slug}`}
                        className="text-xs font-medium text-gray-600 border border-gray-200 px-2.5 py-1 rounded-md hover:bg-white"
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
