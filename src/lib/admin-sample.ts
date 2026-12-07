import { APIS, DOMAINS, type DomainKey } from "./catalog";

/*
 * Sample data for the admin window (design phase). Names of partners and
 * people are made up. Phase 2 reads the same shapes from ESIS_HUB via v1's APIs:
 *   systems, groups, APIs → /api/structure, /api/admin/apis, /api/admin/service-apis
 *   access                → /api/access, /api/access/decision, /api/syncApiList
 *   news                  → /api/news
 *   issues                → /api/issues-admin, /api/issue-comment
 *   user roles            → /api/lms/partners, /api/lms/partners/status, /api/entra/*
 *   reports               → /api/reports/*, /api/gitlab/*
 *   ХУР                   → /api/livelihood/*
 */

export type System = { key: string; title: string; domain: DomainKey };

/** v1 section keys, mapped onto the catalog's domains. */
export const SYSTEMS: System[] = [
  { key: "ebs", title: "Сургууль, цэцэрлэгийн систем", domain: "ebs" },
  { key: "preschool", title: "Сургуулийн өмнөх боловсрол", domain: "preschool" },
  { key: "health", title: "Эрүүл мэндийн мэдээлэл", domain: "health" },
  { key: "library", title: "Номын сан, сурах бичгийн систем", domain: "library" },
  { key: "cook", title: "Хоолны систем", domain: "cook" },
  { key: "deed", title: "Дээд боловсролын систем", domain: "degree" },
  { key: "mof", title: "Сангийн яамны мэдээлэл", domain: "mof" },
  { key: "org", title: "Байгууллагын мэдээлэл", domain: "org" },
  { key: "news", title: "Мэдээ, мэдэгдэл", domain: "news" },
  { key: "open", title: "Нээлттэй сервисийн мэдээлэл", domain: "open" },
];

export const apiCount = (domain: DomainKey) => APIS.filter((a) => a.domain === domain).length;
export const domainName = (key: DomainKey) => DOMAINS.find((d) => d.key === key)?.name ?? key;

export const GROUPS: { system: string; path: string; apis: number }[] = [
  { system: "ebs", path: "Багшийн мэдээлэл", apis: 6 },
  { system: "ebs", path: "Байгууллагын мэдээлэл/Бүлгийн мэдээлэл", apis: 4 },
  { system: "ebs", path: "Бүлгийн ирц", apis: 3 },
  { system: "ebs", path: "Суралцагчийн мэдээлэл", apis: 5 },
  { system: "health", path: "Эрт илрүүлгийн үзлэг", apis: 2 },
  { system: "health", path: "Вакцины мэдээлэл", apis: 1 },
  { system: "library", path: "Сурах бичиг/Түрээс", apis: 3 },
  { system: "cook", path: "Түүхий эд", apis: 2 },
  { system: "deed", path: "Багшийн зэрэг", apis: 2 },
  { system: "mof", path: "Дотуур байр", apis: 2 },
];

export type ApiState = "ok" | "editing" | "pending";
export const API_STATE: Record<ApiState, { label: string; tone: Tone }> = {
  ok: { label: "Хэвийн", tone: "ok" },
  editing: { label: "Засварлаж байгаа", tone: "warn" },
  pending: { label: "Засварлалт ороогүй", tone: "muted" },
};

export type Tone = "ok" | "warn" | "err" | "info" | "muted";

export type Partner = { id: number; name: string; system: string; contract: string; status: "granted" | "pending" | "none"; apis: string[]; pendingApis?: string[] };
export const PARTNERS_SAMPLE: Partner[] = [
  { id: 101, name: "Номын тавиур ХХК", system: "Сурах бичгийн түрээс", contract: "ГЭ-2026/014", status: "granted", apis: ["rental-book-distributions", "group-student-list"] },
  { id: 102, name: "Ухаалаг цай ХХК", system: "Үдийн цайны бүртгэл", contract: "ГЭ-2026/021", status: "pending", apis: [], pendingApis: ["milk-consumption"] },
  { id: 103, name: "Эрүүл хүүхэд ТББ", system: "Эрт илрүүлэг", contract: "ГЭ-2025/088", status: "granted", apis: ["group-student-list", "attendance-list"] },
  { id: 104, name: "Сургалтын шийдэл ХХК", system: "Цахим хичээл", contract: "—", status: "none", apis: [] },
  { id: 105, name: "Дата лаб ХХК", system: "Статистик самбар", contract: "ГЭ-2026/030", status: "pending", apis: [], pendingApis: ["classes-by-year"] },
  { id: 106, name: "Нээлттэй мэдээлэл ТББ", system: "Нээлттэй датасет", contract: "ГЭ-2026/002", status: "granted", apis: ["news-posts"] },
];

