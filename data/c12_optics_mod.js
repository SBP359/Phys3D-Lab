/* Class 12 — Ray Optics, Wave Optics, Modern Physics & Semiconductors (24 Interactive 3D JEE Simulations) */
(function () {
  const LENS_CTRL = (u = 3.2, f = 1.6) => [
    { key: 'u', label: 'Object Dist (|u|)', min: 0.6, max: 5.5, step: 0.1, val: u, unit: 'cm' },
    { key: 'f', label: 'Focal Length (f)', min: -3.0, max: 3.0, step: 0.1, val: f, unit: 'cm' }
  ];
  const PRISM_CTRL = (n = 1.52, ang = 42) => [
    { key: 'n', label: 'Refractive Index (n)', min: 1.2, max: 2.4, step: 0.02, val: n, unit: '' },
    { key: 'angle', label: 'Incident Angle (i)', min: 10, max: 75, step: 1, val: ang, unit: '°' }
  ];
  const YDSE_CTRL = (lam = 550, d = 1.2, D = 2.0) => [
    { key: 'lam', label: 'Wavelength (λ)', min: 380, max: 740, step: 10, val: lam, unit: 'nm' },
    { key: 'd', label: 'Slit Gap (d)', min: 0.4, max: 3.0, step: 0.1, val: d, unit: 'mm' },
    { key: 'D', label: 'Screen Dist (D)', min: 0.8, max: 4.0, step: 0.2, val: D, unit: 'm' }
  ];
  const PHOTO_CTRL = (lam = 380, phi = 2.3) => [
    { key: 'lam', label: 'Light Wavelength (λ)', min: 200, max: 700, step: 10, val: lam, unit: 'nm' },
    { key: 'phi', label: 'Work Function (φ₀)', min: 1.5, max: 5.0, step: 0.1, val: phi, unit: 'eV' }
  ];
  const BOHR_CTRL = (n = 3, Z = 1) => [
    { key: 'n', label: 'Principal Orbit (n)', min: 1, max: 6, step: 1, val: n, unit: '' },
    { key: 'Z', label: 'Atomic Number (Z)', min: 1, max: 4, step: 1, val: Z, unit: '' }
  ];
  const PN_CTRL = (V = 0.75) => [
    { key: 'V', label: 'Bias Voltage (V)', min: -3.0, max: 1.2, step: 0.05, val: V, unit: 'V' }
  ];

  const items = [
    // Ray Optics
    {
      id: 'p12-opt-convex-lens', title: 'Convex Lens 3D Ray Tracer (Real vs Virtual Image)', formula: '$\\frac{1}{v} - \\frac{1}{u} = \\frac{1}{f},\\quad m = \\frac{v}{u}$',
      cls: '12', branch: 'OPT', chapter: 'Ray Optics', engine: 'ray_optics',
      controls: LENS_CTRL(3.2, 1.6),
      stats: [['At $u = 2f$', 'Real, Inverted, Same size ($m = -1$)'], ['At $u < f$', 'Virtual, Erect, Magnified (Magnifier!)'], ['Power $P$', '$1/f$ (Dioptres, m⁻¹)'], ['Lensmaker Eq', '$\\frac{1}{f}=(n-1)(\\frac{1}{R_1}-\\frac{1}{R_2})$']],
      summary: 'Drag the Object Distance $|u|$ inside the focal length $f$ to watch the real inverted image shoot to infinity and flip into an upright magnified virtual image! Slide $f < 0$ for a concave diverging lens.',
      equation: '$\\frac{1}{f} = \\left(\\frac{n_2}{n_1} - 1\\right)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right)$',
      notes: ['Immersing a glass lens ($n=1.5$) in a denser liquid ($n=1.6$) flips a convex lens into a DIVERGING lens!', 'Minimum distance between a real object and its real image for a convex lens is $4f$.'],
      tags: ['convex lens', 'ray tracing', 'lens formula', 'magnification', 'ray optics'], related: ['p12-opt-concave-lens', 'p12-opt-prism']
    },
    {
      id: 'p12-opt-concave-lens', title: 'Concave (Diverging) Lens Ray Tracing ($f < 0$)', formula: '$f < 0 \\implies \\text{Always Virtual, Erect, Diminished}$',
      cls: '12', branch: 'OPT', chapter: 'Ray Optics', engine: 'ray_optics',
      controls: LENS_CTRL(2.8, -1.6),
      stats: [['Image Nature', 'Always Virtual, Erect, Diminished'], ['Image Location', 'Always between $O$ and $F$'], ['Power', 'Negative (Corrects Myopia)'], ['Combination', '$P = P_1 + P_2 - d P_1 P_2$']],
      summary: 'For any real object position $u$, a diverging lens produces a diminished upright virtual image located between the optical center and principal focus.',
      notes: ['Cutting a lens horizontally along its principal axis does NOT change $f$ (only halves brightness); slicing it vertically DOUBLES $f$!'],
      tags: ['concave lens', 'diverging', 'myopia', 'ray optics'], related: ['p12-opt-convex-lens']
    },
    {
      id: 'p12-opt-magnifier', title: 'Simple Microscope / Magnifier ($u < f$)', formula: '$M_{\\text{relaxed}} = \\frac{D}{f},\\quad M_{\\max} = 1 + \\frac{D}{f}$',
      cls: '12', branch: 'OPT', chapter: 'Ray Optics', engine: 'ray_optics',
      controls: LENS_CTRL(1.1, 1.8),
      stats: [['Condition', 'Object placed inside focus ($|u| < f$)'], ['Image', 'Virtual, Erect & Magnified'], ['Least Vision $D$', '25 cm'], ['Compound Scope', '$M = \\frac{L}{f_o}\\left(1 + \\frac{D}{f_e}\\right)$']],
      summary: 'Placing the object closer than $f$ creates an enlarged upright virtual image on the same side as the object.',
      notes: ['Astronomical telescope magnifying power (normal adjustment) $= -f_o / f_e$ with tube length $L = f_o + f_e$.'],
      tags: ['microscope', 'magnifier', 'virtual image', 'optical instruments'], related: ['p12-opt-convex-lens']
    },
    {
      id: 'p12-opt-prism', title: 'Glass Prism Dispersion & Minimum Deviation ($\\delta_{\\min}$)', formula: '$n = \\frac{\\sin\\left(\\frac{A + \\delta_m}{2}\\right)}{\\sin(A/2)}$',
      cls: '12', branch: 'OPT', chapter: 'Ray Optics', engine: 'ray_optics', variant: 'prism',
      controls: PRISM_CTRL(1.52, 42),
      stats: [['At $\\delta_{\\min}$', '$i = e,\\; r_1 = r_2 = A/2$ (Symmetric!)'], ['Violet vs Red', '$n_V > n_R \\implies \\delta_V > \\delta_R$'], ['Thin Prism', '$\\delta = (n - 1)A$'], ['Dispersive Power', '$\\omega = \\frac{n_V - n_R}{n_Y - 1}$']],
      summary: 'White light disperses into RGB rays inside a 3D glass prism because refractive index $n(\\lambda)$ increases for shorter wavelengths (Cauchy’s equation).',
      notes: ['No emergence condition: if prism angle $A > 2i_c$, NO ray can exit the second face (total internal reflection for all incident angles)!'],
      tags: ['prism', 'dispersion', 'minimum deviation', 'ray optics', 'jee'], related: ['p12-opt-tir']
    },
    {
      id: 'p12-opt-tir', title: 'Total Internal Reflection (TIR) & Critical Angle', formula: '$\\sin i_c = \\frac{n_2}{n_1} = \\frac{1}{n}$',
      cls: '12', branch: 'OPT', chapter: 'Ray Optics', engine: 'ray_optics', variant: 'tir',
      controls: PRISM_CTRL(1.55, 48),
      stats: [['Glass ($n=1.5$)', '$i_c \\approx 41.8^\\circ$'], ['Diamond ($n=2.42$)', '$i_c \\approx 24.4^\\circ$ (Brilliance!)'], ['Water ($n=1.33$)', '$i_c \\approx 48.8^\\circ$'], ['Applications', 'Optical Fibers, Mirage, Prisms']],
      summary: 'Drag Incident Angle $i$ above the Critical Angle $i_c$ (or raise $n$ toward diamond 2.42) to watch the refracted beam snap into 100% Total Internal Reflection!',
      notes: ['Requires TWO conditions: 1) Light travels from DENSER to RARER medium; 2) $i > i_c$.'],
      tags: ['tir', 'total internal reflection', 'critical angle', 'optical fiber', 'diamond'], related: ['p12-opt-prism']
    },

    // Wave Optics
    {
      id: 'p12-opt-ydse', title: 'Young’s Double Slit Experiment (YDSE) — Live RGB Fringes', formula: '$\\beta = \\frac{\\lambda D}{d},\\quad I = 4I_0\\cos^2\\left(\\frac{\\phi}{2}\\right)$',
      cls: '12', branch: 'OPT', chapter: 'Wave Optics', engine: 'wave_optics',
      controls: YDSE_CTRL(550, 1.2, 2.0),
      stats: [['Bright Fringe', '$\\Delta x = n\\lambda$'], ['Dark Fringe', '$\\Delta x = (2n-1)\\lambda/2$'], ['In Water ($n$)', '$\\beta\' = \\beta / n$ (Fringes shrink!)'], ['Slab Shift', '$\\Delta y = \\frac{D}{d}(\\mu - 1)t$']],
      summary: 'Drag Wavelength $\\lambda$ from 380 nm (violet) to 740 nm (red) to watch the 3D laser beam and glowing 3D interference fringes change real RGB color and expand in real time!',
      equation: '$\\beta = \\frac{\\lambda D}{d},\\quad \\frac{I_{\\max}}{I_{\\min}} = \\left(\\frac{\\sqrt{I_1}+\\sqrt{I_2}}{\\sqrt{I_1}-\\sqrt{I_2}}\\right)^2$',
      notes: ['With white light, the central fringe is WHITE, surrounded by a few colored fringes (red farthest, violet closest), then uniform white illumination!'],
      tags: ['ydse', 'interference', 'fringe width', 'wave optics', 'jee'], related: ['p12-opt-diffraction', 'p12-opt-malus']
    },
    {
      id: 'p12-opt-diffraction', title: 'Single-Slit Fraunhofer Diffraction', formula: '$a\\sin\\theta = n\\lambda \\;(\\text{Minima}),\\quad W_{\\text{central}} = \\frac{2\\lambda D}{a}$',
      cls: '12', branch: 'OPT', chapter: 'Wave Optics', engine: 'wave_optics', variant: 'single_slit',
      controls: YDSE_CTRL(630, 1.0, 2.2),
      stats: [['Central Max Width', '$2\\lambda D / a$ (TWICE secondary maxima!)'], ['Minima Condition', '$a\\sin\\theta = n\\lambda$ ($n=1,2,\\dots$)'], ['Secondary Intensity', 'Drops rapidly ($1 : 1/22 : 1/61$)'], ['Rayleigh Limit', '$\\theta_R = 1.22\\lambda / D$']],
      summary: 'A single narrow slit produces a blazingly bright wide central diffraction maximum flanked by rapidly fading secondary fringes.',
      notes: ['Exam contrast: In YDSE, $d\\sin\\theta = n\\lambda$ gives MAXIMA; in Single-Slit Diffraction, $a\\sin\\theta = n\\lambda$ gives MINIMA!'],
      tags: ['diffraction', 'single slit', 'fraunhofer', 'rayleigh', 'wave optics'], related: ['p12-opt-ydse']
    },
    {
      id: 'p12-opt-malus', title: 'Polarization, Malus’s Law & Brewster’s Angle', formula: '$I = I_0\\cos^2\\theta,\\quad \\tan i_B = n$',
      cls: '12', branch: 'OPT', chapter: 'Wave Optics', engine: 'wave_optics', variant: 'polarizer',
      controls: [
        { key: 'angle', label: 'Analyzer Angle (θ)', min: 0, max: 90, step: 1, val: 45, unit: '°' },
        { key: 'lam', label: 'Wavelength (λ)', min: 400, max: 700, step: 10, val: 520, unit: 'nm' }
      ],
      stats: [['Unpolarized → 1st Pol', '$I_1 = I_0 / 2$ (Always 50%!)'], ['Crossed Polaroids ($90^\\circ$)', '$I = 0$ (Complete Extinction)'], ['3rd Sheet at $45^\\circ$', 'Transmits $I_0 / 8$!'], ['Brewster Law', 'Reflected $\\perp$ Refracted ($i_B + r = 90^\\circ$)']],
      summary: 'Rotate the second polarizer (analyzer) from 0° to 90° and watch the transmitted 3D transverse EM wave shrink to zero at 90° following Malus’s $\\cos^2\\theta$ law.',
      notes: ['Polarization proves that light is a TRANSVERSE wave (longitudinal sound waves cannot be polarized!).'],
      tags: ['polarization', 'malus law', 'brewster angle', 'transverse wave', 'wave optics'], related: ['p12-opt-ydse']
    },

    // Modern Physics & Semiconductors
    {
      id: 'p12-mod-photoelectric', title: 'Photoelectric Effect & Stopping Potential ($V_0$)', formula: '$K_{\\max} = eV_0 = \\frac{hc}{\\lambda} - \\phi_0$',
      cls: '12', branch: 'MOD', chapter: 'Dual Nature of Radiation & Matter', engine: 'modern_quantum', variant: 'photoelectric',
      controls: PHOTO_CTRL(380, 2.3),
      stats: [['Shortcut $hc$', '$1240\\,\\text{eV}\\cdot\\text{nm}$'], ['Threshold $\\lambda_0$', '$1240 / \\phi_0\\;(\\text{nm})$'], ['Intensity ↑', 'Photocurrent ↑; $K_{\\max}$ UNCHANGED'], ['Frequency ↑', '$V_0$ & $K_{\\max}$ ↑ linearly (Slope $h/e$)']],
      summary: 'Slide Wavelength $\\lambda$ from 200 nm (UV) up to 700 nm (red) and adjust metal Work Function $\\phi_0$ (Cs 2.1 eV → Pt 5.6 eV). Watch photoelectrons instantly vanish the moment $h\\nu < \\phi_0$!',
      equation: '$eV_0 = h\\nu - h\\nu_0,\\quad \\lambda_{\\text{de Broglie}} = \\frac{12.27}{\\sqrt{V}}\\,\\text{\\AA}$',
      notes: ['Stopping potential $V_0$ vs frequency $\\nu$ is a straight line whose slope $h/e$ is universal for ALL metals!'],
      tags: ['photoelectric effect', 'stopping potential', 'einstein', 'de broglie', 'modern physics'], related: ['p12-mod-bohr', 'p12-mod-pn']
    },
    {
      id: 'p12-mod-bohr', title: 'Bohr Hydrogen-Like Atom ($E_n, r_n, v_n$)', formula: '$E_n = -13.6\\frac{Z^2}{n^2}\\,\\text{eV},\\quad r_n = 0.529\\frac{n^2}{Z}\\,\\text{\\AA}$',
      cls: '12', branch: 'MOD', chapter: 'Atoms & Nuclei', engine: 'modern_quantum',
      controls: BOHR_CTRL(2, 1),
      stats: [['Speed $v_n$', '$\\frac{c}{137}\\frac{Z}{n}$'], ['Time Period $T_n$', '$\\propto n^3 / Z^2$'], ['Max Spectral Lines', '$\\frac{n(n-1)}{2}$'], ['Series', 'Lyman (UV), Balmer (Vis), Paschen (IR)']],
      summary: 'Adjust Principal Quantum Number $n$ (1–6) and Atomic Number $Z$ (H, He⁺, Li²⁺, Be³⁺) to observe real-time quantized orbital radius, energy, and electron speed.',
      equation: '$\\frac{1}{\\lambda} = R Z^2\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right),\\quad K = -E = -\\frac{U}{2}$',
      notes: ['Total energy ratio in Bohr orbits matches gravity: $K : U : E = +1 : -2 : -1$!'],
      tags: ['bohr model', 'hydrogen spectrum', 'rydberg', 'atoms', 'modern physics'], related: ['p12-mod-photoelectric', 'p12-mod-nuclear']
    },
    {
      id: 'p12-mod-nuclear', title: 'Nuclear Stability, Binding Energy & Radioactive Decay', formula: '$N(t) = N_0 e^{-\\lambda t},\\quad t_{1/2} = \\frac{0.693}{\\lambda}$',
      cls: '12', branch: 'MOD', chapter: 'Atoms & Nuclei', engine: 'modern_quantum',
      controls: BOHR_CTRL(4, 3),
      stats: [['Nuclear Radius', '$R = R_0 A^{1/3}$ ($R_0 = 1.2\\,\\text{fm}$)'], ['Nuclear Density', 'Constant ($\\approx 2.3 \\times 10^{17}\\,\\text{kg/m}^3$)'], ['Peak BE/A', '$^{56}\\text{Fe}$ ($8.75\\,\\text{MeV/nucleon}$)'], ['Mean Life $\\tau$', '$1/\\lambda = 1.44\\,t_{1/2}$']],
      summary: 'Nuclear density is completely independent of mass number $A$. Light nuclei release energy by Fusion; heavy nuclei ($A > 200$) release energy by Fission to climb toward $^{56}\\text{Fe}$.',
      notes: ['Activity $A = \\lambda N$ decays with the exact same half-life as $N$.'],
      tags: ['nuclei', 'binding energy', 'half life', 'radioactivity', 'modern physics'], related: ['p12-mod-bohr']
    },
    {
      id: 'p12-mod-pn', title: 'p–n Junction Diode (Forward vs Reverse Bias 3D)', formula: '$I = I_0\\left(e^{eV/\\eta k_B T} - 1\\right)$',
      cls: '12', branch: 'MOD', chapter: 'Semiconductor Electronics', engine: 'semiconductor',
      controls: PN_CTRL(0.75),
      stats: [['Si Knee Voltage', '$\\approx 0.7\\,\\text{V}$ (Ge $\\approx 0.3\\,\\text{V}$)'], ['Forward Bias', 'Depletion layer SHRINKS ⇒ High current'], ['Reverse Bias', 'Depletion layer WIDENS ⇒ Tiny $\\mu\\text{A}$'], ['Zener Diode', 'Always Reverse-Biased Voltage Regulator']],
      summary: 'Drag Bias Voltage $V$ from $-3.0\\,\\text{V}$ (Reverse Bias) to $+1.2\\,\\text{V}$ (Forward Bias) and watch the 3D amber Depletion Region physically widen or collapse while majority carriers stream across!',
      equation: '$\\text{Intrinsic: } n_e = n_h = n_i;\\quad \\text{Mass Action Law: } n_e n_h = n_i^2$',
      notes: ['Photodiode & Zener diode operate in REVERSE bias; LED & Solar cell operate in FORWARD / photovoltaic mode!', 'NAND and NOR are the two UNIVERSAL logic gates.'],
      tags: ['pn junction', 'diode', 'depletion layer', 'zener', 'semiconductor', 'jee'], related: ['p12-mod-photoelectric', 'p12-mod-zener']
    },
    {
      id: 'p12-mod-zener', title: 'Reverse-Biased Junction & Zener Breakdown', formula: '$V_{\\text{out}} = V_Z = \\text{const}$',
      cls: '12', branch: 'MOD', chapter: 'Semiconductor Electronics', engine: 'semiconductor',
      controls: PN_CTRL(-2.4),
      stats: [['Doping', 'Heavily doped ($p^+$ and $n^+$)'], ['Depletion Width', 'Extremely narrow ($< 10^{-6}\\,\\text{m}$)'], ['Zener Field', 'Strong $E \\sim 10^8\\,\\text{V/m}$ pulls valence e⁻'], ['Role', 'DC Voltage Regulator']],
      summary: 'Under reverse bias, the widened depletion zone blocks majority carrier diffusion until reverse voltage hits $V_Z$, where controlled breakdown clamps voltage rock-steady.',
      notes: ['In a full-wave rectifier, output ripple frequency is $2f$ (100 Hz for 50 Hz Indian AC mains); half-wave is $f$ (50 Hz).'],
      tags: ['zener diode', 'reverse bias', 'rectifier', 'semiconductor'], related: ['p12-mod-pn']
    }
  ];

  window.PHYS_LAB_DATA = (window.PHYS_LAB_DATA || []).concat(items);
})();
