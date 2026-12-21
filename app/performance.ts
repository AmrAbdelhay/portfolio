type Metric = { label: string; value: string };

function parseMoney(metric?: Metric) {
  const match = metric?.value.match(/^~?EGP\s+([\d,.]+)(K|M)?$/);
  if (!match) return 0;
  return Number(match[1].replaceAll(",", "")) * (match[2] === "M" ? 1000000 : match[2] === "K" ? 1000 : 1);
}

export function rsPerformance(source: Metric[]) {
  const sales = source.find(metric => metric.label === "Reported sales achieved");
  const spend = source.find(metric => metric.label === "Reported ad spend");
  const salesValue = parseMoney(sales);
  const spendValue = parseMoney(spend);
  const metrics = [sales, spend].filter((metric): metric is Metric => !!metric);
  if (salesValue > 0 && spendValue > 0) {
    metrics.push({ value: `~${Number((salesValue / spendValue).toFixed(1))}×`, label: "Total sales / ad spend" });
  }
  return { metrics, salesValue, spendValue };
}
