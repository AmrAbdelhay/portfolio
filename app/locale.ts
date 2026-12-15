import { cookies } from "next/headers";

export async function isArabic() {
  return (await cookies()).get("portfolio_lang")?.value === "ar";
}
