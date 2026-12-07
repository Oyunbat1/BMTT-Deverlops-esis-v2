/**
 * Logo strip under the hero. For now these are the systems HUB v2 already
 * exchanges data with (named elsewhere in the catalog). Replace or extend with
 * partner companies: drop an SVG/PNG into public/partners/ and set `logo`.
 */
export type Partner = {
  name: string;
  sub?: string;
  /** /partners/<file>; when set the image is shown instead of the wordmark */
  logo?: string;
  /** DomainIcon name, shown with the wordmark */
  icon: string;
};

export const PARTNERS: Partner[] = [
  { name: "ESIS", sub: "Ерөнхий боловсрол", icon: "school" },
  { name: "ESIS", sub: "Сургуулийн өмнөх", icon: "kid" },
  { name: "ЭМХТ", sub: "Эрүүл мэнд", icon: "heart" },
  { name: "Сангийн яам", sub: "Санхүү, өмч", icon: "bank" },
  { name: "Номын сан", sub: "Сурах бичиг", icon: "book" },
  { name: "Үдийн цай", sub: "Хоол, түүхий эд", icon: "bowl" },
  { name: "Багшийн зэрэг", sub: "Мэргэжлийн зэрэг", icon: "badge" },
  { name: "Нээлттэй өгөгдөл", sub: "Статистик", icon: "globe" },
];
