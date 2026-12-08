// Shared calculator logic — same formulas used by the pages and by TESTING.md.
// All calculations run in the browser. No server load.
export function deckStain({ lengthFt, widthFt, railingFt = 0, steps = 0, coverageSqFtPerGal, coats = 1, wastePct = 10 }) {
  const deckArea = lengthFt * widthFt;
  const railingArea = railingFt * 2.5; // 2.5 sq ft per linear ft, both sides, stated on page
  const stairArea = steps * 4; // 4 sq ft per step, stated on page
  const totalArea = deckArea + railingArea + stairArea;
  const gallons = (totalArea / coverageSqFtPerGal) * coats * (1 + wastePct / 100);
  return { deckArea, railingArea, stairArea, totalArea, gallons, quarts: gallons * 4, litres: gallons * 3.78541 };
}
export function wallpaper({ wallWidthFt, wallHeightFt, deductionSqFt = 0, rollWidthIn = 20.5, rollLengthFt = 33, patternRepeatIn = 0, sparePct = 10 }) {
  const stripLengthFt = (wallHeightFt * 12 + patternRepeatIn + 4) / 12; // +4 in trim, stated on page
  const stripsPerRoll = Math.max(1, Math.floor((rollLengthFt * 12) / (stripLengthFt * 12)));
  const stripsNeeded = Math.ceil(((wallWidthFt * 12) / rollWidthIn) * (1 + sparePct / 100));
  const areaSqFt = Math.max(0, wallWidthFt * wallHeightFt - deductionSqFt);
  return { stripLengthFt, stripsPerRoll, stripsNeeded, rolls: Math.ceil(stripsNeeded / stripsPerRoll), areaSqFt };
}
export function paver({ lengthFt, widthFt, paverLengthIn, paverWidthIn, wastePct = 5, baseDepthIn = 4, beddingIn = 1 }) {
  const areaSqFt = lengthFt * widthFt;
  const paverSqFt = (paverLengthIn * paverWidthIn) / 144;
  const pavers = Math.ceil((areaSqFt / paverSqFt) * (1 + wastePct / 100));
  const baseTons = (areaSqFt * (baseDepthIn / 12) * 100) / 2000; // gravel ~100 lb/cu ft
  const sandTons = (areaSqFt * (beddingIn / 12) * 100) / 2000;
  const polyBags = Math.ceil(areaSqFt / 80); // 1 x 50 lb bag per ~80 sq ft, stated on page
  return { areaSqFt, pavers, baseTons, sandTons, polyBags };
}
export function paint({ areaSqFt, coats = 2, coverageSqFtPerGal = 350, wastePct = 10 }) {
  const gallons = (areaSqFt / coverageSqFtPerGal) * coats * (1 + wastePct / 100);
  return { gallons, litres: gallons * 3.78541, quarts: gallons * 4 };
}
export function concrete({ lengthFt, widthFt, depthIn }) {
  const cuFt = lengthFt * widthFt * (depthIn / 12);
  const cuYd = cuFt / 27;
  return { cuFt, cuYd, bags60: Math.ceil(cuFt / 0.45), bags80: Math.ceil(cuFt / 0.6) };
}
