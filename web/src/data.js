export const meta = {
  course: 'AI2002 Artificial Intelligence',
  school: 'FAST-NUCES Lahore',
  group: 'F26-06',
  track: 'Track A · Research & Development',
  instructors: 'Dr. Hajra Waheed & TA Saad Bin Ather',
  repo: 'https://github.com/mahar3b/satelite-imagery-system-analysis',
  paper: '/F26-06.pdf',
  team: [
    ['Mahareb Ammar', '24L-2540'],
    ['Hamza Baqir', '24L-2505'],
    ['Ali Naveed', '24L-2579'],
  ],
}

export const pitch =
  'When Vision Transformers are trained on sharp 10 m Sentinel-2 satellite imagery, their accuracy collapses when evaluated on 30 m Landsat imagery of the same ten land classes due to sensor noise and severe resolution downsampling. We adapted the Clinical Attention Consistency Regularization (CACR) framework to Earth Observation: physically grounded NDVI/NDWI proxy masks guide spatial attention to real land features during training, achieving optimal transfer at λ = 0.1 without starving the model of surrounding geographic context.'

export const sensors = [
  {
    name: 'Sentinel-2 MSI',
    role: 'Source domain (Training)',
    gsd: '10 m / pixel',
    grid: '64 × 64',
    pixels: '4,096 pixels',
    coverage: '640 m × 640 m footprint',
    bands: ['B02 (490 nm)', 'B03 (560 nm)', 'B04 (665 nm)', 'B08 (842 nm)'],
    note: 'EuroSAT dataset. Sharp geometric boundaries, high spatial edge density.',
    size: 128,
    cell: 4,
  },
  {
    name: 'Landsat-8 OLI',
    role: 'Target domain (Evaluation)',
    gsd: '30 m / pixel',
    grid: '22 × 22',
    pixels: '484 pixels',
    coverage: '640 m × 640 m footprint',
    bands: ['B02 (482 nm)', 'B03 (561 nm)', 'B04 (655 nm)', 'B05 (865 nm)'],
    note: 'EuroSAT-L benchmark. 8.5× fewer pixels; narrow rivers and roads blend into surrounding soil.',
    size: 44,
    cell: 8,
  },
]

export const formulas = [
  ['NDVI', '(NIR − Red) / (NIR + Red)', 'Vegetation. High where plants reflect near-infrared.'],
  ['NDWI', '(Green − NIR) / (Green + NIR)', 'Water. High where water reflects green and absorbs NIR.'],
  ['AMIL', 'Σ Aᵢ · Mᵢ', 'Share of [CLS] attention that lands inside the proxy mask.'],
  ['Loss', 'L_cls + λ (1 − AMIL)', 'Classification, plus a penalty when attention leaves the mask.'],
]

export const maskRules = [
  ['Vegetation', 'Annual crop, forest, herbaceous, pasture, permanent crop', 'NDVI > 0.38'],
  ['Water', 'River, sea / lake', 'NDWI > 0'],
  ['Built-up', 'Highway, industrial, residential', 'NDVI < 0.25'],
]

export const training = [
  ['Backbone', 'ViT-B/16, ImageNet-1K weights'],
  ['Attention', 'Block 12, [CLS] row, 14×14 patches'],
  ['Trainable', 'Classifier head and the last two encoder blocks'],
  ['Optimizer', 'AdamW, head 1e-3, blocks 5e-5, decay 1e-4'],
  ['Schedule', 'Batch 64, 5 epochs, mixed precision on a T4'],
  ['Sweep', 'λ in {0, 0.1, 0.5, 1.0, 2.0}. λ = 0 is the control'],
]

