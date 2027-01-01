/** Bounded, whitespace-preserving LCS adapted from Studio's wordDiff.
 * Returns plain data. The renderer must escape even unchanged segments. */
export function compareWords(previous, proposed) {
  const a = previous.match(/\s+|\S+/g) ?? [];
  const b = proposed.match(/\s+|\S+/g) ?? [];
  let start = 0, endA = a.length, endB = b.length;
  while (start < endA && a[start] === b[start]) start++;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const n = endA - start, m = endB - start;
  if (n > 400 || m > 400) return null;
  const stride = m + 1, lengths = new Uint16Array((n + 1) * stride);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const k = i * stride + j;
      lengths[k] = a[start + i] === b[start + j]
        ? lengths[k + stride + 1] + 1
        : Math.max(lengths[k + stride], lengths[k + 1]);
    }
  }

  const before = [], after = [];
  function append(parts, text, changed) {
    if (!text) return;
    if (parts.at(-1)?.changed === changed) parts.at(-1).text += text;
    else parts.push({ text, changed });
  }
  let common = 0;
  function same(text) {
    common += text.match(/\S+/g)?.length ?? 0;
    append(before, text, false);
    append(after, text, false);
  }
  same(a.slice(0, start).join(''));
  let i = 0, j = 0;
  while (i < n || j < m) {
    const k = i * stride + j;
    if (i < n && j < m && a[start + i] === b[start + j]) {
      same(a[start + i++]);
      j++;
    } else if (j === m || (i < n && lengths[k + stride] >= lengths[k + 1])) {
      append(before, a[start + i++], true);
    } else {
      append(after, b[start + j++], true);
    }
  }
  same(a.slice(endA).join(''));
  const words = Math.max(previous.match(/\S+/g)?.length ?? 0, proposed.match(/\S+/g)?.length ?? 0);
  return common && common >= 0.3 * words ? { before, after } : null;
}
