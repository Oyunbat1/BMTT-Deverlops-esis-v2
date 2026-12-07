/**
 * API catalog for the developer portal.
 *
 * Paths, auth scheme and the response envelope mirror hubv2
 * (routes/hub_latest/*, utils/middleware/{companyAuth,apiGrant,envelope}.js).
 * Until the catalog endpoint exists, this file is the seed: replace
 * `getCatalog()` with a cached read of ESIS_HUB.HUB_API_LIST (see lib/hub.ts).
 * API ids below are illustrative, not the production API-000xxx mapping.
 */

export const HUB_BASE_URL = "https://hub.esis.edu.mn/svc/api/hub/v2";

export type Method = "GET" | "POST" | "PUT" | "DELETE";
export type Access = "open" | "grant" | "restricted";

export type Param = {
  name: string;
  in: "path" | "query" | "body";
  type: "string" | "number" | "boolean" | "array" | "object";
  required: boolean;
  desc: string;
  example?: string | number;
};

export type Api = {
  id: string;
  slug: string;
  name: string;
  method: Method;
  path: string;
  domain: DomainKey;
  summary: string;
  access: Access;
  params: Param[];
  sampleResult: unknown;
  p95ms: number;
  version: "v2" | "v3";
};

export type DomainKey =
  | "ebs"
  | "preschool"
  | "health"
  | "library"
  | "cook"
  | "degree"
  | "mof"
  | "org"
  | "news"
  | "open";

export type Domain = { key: DomainKey; name: string; short: string; blurb: string; icon: string };

export const DOMAINS: Domain[] = [
  { key: "ebs", short: "ЕБС", name: "Ерөнхий боловсрол", blurb: "Суралцагч, бүлэг, ирц, үнэлгээ, хичээлийн төлөвлөгөө", icon: "school" },
  { key: "preschool", short: "СӨБ", name: "Сургуулийн өмнөх", blurb: "Цэцэрлэгийн хүүхэд, бүлэг, хамран сургалт", icon: "kid" },
  { key: "health", short: "Эрүүл мэнд", name: "Эрүүл мэнд", blurb: "Эрт илрүүлгийн үзлэг, зөвлөмж, вакцинжуулалт", icon: "heart" },
  { key: "library", short: "Номын сан", name: "Номын сан", blurb: "Сурах бичиг, түрээс, номын хуваарилалт", icon: "book" },
  { key: "cook", short: "Үдийн цай", name: "Хоол, үдийн цай", blurb: "Бүтээгдэхүүн, түүхий эд, сүүний хэрэглээ", icon: "bowl" },
  { key: "degree", short: "Зэрэг", name: "Мэргэжлийн зэрэг", blurb: "Багшийн зэрэг олгох хүсэлт, шийдвэр", icon: "badge" },
  { key: "mof", short: "Сангийн яам", name: "Сангийн яам", blurb: "Байгууллага, барилга, дотуур байрны ашиглалт", icon: "bank" },
  { key: "org", short: "Байгууллага", name: "Байгууллага", blurb: "Байгууллагын мэдээлэл, дотоод нэгж, ажилтан", icon: "building" },
  { key: "news", short: "Мэдээ", name: "Мэдээ, мэдэгдэл", blurb: "Мэдээллийн урсгал, хүргэлтийн төлөв", icon: "bell" },
  { key: "open", short: "Нээлттэй өгөгдөл", name: "Нээлттэй өгөгдөл", blurb: "Статистик, лавлах, нээлттэй датасет", icon: "globe" },
];

const p = (
  name: string,
  where: Param["in"],
  type: Param["type"],
  desc: string,
  example?: string | number,
  required = true,
): Param => ({ name, in: where, type, required, desc, example });

