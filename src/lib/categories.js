// Single source of truth for service categories. The vendor form, the public
// category filter and the create-service API must all agree on this list,
// otherwise filters can never match a stored service.
export const SERVICE_CATEGORIES = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
];

// Options shown in the public /services category filter.
export const SERVICE_CATEGORY_FILTERS = [
  "All Categories",
  ...SERVICE_CATEGORIES,
];
