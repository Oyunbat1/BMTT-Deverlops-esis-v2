import type { Role } from "./roles";

/**
 * The 12 admin sections, after v1's tabs (developer-esis/src/components/adminApis/tabs.config.js).
 * `roles` keeps v1's rules: admin sees all twelve, editor the day-to-day six.
 */
export type AdminSection = {
  slug: string;
  label: string;
  desc: string;
  group: "Каталог" | "Хандалт" | "Харилцаа" | "Өгөгдөл";
  icon: string;
  roles: Role[];
  /** v1 tab key, for the phase 2 wire-up */
  v1: string;
};

const A: Role[] = ["admin"];
const AE: Role[] = ["admin", "editor"];

export const ADMIN_SECTIONS: AdminSection[] = [
  { slug: "systems", label: "Системийн нэр нэмэх", desc: "Системийн нэр (Section) нэмэх, хоосон байгуулах", group: "Каталог", icon: "Boxes", roles: A, v1: "section" },
  { slug: "groups", label: "Дэд бүлэг нэмэх", desc: "Дэд бүлэг (Group path) үүсгэх", group: "Каталог", icon: "FolderTree", roles: A, v1: "group" },
  { slug: "add-api", label: "API нэмэх", desc: "Шинэ API, VIEW, PROC бүртгэх", group: "Каталог", icon: "FilePlus2", roles: A, v1: "addApi" },
  { slug: "edit-api", label: "API засах", desc: "Бүртгэлтэй API засварлах", group: "Каталог", icon: "FilePen", roles: AE, v1: "editApi" },
  { slug: "move-apis", label: "API шилжүүлэх", desc: "Олон API-г бүлэгт шилжүүлэх, нэр солих", group: "Каталог", icon: "ArrowRightLeft", roles: A, v1: "bulk" },
  { slug: "api-status", label: "API төлөв өөрчлөх", desc: "API-н төлөв, өөрчлөлтийг удирдах", group: "Каталог", icon: "Activity", roles: AE, v1: "status" },
  { slug: "access", label: "Access олгох", desc: "Түнш байгууллагад API-н эрх олгох", group: "Хандалт", icon: "ShieldCheck", roles: AE, v1: "grant" },
  { slug: "user-roles", label: "Хэрэглэгчийн эрх", desc: "Хэрэглэгчийн эрх, төлөв тохируулах", group: "Хандалт", icon: "UserCog", roles: AE, v1: "microsoftRoles" },
  { slug: "news", label: "Мэдээ & Зар", desc: "Мэдээ, зар нийтлэх, удирдах", group: "Харилцаа", icon: "Megaphone", roles: AE, v1: "news" },
  { slug: "issues", label: "Санал хүсэлт шийдвэрлэх", desc: "Санал хүсэлт, асуудлыг шийдвэрлэх", group: "Харилцаа", icon: "LifeBuoy", roles: A, v1: "issues" },
  { slug: "reports", label: "Тайлан", desc: "Сервисийн статистик, тайлан харах, татах", group: "Өгөгдөл", icon: "ChartColumn", roles: AE, v1: "reports" },
  { slug: "xyp", label: "ХУР-аас мэдээлэл татах", desc: "Төрийн мэдээлэл солилцооны системээс шинэчлэх", group: "Өгөгдөл", icon: "DatabaseZap", roles: A, v1: "xyp" },
];

export const SECTION_GROUPS = ["Каталог", "Хандалт", "Харилцаа", "Өгөгдөл"] as const;

export const sectionsFor = (role: Role) => ADMIN_SECTIONS.filter((s) => s.roles.includes(role));
export const getSection = (slug: string) => ADMIN_SECTIONS.find((s) => s.slug === slug);
