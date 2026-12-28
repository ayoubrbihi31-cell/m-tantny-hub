// توحيد الحروف العربية والفرنسية باش البحث يسامح الأخطاء
export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

function near(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length] <= max;
}
export function matches(text: string, query: string) {
  const t = norm(text);
  const words = t.split(/[^\p{L}\p{N}]+/u);
  return norm(query).split(/\s+/).filter(Boolean).every((q) => t.includes(q) || (q.length > 3 && words.some((x) => near(q, x, q.length > 6 ? 2 : 1) || near(q, x.slice(0, q.length), 1))));
}