export const results = [
  { model: 'ResNet-50', lambda: null, s2: 91.56, s2f1: 89.41, landsat: 19.76, f1: 17.82, drop: 71.8, amil: null, role: 'CNN baseline', regime: 'Convolutional collapse' },
  { model: 'ViT-B/16', lambda: 0, s2: 97.05, s2f1: 96.98, landsat: 50.43, f1: 49.35, drop: 46.62, amil: 0.5991, role: 'Control', regime: 'Unconstrained baseline' },
  { model: 'ViT-B/16', lambda: 0.1, s2: 97.0, s2f1: 96.92, landsat: 50.19, f1: 49.62, drop: 46.81, amil: 0.6835, role: 'Operating point', optimal: true, regime: 'Optimal balance' },
  { model: 'ViT-B/16', lambda: 0.5, s2: 96.85, s2f1: 96.79, landsat: 48.8, f1: 47.92, drop: 48.05, amil: 0.8724, regime: 'Onset of starvation' },
  { model: 'ViT-B/16', lambda: 1, s2: 96.6, s2f1: 96.51, landsat: 46.54, f1: 45.3, drop: 50.06, amil: 0.9026, regime: 'Context-starvation' },
  { model: 'ViT-B/16', lambda: 2, s2: 96.35, s2f1: 96.22, landsat: 46.33, f1: 44.91, drop: 50.02, amil: 0.9222, role: 'Over-regularized', regime: 'Severe starvation' },
]

export const classF1 = [
  { name: 'Annual crop', support: 596, baseline: 68.39, regularized: 63.73 },
  { name: 'Forest', support: 608, baseline: 16.0, regularized: 17.99 },
  { name: 'Herbaceous vegetation', support: 573, baseline: 41.12, regularized: 44.99 },
  { name: 'Highway', support: 496, baseline: 9.94, regularized: 21.95 },
  { name: 'Industrial', support: 501, baseline: 48.96, regularized: 48.13 },
  { name: 'Pasture', support: 396, baseline: 49.33, regularized: 50.51 },
  { name: 'Permanent crop', support: 538, baseline: 33.57, regularized: 36.54 },
  { name: 'Residential', support: 554, baseline: 31.10, regularized: 30.10 },
  { name: 'River', support: 529, baseline: 67.46, regularized: 69.40 },
  { name: 'Sea / lake', support: 609, baseline: 47.53, regularized: 57.62 },
]

export const confusions = [
  {
    pair: 'Pasture → Herbaceous vegetation',
    share: '38% of pasture errors',
    cause: 'Mixed grass, bare soil, and weeds average together at 30 m.',
  },
  {
    pair: 'Pasture → Annual crop',
    share: '24% of pasture errors',
    cause: 'Vegetated field textures overlap when narrow boundaries are blurred.',
  },
  {
    pair: 'Highway → Residential',
    share: '26% of highway errors',
    cause: 'Asphalt and roof surfaces share low-NDVI, built-up signatures.',
  },
  {
    pair: 'River ↔ neighboring classes',
    share: 'Boundary mixing',
    cause: 'Channels narrower than a 30 m pixel blend with banks and adjacent land.',
  },
]

export const phases = [
  {
    id: '01',
    title: 'Proposal and proxy check',
    body: 'Streamed 150 EuroSAT images per class. NDVI (F = 560) and NDWI (F = 998) separate vegetation and water strongly enough to use as masks.',
  },
  {
    id: '02',
    title: 'Data and baselines',
    body: 'Cached the multispectral tiles and fixed pitch-black Landsat reads with a 2–98% contrast stretch. A ResNet-50 linear probe fell from 91.6% to 19.8%. ViT-B/16 held 51.3%.',
  },
  {
    id: '03',
    title: 'Attention hook and λ sweep',
    body: 'Unfroze the head and the last two blocks, then swept the attention penalty. AMIL rose monotonically from 0.599 to 0.922. λ = 0.1 was the operating point.',
  },
  {
    id: '04',
    title: 'Evaluation and fairness',
    body: 'Macro-F1, confusion matrices, and three failure clusters: mixed vegetation, thin rivers, and asphalt versus roofs. Class support does not explain the errors. Resolution does.',
  },
  {
    id: '05',
    title: 'Paper and defense',
    body: 'IEEE-style report, the Colab notebook, and the viva guide. The site you are reading is the public face of that package.',
  },
]
