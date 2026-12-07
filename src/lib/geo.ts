import { MONGOLIA_OUTLINE } from "./mongolia-outline";

/** Aimag centres (approximate city coordinates). The HUB sits in Ulaanbaatar. */
export type Place = { name: string; centre: string; lon: number; lat: number };

export const HUB_PLACE: Place = { name: "Улаанбаатар", centre: "HUB v2", lon: 106.917, lat: 47.919 };

export const AIMAGS: Place[] = [
  { name: "Архангай", centre: "Цэцэрлэг", lon: 101.454, lat: 47.474 },
  { name: "Баян-Өлгий", centre: "Өлгий", lon: 89.966, lat: 48.968 },
  { name: "Баянхонгор", centre: "Баянхонгор", lon: 100.718, lat: 46.194 },
  { name: "Булган", centre: "Булган", lon: 103.534, lat: 48.812 },
  { name: "Говь-Алтай", centre: "Алтай", lon: 96.257, lat: 46.372 },
  { name: "Говьсүмбэр", centre: "Чойр", lon: 108.36, lat: 46.36 },
  { name: "Дархан-Уул", centre: "Дархан", lon: 105.973, lat: 49.487 },
  { name: "Дорноговь", centre: "Сайншанд", lon: 110.147, lat: 44.892 },
  { name: "Дорнод", centre: "Чойбалсан", lon: 114.533, lat: 48.067 },
  { name: "Дундговь", centre: "Мандалговь", lon: 106.27, lat: 45.763 },
  { name: "Завхан", centre: "Улиастай", lon: 96.844, lat: 47.742 },
  { name: "Орхон", centre: "Эрдэнэт", lon: 104.044, lat: 49.028 },
  { name: "Өвөрхангай", centre: "Арвайхээр", lon: 102.775, lat: 46.266 },
  { name: "Өмнөговь", centre: "Даланзадгад", lon: 104.42, lat: 43.57 },
  { name: "Сүхбаатар", centre: "Баруун-Урт", lon: 113.279, lat: 46.681 },
  { name: "Сэлэнгэ", centre: "Сүхбаатар", lon: 106.208, lat: 50.232 },
  { name: "Төв", centre: "Зуунмод", lon: 106.95, lat: 47.707 },
  { name: "Увс", centre: "Улаангом", lon: 92.066, lat: 49.981 },
  { name: "Ховд", centre: "Ховд", lon: 91.641, lat: 48.006 },
  { name: "Хөвсгөл", centre: "Мөрөн", lon: 100.16, lat: 49.64 },
  { name: "Хэнтий", centre: "Чингис хот", lon: 110.66, lat: 47.316 },
];

/** Aimags that draw an arc to the HUB (Төв is next door to Ulaanbaatar). */
export const LINKED = AIMAGS.map((_, i) => i).filter((i) => AIMAGS[i].name !== "Төв");

// Equirectangular, corrected for latitude so the country keeps its proportions.
const LON0 = 103.81;
const LAT0 = 46.86;
const K = 0.45;
const COS = Math.cos((LAT0 * Math.PI) / 180);

/** lon/lat → scene units (x east, y north). The map is about 10 units wide. */
export function project(lon: number, lat: number): [number, number] {
  return [(lon - LON0) * COS * K, (lat - LAT0) * K];
}

export const OUTLINE_XY = MONGOLIA_OUTLINE.map(([lon, lat]) => project(lon, lat));

export const BOUNDS = OUTLINE_XY.reduce(
  (b, [x, y]) => ({ minX: Math.min(b.minX, x), maxX: Math.max(b.maxX, x), minY: Math.min(b.minY, y), maxY: Math.max(b.maxY, y) }),
  { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
);
