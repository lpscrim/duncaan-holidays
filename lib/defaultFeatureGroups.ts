export type FeatureGroup = {
  title: string;
  items: string[];
};

export const DEFAULT_FEATURE_GROUPS_BY_PROPERTY: Record<string, FeatureGroup[]> = {
  "park-house": [
    {
      title: "Bathroom",
      items: [
        "Hairdryer",
        "Cleaning products",
        "Faith In Nature shampoo",
        "Faith In Nature conditioner",
        "Hot water",
        "Shower gel",
      ],
    },
    {
      title: "Bedroom and laundry",
      items: [
        "Washing machine",
        "Tumble dryer",
        "Essentials: towels, bed sheets, soap and toilet paper",
        "Hangers",
        "Bed linen: Egyptian cotton linen",
        "Extra pillows and blankets",
        "Iron",
      ],
    },
    {
      title: "Entertainment",
      items: ["TV"],
    },
    {
      title: "Family",
      items: ["Cot", "Travel cot"],
    },
    {
      title: "Heating and cooling",
      items: ["Indoor fireplace", "Heating"],
    },
    {
      title: "Home safety",
      items: ["Smoke alarm", "Fire extinguisher", "First aid kit"],
    },
    {
      title: "Internet and office",
      items: ["Wifi"],
    },
    {
      title: "Kitchen and dining",
      items: [
        "Kitchen",
        "Fridge",
        "Microwave",
        "Cooking basics: pots and pans, oil, salt and pepper",
        "Crockery and cutlery: plates, bowls, cups and utensils",
        "Freezer",
        "Dishwasher",
        "Cooker",
        "Oven",
        "Kettle",
        "Coffee maker",
        "Wine glasses",
        "Toaster",
        "Dining table",
        "Coffee",
      ],
    },
    {
      title: "Location features",
      items: ["Private entrance"],
    },
    {
      title: "Outdoor",
      items: ["Private back garden", "Outdoor furniture", "Outdoor dining area"],
    },
    {
      title: "Parking and facilities",
      items: ["Free parking on premises"],
    },
    {
      title: "Services",
      items: ["Pets allowed"],
    },
  ],
  "the-rest": [
    {
      title: "Scenic views",
      items: ["Beach view", "Golf course view", "Mountain view", "Ocean view"],
    },
    {
      title: "Bathroom",
      items: [
        "Hairdryer",
        "Cleaning products",
        "Shampoo",
        "Conditioner",
        "Faith in nature body soap",
        "Hot water",
        "Shower gel",
      ],
    },
    {
      title: "Bedroom and laundry",
      items: [
        "Free washer \u2013 In unit",
        "Tumble dryer",
        "Essentials: towels, bed sheets, soap and toilet paper",
        "Hangers",
        "Bed linen: Egyptian cotton linen",
        "Iron",
        "Clothes storage",
      ],
    },
    {
      title: "Entertainment",
      items: ["TV", "Books and reading material"],
    },
    {
      title: "Family",
      items: ["Board games"],
    },
    {
      title: "Heating and cooling",
      items: ["Radiant heating"],
    },
    {
      title: "Home safety",
      items: ["Smoke alarm", "Fire extinguisher", "First aid kit"],
    },
    {
      title: "Internet and office",
      items: ["Wifi"],
    },
    {
      title: "Kitchen and dining",
      items: [
        "Kitchen: space where guests can cook their own meals",
        "Fridge",
        "Microwave",
        "Cooking basics: pots and pans, oil, salt and pepper",
        "Crockery and cutlery: plates, bowls, cups, cutlery and other utensils",
        "Freezer",
        "Dishwasher",
        "Stainless steel oven",
        "Kettle",
        "Coffee maker: cafeti\u00e8re",
        "Wine glasses",
        "Toaster",
        "Dining table",
        "Coffee",
      ],
    },
    {
      title: "Location features",
      items: [
        "Waterfront: right next to a body of water",
        "Shared beach access \u2013 Beachfront: guests can enjoy a nearby beach",
        "Lake access: guests can get to a lake using a path or dock",
        "Private entrance: separate street or building entrance",
      ],
    },
    {
      title: "Outdoor",
      items: ["Private patio or balcony", "Outdoor furniture"],
    },
    {
      title: "Parking and facilities",
      items: ["Free driveway parking on premises"],
    },
    {
      title: "Services",
      items: ["Long-term stays allowed: allow stays of 28 days or more"],
    },
    {
      title: "Not included",
      items: ["Exterior security cameras on property", "Air conditioning", "Carbon monoxide alarm"],
    },
  ],
};

export const getDefaultFeatureGroupsForSection = (sectionSlug: string) => {
  if (sectionSlug === "about") return DEFAULT_FEATURE_GROUPS_BY_PROPERTY["park-house"] ?? [];

  const propertySlug = sectionSlug.replace(/-about$/, "");
  return DEFAULT_FEATURE_GROUPS_BY_PROPERTY[propertySlug] ?? [];
};