export const APIS: Api[] = [
  {
    id: "API-000126",
    slug: "group-student-list",
    name: "Бүлгийн суралцагчдын жагсаалт",
    method: "GET",
    path: "/group/student/list/:studentGroupId",
    domain: "ebs",
    summary: "Нэг ангийн (бүлгийн) идэвхтэй суралцагчдын үндсэн мэдээллийг буцаана.",
    access: "grant",
    params: [p("studentGroupId", "path", "number", "Бүлгийн ID", 482113)],
    sampleResult: [
      { PERSON_ID: 1029384, LAST_NAME: "Бат", FIRST_NAME: "Тэмүүлэн", GENDER: "M", STATUS: "ACTIVE" },
      { PERSON_ID: 1029391, LAST_NAME: "Дорж", FIRST_NAME: "Номин", GENDER: "F", STATUS: "ACTIVE" },
    ],
    p95ms: 180,
    version: "v2",
  },
  {
    id: "API-000131",
    slug: "attendance-list",
    name: "Ирцийн жагсаалт",
    method: "GET",
    path: "/attendance/list/:academicYear/:studentGroupId/:sessionId",
    domain: "ebs",
    summary: "Хичээлийн жил, бүлэг, улирлаар суралцагчийн ирцийг өдөр бүрээр гаргана.",
    access: "grant",
    params: [
      p("academicYear", "path", "string", "Хичээлийн жил", "2026-2027"),
      p("studentGroupId", "path", "number", "Бүлгийн ID", 482113),
      p("sessionId", "path", "string", "Улирлын код", "2026101020261101"),
    ],
    sampleResult: [{ PERSON_ID: 1029384, DAY_DATE: "2026-11-24", STATUS: "PRESENT" }],
    p95ms: 240,
    version: "v2",
  },
  {
    id: "API-000138",
    slug: "assessment-class-grade",
    name: "Суралцагчийн үнэлгээ",
    method: "GET",
    path: "/assessment/class/grade/:personId",
    domain: "ebs",
    summary: "Суралцагчийн хичээл тус бүрийн улирлын болон жилийн үнэлгээ.",
    access: "restricted",
    params: [p("personId", "path", "number", "Суралцагчийн PERSON_ID", 1029384)],
    sampleResult: [{ COURSE_NAME: "Математик", TERM: 1, SCORE: 87, GRADE: "B" }],
    p95ms: 310,
    version: "v2",
  },
  {
    id: "API-000144",
    slug: "group-attendance-save",
    name: "Бүлгийн ирц хадгалах",
    method: "POST",
    path: "/group/school/attendance/save/v3",
    domain: "ebs",
    summary: "Гадны LMS-ээс бүлгийн өдрийн ирцийг багцаар бичнэ.",
    access: "restricted",
    params: [
      p("studentGroupId", "body", "number", "Бүлгийн ID", 482113),
      p("dayDate", "body", "string", "Огноо (YYYY-MM-DD)", "2026-12-03"),
      p("items", "body", "array", "[{ personId, status }] — PRESENT | ABSENT | SICK | EXCUSED"),
    ],
    sampleResult: { SAVED: 31, SKIPPED: 0 },
    p95ms: 420,
    version: "v3",
  },
  {
    id: "API-000152",
    slug: "classes-by-year",
    name: "Ангиудын жагсаалт",
    method: "GET",
    path: "/classes/:academicYear",
    domain: "ebs",
    summary: "Байгууллагын тухайн хичээлийн жилийн бүх анги, бүлэг.",
    access: "grant",
    params: [p("academicYear", "path", "string", "Хичээлийн жил", "2026-2027")],
    sampleResult: [{ STUDENT_GROUP_ID: 482113, NAME: "8А", GRADE: 8, SHIFT: "DAY" }],
    p95ms: 150,
    version: "v2",
  },
  {
    id: "API-000205",
    slug: "preschool-target-students",
    name: "Хамран сургах хүүхдүүд",
    method: "GET",
    path: "/preschool/target/students",
    domain: "preschool",
    summary: "Цэцэрлэгт хамрагдах насны, бүртгэлгүй хүүхдийн жагсаалт (сум, дүүргээр).",
    access: "restricted",
    params: [p("aimagCode", "query", "string", "Аймаг/нийслэлийн код", "011", false)],
    sampleResult: [{ PERSON_ID: 2203911, AGE_MONTHS: 38, SOUM: "Сүхбаатар" }],
    p95ms: 520,
    version: "v2",
  },
  {
    id: "API-000300",
    slug: "screening-advice",
    name: "Эрт илрүүлгийн зөвлөмж",
    method: "GET",
    path: "/student/screening/advice/:personId",
    domain: "health",
    summary: "ЭМХТ-ээс шөнө бүр татагддаг эрт илрүүлгийн үзлэгийн зөвлөмж.",
    access: "restricted",
    params: [p("personId", "path", "number", "Суралцагчийн PERSON_ID", 1029384)],
    sampleResult: [{ SCREENING_DATE: "2026-10-14", CATEGORY: "Хараа", ADVICE: "Нүдний эмчид хандах" }],
    p95ms: 200,
    version: "v2",
  },
  {
    id: "API-000189",
    slug: "vaccines",
    name: "Вакцинжуулалтын мэдээлэл",
    method: "GET",
    path: "/vaccines/:personId",
    domain: "health",
    summary: "Суралцагчийн вакцинжуулалтын түүх (FHIR Immunization-тэй нийцсэн).",
    access: "restricted",
    params: [p("personId", "path", "number", "PERSON_ID", 1029384)],
    sampleResult: [{ VACCINE: "MMR", DOSE: 2, DATE: "2019-09-02" }],
    p95ms: 260,
    version: "v2",
  },
  {
    id: "API-000222",
    slug: "rental-book-distributions",
    name: "Сурах бичгийн хуваарилалт",
    method: "GET",
    path: "/rental/book/distributions",
    domain: "library",
    summary: "Сургууль, ангиар сурах бичгийн түрээсийн хуваарилалт.",
    access: "grant",
    params: [p("academicYear", "query", "string", "Хичээлийн жил", "2026-2027")],
    sampleResult: [{ BOOK_TITLE: "Математик 8", QTY: 34, STUDENT_GROUP_ID: 482113 }],
    p95ms: 190,
    version: "v2",
  },
  {
    id: "API-000223",
    slug: "library-books",
    name: "Номын сангийн каталог",
    method: "GET",
    path: "/library/books",
    domain: "library",
    summary: "Сургуулийн номын сангийн фондын жагсаалт, хуудаслалттай.",
    access: "open",
    params: [p("page", "query", "number", "Хуудас", 1, false), p("q", "query", "string", "Хайх үг", "Монголын түүх", false)],
    sampleResult: { items: [{ TITLE: "Монголын нууц товчоо", ISBN: "9789919..." }], page: 1, total: 1240 },
    p95ms: 120,
    version: "v2",
  },
  {
    id: "API-000240",
    slug: "milk-consumption",
    name: "Сүүний хэрэглээ",
    method: "GET",
    path: "/milk/consumption/:studentGroupId/:dayDate",
    domain: "cook",
    summary: "Бүлгийн өдрийн сүүний хэрэглээ — хөтөлбөрийн тайланд.",
    access: "grant",
    params: [p("studentGroupId", "path", "number", "Бүлгийн ID", 482113), p("dayDate", "path", "string", "Огноо", "2026-12-03")],
    sampleResult: { SERVED: 30, ABSENT: 1 },
    p95ms: 140,
    version: "v2",
  },
  {
    id: "API-000241",
    slug: "cook-products",
    name: "Бүтээгдэхүүний жагсаалт",
    method: "GET",
    path: "/cook/product",
    domain: "cook",
    summary: "Үдийн цайны бүтээгдэхүүн, орц, илчлэгийн мэдээлэл.",
    access: "open",
    params: [],
    sampleResult: [{ PRODUCT_ID: 77, NAME: "Хуушуур", KCAL: 410 }],
    p95ms: 110,
    version: "v2",
  },
  {
    id: "API-000260",
    slug: "degree-request",
    name: "Зэрэг олгох хүсэлт",
    method: "POST",
    path: "/degree/request/v2",
    domain: "degree",
    summary: "Багшийн мэргэжлийн зэрэг олгох хүсэлт илгээх, файлын шаардлагыг шалгана.",
    access: "restricted",
    params: [
      p("registerNumber", "body", "string", "Регистрийн дугаар", "УБ90010101"),
      p("rankType", "body", "string", "Зэргийн төрөл", "ZAAKH"),
      p("files", "body", "array", "Хавсралт файлууд"),
    ],
    sampleResult: { REQUEST_ID: 55120, STATUS: "SUBMITTED" },
    p95ms: 600,
    version: "v2",
  },
  {
    id: "API-000270",
    slug: "mof-organization",
    name: "Байгууллагын санхүүгийн мэдээлэл",
    method: "GET",
    path: "/MOF/ORGANIZATION/:orgId",
    domain: "mof",
    summary: "Сангийн яаманд зориулсан байгууллагын төсөв, ангиллын мэдээлэл.",
    access: "restricted",
    params: [p("orgId", "path", "number", "Байгууллагын ID", 1001)],
    sampleResult: { ORG_ID: 1001, NAME: "1-р сургууль", BUDGET_CODE: "02-11" },
    p95ms: 230,
    version: "v2",
  },
  {
    id: "API-000274",
    slug: "mof-dormitory-usage",
    name: "Дотуур байрны ашиглалт",
    method: "GET",
    path: "/MOF/DORMITARY/USAGE/:registerNumber",
    domain: "mof",
    summary: "Регистрээр дотуур байранд амьдардаг эсэх, хугацаа.",
    access: "restricted",
    params: [p("registerNumber", "path", "string", "Регистрийн дугаар", "УБ12010101")],
    sampleResult: { IN_DORMITORY: true, FROM: "2026-09-01" },
    p95ms: 170,
    version: "v2",
  },
  {
    id: "API-000112",
    slug: "org-info",
    name: "Байгууллагын мэдээлэл",
    method: "GET",
    path: "/org/info/:inInput",
    domain: "org",
    summary: "Регистр эсвэл ID-аар боловсролын байгууллагын үндсэн мэдээлэл.",
    access: "open",
    params: [p("inInput", "path", "string", "Байгууллагын регистр эсвэл ID", "2047993")],
    sampleResult: { ORG_ID: 1001, NAME: "Нийслэлийн 1-р сургууль", TYPE: "ЕБС", AIMAG: "Улаанбаатар" },
    p95ms: 90,
    version: "v2",
  },
  {
    id: "API-000113",
    slug: "staff",
    name: "Ажилтны мэдээлэл",
    method: "GET",
    path: "/staff/:registerNum",
    domain: "org",
    summary: "Регистрээр багш, ажилтны албан тушаал, ажиллаж буй байгууллага.",
    access: "restricted",
    params: [p("registerNum", "path", "string", "Регистрийн дугаар", "УБ85010101")],
    sampleResult: { POSITION: "Математикийн багш", ORG_NAME: "1-р сургууль" },
    p95ms: 140,
    version: "v2",
  },
  {
    id: "API-000306",
    slug: "news-posts",
    name: "Мэдээний урсгал",
    method: "GET",
    path: "/news/posts",
    domain: "news",
    summary: "Хүргэгдээгүй мэдээ, мэдэгдлийг буцаана. Хоосон үед «Шинэ мэдээлэл алга».",
    access: "grant",
    params: [],
    sampleResult: [{ POST_ID: 9001, TITLE: "Өвлийн амралт", STATUS: "PENDING" }],
    p95ms: 100,
    version: "v2",
  },
  {
    id: "API-000307",
    slug: "news-delivered",
    name: "Мэдээ хүргэгдсэнийг тэмдэглэх",
    method: "POST",
    path: "/news/posts/delivered",
    domain: "news",
    summary: "Татсан мэдээг DELIVERED төлөвт шилжүүлнэ.",
    access: "grant",
    params: [p("postIds", "body", "array", "Мэдээний ID-ууд")],
    sampleResult: { UPDATED: 3 },
    p95ms: 90,
    version: "v2",
  },
  {
    id: "API-000110",
    slug: "open-schools",
    name: "Сургуулийн нээлттэй жагсаалт",
    method: "GET",
    path: "/public/schools",
    domain: "open",
    summary: "Бүх ЕБС-ийн нэр, байршил, төрөл — нээлттэй өгөгдөл.",
    access: "open",
    params: [p("aimagCode", "query", "string", "Аймгийн код", "011", false)],
    sampleResult: [{ NAME: "1-р сургууль", LAT: 47.918, LNG: 106.917 }],
    p95ms: 80,
    version: "v2",
  },
];

