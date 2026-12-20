// School ya user ke naam se 2 akshar (jaise "Green Valley" -> "GV")
export function initials(name) {
  return (name || '?').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}
