const photos = import.meta.glob("./photos/*.webp", {
  eager: true,
  import: "default",
});
export const photo = (id) => photos["./photos/" + id + ".webp"];
export const crops = [
  [
    5,
    "Roma Tomatoes",
    "Tomatoes",
    "Firm, meaty tomatoes for sauces, pastes and preserving.",
  ],
  [
    8,
    "Sweet Corn",
    "Corn",
    "Sweet kernels on the cob for grilling, steaming and summer salads.",
  ],
  [
    10,
    "Strawberries",
    "Berries",
    "Bright red berries for fresh eating, desserts and small-batch preserves.",
  ],
  [
    14,
    "Red Bell Peppers",
    "Peppers",
    "Sweet, crisp peppers for roasting, stuffing and slicing.",
  ],
  [
    12,
    "Field Tomatoes",
    "Tomatoes",
    "Juicy slicing tomatoes for sandwiches and fresh salads.",
  ],
  [
    18,
    "Green Bell Peppers",
    "Peppers",
    "Crunchy green peppers with a mild grassy flavour.",
  ],
  [
    29,
    "Shepherd Peppers",
    "Peppers",
    "Long sweet peppers well suited to roasting and preserving.",
  ],
  [
    13,
    "Green Beans",
    "Beans",
    "Tender green pods for steaming or a quick sauté.",
  ],
  [
    7,
    "Yellow Beans",
    "Beans",
    "Mild yellow beans for summer sides and pickling.",
  ],
  [
    11,
    "Zucchini",
    "Zucchini",
    "Summer squash for grilling, baking and sautés.",
  ],
  [
    20,
    "Pumpkins",
    "Pumpkins",
    "Ask the farm about sizes and varieties for the fall season.",
  ],
  [
    15,
    "Winter Squash",
    "Squash",
    "A hearty crop for roasting, soups and cool-weather dishes.",
  ],
].map(([id, name, group, description]) => ({ id, name, group, description }));
export const groups = [5, 14, 8, 10, 13, 11, 20, 15].map((id) =>
  crops.find((c) => c.id === id),
);
export const contacts = [
  ["Joe", "226-931-0212"],
  ["Mark", "519-410-7638"],
  ["Jon", "519-410-9299"],
];
export const address = "1151 Conc. 5 Townsend, Waterford, ON N0E 1Y0";