export const ACCESS_LABEL: Record<Access, string> = {
  open: "Нээлттэй",
  grant: "Эрх хүсэх",
  restricted: "Гэрээгээр",
};

export function getApi(slug: string) {
  return APIS.find((a) => a.slug === slug);
}

export function getDomain(key: DomainKey) {
  return DOMAINS.find((d) => d.key === key)!;
}

export function countByDomain() {
  const m = new Map<DomainKey, number>();
  for (const a of APIS) m.set(a.domain, (m.get(a.domain) ?? 0) + 1);
  return m;
}

/** Fill `:param` placeholders with each param's example value. */
export function examplePath(api: Api) {
  let path = api.path;
  const query: string[] = [];
  for (const prm of api.params) {
    if (prm.in === "path") path = path.replace(new RegExp(`:${prm.name}\\??`), String(prm.example ?? `{${prm.name}}`));
    if (prm.in === "query" && prm.example !== undefined) query.push(`${prm.name}=${encodeURIComponent(String(prm.example))}`);
  }
  return query.length ? `${path}?${query.join("&")}` : path;
}

export function exampleBody(api: Api) {
  const body = api.params.filter((x) => x.in === "body");
  if (!body.length) return undefined;
  return Object.fromEntries(body.map((x) => [x.name, x.example ?? (x.type === "array" ? [] : null)]));
}

export function envelope(result: unknown) {
  return { SUCCESS_CODE: 200, RESPONSE_MESSAGE: "Амжилттай", RESULT: result };
}
