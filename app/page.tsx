import Home from "./home";
import { publishedContent } from "./cms/server";
export const dynamic = "force-dynamic";
export default async function Page() {
  const phone = process.env.PORTFOLIO_CONTACT_PHONE?.trim();
  return <Home content={await publishedContent()} phone={phone && /^01[0125]\d{8}$/.test(phone) ? phone : undefined} />;
}
