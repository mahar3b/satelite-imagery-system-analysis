import { useState } from 'react'
import { AlignmentChart, ClassF1Chart, SweepChart } from './Charts.jsx'
import {
  classF1,
  confusions,
  formulas,
  maskRules,
  meta,
  phases,
  pitch,
  results,
  sensors,
  training,
} from './data.js'
import { vivaQuestions, walkthrough } from './phase3.js'

const nav = [
  ['problem', 'Problem'],
  ['method', 'Method'],
  ['results', 'Results'],
  ['figures', 'Figures'],
  ['analysis', 'Error Analysis'],
  ['walkthrough', 'Walkthrough'],
  ['viva', 'Oral Defense'],
  ['timeline', 'Timeline'],
]

const sweep = results.filter((row) => row.lambda !== null)

function formatLambda(value) {
  if (value == null) return '—'
  return value.toFixed(1)
}

function formatNumber(value, digits = 2) {
  if (value == null) return '—'
  return value.toFixed(digits)
}

export default function App() {
  const [selectedIndex, setSelectedIndex] = useState(1)
  const [figureMode, setFigureMode] = useState('both')
  const [activeTelemetryTab, setActiveTelemetryTab] = useState('compare')
  const selected = sweep[selectedIndex]

  // Regime classification based on lambda
  const getRegimeDetails = (lambda) => {
    switch (lambda) {
      case 0:
        return {
          title: 'Control Baseline',
          desc: 'Attention freely distributes across scene. High accuracy (50.43%) but lower alignment (AMIL 0.5991).',
          badgeClass: 'regime-baseline',
        }
      case 0.1:
        return {
          title: 'Optimal Operating Point (Sweet Spot)',
          desc: 'Highest macro-F1 (49.62%), balanced attention (AMIL 0.6835, +3.8% inside mask), negligible accuracy delta (-0.24%).',
          badgeClass: 'regime-optimal',
        }
      case 0.5:
        return {
          title: 'Onset of Context Starvation',
          desc: 'AMIL climbs to 0.8724, but landsat accuracy begins degrading (-1.63 pts) as global context is suppressed.',
          badgeClass: 'regime-warning',
        }
      case 1.0:
        return {
          title: 'Over-Constrained Regime',
          desc: 'High alignment (AMIL 0.9026) comes at the expense of generalizability (accuracy falls to 46.54%).',
          badgeClass: 'regime-danger',
        }
      case 2.0:
        return {
          title: 'Severe Attention Collapse',
          desc: 'Peak alignment (AMIL 0.9222) locks attention exclusively to mask pixels, destroying surrounding contextual cues (46.33% acc).',
          badgeClass: 'regime-collapse',
        }
      default:
        return {
          title: 'Custom Regime',
          desc: 'Experimental regularizer weight.',
          badgeClass: 'regime-baseline',
        }
    }
  }

  const regime = getRegimeDetails(selected.lambda)

  return (
    <>
      <a className="skip" href="#problem">Skip to content</a>

      {/* Top Telemetry Header */}
      <header className="nav">
        <div className="nav-container">
          <a className="brand" href="#top">
            <span className="brand-dot" aria-hidden="true" />
            <div className="brand-text">
              <span className="brand-title">F26-06 · CACR-EO</span>
              <small className="brand-sub">Earth Observation Telemetry</small>
            </div>
          </a>

          <nav aria-label="Main navigation" className="nav-links">
            {nav.map(([id, label]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </nav>

          <div className="nav-actions">
            <a
              href={meta.paper}
              className="btn-paper"
              download="F26-06_Final_Report.pdf"
              title="Download Full IEEE Academic Paper (PDF, 7 Pages, 3.55 MB)"
            >
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              <span>Paper PDF</span>
            </a>
            <a
              href={meta.repo}
              className="btn-github"
              target="_blank"
              rel="noreferrer"
              title="View Source on GitHub"
            >
              <svg className="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Split Hero Section */}
        <section className="hero">
          <div className="hero-split">
            {/* Left Column: Thesis & Metrics */}
            <div className="hero-content">
              <div className="telemetry-badge">
                <span className="telemetry-pulse" />
                <span>SENTINEL-2 (10m) → LANDSAT-8 (30m) SHIFT EVALUATION</span>
              </div>
              <p className="kicker">{meta.course} · {meta.school} · Group {meta.group}</p>
              <h1>Cross-sensor land cover, with attention tied to the ground.</h1>
              <p className="lede">{pitch}</p>

              <div className="hero-actions">
                <a
                  href={meta.paper}
                  className="btn-primary"
                  download="F26-06_Final_Report.pdf"
                >
                  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>Download IEEE Paper (PDF, 3.5 MB)</span>
                </a>
                <a href="#results" className="btn-secondary">
                  <span>Explore Sweep λ Results</span>
                  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </a>
              </div>

              {/* 3 Core Summary Stats */}
              <dl className="stats">
                <div className="stat-card">
                  <dt>ResNet-50 accuracy drop</dt>
                  <dd>71.8 <span className="stat-unit">pts</span></dd>
                  <p className="stat-foot">Landsat transfer collapses to 19.76%</p>
                </div>
                <div className="stat-card optimal-stat">
                  <div className="stat-flag">SWEET SPOT</div>
                  <dt>Landsat accuracy · λ = 0.1</dt>
                  <dd>50.19<span className="stat-unit">%</span></dd>
                  <p className="stat-foot">Macro-F1 49.62% with AMIL +3.8%</p>
                </div>
                <div className="stat-card">
                  <dt>Peak attention in mask</dt>
                  <dd>92.22<span className="stat-unit">%</span></dd>
                  <p className="stat-foot">At λ = 2.0 (starves global context)</p>
                </div>
              </dl>
            </div>

            {/* Right Column: Sensor Telemetry Reticle Console */}
            <aside className="hero-telemetry-console" aria-label="Dual Sensor Telemetry Console">
              <div className="telemetry-header">
                <div className="reticle-label">
                  <span className="reticle-dot" />
                  <span>DUAL-SENSOR RESOLUTION RETICLE</span>
                </div>
                <div className="telemetry-tabs">
                  <button
                    type="button"
                    className={activeTelemetryTab === 'compare' ? 'tab-active' : ''}
                    onClick={() => setActiveTelemetryTab('compare')}
                  >
                    Overlay
                  </button>
                  <button
                    type="button"
                    className={activeTelemetryTab === 'bands' ? 'tab-active' : ''}
                    onClick={() => setActiveTelemetryTab('bands')}
                  >
                    Bands
                  </button>
                </div>
              </div>

              <div className="telemetry-body">
                {activeTelemetryTab === 'compare' ? (
                  <div className="reticle-stage">
                    {/* Reticle grid visualizer */}
                    <div className="reticle-visual">
                      <div className="reticle-crosshair-h" />
                      <div className="reticle-crosshair-v" />
                      <div className="reticle-corner reticle-tl" />
                      <div className="reticle-corner reticle-tr" />
                      <div className="reticle-corner reticle-bl" />
                      <div className="reticle-corner reticle-br" />

                      {/* Sentinel-2 10m grid simulation */}
                      <div className="s2-footprint">
                        <div className="footprint-grid s2-grid" />
                        <span className="footprint-tag s2-tag">Sentinel-2 (10m · 64×64)</span>
                      </div>

                      {/* Landsat-8 30m grid simulation: 9x larger pixel */}
                      <div className="l8-pixel">
                        <div className="l8-border" />
                        <span className="l8-tag">Landsat 30m Pixel (9× S2 Area)</span>
                      </div>
                    </div>

                    <div className="reticle-specs">
                      <div className="spec-row">
                        <span className="spec-label">FOOTPRINT:</span>
                        <span className="spec-value">640 m × 640 m ground area</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-label">S2 DENSITY:</span>
                        <span className="spec-value highlight-s2">4,096 pixels (1 px = 100 m²)</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-label">L8 DENSITY:</span>
                        <span className="spec-value highlight-l8">484 pixels (1 px = 900 m²)</span>
                      </div>
                      <div className="spec-row">
                        <span className="spec-label">DILUTION:</span>
                        <span className="spec-value warning">8.46× information dilution</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bands-stage">
                    <div className="bands-group">
                      <h4>Sentinel-2 MSI (Optical)</h4>
                      <div className="band-chips">
                        <span className="band-chip">B02: 490 nm (Blue)</span>
                        <span className="band-chip">B03: 560 nm (Green)</span>
                        <span className="band-chip">B04: 665 nm (Red)</span>
                        <span className="band-chip highlight">B08: 842 nm (NIR)</span>
                      </div>
                    </div>
                    <div className="bands-group">
                      <h4>Landsat-8 OLI (Coarse)</h4>
                      <div className="band-chips">
                        <span className="band-chip">B2: 482 nm (Blue)</span>
                        <span className="band-chip">B3: 561 nm (Green)</span>
                        <span className="band-chip">B4: 655 nm (Red)</span>
                        <span className="band-chip highlight">B5: 865 nm (NIR)</span>
                      </div>
                    </div>
                    <p className="bands-note">
                      Physical proxy indices (NDVI/NDWI) align across corresponding red, green, and near-infrared spectral responses.
                    </p>
                  </div>
                )}
              </div>

              <div className="telemetry-foot">
                <span className="foot-status">STATUS: BENCHMARK VERIFIED</span>
                <span className="foot-coords">FOV: 14×14 ViT PATCHES</span>
              </div>
            </aside>
          </div>
        </section>

        {/* Section 01: The Sensor Dilemma */}
        <Section
          id="problem"
          index="01"
          title="The sensor changes. The land does not."
          lede="Same ten classes, same ~640 m footprint. Sentinel-2 is the camera the model trains on. Landsat is the camera it has to survive."
        >
          <div className="sensor-row">
            {sensors.map((sensor) => (
              <article key={sensor.name} className="sensor">
                <div className="sensor-header">
                  <div
                    className="sensor-chip-preview"
                    style={{
                      width: sensor.size,
                      height: sensor.size,
                      backgroundSize: `${sensor.cell}px ${sensor.cell}px`,
                    }}
                    aria-hidden="true"
                  />
                  <div className="sensor-title-meta">
                    <p className="sensor-role-tag">{sensor.role}</p>
                    <h3>{sensor.name}</h3>
                    <p className="sensor-resolution">{sensor.gsd} <span>· {sensor.grid} ({sensor.pixels})</span></p>
                  </div>
                </div>

                <div className="sensor-band-list">
                  <span className="sensor-band-label">Spectral Bands:</span>
                  <div className="band-pills">
                    {sensor.bands.map((band) => (
                      <span key={band} className="band-pill">{band}</span>
                    ))}
                  </div>
                </div>

                <p className="sensor-note">{sensor.note}</p>
              </article>
            ))}
          </div>

          <div className="callout-box">
            <div className="callout-indicator" />
            <div className="callout-body">
              <strong>Spatial Frequency Invariance Breakdown</strong>
              <p>
                A 15 m river channel or two-lane highway is thinner than a single Landsat pixel (30 m), causing high-frequency boundaries to blend into surrounding cropland and soil. Traditional convolutional networks (ResNet-50) rely strictly on localized edge kernels and suffer a massive <strong>71.8 percentage-point drop</strong>. Global self-attention preserves coarse contextual geometries, but requires spatial guidance so attention doesn’t drift toward uninformative background noise.
              </p>
            </div>
          </div>
        </Section>

        {/* Section 02: Physical Masking & CACR Formulation */}
        <Section
          id="method"
          index="02"
          title="Physical masks, then a light penalty."
          lede="Clinical attention regularization used boxes drawn by radiologists. EuroSAT has no bounding boxes, so NDVI and NDWI provide physically grounded proxy masks from spectral reflectance."
        >
          <div className="formula-grid">
            {formulas.map(([name, expr, about]) => (
              <article key={name} className="formula-card">
                <div className="formula-header">
                  <h3>{name}</h3>
                  <span className="formula-badge">Equation</span>
                </div>
                <p className="formula-math">{expr}</p>
                <p className="formula-desc">{about}</p>
              </article>
            ))}
          </div>

          <div className="split">
            <div className="method-block">
              <h3 className="block-title">Mask Assignment Rules</h3>
              <ul className="rules">
                {maskRules.map(([name, classes, rule]) => (
                  <li key={name} className="rule-item">
                    <div className="rule-header">
                      <strong>{name}</strong>
                      <code>{rule}</code>
                    </div>
                    <span className="rule-classes">{classes}</span>
                  </li>
                ))}
              </ul>
              <p className="quiet rule-footnote">
                Each 64×64 physical mask is adaptively average-pooled to match the 14×14 patch grid of the ViT-B/16 final attention layer. λ = 0 corresponds to the unregularized control model.
              </p>
            </div>

            <div className="method-block">
              <h3 className="block-title">Fine-Tuning Architecture</h3>
              <dl className="spec">
                {training.map(([term, detail]) => (
                  <div key={term} className="spec-row-item">
                    <dt>{term}</dt>
                    <dd>{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>

        {/* Section 03: Results & Interactive λ Explorer */}
        <Section
          id="results"
          index="03"
          title="Mild regularization is the operating point."
          lede="Attention inside the mask rises monotonically across the λ sweep, but Landsat transfer accuracy peaks at the unregularized control. λ = 0.1 delivers the optimal operating point: significant attention alignment gain (+3.8%) with no statistical loss in transfer."
        >
          {/* Sweep Results Table */}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Model Architecture</th>
                  <th>λ Reg</th>
                  <th>Regime State</th>
                  <th>S2 Acc</th>
                  <th>S2 Macro F1</th>
                  <th>Landsat Acc</th>
                  <th>Landsat Macro F1</th>
                  <th>Accuracy Gap</th>
                  <th>AMIL Alignment</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr key={`${row.model}-${row.lambda}`} className={row.optimal ? 'optimal' : undefined}>
                    <td data-label="Model Architecture">
                      <strong>{row.model}</strong>
                      {row.role ? <small className="model-role">{row.role}</small> : null}
                    </td>
                    <td data-label="λ Reg" className="mono-cell">{formatLambda(row.lambda)}</td>
                    <td data-label="Regime State">
                      <span className={`regime-tag ${row.optimal ? 'tag-optimal' : ''}`}>
                        {row.regime}
                      </span>
                    </td>
                    <td data-label="S2 Acc" className="mono-cell">{formatNumber(row.s2)}%</td>
                    <td data-label="S2 Macro F1" className="mono-cell">{formatNumber(row.s2f1)}%</td>
                    <td data-label="Landsat Acc" className="mono-cell highlight-cell">{formatNumber(row.landsat)}%</td>
                    <td data-label="Landsat Macro F1" className="mono-cell highlight-cell">{formatNumber(row.f1)}%</td>
                    <td data-label="Accuracy Gap" className="mono-cell">{formatNumber(row.drop)} pts</td>
                    <td data-label="AMIL Alignment" className="mono-cell">{row.amil !== null ? formatNumber(row.amil, 4) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="quiet table-note">
            Accuracies and macro-F1 scores are percentages. The cross-sensor accuracy gap is Sentinel-2 accuracy minus Landsat accuracy. Per-class confusion matrices were saved for the control (λ = 0) and the operating point (λ = 0.1).
          </p>

          {/* Interactive λ Explorer Console */}
          <div className="explorer panel">
            <div className="explorer-head">
              <div>
                <p className="kicker">Parameter Space Analysis</p>
                <h3>Interactive λ Sweep Explorer</h3>
              </div>
              <div className="lambda-badge-wrap">
                <span className={`regime-pill ${regime.badgeClass}`}>{regime.title}</span>
                <output className="lambda-output" htmlFor="lambda-range">
                  λ = {formatLambda(selected.lambda)}
                </output>
              </div>
            </div>

            <p className="regime-explanation">{regime.desc}</p>

            <label className="sr-only" htmlFor="lambda-range">Select regularization strength lambda</label>
            <input
              id="lambda-range"
              type="range"
              min="0"
              max={sweep.length - 1}
              step="1"
              value={selectedIndex}
              aria-valuetext={`lambda ${formatLambda(selected.lambda)}`}
              onChange={(event) => setSelectedIndex(Number(event.target.value))}
            />

            <div className="range-labels" aria-hidden="true">
              {sweep.map((row, index) => (
                <button
                  type="button"
                  key={row.lambda}
                  className={index === selectedIndex ? 'selected' : ''}
                  onClick={() => setSelectedIndex(index)}
                >
                  <span className="range-num">{formatLambda(row.lambda)}</span>
                  <span className="range-sub">{row.optimal ? '★ Sweet spot' : row.lambda === 0 ? 'Control' : ''}</span>
                </button>
              ))}
            </div>

            <dl className="explorer-metrics">
              <div className="metric-box">
                <dt>Landsat accuracy</dt>
                <dd>{formatNumber(selected.landsat)}<span className="metric-unit">%</span></dd>
              </div>
              <div className="metric-box">
                <dt>Landsat macro F1</dt>
                <dd>{formatNumber(selected.f1)}<span className="metric-unit">%</span></dd>
              </div>
              <div className="metric-box">
                <dt>Cross-sensor drop</dt>
                <dd>{formatNumber(selected.drop)} <span className="metric-unit">pts</span></dd>
              </div>
              <div className="metric-box">
                <dt>Attention Mass (AMIL)</dt>
                <dd>{formatNumber(selected.amil, 4)}</dd>
              </div>
            </dl>

            <div className="explorer-class">
              <div className="chart-heading">
                <div>
                  <h4>Per-Class Landsat F1 Breakdown</h4>
                  <span className="chart-subtitle">Direct evaluation against λ = 0 baseline</span>
                </div>
                {selected.optimal && <span className="optimal-badge">Operating Point Evaluated</span>}
              </div>

              <ClassF1Chart classes={classF1} selectedLambda={selected.lambda} />

              {selected.lambda !== 0 && selected.lambda !== 0.1 && (
                <div className="notice-banner">
                  <span>ℹ Per-class classification outputs were preserved specifically for λ = 0 and λ = 0.1 to inspect class-level shift mechanisms without ungrounded interpolation.</span>
                </div>
              )}
            </div>
          </div>

          {/* Graphical Analysis Grids */}
          <div className="chart-grid">
            <article className="panel">
              <div className="chart-heading">
                <div>
                  <h3>Generalization vs λ</h3>
                  <span className="chart-subtitle">Landsat Accuracy & Macro-F1 (%)</span>
                </div>
              </div>
              <SweepChart data={sweep} />
            </article>

            <article className="panel">
              <div className="chart-heading">
                <div>
                  <h3>Attention Mass Inside Mask (AMIL)</h3>
                  <span className="chart-subtitle">Mean alignment ratio [CLS] attention</span>
                </div>
              </div>
              <AlignmentChart data={sweep} />
            </article>
          </div>
        </Section>

        {/* Section 04: Visual Evidence & Figures */}
        <Section
          id="figures"
          index="04"
          title="Figures from the experiment."
          lede="Exported high-resolution research figures as reported in the final IEEE publication."
        >
          <div className="figure-grid">
            <Figure
              number="Figure 1"
              title="Cross-Sensor Accuracy and Attention Alignment vs Regularization λ"
              src="/figures/sweep_curve.png"
              alt="Research plot of Landsat accuracy and attention alignment over lambda values."
              caption="Reported sweep curve: While spatial attention alignment rises monotonically toward 0.92, cross-sensor transfer plateaus at λ = 0.1 before dropping under over-regularization."
            />

            <Figure
              number="Figure 2"
              title="Qualitative Attention Heatmaps"
              src="/figures/qualitative_attention_maps.png"
              alt="Attention maps comparing baseline and regularized model attention on satellite imagery."
              caption="Visual comparison of [CLS] attention patches. Regularization pulls attention from irrelevant borders directly into physical vegetation and water boundaries."
            />

            <figure className="paper-figure figure-wide">
              <div className={`figure-image figure-comparison ${figureMode !== 'both' ? `focus-${figureMode}` : ''}`}>
                <img
                  src="/figures/phase4_confusion_matrices.png"
                  alt="Normalized Landsat confusion matrices for the baseline ViT and lambda 0.1 regularized ViT."
                />
              </div>
              <figcaption>
                <div className="fig-meta">
                  <span className="figure-number">Figure 3</span>
                  <strong>Normalized Landsat Confusion Matrices (Control vs λ = 0.1)</strong>
                </div>
                <span>Rows are true classes; columns are predicted classes. The regularized model reduces catastrophic misclassifications between Pasture and Herbaceous vegetation.</span>
              </figcaption>
              <div className="figure-toggle" role="group" aria-label="Confusion matrix comparison view">
                {[
                  ['both', 'Side-by-Side Comparison'],
                  ['baseline', 'λ = 0 Control'],
                  ['regularized', 'λ = 0.1 Operating Point'],
                ].map(([mode, label]) => (
                  <button
                    type="button"
                    key={mode}
                    className={figureMode === mode ? 'active' : ''}
                    aria-pressed={figureMode === mode}
                    onClick={() => setFigureMode(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </figure>

            <Figure
              number="Figure 4"
              title="Representative Failure Samples on 30m Imagery"
              src="/figures/phase4_error_samples.png"
              alt="Four satellite image examples illustrating highway, pasture, river, and annual crop classification errors."
              caption="Sub-pixel boundary confusion: 15m asphalt roads and river channels become mixed pixels within the 30m grid, triggering semantic ambiguity."
            />

            <Figure
              number="Figure 5"
              title="Class Support vs Sensor-Resolution Discrepancy"
              src="/figures/phase4_bias_fairness_analysis.png"
              alt="Support-versus-F1 scatter plot and a Sentinel-2 versus Landsat class F1 comparison."
              caption="Evaluating dataset bias: Support ranges from 396 to 609 tiles. Regression shows error severity correlates with spatial scale rather than sample scarcity."
            />
          </div>
        </Section>

        {/* Section 05: Error Diagnosis & Boundary Ambiguity */}
        <Section
          id="analysis"
          index="05"
          title="Errors follow boundaries, not just class counts."
          lede="The Landsat test set exhibits minor class imbalance, but sample count does not explain the largest transfer failures. Coarse spatial resolution creates systematic mixed pixels."
        >
          <div className="analysis-grid">
            <article className="panel">
              <p className="kicker">Systematic Failure Modes</p>
              <ul className="confusion-list">
                {confusions.map((item) => (
                  <li key={item.pair} className="confusion-item">
                    <div className="confusion-header">
                      <strong>{item.pair}</strong>
                      <span className="confusion-share">{item.share}</span>
                    </div>
                    <p className="confusion-cause">{item.cause}</p>
                  </li>
                ))}
              </ul>
              <p className="quiet confusion-foot">
                Error pairs observed on the EuroSAT-L held-out test split under zero-shot transfer from Sentinel-2.
              </p>
            </article>

            <article className="panel fairness-note">
              <p className="kicker">Demographic Parity & Representation</p>
              <h3>396–609 Landsat Test Samples per Class</h3>
              <p>
                The regularized model’s class support vs F1 linear regression exhibits a near-zero slope of <strong>−0.007</strong>. This confirms errors are not induced by sample frequency, but rather by geometric boundary scale: linear landscape features (highways, narrow rivers) suffer high spatial degradation under 30 m pixelation.
              </p>
              <div className="support-range-bar">
                <div className="support-label">
                  <span className="support-val">396</span>
                  <span className="support-name">Pasture (Min)</span>
                </div>
                <div className="support-track">
                  <div className="support-fill" style={{ width: '65%' }} />
                </div>
                <div className="support-label right">
                  <span className="support-val">609</span>
                  <span className="support-name">Sea / Lake (Max)</span>
                </div>
              </div>
            </article>
          </div>

          <div className="delta-panel panel">
            <div className="chart-heading">
              <div>
                <h3>Class-Wise F1 Δ (λ = 0.1 vs Control)</h3>
                <span className="chart-subtitle">Direct performance differential across all ten land classes</span>
              </div>
            </div>
            <ClassF1Chart classes={classF1} selectedLambda={0.1} />
            <p className="quiet delta-foot">
              Positive green values indicate classes where attention regularization improved cross-sensor robustness. Highway classification gained +12.01 points of F1 score by steering attention away from noisy shoulder artifacts.
            </p>
          </div>
        </Section>

        {/* Section 06: Notebook Pipeline Walkthrough */}
        <Section
          id="walkthrough"
          index="06"
          title="From spectral bands to cross-sensor scores."
          lede="Five modular stages trace the implementation through proxy-mask generation, attention regularization loss injection, and held-out Landsat evaluation."
        >
          <ol className="walkthrough-list">
            {walkthrough.map((step, idx) => (
              <li className="walkthrough-step panel" key={step.title}>
                <div className="step-header">
                  <span className="step-badge">Stage {idx + 1}</span>
                  <h3>{step.title}</h3>
                </div>
                <p className="step-desc">{step.description}</p>
                <div className="code-block">
                  <pre><code>{step.code}</code></pre>
                </div>
                <dl className="walkthrough-meta">
                  <div className="meta-row">
                    <dt>Tensor Signatures:</dt>
                    <dd>{step.shape}</dd>
                  </div>
                  <div className="meta-row">
                    <dt>Runtime Verification:</dt>
                    <dd>{step.output}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </Section>

        {/* Section 07: Viva Voce & Oral Defense Preparation */}
        <Section
          id="viva"
          index="07"
          title="Questions worth being ready for."
          lede="Interactive oral defense question bank addressing theoretical rationale, mathematical formulation, and experimental edge cases."
        >
          <div className="viva-list">
            {vivaQuestions.map((item, idx) => (
              <details className="viva-item" key={item.question}>
                <summary>
                  <span className="viva-num">Q{idx + 1}</span>
                  <span className="viva-q-text">{item.question}</span>
                </summary>
                <div className="viva-content">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </Section>

        {/* Section 08: Execution Timeline */}
        <Section
          id="timeline"
          index="08"
          title="Five phases, already run."
          lede="The codebase, executed notebooks, and research paper reflect the completed project trajectory."
        >
          <ol className="timeline">
            {phases.map((phase) => (
              <li key={phase.id} className="timeline-item">
                <span className="timeline-dot" />
                <div className="timeline-content">
                  <div className="timeline-tag">{phase.id}</div>
                  <h3>{phase.title}</h3>
                  <p>{phase.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      </main>

      {/* Unslop Scholarly Footer */}
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-col brand-col">
            <span className="footer-kicker">Artificial Intelligence · Fall 2026</span>
            <h3>Group {meta.group}</h3>
            <p className="footer-desc">
              National University of Computer and Emerging Sciences (FAST-NUCES), Lahore Campus.
            </p>
            <div className="footer-links">
              <a href={meta.paper} download="F26-06_Final_Report.pdf" className="footer-link">
                📄 Download Paper (PDF)
              </a>
              <a href={meta.repo} target="_blank" rel="noreferrer" className="footer-link">
                💻 GitHub Repository
              </a>
            </div>
          </div>

          <div className="footer-col team-col">
            <h4>Research Team</h4>
            <ul className="team-roster">
              {meta.team.map(([name, id]) => (
                <li key={id} className="roster-item">
                  <span className="student-name">{name}</span>
                  <span className="student-roll">{id}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col meta-col">
            <h4>Supervision & Scope</h4>
            <p className="instructors">{meta.instructors}</p>
            <p className="track-tag">{meta.track}</p>
            <p className="system-note">
              Telemetry benchmark built with Vite, React, and JetBrains Mono. Deployed on Vercel.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>CACR-EO Framework · EuroSAT / EuroSAT-L Benchmark</span>
          <span>FAST-NUCES Lahore</span>
        </div>
      </footer>
    </>
  )
}

function Figure({ number, title, src, alt, caption }) {
  return (
    <figure className="paper-figure">
      <div className="figure-image">
        <img src={src} alt={alt} loading="lazy" />
      </div>
      <figcaption>
        <div className="fig-meta">
          <span className="figure-number">{number}</span>
          <strong>{title}</strong>
        </div>
        <span className="figure-caption-text">{caption}</span>
      </figcaption>
    </figure>
  )
}

function Section({ id, index, title, lede, children }) {
  return (
    <section id={id} className="content-section">
      <header className="section-head">
        <div className="section-index-badge">{index}</div>
        <div className="section-title-wrap">
          <h2>{title}</h2>
          <p className="section-lede">{lede}</p>
        </div>
      </header>
      {children}
    </section>
  )
}
