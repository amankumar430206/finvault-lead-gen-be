// Generate enum array for class (numeric values)
export const CLASS_ENUM = Array.from({ length: 13 }, (_, index) => index + 0);

// Generate enum array for section (string values from A to Z)
export const SECTION_ENUM = Array.from({ length: 26 }, (_, index) =>
  String.fromCharCode(65 + index)
);

export const CLIENT_ENUMS = {
  classes: CLASS_ENUM,
  sections: SECTION_ENUM,
};
