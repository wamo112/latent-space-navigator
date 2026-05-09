# Latent Space Manifold Navigator

> Interactive 3D concept embedding visualizer — AI portfolio project by **Walid Mohammed**

## What It Is

A high-end React application that visualizes how Large Language Models represent concepts in high-dimensional latent space. The user controls a **probe** dragged through a 3D point cloud, and the app computes real-time Euclidean-distance weighted interpolation between 4 semantic **anchor points**:

| Anchor | Position | Concept |
|---|---|---|
| Organic Life | [10, 10, 10] | Biology, growth, emergence |
| Cybernetic Machine | [-10, 10, -10] | Tech, logic, precision |
| Ancient Relic | [10, -10, -10] | Stone, history, erosion |
| Nebula / Energy | [-10, -10, 10] | Plasma, energy, cosmos |

## Tech Stack

- **React 18** + **Vite** — build tooling
- **Framer Motion** — fluid UI transitions and morphing animations
- **Tailwind CSS** — utility-first styling with custom cyber-neural theme
- **Lucide React** — technical icons
- **HTML5 Canvas** — custom 3D perspective projection (no Three.js dependency)

## Data Science Concepts Demonstrated

- **Manifolds** — high-dimensional data lying on a lower-dimensional surface
- **Embeddings** — semantic concepts represented as vectors in ℝⁿ
- **Dimensionality Reduction** — PCA/t-SNE style 512D → 3D projection
- **Inverse Distance Weighting** — Euclidean distance-squared interpolation
- **Grad-CAM** — gradient-based visual attribution (simulated)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Build & Deploy (GitHub Pages)

```bash
npm run build
# dist/ folder is ready to deploy
```

For GitHub Pages with a custom subdirectory, update `vite.config.js`:
```js
base: '/your-repo-name/'
```

## Controls

| Action | Effect |
|---|---|
| Drag canvas | Rotate the 3D manifold |
| Drag probe ⊙ | Move through latent space (X/Y) |
| Scroll | Move probe along Z axis |
| Hover anchor star | Inspect concept label |

## Project Structure

```
src/
├── App.jsx                  # Root layout + state management
├── main.jsx                 # React entry point
├── index.css                # Tailwind + custom animations
├── constants/
│   └── anchors.js           # Anchor definitions + math utilities
└── components/
    ├── Manifold.jsx          # 3D canvas renderer
    ├── CoordPanel.jsx        # Probe coordinates + proximity bars
    ├── Terminal.jsx          # Live processing log
    ├── Morpher.jsx           # Concept reconstruction widget
    └── Header.jsx            # Nav bar + concept explainer
```
