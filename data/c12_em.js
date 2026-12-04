/* Class 12 — Electromagnetism: Electrostatics, Capacitors, Magnetism, EMI & AC (24 Interactive 3D JEE Simulations) */
(function () {
  const ELEC_CTRL = (q1 = 5, q2 = -5, d = 3.0) => [
    { key: 'q1', label: 'Charge q₁', min: -10, max: 10, step: 1, val: q1, unit: 'μC' },
    { key: 'q2', label: 'Charge q₂', min: -10, max: 10, step: 1, val: q2, unit: 'μC' },
    { key: 'd', label: 'Separation (d)', min: 1.4, max: 4.8, step: 0.2, val: d, unit: 'm' }
  ];
  const CAP_CTRL = (d = 2.2, kappa = 1.0, V = 12) => [
    { key: 'd', label: 'Plate Gap (d)', min: 1.0, max: 3.8, step: 0.2, val: d, unit: 'cm' },
    { key: 'kappa', label: 'Dielectric (κ)', min: 1.0, max: 8.0, step: 0.5, val: kappa, unit: '' },
    { key: 'V', label: 'Voltage (V)', min: 2, max: 30, step: 1, val: V, unit: 'V' }
  ];
  const MAG_CTRL = (v0 = 5.0, B = 2.0, q = 1.0, ang = 25) => [
    { key: 'v0', label: 'Particle Speed (v)', min: 2, max: 12, step: 0.5, val: v0, unit: 'm/s' },
    { key: 'B', label: 'Magnetic Field (B)', min: 0.5, max: 5.0, step: 0.25, val: B, unit: 'T' },
    { key: 'q', label: 'Charge (q)', min: -3, max: 3, step: 0.5, val: q, unit: 'C' },
    { key: 'angle', label: 'Pitch Angle (θ)', min: 0, max: 65, step: 5, val: ang, unit: '°' }
  ];
  const RLC_CTRL = (R = 30, L = 120, C = 80, f = 50) => [
    { key: 'R', label: 'Resistance (R)', min: 5, max: 100, step: 5, val: R, unit: 'Ω' },
    { key: 'L', label: 'Inductance (L)', min: 20, max: 300, step: 10, val: L, unit: 'mH' },
    { key: 'C', label: 'Capacitance (C)', min: 20, max: 250, step: 10, val: C, unit: 'μF' },
    { key: 'f', label: 'AC Frequency (f)', min: 10, max: 150, step: 2, val: f, unit: 'Hz' }
  ];
  const FAR_CTRL = (v0 = 2.4, B = 1.5) => [
    { key: 'v0', label: 'Magnet Speed (v)', min: 0.5, max: 6.0, step: 0.2, val: v0, unit: 'm/s' },
    { key: 'B', label: 'Magnet Strength (B)', min: 0.5, max: 4.0, step: 0.25, val: B, unit: 'T' }
  ];

  const items = [
    // Electrostatics & Capacitors
    {
      id: 'p12-em-dipole', title: 'Electric Dipole 3D Vector Field & Torque', formula: '$\\vec{p} = q\\vec{d},\\quad \\vec{\\tau} = \\vec{p} \\times \\vec{E},\\quad U = -\\vec{p}\\cdot\\vec{E}$',
      cls: '12', branch: 'EM', chapter: 'Electrostatics & Gauss Law', engine: 'electrostatics',
      controls: ELEC_CTRL(5, -5, 2.8),
      stats: [['Axial Field', '$\\frac{2kp}{r^3}$ (along $\\vec{p}$)'], ['Equatorial Field', '$\\frac{kp}{r^3}$ (anti-parallel to $\\vec{p}$)'], ['Ratio $E_{\\text{ax}}/E_{\\text{eq}}$', '2 : 1'], ['Equatorial Potential', '$V = 0$ everywhere!']],
      summary: 'Interactive 3D electric field vector map around an electric dipole. Flip $q_1$ or $q_2$ signs to compare opposite-charge dipole fields versus like-charge repulsion fields!',
      equation: '$E_{\\text{axial}} = \\frac{1}{4\\pi\\varepsilon_0}\\frac{2p}{r^3},\\quad V(r,\\theta) = \\frac{p\\cos\\theta}{4\\pi\\varepsilon_0 r^2}$',
      notes: ['In a UNIFORM electric field, net force on a dipole is ZERO, only torque $\\tau = pE\\sin\\theta$ acts; in a NON-UNIFORM field, BOTH force and torque act!'],
      tags: ['electric dipole', 'electric field', 'electrostatics', 'torque', 'jee'], related: ['p12-em-like-charges', 'p12-em-capacitor']
    },
    {
      id: 'p12-em-like-charges', title: 'Like Charges Repulsion & Null Point (Zero Field)', formula: '$E_{\\text{net}} = 0 \\text{ at } x = \\frac{d}{1 + \\sqrt{q_2/q_1}}$',
      cls: '12', branch: 'EM', chapter: 'Electrostatics & Gauss Law', engine: 'electrostatics',
      controls: ELEC_CTRL(6, 6, 3.2),
      stats: [['Null Point', 'Between charges, closer to smaller $|q|$'], ['Unlike Charges', 'Null point lies OUTSIDE near smaller $|q|$'], ['Potential at Midpoint', '$V \\ne 0$ even when $E = 0$!'], ['Force', 'Repulsive ($F = kq_1q_2/d^2$)']],
      summary: 'Two positive charges push field lines away from each other, creating a zero-field saddle (null point) between them while electric potential remains positive.',
      notes: ['Exam trap: $E = 0$ does NOT imply $V = 0$, and $V = 0$ (equatorial plane of dipole) does NOT imply $E = 0$!'],
      tags: ['null point', 'coulombs law', 'electric field', 'electrostatics'], related: ['p12-em-dipole']
    },
    {
      id: 'p12-em-point-gauss', title: 'Point Charge Radial Field & Gauss’s Law', formula: '$\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{q_{\\text{in}}}{\\varepsilon_0}$',
      cls: '12', branch: 'EM', chapter: 'Electrostatics & Gauss Law', engine: 'electrostatics',
      controls: ELEC_CTRL(8, 0, 2.0),
      stats: [['Flux $\\Phi_E$', 'Depends ONLY on $q_{\\text{in}}$ (NOT shape!)'], ['Hollow Conductor', '$E_{\\text{in}} = 0,\\; V_{\\text{in}} = V_{\\text{surface}}$'], ['Solid Non-Conductor', '$E_{\\text{in}} \\propto r$'], ['Infinite Sheet', '$E = \\sigma / 2\\varepsilon_0$']],
      summary: 'Set $q_2 = 0$ to inspect a pure spherically symmetric Coulomb field radiating outward ($q > 0$) or inward ($q < 0$).',
      notes: ['Cube corner charge $q$ contributes flux $q / (24\\varepsilon_0)$ through each of the 3 opposite faces (total $q/8\\varepsilon_0$ inside the cube)!'],
      tags: ['gauss law', 'electric flux', 'point charge', 'electrostatics'], related: ['p12-em-dipole', 'p12-em-capacitor']
    },
    {
      id: 'p12-em-capacitor', title: 'Parallel Plate Capacitor & Dielectric Slab Insertion', formula: '$C = \\frac{\\kappa\\varepsilon_0 A}{d},\\quad U = \\frac{1}{2}CV^2 = \\frac{Q^2}{2C}$',
      cls: '12', branch: 'EM', chapter: 'Electrostatic Potential & Capacitance', engine: 'electrostatics', variant: 'capacitor',
      controls: CAP_CTRL(2.2, 3.0, 12),
      stats: [['Battery Connected ($V$ const)', '$C \\uparrow \\kappa,\\; Q \\uparrow \\kappa,\\; U \\uparrow \\kappa,\\; E$ same'], ['Battery Disconnected ($Q$ const)', '$C \\uparrow \\kappa,\\; V \\downarrow \\kappa,\\; U \\downarrow \\kappa,\\; E \\downarrow \\kappa$'], ['Energy Density', '$u = \\frac{1}{2}\\varepsilon_0 E^2$'], ['Plate Attraction', '$F = \\frac{Q^2}{2\\varepsilon_0 A}$']],
      summary: 'Slide the Dielectric Constant $\\kappa$ above 1 to insert a green dielectric slab between the plates and watch Capacitance $C$ and Stored Energy $U$ jump in real time!',
      equation: '$C_{\\text{partial}} = \\frac{\\varepsilon_0 A}{d - t + t/\\kappa}$',
      notes: ['Top JEE trap: Inserting a dielectric with battery DISCONNECTED decreases energy ($U/\\kappa$, slab gets sucked IN); with battery CONNECTED energy increases ($\\kappa U$)!'],
      tags: ['capacitor', 'dielectric', 'energy density', 'electrostatics', 'jee'], related: ['p12-em-dipole', 'p12-em-rlc']
    },
    {
      id: 'p12-em-cap-air', title: 'Air-Filled Parallel Plate Capacitor & Breakdown', formula: '$E = \\frac{V}{d} = \\frac{\\sigma}{\\varepsilon_0}$',
      cls: '12', branch: 'EM', chapter: 'Electrostatic Potential & Capacitance', engine: 'electrostatics', variant: 'capacitor',
      controls: CAP_CTRL(1.6, 1.0, 18),
      stats: [['Air Breakdown', '$E_{\\max} \\approx 3 \\times 10^6\\,\\text{V/m}$'], ['Uniform Field', 'Strictly perpendicular to plates'], ['Force Between Plates', '$F = \\frac{1}{2}QE$ (Factor of ½!)'], ['Series vs Parallel', '$C_p = C_1+C_2$']],
      summary: 'Uniform electric field between oppositely charged parallel conducting plates. Shrink plate separation $d$ to watch both $C$ and $E$ climb rapidly.',
      notes: ['Factor of 1/2 in plate attraction ($F = Q^2/2\\varepsilon_0 A$) arises because a plate only feels the field of the OTHER plate ($\\sigma/2\\varepsilon_0$), not its own!'],
      tags: ['parallel plate', 'electric field', 'capacitor', 'breakdown'], related: ['p12-em-capacitor']
    },

    // Moving Charges & Magnetism
    {
      id: 'p12-em-cyclotron', title: 'Charged Particle in Uniform B-Field (Cyclotron Circle)', formula: '$r = \\frac{mv}{qB},\\quad T = \\frac{2\\pi m}{qB}$',
      cls: '12', branch: 'EM', chapter: 'Moving Charges & Magnetism', engine: 'lorentz_mag',
      controls: MAG_CTRL(5.5, 2.0, 1.0, 0),
      stats: [['Work by Magnetic Force', 'ALWAYS ZERO ($\\vec{F}_B \\perp \\vec{v}$)!'], ['Speed & KE', 'Strictly Constant'], ['Time Period $T$', 'Independent of speed $v$ & radius $r$!'], ['Max Cyclotron KE', '$\\frac{q^2 B^2 R^2}{2m}$']],
      summary: 'At pitch angle $\\theta = 0^\\circ$ ($\\vec{v} \\perp \\vec{B}$), Lorentz magnetic force bends the charge into a pure circle. Flip Charge $q$ negative to reverse the rotation direction instantly!',
      equation: '$\\vec{F} = q(\\vec{v} \\times \\vec{B}) \\implies \\frac{mv^2}{r} = qvB \\implies r = \\frac{\\sqrt{2mK}}{qB}$',
      notes: ['Because $T = 2\\pi m / qB$ is independent of velocity, a fixed-frequency AC dee voltage stays in sync as particles spiral outward in a cyclotron!'],
      tags: ['cyclotron', 'lorentz force', 'magnetic field', 'moving charges', 'jee'], related: ['p12-em-helix', 'p12-em-faraday']
    },
    {
      id: 'p12-em-helix', title: 'Helical Motion in Magnetic Field (Pitch = $v_\\parallel T$)', formula: '$r = \\frac{mv\\sin\\alpha}{qB},\\quad \\text{Pitch} = \\frac{2\\pi m v\\cos\\alpha}{qB}$',
      cls: '12', branch: 'EM', chapter: 'Moving Charges & Magnetism', engine: 'lorentz_mag',
      controls: MAG_CTRL(6.0, 2.2, 1.5, 35),
      stats: [['Parallel Component', '$v_\\parallel$ unaffected by $\\vec{B}$'], ['Perp Component', '$v_\\perp$ drives circular gyration'], ['Resulting Path', '3D Uniform Helix'], ['Aurora Borealis', 'Solar wind spirals along Earth’s $\\vec{B}$']],
      summary: 'Launching a charged particle obliquely into a uniform magnetic field combines uniform drift along $\\vec{B}$ with circular Larmor gyration to trace a 3D helix.',
      notes: ['If a uniform electric field $\\vec{E}$ is ALSO parallel to $\\vec{B}$, the helix pitch increases quadratically with time!'],
      tags: ['helical path', 'pitch', 'lorentz force', 'aurora', 'magnetism'], related: ['p12-em-cyclotron']
    },
    {
      id: 'p12-em-vel-selector', title: 'Velocity Selector & Mass Spectrometer ($v = E/B$)', formula: '$qE = qvB \\implies v = \\frac{E}{B}$',
      cls: '12', branch: 'EM', chapter: 'Moving Charges & Magnetism', engine: 'lorentz_mag',
      controls: MAG_CTRL(8.0, 3.0, -1.5, 15),
      stats: [['Undeflected Speed', '$v = E / B$ (Independent of $q, m$!)'], ['Mass Separation', '$r = mv/qB \\propto m/q$'], ['Alpha vs Proton', 'Same $K \\implies r_\\alpha = r_p$!'], ['Same Momentum', '$r_p = 2 r_\\alpha$']],
      summary: 'Crossed $\\vec{E} \\perp \\vec{B}$ fields pass only particles with exact speed $E/B$; entering a pure $\\vec{B}$ chamber then separates isotopes by mass-to-charge ratio $m/q$.',
      notes: ['Favorite JEE ratio: For same kinetic energy $K$, $r = \\sqrt{2mK}/qB$, so proton ($m=1, q=1$) and $\\alpha$-particle ($m=4, q=2$) have the EXACT SAME radius!'],
      tags: ['velocity selector', 'mass spectrometer', 'crossed fields', 'jee'], related: ['p12-em-cyclotron', 'p12-em-helix']
    },

    // EMI & Alternating Current
    {
      id: 'p12-em-faraday', title: 'Faraday’s Law & Lenz’s Law (3D Magnet + Solenoid)', formula: '$\\varepsilon = -N\\frac{d\\Phi_B}{dt}$',
      cls: '12', branch: 'EM', chapter: 'Electromagnetic Induction (EMI)', engine: 'emi_ac', variant: 'faraday',
      controls: FAR_CTRL(2.5, 1.8),
      stats: [['Lenz’s Law', 'Follows Conservation of Energy!'], ['Induced Charge', '$\\Delta q = \\frac{\\Delta\\Phi}{R}$ (Independent of time!)'], ['Motional EMF', '$\\varepsilon = Blv$ (Rod), $\\frac{1}{2}B\\omega L^2$ (Rotating)'], ['Eddy Currents', 'Reduced by laminated cores']],
      summary: 'Watch the bar magnet oscillate through the 3D helical coil! Increase speed $v$ or magnetic strength $B$ to boost peak induced EMF $\\varepsilon = -N d\\Phi/dt$.',
      equation: '$\\varepsilon = -N\\frac{d(BA\\cos\\theta)}{dt},\\quad q_{\\text{induced}} = \\frac{N|\\Delta\\Phi_B|}{R}$',
      notes: ['Total induced charge $\\Delta q = \\Delta\\Phi / R$ depends ONLY on net flux change and resistance—NOT on how fast you move the magnet!'],
      tags: ['faradays law', 'lenzs law', 'emi', 'induced emf', 'solenoid'], related: ['p12-em-rlc', 'p12-em-resonance']
    },
    {
      id: 'p12-em-rlc', title: 'Series LCR AC Circuit & 3D Rotating Phasors', formula: '$Z = \\sqrt{R^2 + (X_L - X_C)^2},\\; \\tan\\phi = \\frac{X_L - X_C}{R}$',
      cls: '12', branch: 'EM', chapter: 'Alternating Current (AC)', engine: 'emi_ac',
      controls: RLC_CTRL(30, 150, 80, 60),
      stats: [['Inductive $X_L$', '$2\\pi f L$ (Voltage leads by $90^\\circ$)'], ['Capacitive $X_C$', '$1 / (2\\pi f C)$ (Current leads by $90^\\circ$)'], ['Power Factor', '$\\cos\\phi = R / Z$'], ['Wattless Current', '$I_{\\text{rms}}\\sin\\phi$ (Zero avg power)']],
      summary: 'Real-time 3D rotating phasor diagram of $R$, $X_L$, $X_C$, and net Impedance $Z$. Sweep the AC Frequency $f$ slider until $X_L = X_C$ to hit exact Resonance ($\\phi = 0^\\circ$)!',
      equation: '$P_{\\text{avg}} = V_{\\text{rms}} I_{\\text{rms}} \\cos\\phi,\\quad f_0 = \\frac{1}{2\\pi\\sqrt{LC}}$',
      notes: ['At resonance, $V_L$ and $V_C$ can individually EXCEED the source voltage $V$ by Quality Factor $Q$ times ($V_L = Q \\cdot V$), yet they cancel each other out!'],
      tags: ['lcr circuit', 'ac', 'phasor', 'impedance', 'power factor', 'jee'], related: ['p12-em-resonance', 'p12-em-faraday']
    },
    {
      id: 'p12-em-resonance', title: 'AC Electrical Resonance & Quality Factor (Q)', formula: '$f_0 = \\frac{1}{2\\pi\\sqrt{LC}},\\quad Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}}$',
      cls: '12', branch: 'EM', chapter: 'Alternating Current (AC)', engine: 'emi_ac',
      controls: RLC_CTRL(15, 100, 100, 50),
      stats: [['At $f = f_0$', '$X_L = X_C,\\; Z_{\\min} = R,\\; I_{\\max} = V/R$'], ['Phase Angle', '$\\phi = 0^\\circ$ ($\cos\\phi = 1$)'], ['Sharpness', 'Higher $Q$ (lower $R$) ⇒ Sharper peak'], ['Bandwidth', '$\\Delta\\omega = R / L$']],
      summary: 'Tuned directly near $f_0 = 50.3\\,\\text{Hz}$ ($L=100\\,\\text{mH}, C=100\\,\\mu\\text{F}$) where inductive and capacitive reactances cancel, maximizing current and power transfer.',
      notes: ['Purely inductive or purely capacitive circuits dissipate ZERO average power (wattless current).'],
      tags: ['resonance', 'quality factor', 'bandwidth', 'ac', 'jee'], related: ['p12-em-rlc']
    },
    {
      id: 'p12-em-inductive-ac', title: 'Inductive-Dominated AC Circuit ($X_L > X_C$)', formula: '$\\phi > 0 \\;(\\text{Voltage leads Current})$',
      cls: '12', branch: 'EM', chapter: 'Alternating Current (AC)', engine: 'emi_ac',
      controls: RLC_CTRL(25, 250, 150, 110),
      stats: [['Condition', '$f > f_0 \\implies X_L > X_C$'], ['Phase', 'Current lags Voltage by $\\phi$'], ['Choke Coil', 'High $L$, Low $R$ limits AC without heat'], ['DC Behavior', '$X_L = 0$ (Short), $X_C = \\infty$ (Open)']],
      summary: 'At high frequency above resonance, inductive reactance $X_L = \\omega L$ dominates and the net impedance phasor tilts upward (+phase).',
      notes: ['In steady-state DC ($f=0$), an inductor acts as a short-circuit wire while a capacitor acts as an open break.'],
      tags: ['inductor', 'choke coil', 'lagging current', 'ac'], related: ['p12-em-rlc', 'p12-em-resonance']
    }
  ];

  window.PHYS_LAB_DATA = (window.PHYS_LAB_DATA || []).concat(items);
})();
