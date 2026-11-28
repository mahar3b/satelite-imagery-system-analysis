# Attention-Guided Cross-Sensor Land Cover Classification under Spectral and Spatial Domain Shifts

[![Live Web Portal](https://img.shields.io/badge/Live%20Portal-Vercel-090c0b?style=for-the-badge&logo=vercel&logoColor=white)](https://satelite-imagery-system-analysis.vercel.app/)
[![IEEE Paper](https://img.shields.io/badge/Research%20Paper-PDF%20(7%20Pages)-3eb489?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](https://satelite-imagery-system-analysis.vercel.app/F26-06.pdf)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0+-ee4c2c?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Course](https://img.shields.io/badge/Course-AI2002%20Artificial%20Intelligence-blue?style=for-the-badge)](https://nu.edu.pk/)
[![Institution](https://img.shields.io/badge/FAST--NUCES-Lahore%20Campus-navy?style=for-the-badge)](https://nu.edu.pk/)

> **Group F26-06 · Track A: Research & Development**  
> **Course:** AI2002 Artificial Intelligence (Fall 2026), FAST-NUCES Lahore  
> **Supervision:** Dr. Hajra Waheed & TA Saad Bin Ather  
> **Team:** Mahareb Ammar (`24L-2540`, Lead), Hamza Baqir (`24L-2505`), Ali Naveed (`24L-2579`)

---

## 📌 Executive Summary

When deep learning models are deployed in operational satellite remote sensing, they inevitably encounter cross-sensor domain shift. A model trained on sharp, high-resolution imagery from the European Space Agency's **Sentinel-2** satellite ($10\,\text{m}$ Ground Sampling Distance) frequently fails when evaluated on NASA/USGS **Landsat-8** imagery ($30\,\text{m}$ GSD) of identical geographic categories.

In this work, we adapted the **Clinical Attention Consistency Regularization (CACR)** framework from medical diagnostics (Ather et al., 2024) to Earth Observation (**CACR-EO**). Rather than requiring expensive, human-annotated bounding boxes, we derive **physically grounded proxy supervision** directly from continuous spectral indices—**Normalized Difference Vegetation Index (NDVI)** and **Normalized Difference Water Index (NDWI)**. By penalizing the Vision Transformer whenever its [CLS] spatial self-attention strays outside physical land features, our regularized model achieves optimal transfer robustness at $\lambda = 0.1$ while uncovering the **"Context-Starvation" trade-off**.

---

## 🛰️ Key Research Highlights

- **The Cross-Sensor Drop:** Convolutional architectures (**ResNet-50**) suffer a catastrophic **$71.80\,\text{percentage-point}$ accuracy drop** (collapsing from $91.56\%$ on Sentinel-2 to $19.76\%$ on Landsat), proving local $3 \times 3$ kernels overfit to sensor-specific high-frequency edge textures.
- **Global Attention Superiority:** Unregularized **ViT-B/16** retains **$50.43\%$ accuracy** ($+30.67\,\text{pts}$ over ResNet-50) and **$49.35\%$ Macro-F1**, demonstrating that global self-attention inherently survives spatial downsampling far better than fixed local convolutions.
- **Monotonic Attention Alignment:** Attention Mass Inside Land-cover (**AMIL**) climbs monotonically from $0.5991$ at $\lambda = 0$ to $0.9222$ at $\lambda = 2.0$, establishing that the attention consistency loss successfully directs gradient updates into physical target patches.
- **The Context-Starvation Discovery:** In satellite imagery, semantic context (riverbanks, highway verges, field boundaries) is vital for classification. Pushing regularization too high ($\lambda \ge 0.5$) forces attention to collapse onto isolated single tokens, starving the model of surrounding spatial context and degrading transfer ($50.43\% \to 46.33\%$).
- **Pareto-Optimal Operating Point:** $\lambda = 0.1$ is the optimal operating regime—achieving the highest Landsat Macro-F1 (**$49.62\%$**), $50.19\%$ accuracy, and boosting mask attention alignment by $+3.8\%$ ($0.5991 \to 0.6835$) with zero statistical loss in transfer.

---

## 📊 Comprehensive Empirical Benchmark

Evaluated across **Sentinel-2** (2,000 in-domain test tiles) and **Landsat EuroSAT-L** (5,400 out-of-domain held-out test tiles) over all 10 Land Use and Land Cover (LULC) classes:

| Model Architecture | Regularizer $\lambda$ | Sentinel-2 Acc (%) | Sentinel-2 Macro F1 (%) | Landsat Acc (%) | Landsat Macro F1 (%) | Accuracy Gap $\Delta$ (%) | Attention Alignment (AMIL) | Regime Classification |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **ResNet-50** | — | 91.56% | 89.41% | 19.76% | 17.82% | 71.80% | N/A | *Convolutional Collapse* |
| **ViT-B/16 (Control)** | $\lambda = 0.0$ | **97.05%** | **96.98%** | **50.43%** | 49.35% | 46.62% | 0.5991 | *Unconstrained Baseline* |
| **ViT-B/16 (Regularized)** | $\mathbf{\lambda = 0.1}$ | 97.00% | 96.92% | 50.19% | **49.62%** | 46.81% | 0.6835 | **★ Optimal Sweet Spot** |
| **ViT-B/16 (Moderate)** | $\lambda = 0.5$ | 96.85% | 96.79% | 48.80% | 47.92% | 48.05% | 0.8724 | *Onset of Starvation* |
| **ViT-B/16 (Over-Reg)** | $\lambda = 1.0$ | 96.60% | 96.51% | 46.54% | 45.30% | 50.06% | 0.9026 | *Context-Constrained* |
| **ViT-B/16 (Severe)** | $\lambda = 2.0$ | 96.35% | 96.22% | 46.33% | 44.91% | 50.02% | **0.9222** | *Attention Collapse* |

---

## 🔬 Mathematical Formulation & Method

### 1. Physical Proxy Supervision
Rather than relying on human bounding boxes, we derive continuous proxy masks $M \in \{0, 1\}^{64 \times 64}$ from multispectral reflectance:
$$\text{NDVI} = \frac{\rho_{\text{NIR}} - \rho_{\text{Red}}}{\rho_{\text{NIR}} + \rho_{\text{Red}}}, \quad \text{NDWI} = \frac{\rho_{\text{Green}} - \rho_{\text{NIR}}}{\rho_{\text{Green}} + \rho_{\text{NIR}}}$$

- **Vegetation Classes** (*Annual crop, forest, herbaceous, pasture, permanent crop*): $M = \mathbb{I}(\text{NDVI} > 0.38)$
- **Water Bodies** (*River, sea / lake*): $M = \mathbb{I}(\text{NDWI} > 0.0)$
- **Built-up & Linear Infrastructure** (*Highway, industrial, residential*): $M = \mathbb{I}(\text{NDVI} < 0.25)$

### 2. Attention Mass Inside Land-cover (AMIL)
Given the Vision Transformer's [CLS]-to-patch attention vector $\mathbf{A} \in \mathbb{R}^{196}$ from encoder block 12 and the adaptively pooled patch mask $\mathbf{M} \in \{0, 1\}^{196}$:
$$\text{AMIL} = \sum_{i=1}^{196} A_i \cdot M_i$$

### 3. Regularized Training Objective
$$\mathcal{L}_{\text{total}} = \mathcal{L}_{\text{CE}}(y, \hat{y}) + \lambda \cdot (1 - \text{AMIL})$$
By backpropagating through continuous softmax attention, the gradient directly updates the Key and Query projection matrices ($W_K, W_Q$) in the transformer encoder blocks.

---

## 🖼️ Research Figures & Diagnostics

| Figure | Subject | Key Takeaway |
| :---: | :--- | :--- |
| **Fig. 1** | **$\lambda$ Sweep Curve** | Shows transfer accuracy plateauing at $\lambda = 0.1$ while attention alignment monotonically climbs. |
| **Fig. 2** | **Qualitative Attention Maps** | Demonstrates how the regularizer pulls attention off sensor artifacts and anchors it into physical waterways and vegetation borders. |
| **Fig. 3** | **Normalized Confusion Matrices** | Highlights the reduction of catastrophic misclassifications between Pasture and Herbaceous vegetation. |
| **Fig. 4** | **Sub-pixel Error Samples** | Illustrates $15\,\text{m}$ rivers and two-lane highways blurring into $30\,\text{m}$ Landsat mixed pixels. |
| **Fig. 5** | **Bias & Fairness Audit** | Confirms class imbalance ($396$ to $609$ tiles) has a flat regression slope ($-0.007$), proving errors stem from resolution geometry rather than sample scarcity. |

---

## 📁 Repository Directory Structure

```text
satelite-imagery-system-analysis/
├── F26-06.pdf                      # Final 7-page IEEE research publication (PDF, 3.55 MB)
├── F26-06.ipynb                    # Executable 42-cell research notebook with all outputs
├── PROJECT_EXPLANATION_GUIDE.md    # Complete viva / oral defense preparation guide
├── PROJECT_EXPLANATION_GUIDE.docx  # Formatted Microsoft Word defense guide
├── web/                            # Production telemetry web application (Vite + React)
│   ├── public/
│   │   ├── F26-06.pdf              # Direct 1-click downloadable paper
│   │   └── figures/                # High-res publication figures (Figs 1–5)
│   ├── src/
│   │   ├── App.jsx                 # Split hero, telemetry reticle, interactive lambda explorer
│   │   ├── Charts.jsx              # Tabular SVG sweep & class delta charts
│   │   ├── data.js                 # Complete benchmark telemetry & band specs
│   │   └── index.css               # 9-pass 'unslop' obsidian & cartographic design system
│   └── package.json
├── figures/                        # Original 300-DPI publication figures
├── notebooks/                      # Development & evaluation notebook checkpoints
└── README.md                       # Repository documentation
```

---

## 💻 Quick Start & Reproduction

### 1. Running the Interactive Web Portal
The web application is styled according to the **9-pass `unslop` design system** (obsidian & cartographic palette, JetBrains Mono telemetry, interactive dual-sensor reticle).

```bash
# Clone the repository
git clone https://github.com/mahar3b/satelite-imagery-system-analysis.git
cd satelite-imagery-system-analysis/web

# Install dependencies and start local dev server
npm install
npm run dev
```

Visit `http://localhost:5173` to explore the live telemetry console.

### 2. Running the Research Notebook
The complete experiments can be executed on Google Colab or any machine with an NVIDIA GPU ($16\,\text{GB}$ VRAM recommended):

```bash
# Launch Jupyter Notebook
jupyter notebook F26-06.ipynb
```

**Training Time:** $\approx 75$ seconds per 5-epoch run on an NVIDIA Tesla T4 using Automatic Mixed Precision (`torch.cuda.amp.autocast`).

---

## 👥 Authors & Academic Context

This project was developed for **AI2002: Artificial Intelligence** at the **National University of Computer and Emerging Sciences (FAST-NUCES)**, Lahore Campus.

- **Mahareb Ammar** (`24L-2540`) — Group Lead & Algorithm Design
- **Hamza Baqir** (`24L-2505`) — Data Pipeline & Evaluation
- **Ali Naveed** (`24L-2579`) — Baseline Experiments & Diagnostics

**Supervision:**
- **Dr. Hajra Waheed** (Course Instructor)
- **Saad Bin Ather** (Teaching Assistant & Author of CACR)

---

## 📜 Citation & References

```bibtex
@article{ather2024clinical,
  title={Clinical Attention Consistency Regularization for Cross-Domain Generalization in Chest X-Ray Diagnosis},
  author={Ather, Saad Bin and Waheed, Hajra and Abbas, Asad and Khan, Muhammad},
  year={2024}
}

@article{helber2019eurosat,
  title={EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification},
  author={Helber, Patrick and Bischke, Benjamin and Dengel, Andreas and Borth, Damian},
  journal={IEEE Journal of Selected Topics in Applied Earth Observations and Remote Sensing},
  year={2019}
}

@article{corley2025eurosatl,
  title={EuroSAT-L: A Cross-Sensor Benchmark for Remote Sensing Land Cover Classification},
  author={Corley, Isaac and others},
  journal={arXiv preprint arXiv:2506.08780},
  year={2025}
}
```
