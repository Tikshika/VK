import type {
  AttendanceRecord,
  Category,
  Client,
  Employee,
  HeroSlide,
  LeaveRequest,
  Payroll,
  Product,
  Shift,
} from "@/lib/types";

export const SHIFTS: Shift[] = [
  { code: "A", label: "Shift A", start: "06:00", end: "14:00" },
  { code: "B", label: "Shift B", start: "14:00", end: "22:00" },
  { code: "General", label: "General", start: "09:00", end: "18:00" },
];

export const WORKSTATIONS = [
  "250T Power Press #2",
  "100T Hydraulic Press #1",
  "ISO Quality Inspection Bench",
  "Tool & Die Room",
];

export const CATEGORIES: Category[] = [
  { slug: "pressing-rings", name: "Pressing Rings" },
  { slug: "mounting-brackets", name: "Mounting Brackets" },
  { slug: "enclosure-plates", name: "Enclosure Plates" },
  { slug: "shims-washers", name: "Shims & Washers" },
];

const catName = (slug: string) => CATEGORIES.find((c) => c.slug === slug)!.name;

const product = (
  slug: string,
  partCode: string,
  name: string,
  categorySlug: string,
  material: string,
  tolerance: string,
  summary: string,
  description: string,
  specs: [string, string][],
  minOrderQty = 500,
): Product => ({
  id: slug,
  slug,
  partCode,
  name,
  categorySlug,
  categoryName: catName(categorySlug),
  material,
  tolerance,
  summary,
  description,
  specs: specs.map(([label, value]) => ({ label, value })),
  minOrderQty,
  imageUrl: null,
});

const emp = (
  code: string,
  name: string,
  roleTitle: string,
  shift: string,
  workstation: string | null,
  phone: string,
  joinedOn: string,
  certifications: string[] = [],
): Employee => ({
  id: code,
  code,
  name,
  roleTitle,
  department: "Sheet Metal Pressing Unit",
  shift,
  workstation,
  phone,
  joinedOn,
  status: "active",
  casualLeave: 4,
  medicalLeave: 2,
  certifications,
});

const payroll = (period: string, ot: number, otPay: number): Payroll => ({
  period,
  daysWorked: 24,
  workingDays: 26,
  basicWage: 18500,
  overtimeHours: ot,
  overtimePay: otPay,
  shiftAllowance: 1200,
  epf: 1800,
  esi: 330,
  netPay: 18500 + otPay + 1200 - 1800 - 330,
  paymentStatus: "paid",
  paymentMode: "NEFT",
  payslipSentAt: null,
});

export const DEFAULT_CLIENTS: Client[] = [
  { id: "tvs-ilp", name: "TVS Industrial & Logistics Parks", logoUrl: "/clients/tvs-industrial-logistics-parks.png", bgColor: null, cover: false },
  { id: "lucas-tvs", name: "Lucas TVS", logoUrl: "/clients/lucas-tvs.png", bgColor: null, cover: false },
  { id: "tsf-brakes", name: "TSF Brakes India", logoUrl: "/clients/tsf-brakes-india.png", bgColor: null, cover: true },
  { id: "tata-motors", name: "Tata Motors Commercial Vehicles", logoUrl: "/clients/tata-motors.png", bgColor: "#18226d", cover: false },
  { id: "ashok-leyland", name: "Ashok Leyland", logoUrl: "/clients/ashok-leyland.png", bgColor: "#1c1c1e", cover: false },
  { id: "eicher", name: "Eicher", logoUrl: "/clients/eicher.png", bgColor: null, cover: false },
  { id: "royal-enfield", name: "Royal Enfield", logoUrl: "/clients/royal-enfield.png", bgColor: "#1b1918", cover: false },
  { id: "sbap", name: "SBAP", logoUrl: "/clients/sbap.png", bgColor: null, cover: false },
];

export const DEFAULT_HERO: HeroSlide[] = [
  { id: "hero-0", title: "Pressed rings, brackets and washers", imageUrl: "/hero/slide-0.jpg" },
  { id: "hero-1", title: "Stamped clips, brackets and rings", imageUrl: "/hero/slide-1.jpg" },
  { id: "hero-2", title: "Precision flat stampings and gaskets", imageUrl: "/hero/slide-2.jpg" },
  { id: "hero-3", title: "Zinc-passivated sheet metal components", imageUrl: "/hero/slide-3.jpg" },
  { id: "hero-4", title: "Pressed discs, levers and plates", imageUrl: "/hero/slide-4.jpg" },
];

type DemoStore = {
  heroSlides: HeroSlide[];
  products: Product[];
  clients: Client[];
  employees: Employee[];
  attendance: Map<string, AttendanceRecord[]>;
  leaves: LeaveRequest[];
  payroll: Map<string, Payroll[]>;
  quotes: unknown[];
  inquiries: unknown[];
};

