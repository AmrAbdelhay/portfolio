export const services = ["Brand Strategy", "Content Creation", "Paid Media", "Creative Design", "Social Media", "Short-form Video", "AI Workflows", "Digital Products"];

export const aleemDesigns = [
  { image: "/work/aleem/design-01.webp", label: "سجّل الآن — دعوة للتسجيل" },
  { image: "/work/aleem/design-02.webp", label: "تعلّم كأنك على رأس العمل" },
  { image: "/work/aleem/design-03.webp", label: "لو سألوك بكرة: رجعت كام؟" },
  { image: "/work/aleem/design-04.webp", label: "منتجك الأكثر مبيعًا" },
  { image: "/work/aleem/design-05.webp", label: "تحس إنك جرّبت كل طرق التسويق؟" },
  { image: "/work/aleem/design-06.webp", label: "نفس القوائم، قراءة مختلفة" },
];

export const caseStudies = [
  { name: "Noga Home", slug: "noga", monogram: "N", image: "/work/brands/noga-logo.png", market: "Home textiles · Egypt", period: "2025—Present", role: "Founder · End-to-end brand, sales & e-commerce", summary: "I built Noga Home from the first logo to nationwide distribution across Egypt. I manage content, Meta ads, pricing and margins. I’ve moderated our social pages and sell directly through chat. I coordinate orders with a production partner and am developing our online store.", tags: ["Brand building", "Meta Ads", "Content", "E-commerce", "Sales"], accent: "#d9b54a", assetHint: "Identity designed and launched from scratch", metrics: [{ value: "5,760", label: "Messaging contacts (campaign sum)" }, { value: "95%", label: "Sales I closed personally (est.)" }, { value: "EGP 600K", label: "Sales revenue" }] },
  { name: "RS", slug: "rs", monogram: "RS", image: "/work/brands/rs-logo.png", market: "Financial services · Egypt", period: "Feb 2024—Present", role: "Sales → Operations → Marketing", summary: "Started in sales, generating approximately EGP 300K in sales over three months. Worked in operations, then moved into digital marketing in July 2024: content, design, photography, video, social media, campaigns, and reporting.", tags: ["Sales", "Operations", "Marketing", "Design", "Video"], accent: "#2574d9", assetHint: "Rising Star Financial Services", metrics: [{value: "~EGP 500K", label: "Reported sales achieved"}, {value: "~EGP 50K", label: "Reported ad spend"}, {value: "~EGP 300K", label: "sales"}, {value: "3 months", label: "sales period"}] },
  { name: "Aleem", slug: "aleem", monogram: "A", image: "/work/brands/aleem-logo.png", market: "Business education · Saudi Arabia", period: "Selected work", role: "Content & Design", summary: "Created educational content and social designs for business and professional learning, tailored to a Saudi audience.", tags: ["Content", "Design", "Saudi market"], accent: "#1b777b", assetHint: "Business education for the Saudi market" },
];

export const rsOperationsProject = {
  title: "RS Operations",
  short: "RS Operations",
  image: "",
  category: "Development",
  description: "I built a workshop management system for RS that brings attendance, payments and certificates together for each group. It flags outstanding balances and matches form responses to participant records by phone number, so staff can issue certificates without cross-checking spreadsheets.",
  tone: "blue",
  status: "live",
  link: "",
} as const;

export const projects = [
  { title: "Noga Home Identity", short: "BRAND / 01", image: "/work/brands/noga-logo.png", category: "Brand", description: "From the brand identity to product creative and the customer experience.", tone: "lime", status: "live", link: "/work/noga" },
  { title: "Noga Paid Growth", short: "META / 02", image: "", category: "Paid Media", description: "Campaigns, customer conversations, order outcomes, and direct selling.", tone: "blue", status: "live", link: "/work/noga" },
  { title: "RS: Sales to Marketing", short: "RS / 03", image: "/work/brands/rs-logo.png", category: "Content", description: "Sales and operations before the move into digital marketing in July 2024.", tone: "orange", status: "live", link: "/work/rs" },
  { title: "Aleem Social Designs", short: "ALEEM / 04", image: "/work/aleem/design-02.webp", category: "Content", description: "Arabic educational and promotional designs for a Saudi business-learning audience.", tone: "cyan", status: "live", link: "/work/aleem" },
  { title: "Short-form Production", short: "VIDEO / 04", image: "", category: "Video", description: "Original photography and concise social-first edits.", tone: "violet", status: "placeholder" },
  { title: "Noga Home Store", short: "WEB / 05", image: "", category: "Development", description: "E-commerce storefront and admin workflow designed and developed by me. Work in progress.", tone: "rose", status: "live", link: "https://noga-home-store.nogahome.workers.dev/" },
  { title: "Flutter Note App", short: "APP / 06", image: "", category: "Development", description: "A focused Flutter note-taking application.", tone: "cyan", status: "live", link: "https://github.com/AmrAbdelhay/NoteApp" },
  { title: "Flutter Application", short: "APP / 07", image: "", category: "Development", description: "Selected mobile application project built with Flutter.", tone: "navy", status: "live", link: "https://github.com/AmrAbdelhay/Flutter-App" },
  { title: "E-commerce Project", short: "CODE / 08", image: "", category: "Development", description: "A commerce-focused web development project.", tone: "gold", status: "live", link: "https://github.com/AmrAbdelhay/e-commerce" },
  rsOperationsProject,
];

export const experience = [
  { period: "Jul 2024—Present", role: "Digital Marketing & Brand Growth Specialist", company: "RS", description: "Media buying for financial accountant and tax workshops, content writing, social design, photography, video editing and performance reporting." },
  { period: "2025—Present", role: "Founder & Brand Growth Lead", company: "Noga Home", description: "Built and operate the brand's complete marketing, sales, and digital ecosystem." },
  { period: "Selected work", role: "Content & E-commerce", company: "Ninja", description: "Created brand content and built an e-commerce website using EasyOrder." },
  { period: "Selected work", role: "Content & Social Media Specialist", company: "Aleem · Saudi Arabia", description: "Content, design, moderation, and publishing for business and financial education." },
  { period: "Feb—Jul 2024", role: "Sales & Operations", company: "RS", description: "Approximately EGP 300K in sales across three months, followed by customer operations, Odoo ERP data entry, and reporting." },
];

export const stack = [
  { name: "Marketing", items: ["Meta Ads Manager", "Business Suite", "Content Strategy", "Moderation", "Reporting"] },
  { name: "Design & video", items: ["Photoshop", "Premiere Pro", "CapCut", "VN", "Photography"] },
  { name: "AI production", items: ["ChatGPT", "Gemini", "Claude", "Runway", "Kling", "Higgsfield"] },
  { name: "Business & tech", items: ["Odoo ERP", "Excel", "PowerPoint", "Flutter", "GitHub", "E-commerce"] },
];
