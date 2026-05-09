/**
 * Anchor points in latent space.
 * Each anchor represents a concept cluster at a fixed [x, y, z] position.
 * The probe's Euclidean distance to each anchor determines concept blending weights.
 */
export const ANCHORS = [
  {
    id: 'organic',
    label: 'Organic Life',
    pos: [10, 10, 10],
    color: '#1D9E75',
    colorRgb: [29, 158, 117],
    borderRadius: '50%',
    desc: 'Fluid, living forms. Cellular growth, natural recursion, emergent complexity.',
    tags: ['biology', 'emergence', 'growth'],
  },
  {
    id: 'machine',
    label: 'Cybernetic Machine',
    pos: [-10, 10, -10],
    color: '#378ADD',
    colorRgb: [55, 138, 221],
    borderRadius: '4px',
    desc: 'Hard-edged precision. Geometric perfection, lattices, deterministic logic.',
    tags: ['tech', 'precision', 'logic'],
  },
  {
    id: 'relic',
    label: 'Ancient Relic',
    pos: [10, -10, -10],
    color: '#BA7517',
    colorRgb: [186, 117, 23],
    borderRadius: '30% 0 30% 0',
    desc: 'Fractured stone, patina, the weight of geological time. Erosion as memory.',
    tags: ['stone', 'history', 'decay'],
  },
  {
    id: 'nebula',
    label: 'Nebula / Energy',
    pos: [-10, -10, 10],
    color: '#7F77DD',
    colorRgb: [127, 119, 221],
    borderRadius: '50% 20% 50% 20%',
    desc: 'Plasma and gas, pure energy states, diffuse radiance. Pre-matter potential.',
    tags: ['energy', 'plasma', 'cosmic'],
  },
]

/**
 * Compute inverse-distance-squared weights from probe to each anchor.
 * Returns an array of normalized weights summing to 1.
 */
export function computeWeights(px, py, pz) {
  const dists = ANCHORS.map(({ pos: [ax, ay, az] }) => {
    const dx = px - ax, dy = py - ay, dz = pz - az
    return Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.001
  })
  const inv = dists.map(d => 1 / (d * d))
  const sum = inv.reduce((a, b) => a + b, 0)
  return inv.map(v => v / sum)
}

/**
 * Interpolate a mixed RGB color from anchor colors using weights.
 */
export function mixAnchorColor(weights) {
  let r = 0, g = 0, b = 0
  ANCHORS.forEach(({ colorRgb }, i) => {
    r += colorRgb[0] * weights[i]
    g += colorRgb[1] * weights[i]
    b += colorRgb[2] * weights[i]
  })
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}

/**
 * Return index of the dominant (highest weight) anchor.
 */
export function getDominantAnchor(weights) {
  return weights.reduce((maxI, w, i) => (w > weights[maxI] ? i : maxI), 0)
}
