type Metric = { label: string; value: string };

function parseMoney(metric?: Metric) {
  const match = metric?.value.match(/^~?EGP\s+([\d,.]+)(K|M)?$/);
  if (!match) return 0;
  return Number(match[1].replaceAll(",", "")) * (match[2] === "M" ? 1000000 : match[2] === "K" ? 1000 : 1);
}

export const blendedRoasNote = "Blended ROAS includes revenue from all sales channels.";

export function nogaPerformance(source: Metric[]) {
  const sales = source.find(metric => metric.label === "Sales revenue");
  return performance(sales, { label: "Ad spend", value: "~EGP 50K" }, sales?.value === "EGP 600K");
}

export function rsPerformance(source: Metric[]) {
  return performance(
    source.find(metric => metric.label === "Reported sales achieved"),
    source.find(metric => metric.label === "Reported ad spend")
  );
}

function performance(sales?: Metric, spend?: Metric, includeRoas = true) {
  const salesValue = parseMoney(sales);
  const spendValue = parseMoney(spend);
  const metrics: Metric[] = [];
  if (sales) metrics.push({ value: sales.value, label: "Revenue (est.)" });
  if (spend) metrics.push({ value: spend.value, label: "Ad Spend (est.)" });
  const hasRoas = includeRoas && salesValue > 0 && spendValue > 0;
  if (hasRoas) {
    metrics.push({ value: `~${Number((salesValue / spendValue).toFixed(1))}×`, label: "Blended ROAS (est.)" });
  }
  return { metrics, salesValue, spendValue, hasRoas };
}