function seed(): DemoStore {
  const employees = [
    emp("VK-EMP-004", "R. Murugan", "Power Press Operator (250T)", "A", "250T Power Press #2", "+91 98412 34011", "2019-03-14", ["250T Power Press", "ISO 9001 Inspection", "Die Setup Level 2"]),
    emp("VK-EMP-009", "S. Kavitha", "Quality Inspector (ISO 9001)", "General", "ISO Quality Inspection Bench", "+91 98412 34012", "2020-06-01"),
    emp("VK-EMP-012", "M. Karthikeyan", "Tool & Die Technician", "A", "Tool & Die Room", "+91 98412 34013", "2018-01-10"),
    emp("VK-EMP-017", "P. Aravind", "Sheet Metal Finisher", "B", "100T Hydraulic Press #1", "+91 98412 34014", "2021-09-20"),
    emp("VK-EMP-019", "V. Senthil Kumar", "Press Brake Operator", "B", "100T Hydraulic Press #1", "+91 98412 34015", "2022-02-07"),
    emp("VK-EMP-021", "K. Selvam", "Dispatch & Logistics", "General", null, "+91 98412 34016", "2017-11-03"),
    emp("VK-EMP-026", "D. Lakshmi", "Assembly Associate", "General", null, "+91 98412 34017", "2023-04-17"),
  ];
  return {
    products: [
      product("vk-pr-402", "VK-PR-402", "Pressed Bearing Ring", "pressing-rings", "1.8 mm SS304", "+/-0.05 mm",
        "Deep-drawn stainless steel ring with +/-0.05 mm concentricity for industrial motor housings.",
        "Precision deep-drawn stainless steel bearing ring engineered for high-load industrial motor housings and automotive alternator assemblies. Burr-free edge conditioning with batch-level dimensional inspection.",
        [["Material Grade", "SS304 Cold-Rolled"], ["Sheet Thickness", "1.8 mm (+/-0.03 mm)"], ["Outer Diameter", "64.0 mm +/-0.05 mm"], ["Inner Bore", "42.0 mm +/-0.03 mm"], ["Surface Finish", "Passivated Natural"]]),
      product("vk-mb-218", "VK-MB-218", "Chassis Mounting Bracket", "mounting-brackets", "2.5 mm CRCA", "+/-0.10 mm",
        "Zinc-plated stamped L-bracket with precision-pierced slots for commercial HVAC assemblies.",
        "Stamped and pierced L-bracket in cold-rolled close-annealed steel with zinc plating for corrosion resistance.",
        [["Material Grade", "CRCA"], ["Sheet Thickness", "2.5 mm"], ["Surface Finish", "Zinc plated"]]),
      product("vk-ep-109", "VK-EP-109", "Enclosure Flange Plate", "enclosure-plates", "2.0 mm GI", "+/-0.10 mm",
        "Punched and press-brake formed galvanized steel flange plate for electrical switchgear panels.",
        "Punched and press-brake formed galvanized iron flange plate for electrical switchgear panels.",
        [["Material Grade", "GI"], ["Sheet Thickness", "2.0 mm"], ["Surface Finish", "Galvanized"]]),
      product("vk-sw-305", "VK-SW-305", "Flanged Shim & Washer", "shims-washers", "0.8 mm SS316", "+/-0.03 mm",
        "Burr-free precision blanked alignment shims and load-distributing washers for gearboxes.",
        "Fine-blanked alignment shims and flanged washers in SS316 for gearbox assemblies.",
        [["Material Grade", "SS316"], ["Sheet Thickness", "0.8 mm"], ["Surface Finish", "Natural"]], 1000),
    ],
    employees,
    attendance: new Map(),
    leaves: [
      { id: "l1", employeeId: "VK-EMP-019", empCode: "VK-EMP-019", name: "V. Senthil Kumar", shift: "B", type: "Casual Leave", start: "2026-12-07", end: "2026-12-08", days: 2, status: "pending" },
      { id: "l2", employeeId: "VK-EMP-026", empCode: "VK-EMP-026", name: "D. Lakshmi", shift: "General", type: "Medical Leave", start: "2026-12-09", end: "2026-12-09", days: 1, status: "pending" },
    ],
    payroll: new Map([
      ["VK-EMP-004", [payroll("2026-11-01", 14, 2450), payroll("2026-10-01", 10, 1750), payroll("2026-09-01", 18, 3150)]],
    ]),
    quotes: [],
    inquiries: [],
    clients: [...DEFAULT_CLIENTS],
    heroSlides: [...DEFAULT_HERO],
  };
}

const g = globalThis as unknown as { __vkDemo?: DemoStore };
export const demo = (): DemoStore => {
  const store = (g.__vkDemo ??= seed());
  store.clients ??= [...DEFAULT_CLIENTS];
  store.heroSlides ??= [...DEFAULT_HERO];
  return store;
};