export const NEWS_SAMPLE = [
  { id: 1, title: "HUB v2 руу шилжих хуваарь", date: "2026-12-01", status: "published" as const, home: true, active: true },
  { id: 2, title: "Ирцийн API v3 гарлаа", date: "2026-11-24", status: "published" as const, home: false, active: true },
  { id: 3, title: "Токен сэргээх журам шинэчлэгдэв", date: "2026-11-18", status: "draft" as const, home: false, active: false },
  { id: 4, title: "12-р сарын засвар үйлчилгээ", date: "2026-12-10", status: "scheduled" as const, home: true, active: true },
];

export type IssueStatus = "submitted" | "progress" | "resolved" | "rejected";
export const ISSUE_STATUS: Record<IssueStatus, { label: string; tone: Tone }> = {
  submitted: { label: "Ирсэн", tone: "info" },
  progress: { label: "Шийдвэрлэж буй", tone: "warn" },
  resolved: { label: "Шийдвэрлэсэн", tone: "ok" },
  rejected: { label: "Татгалзсан", tone: "err" },
};
export const ISSUES_SAMPLE = [
  { id: 1042, subject: "attendance/save/v3 — 205 буцааж байна", company: "Эрүүл хүүхэд ТББ", date: "12-02", status: "progress" as IssueStatus, assignee: "Б. Тэмүүлэн", details: "Өчигдрөөс хойш бүлгийн ирц хадгалахад 205 ирж байна. Body-н бүтэц өөрчлөгдсөн үү?" },
  { id: 1039, subject: "Токен сэргээх хүсэлт", company: "Номын тавиур ХХК", date: "12-01", status: "submitted" as IssueStatus, assignee: "", details: "Токен алдагдсан байж магадгүй тул шинээр олгоно уу." },
  { id: 1036, subject: "Сурах бичгийн түрээсийн API-д шүүлтүүр нэмэх", company: "Номын тавиур ХХК", date: "11-28", status: "submitted" as IssueStatus, assignee: "", details: "Хичээлийн жилээр шүүх параметр хэрэгтэй байна." },
  { id: 1031, subject: "classes-by-year хоосон буцаадаг", company: "Дата лаб ХХК", date: "11-24", status: "resolved" as IssueStatus, assignee: "Г. Ану", details: "2025 оны ангиуд хоосон ирж байсан." },
  { id: 1027, subject: "Тест орчинд нэвтрэх эрх", company: "Сургалтын шийдэл ХХК", date: "11-20", status: "rejected" as IssueStatus, assignee: "Г. Ану", details: "Гэрээ байгуулаагүй байна." },
  { id: 1022, subject: "Сүүний хэрэглээний тайлан дутуу", company: "Ухаалаг цай ХХК", date: "11-15", status: "resolved" as IssueStatus, assignee: "Б. Тэмүүлэн", details: "Аймгийн задаргаа дутуу ирж байсан." },
];

export const USERS_SAMPLE = [
  { id: 1, org: "Номын тавиур ХХК", username: "nomyn.tavi", role: "partner" as const, active: true, last: "12-03" },
  { id: 2, org: "Ухаалаг цай ХХК", username: "ukhaalag.tsai", role: "partner" as const, active: true, last: "12-02" },
  { id: 3, org: "Эрүүл хүүхэд ТББ", username: "eruul.khuukhed", role: "partner" as const, active: true, last: "11-30" },
  { id: 4, org: "Сургалтын шийдэл ХХК", username: "surgalt.shiidel", role: "partner" as const, active: false, last: "10-14" },
  { id: 5, org: "БМТТ", username: "t.temuulen", role: "editor" as const, active: true, last: "12-03" },
  { id: 6, org: "БМТТ", username: "g.anu", role: "admin" as const, active: true, last: "12-03" },
  { id: 7, org: "Дата лаб ХХК", username: "data.lab", role: "partner" as const, active: true, last: "11-27" },
];

/** Requests per system over the last 30 days (sample). */
export const USAGE_BY_SYSTEM = [
  { key: "ebs", requests: 182_410 },
  { key: "library", requests: 64_220 },
  { key: "health", requests: 41_870 },
  { key: "cook", requests: 28_340 },
  { key: "mof", requests: 12_960 },
  { key: "deed", requests: 9_410 },
  { key: "news", requests: 7_880 },
  { key: "open", requests: 3_120 },
];

export const CHANGES_SAMPLE = [
  { date: "12-02", api: "group-attendance-save", kind: "Засварласан", by: "Б. Тэмүүлэн" },
  { date: "11-29", api: "milk-consumption", kind: "Нэмсэн", by: "Г. Ану" },
  { date: "11-26", api: "classes-by-year", kind: "Засварласан", by: "Г. Ану" },
  { date: "11-21", api: "news-delivered", kind: "Нэмсэн", by: "Б. Тэмүүлэн" },
  { date: "11-18", api: "rental-book-distributions", kind: "Засварласан", by: "Б. Тэмүүлэн" },
];

export const XYP_STATS = { total: 48_210, fetched: 41_986, errors: 312 };
