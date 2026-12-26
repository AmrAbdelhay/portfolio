import { z } from "zod";
import { caseStudies, projects, services, experience, stack, aleemDesigns, rsOperationsProject } from "../portfolio-data";
import { details } from "./case-details";
import { rsWorks } from "./rs-data";
import { rsDesigns as newRSDesigns, rsDesignPosts } from "./rs-designs";
import { brandPlatforms } from "./social-data";
import { nogaBedroomAdImage, nogaBedroomAdPost, nogaDesigns, nogaEidAdhaImage, nogaEidAdhaPost, nogaGreenBeddingImage, nogaGreenBeddingPost } from "./noga-designs";
const text = z.string().max(12000);
const url = text.refine(v => v === "" || (/^\/(?!\/)/.test(v) && !v.includes("\\")) || /^https:\/\//.test(v), "Use an HTTPS link or a local /path");
const metric = z.object({ value: text, label: text });
const chapter = z.object({ number: text, title: text, text, evidence: text });
const images = z.array(z.object({ image: url, label: text })).max(100);
const work = { title: text, description: text, role: text };
const designWork = z.object({ ...work, url: url.default(""), designTool: text.optional(), reach: z.enum(["", "Ad", "Organic"]).optional(), images });
export const contentSchema = z.object({
    profile: z.object({ name: text.min(1), location: text, title: text, headline: text, headlineSecond: text, intro: text, portrait: url, about: text, github: url }),
    services: z.array(text).max(50),
    caseStudies: z.array(z.object({ name: text.min(1), slug: z.string().regex(/^[a-z0-9-]+$/), monogram: text, image: url, market: text, period: text, role: text, summary: text, tags: z.array(text), accent: z.string().regex(/^#[0-9a-fA-F]{6}$/), assetHint: text, metrics: z.array(metric).default([]), template: z.enum(["standard", "noga", "rs", "aleem"]).optional() }).transform(brand => ({ ...brand, template: brand.template ?? (brand.slug === "noga" || brand.slug === "rs" || brand.slug === "aleem" ? brand.slug : "standard") }))).max(50),
    projects: z.array(z.object({ title: text, short: text, image: url, category: text, description: text, tone: z.enum(["lime", "blue", "orange", "cyan", "violet", "rose", "navy", "gold"]), status: z.enum(["live", "placeholder"]), link: url.default("") })).max(200),
    resultsVersion: z.number().int().min(0).default(2),
    experienceVersion: z.number().int().min(0).default(1),
    projectsVersion: z.number().int().min(0).default(1),
    experience: z.array(z.object({ period: text, role: text, company: text, description: text })).max(50),
    stack: z.array(z.object({ name: text, items: z.array(text) })).max(50),
    aleemDesigns: z.array(z.object({ image: url, label: text })).max(200),
    nogaMetaScreens: images.default([]),
    nogaAdminScreens: images.default([]),
    nogaDesigns: z.array(designWork).max(200).default([]),
    nogaDesignsVersion: z.number().int().min(0).default(9),
    rsDesignsVersion: z.number().int().min(0).default(1),
    rsWorksVersion: z.number().int().min(0).default(2),
    details: z.record(z.string(), z.object({ headline: text, intro: text, chapters: z.array(chapter) })),
    rsWorks: z.array(z.object({ id: text, title: text, description: text, role: text, badge: z.enum(["Organic", "Organic + Paid", "Results provided", ""]), views: text, likes: text, comments: text, shares: text, url, note: text, video: url, poster: url })).max(200),
    rsDesigns: z.array(designWork).max(200).default([]),
    rsCampaigns: z.array(z.object({ ...work, objective: text, period: text, metrics: z.array(metric), images, note: text })).max(200).default([]),
    rsContent: z.array(z.object({ ...work, format: text, text, url, images })).max(200).default([]),
    brandPlatforms: z.record(z.string(), z.array(z.object({ platform: z.enum(["Facebook", "Instagram"]), url }))),
}).transform(value => {
    const newNogaImages = new Set([
        "/work/noga/bedroom-mood-de2.jpg",
        "/work/noga/change-bedroom-mood.png",
        "/work/noga/screen-to-bed-de3.jpg",
        "/work/noga/navy-floral-de10.jpg",
    ]);
    for (const design of value.nogaDesigns) {
        if (!design.designTool && design.images.some(picture => newNogaImages.has(picture.image)))
            design.designTool = "AI";
    }
    for (const work of value.rsWorks) {
        if (!work.poster) {
            const original = rsWorks.find(item => item.video === work.video);
            if (original) work.poster = original.poster;
        }
    }
    const financialAccountant = value.rsWorks.find(work => work.id === "financial-accountant");
    if (financialAccountant) {
        financialAccountant.likes ||= "148";
        financialAccountant.comments ||= "17";
        financialAccountant.shares ||= "14";
        if (financialAccountant.url === "https://www.facebook.com/share/v/1DwPdQJNCW/")
            financialAccountant.url = "https://www.facebook.com/reel/1382245969975501";
    }
    for (const design of value.rsDesigns) {
        const post = design.images.map(image => rsDesignPosts[image.image]).find(Boolean);
        if (post) { design.url = post; design.role = "Content writing & graphic design"; }
    }
    for (const brand of value.caseStudies) {
        if (brand.template === "noga") {
            if (brand.summary.startsWith("Built and ran the brand end to end:") || brand.summary === "Built and run the brand from its idea, logo and social pages to content, Meta ads, pricing, profit margins, customer service and sales. Coordinate a production and delivery partner, and develop the website, which is still in progress.") brand.summary = caseStudies.find(study => study.slug === "noga")!.summary;
            const story = value.details[brand.slug];
            const sales = story?.chapters.find(chapter => chapter.number === "03");
            if (sales?.text === "Spoke directly with customers, answered questions, sold through chat, followed orders, and managed the customer experience beyond the ad click.") {
                const updated = details.noga.chapters.find(chapter => chapter.number === "03")!;
                sales.text = updated.text;
                if (sales.title === "Sales & customer operations") sales.title = updated.title;
            }
            if (story?.intro.startsWith("Noga Home is the full story of a brand I built and operated myself.")) value.details[brand.slug] = structuredClone(details.noga);
        }
        if (brand.template === "aleem" && value.details[brand.slug]?.intro === "For Aleem, I worked on the words and the visuals: Arabic educational and promotional content shaped for a Saudi audience. The designs below are selected examples of that work.") {
            value.details[brand.slug].intro = details.aleem.intro;
        }
        if (brand.template === "aleem" && brand.summary === "Created Arabic educational content and social designs for business and professional learning, tailored to a Saudi audience.") {
            brand.summary = caseStudies.find(study => study.slug === "aleem")!.summary;
        }
        if (brand.template !== "rs") continue;
        for (const metric of brand.metrics) if (metric.label === "sales" && metric.value === "~EGP 200K") metric.value = "~EGP 300K";
        for (const chapter of value.details[brand.slug]?.chapters ?? []) {
            if (chapter.text === "Worked with customers and generated approximately EGP 200,000 in sales over a three-month period.") chapter.text = chapter.text.replace("200,000", "300,000");
            if (chapter.evidence === "~EGP 200K sales · 3 months") chapter.evidence = "~EGP 300K sales · 3 months";
        }
        if (brand.role === "Sales → Operations → Marketing") brand.role = "Digital Marketing · Content · Design · Paid Media";
        if (/^Started in sales, generating approximately EGP (200|300)K/.test(brand.summary)) brand.summary = "Created content, social designs and video for RS, managed social media, and worked on paid campaigns and performance reporting.";
        if (brand.summary === "I managed paid media for financial accountant and tax workshops, wrote Arabic content, designed social posts, filmed and edited videos, and reported campaign performance." || brand.summary === "Created content, social designs and video for RS, managed social media, and worked on paid campaigns and performance reporting.") brand.summary = "I managed paid media for financial accountant and tax workshops, wrote content, designed social posts, filmed and edited videos, and reported campaign performance.";
        if (brand.tags.join("|") === "Sales|Operations|Marketing|Design|Video") brand.tags = ["Content", "Design", "Video", "Paid Media"];
        const story = value.details[brand.slug];
        if (story?.headline === "Sales first. Then operations. Then marketing.") {
            story.headline = "Content, creative & paid media.";
            story.intro = "My digital marketing work at RS brings together content writing, social design, photography, video production, campaign execution and performance reporting.";
            story.chapters = [...story.chapters.filter(c => c.title.startsWith("Digital marketing")), ...story.chapters.filter(c => !c.title.startsWith("Digital marketing"))].map((c, i) => ({ ...c, number: String(i + 1).padStart(2, "0") }));
        }
    }
    for (const project of value.projects) {
        if (project.title === "Noga Home Store") {
            project.link = "https://noga-home-store.nogahome.workers.dev/";
            project.description = "E-commerce storefront and admin workflow designed and developed by me. Work in progress.";
        }
        if (project.title === "RS: Sales to Marketing") {
        project.title = "RS: Content, Creative & Campaigns";
        project.description = "Social designs, video production, written content and paid campaign results.";
        }
    }
    for (const item of value.experience) if (item.company === "RS" && /^Approximately EGP (200|300)K in sales across three months/.test(item.description)) item.description = "Early experience in customer sales and operations, including Odoo ERP data entry and reporting, before moving into digital marketing.";
    for (const item of value.experience) {
        if (item.company === "RS" && (item.description === "Media buying for financial accountant and tax workshops, Arabic content writing, social design, photography, video editing and performance reporting." || item.description === "Content, design, photography, video, social operations, paid media, and performance reporting.")) item.description = "Media buying for financial accountant and tax workshops, content writing, social design, photography, video editing and performance reporting.";
    }
    return value;
}).superRefine((value, ctx) => {
    const slugs = value.caseStudies.map(x => x.slug);
    if (new Set(slugs).size !== slugs.length)
        ctx.addIssue({ code: "custom", path: ["caseStudies"], message: "Brand slugs must be unique" });
    for (const slug of slugs)
        if (!value.details[slug])
            ctx.addIssue({ code: "custom", path: ["details"], message: `Add story details for ${slug}` });
});
export type PortfolioContent = z.infer<typeof contentSchema>;
export const defaultContent: PortfolioContent = contentSchema.parse({
    profile: { name: "Amr Ahmed Abdelhay", location: "Cairo, Egypt · Open to opportunities", title: "Digital Marketing Specialist", headline: "I build brands", headlineSecond: "from the ground up.", intro: "with experience in paid media, content writing and video production.", portrait: "/amr-ahmed-abdelhay.jpeg", github: "https://github.com/AmrAbdelhay", about: "I’m Amr Ahmed Abdelhay, a digital marketing specialist with a background in sales and a degree in Management Information Systems from Modern Academy. I founded Noga Home and grew its distribution from Alexandria to customers across Egypt. At RS, I run Meta campaigns for accounting and tax workshops. I also write content, design social media posts and edit short videos." },
    nogaMetaScreens: [
        { image: "/work/noga/meta-campaigns.webp", label: "Meta Ads Manager · Campaign overview through 14 Dec 2026. The highlighted campaign generated 905 messaging conversations." },
        { image: "/work/noga/meta-ads.webp", label: "Four ads in the same campaign · EGP 2,609.37 spent, EGP 2.88 per conversation and 63,955 impressions." },
    ],
    nogaAdminScreens: [
        { image: "/work/noga/store-overview.webp", label: "Noga Home admin dashboard · Order management, product setup and stock alerts." },
        { image: "/work/noga/store-orders.webp", label: "Order management · Record a sale, filter orders by status and export the order list." },
        { image: "/work/noga/store-crm.webp", label: "Customer management · Track new leads, repeat customers and follow-ups." },
        { image: "/work/noga/store-follow-up.webp", label: "Follow-up log · Record calls, WhatsApp messages, callback requests and notes." },
    ],
    caseStudies, projects, services, experience, stack, aleemDesigns, details, rsWorks, nogaDesigns, rsDesigns: [
        {
            title: "RS DE1",
            description: "Social media design concept for RS brand storytelling.",
            role: "Graphic design / social creative",
            url: "/work/rs/designs/rs-de-01.jpeg",
            images: [{ image: "/work/rs/designs/rs-de-01.jpeg", label: "RS DE1" }],
        },
        {
            title: "RS DE2",
            description: "Visual creative supporting RS campaign messaging.",
            role: "Graphic design / social creative",
            url: "/work/rs/designs/rs-de-02.jpeg",
            images: [{ image: "/work/rs/designs/rs-de-02.jpeg", label: "RS DE2" }],
        },
        {
            title: "RS DE 3",
            description: "RS design asset for educational social content.",
            role: "Graphic design / social creative",
            url: "/work/rs/designs/rs-de-03.jpeg",
            images: [{ image: "/work/rs/designs/rs-de-03.jpeg", label: "RS DE 3" }],
        },

        {
            title: "DE 4",
            description: "Brand visual developed for the RS content pipeline.",
            role: "Graphic design / social creative",
            url: "/work/rs/designs/rs-de-04.jpeg",
            images: [{ image: "/work/rs/designs/rs-de-04.jpeg", label: "DE 4" }],
        },
        ...newRSDesigns,
    ], brandPlatforms,
});

export function mergePortfolioContent(document: unknown): PortfolioContent {
    const live = document && typeof document === "object" && !Array.isArray(document)
        ? document as Partial<PortfolioContent>
        : {};
    const liveWorks = Array.isArray(live.rsWorks) ? live.rsWorks : [];
    const liveVersion = typeof live.rsWorksVersion === "number" ? live.rsWorksVersion : 0;
    const rsWorks = liveVersion < defaultContent.rsWorksVersion
        ? [...liveWorks, ...defaultContent.rsWorks.filter(item => !liveWorks.some(work => work.id === item.id))]
        : liveWorks;
    const designVersion = typeof live.rsDesignsVersion === "number" ? live.rsDesignsVersion : 0;
    const liveDesigns = Array.isArray(live.rsDesigns) ? live.rsDesigns : defaultContent.rsDesigns;
    const cleanDesigns = liveDesigns.map(work => ({ ...work, images: work.images.filter(picture => !/\/(?:rs-sc-03|SC%203|SC 3|rs-de-05|RS%20DE%205|RS DE 5)\.jpeg(?:[?#]|$)/i.test(picture.image)) })).filter(work => work.images.length > 0);
    const rsDesigns = designVersion < 1 ? [...cleanDesigns, ...defaultContent.rsDesigns.filter(work => !cleanDesigns.some(existing => existing.images.some(picture => work.images.some(candidate => candidate.image === picture.image))))] : cleanDesigns;
    const nogaVersion = live.nogaDesignsVersion ?? 0;
    const liveNogaDesigns = live.nogaDesigns ?? defaultContent.nogaDesigns;
    const introducedIn: Record<string, number> = {
        [nogaBedroomAdImage]: 2,
        [nogaGreenBeddingImage]: 3,
        "/work/noga/screen-to-bed-de3.jpg": 4,
        "/work/noga/navy-floral-de10.jpg": 5,
        "/work/noga/customer-feedback-post.jpg": 9,
        "/work/noga/four-bedding-choices.jpg": 9,
    };
    const existingImages = new Set(liveNogaDesigns.flatMap(work => work.images.map(pic => pic.image)));
    const additions = defaultContent.nogaDesigns.filter(work =>
        work.images.some(pic => nogaVersion < (introducedIn[pic.image] ?? 1)) &&
        !work.images.some(pic => existingImages.has(pic.image))
    );
    const mergedNogaDesigns = [...additions, ...liveNogaDesigns];
    const updatedNogaDesigns = nogaVersion < 7 ? mergedNogaDesigns.map(design => {
        if (design.images.some(picture => picture.image === nogaEidAdhaImage))
            return { ...design, url: nogaEidAdhaPost };
        if (nogaVersion < 6 && design.images.some(picture => picture.image === nogaBedroomAdImage))
            return { ...design, url: design.url || nogaBedroomAdPost, reach: "Ad" };
        if (nogaVersion < 6 && design.images.some(picture => picture.image === nogaGreenBeddingImage))
            return { ...design, url: nogaGreenBeddingPost };
        return design;
    }) : mergedNogaDesigns;
    const organicNogaImages = new Set(defaultContent.nogaDesigns
        .filter(design => design.reach === "Organic")
        .flatMap(design => design.images.map(picture => picture.image)));
    const labeledNogaDesigns = nogaVersion < 8 ? updatedNogaDesigns.map(design =>
        !design.reach && design.images.some(picture => organicNogaImages.has(picture.image))
            ? { ...design, reach: "Organic" }
            : design
    ) : updatedNogaDesigns;
    const legacyNogaMetrics = {
        contacts: { value: "5,760", label: "Messaging contacts (campaign sum)" },
        personalSales: { value: "95%", label: "Sales I closed personally (est.)" },
        revenue: { value: "EGP 600K", label: "Sales revenue" },
    };
    const caseStudies = (live.caseStudies ?? defaultContent.caseStudies).map(study => {
        if (study.slug === "rs" && (live.resultsVersion ?? 0) < 2) {
            const metrics = [...(study.metrics ?? [])];
            const defaults = defaultContent.caseStudies.find(item => item.slug === "rs")!.metrics;
            for (const label of ["Reported sales achieved", "Reported ad spend"]) {
                if (!metrics.some(metric => metric.label === label)) metrics.push(defaults.find(metric => metric.label === label)!);
            }
            return { ...study, metrics };
        }
        if (study.slug !== "noga" || !study.metrics)
            return study;
        return { ...study, metrics: study.metrics.map(metric => {
            if ((metric.label === "contacts" || metric.label === "Messaging contacts") && metric.value === "3.2K+") return legacyNogaMetrics.contacts;
            if ((metric.label === "est. ROAS" && metric.value === "7.6×") || (metric.label === "Estimated ROAS" && metric.value === "10×")) return legacyNogaMetrics.personalSales;
            if (metric.label === "revenue" && metric.value === "EGP 112K") return legacyNogaMetrics.revenue;
            if (metric.label === "Sales revenue" && (metric.value === "EGP 250K" || (metric.value === "EGP 500K" && (live.resultsVersion ?? 0) < 1))) return legacyNogaMetrics.revenue;
            return metric;
        }) };
    });
    return contentSchema.parse({
        ...defaultContent,
        ...live,
        profile: live.profile ? {
            ...live.profile,
            title: live.profile.title === "Digital Marketing & Brand Growth Specialist" ? defaultContent.profile.title : live.profile.title,
            intro: live.profile.intro === "with experience in paid media, Arabic content and video production." ||
                live.profile.intro === "connecting strategy, content, paid media, design, sales, and digital execution."
                ? defaultContent.profile.intro : live.profile.intro,
            about: live.profile.about === "I’m Amr Ahmed Abdelhay, a digital marketing specialist with a background in sales and a degree in Management Information Systems from Modern Academy. I founded Noga Home and grew its distribution from Alexandria to customers across Egypt. At RS, I run Meta campaigns for accounting and tax workshops. I also write Arabic copy, design social media posts and edit short videos." ||
                live.profile.about === "With a 2020 degree in Management Information Systems from Modern Academy, I bring a business-first lens to creative work. I moved from sales and Odoo-based operations into end-to-end marketing—then expanded into brand design, short-form video, AI-assisted production, Flutter, and e-commerce development."
                ? defaultContent.profile.about
                : typeof live.profile.about === "string"
                ? live.profile.about.replace("With a 2020 degree in Management Information Systems,", "With a 2020 degree in Management Information Systems from Modern Academy,")
                : live.profile.about,
        } : defaultContent.profile,
        resultsVersion: Math.max(live.resultsVersion ?? 0, defaultContent.resultsVersion),
        experienceVersion: Math.max(live.experienceVersion ?? 0, defaultContent.experienceVersion),
        projectsVersion: Math.max(live.projectsVersion ?? 0, defaultContent.projectsVersion),
        projects: live.projects && (live.projectsVersion ?? 0) < 1 && !live.projects.some(item => item.title === rsOperationsProject.title) && live.projects.length < 200
            ? [...live.projects, rsOperationsProject]
            : live.projects ?? defaultContent.projects,
        experience: live.experience && (live.experienceVersion ?? 0) < 1 && !live.experience.some(item => item.company.toLowerCase() === "ninja") && live.experience.length < 50
            ? [...live.experience, ...defaultContent.experience.filter(item => item.company === "Ninja")]
            : live.experience ?? defaultContent.experience,
        caseStudies,
        rsDesignsVersion: Math.max(designVersion, 1),
        rsWorksVersion: Math.max(liveVersion, defaultContent.rsWorksVersion),
        rsWorks,
        nogaDesignsVersion: Math.max(nogaVersion, defaultContent.nogaDesignsVersion),
        nogaDesigns: labeledNogaDesigns,
        rsDesigns,
        rsCampaigns: Array.isArray(live.rsCampaigns) && live.rsCampaigns.length > 0 ? live.rsCampaigns : defaultContent.rsCampaigns,
        rsContent: Array.isArray(live.rsContent) && live.rsContent.length > 0 ? live.rsContent : defaultContent.rsContent,
    });
}
