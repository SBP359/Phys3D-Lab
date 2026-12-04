/* Class 11 — SHM, Waves, Sound, Fluids & Thermodynamics (30 Interactive 3D JEE Simulations) */
(function () {
  const SHM_CTRL = (m = 2, k = 20, A = 1.8, damp = 0) => [
    { key: 'm', label: 'Mass (m)', min: 0.5, max: 12, step: 0.5, val: m, unit: 'kg' },
    { key: 'k', label: 'Spring Const (k)', min: 5, max: 80, step: 1, val: k, unit: 'N/m' },
    { key: 'A', label: 'Amplitude (A)', min: 0.4, max: 2.4, step: 0.1, val: A, unit: 'm' },
    { key: 'damp', label: 'Damping (b)', min: 0, max: 2.0, step: 0.1, val: damp, unit: '' }
  ];
  const PEND_CTRL = (L = 2.8, ang = 30, g = 9.8, damp = 0) => [
    { key: 'L', label: 'Length (L)', min: 1.0, max: 4.2, step: 0.1, val: L, unit: 'm' },
    { key: 'angle', label: 'Max Angle (θ)', min: 5, max: 65, step: 1, val: ang, unit: '°' },
    { key: 'g', label: 'Gravity (g)', min: 1.6, max: 25, step: 0.2, val: g, unit: 'm/s²' },
    { key: 'damp', label: 'Damping', min: 0, max: 1.5, step: 0.1, val: damp, unit: '' }
  ];
  const WAVE_CTRL = (f = 2.0, A = 1.1, n = 3) => [
    { key: 'f', label: 'Frequency (f)', min: 0.5, max: 5.0, step: 0.1, val: f, unit: 'Hz' },
    { key: 'A', label: 'Amplitude (A)', min: 0.3, max: 1.8, step: 0.1, val: A, unit: 'm' },
    { key: 'n', label: 'Harmonic (n)', min: 1, max: 6, step: 1, val: n, unit: '' }
  ];
  const THERMO_CTRL = (T = 350, V = 3.0, dof = 3) => [
    { key: 'T', label: 'Temperature (T)', min: 150, max: 900, step: 25, val: T, unit: 'K' },
    { key: 'V', label: 'Volume (V)', min: 1.5, max: 4.0, step: 0.1, val: V, unit: 'L' },
    { key: 'dof', label: 'Degrees of Freedom (f)', min: 3, max: 7, step: 2, val: dof, unit: '' }
  ];

  const items = [
    // SHM & Oscillations (10)
    {
      id: 'p11-shm-spring', title: 'Spring–Mass Simple Harmonic Oscillator (3D Helix)', formula: '$T = 2\\pi\\sqrt{\\frac{m}{k}},\\quad a = -\\omega^2 x$',
      cls: '11', branch: 'WAVE', chapter: 'Oscillations (SHM)', engine: 'shm_pendulum',
      controls: SHM_CTRL(2, 22, 1.8, 0),
      stats: [['Period T', 'Independent of $g$ & $A$!'], ['Max Speed', '$v_{\\max} = \\omega A$ (mean)'], ['Max Accel', '$a_{\\max} = \\omega^2 A$ (extreme)'], ['Phase Diff', '$x, v, a$ differ by $\\pi/2$']],
      summary: 'A helical 3D spring pulls the block with linear restoring force $F = -kx$. Adjust $m$, $k$, $A$, and damping live to inspect period, velocity vectors, and KE/PE energy exchange.',
      equation: '$x(t) = A\\cos(\\omega t),\\quad E = \\frac{1}{2}kA^2 = \\frac{1}{2}mv^2 + \\frac{1}{2}kx^2$',
      notes: ['Cutting a spring into $n$ equal pieces multiplies each piece’s spring constant by $n$ ($k\' = nk$)!', 'Period of a vertical spring-mass system is IDENTICAL to a horizontal one ($g$ only shifts equilibrium).'],
      tags: ['shm', 'spring mass', 'oscillation', 'harmonic', 'jee'], related: ['p11-shm-damped', 'p11-shm-pendulum']
    },
    {
      id: 'p11-shm-damped', title: 'Damped Harmonic Oscillation (Exponential Decay)', formula: '$x(t) = A e^{-bt/2m}\\cos(\\omega\' t)$',
      cls: '11', branch: 'WAVE', chapter: 'Oscillations (SHM)', engine: 'shm_pendulum',
      controls: SHM_CTRL(2, 24, 2.2, 0.8),
      stats: [['Amplitude', 'Decays as $e^{-bt/2m}$'], ['Energy Decay', 'Decays as $e^{-bt/m}$ (2× faster!)'], ['Damped Freq', '$\\omega\' = \\sqrt{\\omega_0^2 - (b/2m)^2}$'], ['Critical Damping', 'Fastest return without overshoot']],
      summary: 'Viscous drag $F_d = -bv$ steadily drains mechanical energy so oscillation amplitude decays exponentially.',
      notes: ['Energy decays TWICE as fast as amplitude because $E \\propto A^2$!'],
      tags: ['damped shm', 'oscillation', 'exponential decay'], related: ['p11-shm-spring']
    },
    {
      id: 'p11-shm-series-par', title: 'Series vs Parallel Spring Combinations', formula: '$k_{\\text{par}} = k_1 + k_2,\\quad \\frac{1}{k_{\\text{ser}}} = \\frac{1}{k_1} + \\frac{1}{k_2}$',
      cls: '11', branch: 'WAVE', chapter: 'Oscillations (SHM)', engine: 'shm_pendulum',
      controls: SHM_CTRL(2, 44, 1.5, 0),
      stats: [['Parallel', 'Stiffer ($k_{\\text{eff}} = 2k \\implies T/\\sqrt{2}$)'], ['Series', 'Softer ($k_{\\text{eff}} = k/2 \\implies \\sqrt{2}T$)'], ['Same Extension', 'Parallel'], ['Same Force', 'Series']],
      summary: 'Doubling stiffness (parallel) increases oscillation frequency by $\\sqrt{2}$; halving stiffness (series) slows it down.',
      notes: ['Spring combinations follow the exact OPPOSITE rule of electrical resistors (same rule as capacitors!).'],
      tags: ['series parallel springs', 'shm', 'jee'], related: ['p11-shm-spring']
    },
    {
      id: 'p11-shm-pendulum', title: 'Simple Pendulum (3D Swing & Gravity Scaling)', formula: '$T = 2\\pi\\sqrt{\\frac{L}{g_{\\text{eff}}}}$',
      cls: '11', branch: 'WAVE', chapter: 'Oscillations (SHM)', engine: 'shm_pendulum', variant: 'pendulum',
      controls: PEND_CTRL(2.8, 28, 9.8, 0),
      stats: [['Mass Independence', '$T$ is independent of bob mass!'], ['Seconds Pendulum', '$T = 2\\,\\text{s} \\implies L \\approx 0.994\\,\\text{m}$'], ['Infinite Length', '$T = 2\\pi\\sqrt{R_E/g} = 84.6\\,\\text{min}$'], ['In Satellite ($g=0$)', '$T = \\infty$ (no oscillation)']],
      summary: 'Adjust pendulum length $L$, release angle, and gravity $g$ (try Moon $1.6\\,\\text{m/s}^2$ vs Earth $9.8$) to watch the time period respond instantaneously.',
      equation: '$T = 2\\pi\\sqrt{\\frac{L}{g}}$ (small angle); in accelerating car $g_{\\text{eff}} = \\sqrt{g^2 + a^2}$',
      notes: ['In an electric field $E$ with charge $q$, replace $g$ with $|\\vec{g} + q\\vec{E}/m|$.'],
      tags: ['simple pendulum', 'shm', 'seconds pendulum', 'jee'], related: ['p11-shm-conical', 'p11-shm-spring']
    },
    {
      id: 'p11-shm-conical', title: 'Conical Pendulum (3D Circular Cone)', formula: '$T = 2\\pi\\sqrt{\\frac{L\\cos\\theta}{g}},\\quad \\tan\\theta = \\frac{v^2}{rg}$',
      cls: '11', branch: 'WAVE', chapter: 'Oscillations (SHM)', engine: 'shm_pendulum', variant: 'conical',
      controls: PEND_CTRL(2.8, 38, 9.8, 0),
      stats: [['Tension', '$T_{\\text{str}} = mg/\\cos\\theta$'], ['Centripetal', '$T_{\\text{str}}\\sin\\theta = m\\omega^2 r$'], ['Period Depends On', 'Vertical height $h = L\\cos\\theta$'], ['Min $\\omega$', '$\\omega > \\sqrt{g/L}$']],
      summary: 'A bob revolving in a horizontal circle sweeps out a 3D cone. Increasing the cone angle $\\theta$ reduces vertical height $L\\cos\\theta$, shortening the revolution period!',
      notes: ['Cannot ever reach $\\theta = 90^\\circ$ (horizontal string) because infinite tension would be required to balance gravity $mg$.'],
      tags: ['conical pendulum', 'circular motion', 'centripetal', 'jee'], related: ['p11-shm-pendulum', 'p11-nlm-banking']
    },
    {
      id: 'p11-shm-earth-tunnel', title: 'Tunnel Through Earth SHM (84.6 min Period)', formula: '$T = 2\\pi\\sqrt{\\frac{R_E}{g}} \\approx 84.6\\,\\text{min}$',
      cls: '11', branch: 'WAVE', chapter: 'Oscillations (SHM)', engine: 'shm_pendulum',
      controls: SHM_CTRL(4, 10, 2.2, 0),
      stats: [['Restoring Force', '$F = -\\frac{mg}{R_E}x$ (Linear!)'], ['Period', '84.6 min (ANY chord tunnel!)'], ['Center Speed', '$v_{\\max} = \\sqrt{gR_E} = 7.9\\,\\text{km/s}$'], ['Matches', 'Low-Earth Orbit period!']],
      summary: 'Inside a uniform Earth, gravity varies linearly with distance $r$ from the center, causing a dropped object to execute pure SHM with the exact same 84.6-minute period along ANY straight chord!',
      notes: ['Exam favorite: Period is 84.6 minutes whether the tunnel passes through the center OR along any off-center chord!'],
      tags: ['earth tunnel', 'shm', 'gravitation', 'jee advanced'], related: ['p11-shm-spring', 'p11-grav-geostationary']
    },

    // Mechanical Waves & Sound (10)
    {
      id: 'p11-wave-traveling', title: '3D Transverse Traveling Wave', formula: '$y(x,t) = A\\sin(kx - \\omega t),\\quad v = f\\lambda = \\sqrt{T/\\mu}$',
      cls: '11', branch: 'WAVE', chapter: 'Waves & Sound', engine: 'wave_sound',
      controls: WAVE_CTRL(1.8, 1.1, 3),
      stats: [['Wave Number', '$k = 2\\pi/\\lambda$'], ['Wave Speed', '$v = \\omega/k = \\sqrt{T/\\mu}$'], ['Max Particle Speed', '$v_{p,\\max} = \\omega A$'], ['Slope Relation', '$v_p = -v \\cdot (\\partial y/\\partial x)$']],
      summary: 'Energy propagates horizontally at speed $v = f\\lambda$ while individual medium particles oscillate vertically in SHM. Adjust frequency and amplitude live.',
      equation: '$\\frac{\\partial^2 y}{\\partial t^2} = v^2 \\frac{\\partial^2 y}{\\partial x^2}$',
      notes: ['Particle speed $v_p = \\omega A$ is completely different from wave speed $v = \\sqrt{T/\\mu}$!'],
      tags: ['traveling wave', 'transverse wave', 'wavelength', 'frequency'], related: ['p11-wave-standing', 'p11-wave-beats']
    },
    {
      id: 'p11-wave-standing', title: 'Standing Wave on String (Harmonics n = 1 to 6)', formula: '$y = 2A\\sin(kx)\\cos(\\omega t),\\quad f_n = \\frac{n}{2L}\\sqrt{\\frac{T}{\\mu}}$',
      cls: '11', branch: 'WAVE', chapter: 'Waves & Sound', engine: 'wave_sound', variant: 'standing',
      controls: WAVE_CTRL(2.0, 1.3, 3),
      stats: [['Nodes', '$n + 1$ (Zero displacement)'], ['Antinodes', '$n$ (Max amplitude $2A$)'], ['Node–Node Gap', '$\\lambda / 2$'], ['Energy Flow', 'Zero net energy transfer']],
      summary: 'Superposition of identical opposite-traveling waves locks energy into stationary loops. Slide the Harmonic $n$ from 1 (fundamental) to 6 to see nodes and antinodes form!',
      notes: ['All particles within a single loop (between two adjacent nodes) oscillate strictly IN PHASE; adjacent loops are $\\pi$ out of phase.'],
      tags: ['standing wave', 'harmonics', 'nodes', 'antinodes', 'sonometer'], related: ['p11-wave-traveling', 'p11-wave-organ-pipe']
    },
    {
      id: 'p11-wave-organ-pipe', title: 'Open vs Closed Organ Pipe Harmonics', formula: '$f_{\\text{open}} = \\frac{nv}{2L}\\;(1:2:3) \\;|\\; f_{\\text{closed}} = \\frac{(2n-1)v}{4L}\\;(1:3:5)$',
      cls: '11', branch: 'WAVE', chapter: 'Waves & Sound', engine: 'wave_sound', variant: 'standing',
      controls: WAVE_CTRL(2.5, 1.2, 5),
      stats: [['Closed Pipe', 'ONLY ODD harmonics ($1:3:5$)'], ['Open Pipe', 'ALL harmonics ($1:2:3$)'], ['End Correction', '$e = 0.6 r$ per open end'], ['Quality', 'Open pipe sounds richer']],
      summary: 'A closed organ pipe enforces a displacement node at the closed end and antinode at the open end, allowing only odd multiples of fundamental $v/4L$.',
      notes: ['Resonance tube experiment finds speed of sound $v = 2f(l_2 - l_1)$, automatically cancelling end correction $e$!'],
      tags: ['organ pipe', 'resonance tube', 'end correction', 'sound'], related: ['p11-wave-standing']
    },
    {
      id: 'p11-wave-beats', title: 'Acoustic Beats (Superposition of Close Frequencies)', formula: '$f_{\\text{beat}} = |f_1 - f_2|$',
      cls: '11', branch: 'WAVE', chapter: 'Waves & Sound', engine: 'wave_sound', variant: 'beats',
      controls: WAVE_CTRL(2.0, 1.3, 3),
      stats: [['Beat Frequency', '$|f_1 - f_2|$ (audible $< 10\\,\\text{Hz}$)'], ['Waxing Fork', 'Mass ↑ ⇒ Frequency ↓'], ['Filing Fork', 'Mass ↓ ⇒ Frequency ↑'], ['Envelope', 'Slowly pulsing amplitude']],
      summary: 'Two waves of slightly different frequencies alternately interfere constructively and destructively, producing a pulsing beat envelope.',
      notes: ['Waxing a tuning fork lowers its frequency; filing its prongs raises its frequency—classic JEE beat-frequency trick!'],
      tags: ['beats', 'interference', 'tuning fork', 'sound'], related: ['p11-wave-traveling', 'p11-wave-doppler']
    },
    {
      id: 'p11-wave-doppler', title: 'Doppler Effect in Sound (Moving Source)', formula: '$f\' = f\\left(\\frac{v \\pm v_o}{v \\mp v_s}\\right)$',
      cls: '11', branch: 'WAVE', chapter: 'Waves & Sound', engine: 'wave_sound', variant: 'doppler',
      controls: [
        { key: 'f', label: 'Source Freq (f)', min: 1.0, max: 4.0, step: 0.2, val: 2.0, unit: 'Hz' },
        { key: 'A', label: 'Amplitude', min: 0.4, max: 1.5, step: 0.1, val: 1.0, unit: 'm' },
        { key: 'vs', label: 'Source Mach (vs/v)', min: 0, max: 0.85, step: 0.05, val: 0.45, unit: '' }
      ],
      stats: [['Approaching', 'Compressed $\\lambda\'$ ⇒ Higher pitch'], ['Receding', 'Stretched $\\lambda\'$ ⇒ Lower pitch'], ['Wind Effect', 'Replace $v$ with $v \\pm v_w$'], ['Asymmetry', 'Moving source ≠ Moving observer']],
      summary: 'A moving source compresses wavefronts ahead of it (higher observed pitch) and stretches wavefronts behind it (lower pitch). Increase Mach ratio to watch wavefront bunching!',
      notes: ['Unlike light (relativistic), sound Doppler depends on whether the source or the observer moves relative to the air medium!'],
      tags: ['doppler effect', 'sound', 'pitch', 'mach', 'jee'], related: ['p11-wave-beats']
    },

    // Thermodynamics & KTG (12)
    {
      id: 'p11-thermo-ktg', title: '3D Piston–Cylinder Kinetic Theory of Gases', formula: '$PV = nRT,\\quad v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}$',
      cls: '11', branch: 'WAVE', chapter: 'Thermodynamics & KTG', engine: 'thermo_ktg',
      controls: THERMO_CTRL(350, 3.0, 3),
      stats: [['Monoatomic (f=3)', '$C_v = \\frac{3}{2}R,\\; \\gamma = 1.67$'], ['Diatomic (f=5)', '$C_v = \\frac{5}{2}R,\\; \\gamma = 1.40$'], ['Equipartition', '$\\frac{1}{2}k_B T$ per DOF'], ['Avg KE', '$\\frac{3}{2}k_B T$ (depends ONLY on T)']],
      summary: 'Adjust Temperature $T$, Piston Volume $V$, and Degrees of Freedom $f$ (3 monoatomic, 5 diatomic, 7 polyatomic) to see real-time 3D gas collisions, pressure $P$, internal energy $U$, and $\\gamma$.',
      equation: '$P = \\frac{1}{3}\\rho v_{\\text{rms}}^2,\\quad U = \\frac{f}{2}nRT,\\quad \\gamma = 1 + \\frac{2}{f}$',
      notes: ['Degrees of freedom $f$: Monoatomic (He, Ar) = 3; Rigid Diatomic (O₂, N₂) = 5; Non-linear Polyatomic (H₂O, CH₄) = 6.'],
      tags: ['ktg', 'ideal gas', 'piston', 'equipartition', 'rms speed', 'thermodynamics'], related: ['p11-thermo-isothermal', 'p11-thermo-adiabatic']
    },
    {
      id: 'p11-thermo-isothermal', title: 'Isothermal Process ($T = \\text{const},\\; \\Delta U = 0$)', formula: '$PV = \\text{const},\\quad W = nRT\\ln\\left(\\frac{V_2}{V_1}\\right)$',
      cls: '11', branch: 'WAVE', chapter: 'Thermodynamics & KTG', engine: 'thermo_ktg',
      controls: THERMO_CTRL(300, 3.6, 5),
      stats: [['First Law', '$Q = W$ (All heat → Work)'], ['Bulk Modulus', '$B_T = P$'], ['Slope on P–V', '$-P/V$'], ['Condition', 'Slow process, conducting walls']],
      summary: 'Constant-temperature expansion holds particle RMS speed fixed while piston volume expands, absorbing heat $Q = W$ from a thermal reservoir.',
      notes: ['During isothermal expansion, pressure drops inversely with volume ($P \\propto 1/V$).'],
      tags: ['isothermal', 'thermodynamics', 'boyles law', 'pv work'], related: ['p11-thermo-adiabatic', 'p11-thermo-carnot']
    },
    {
      id: 'p11-thermo-adiabatic', title: 'Adiabatic Process ($Q = 0,\\; PV^\\gamma = \\text{const}$)', formula: '$TV^{\\gamma-1} = \\text{const},\\quad W = \\frac{P_1 V_1 - P_2 V_2}{\\gamma - 1}$',
      cls: '11', branch: 'WAVE', chapter: 'Thermodynamics & KTG', engine: 'thermo_ktg',
      controls: THERMO_CTRL(600, 1.8, 5),
      stats: [['Heat Exchange', '$Q = 0$ (Sudden / Insulated)'], ['Bulk Modulus', '$B_S = \\gamma P$ (Steeper!)'], ['Slope Ratio', '$\\text{Slope}_{\\text{ad}} = \\gamma \\cdot \\text{Slope}_{\\text{iso}}$'], ['Expansion', 'Gas COOLS ($\\Delta U = -W$)']],
      summary: 'Rapid compression with no heat escape raises gas temperature sharply (diesel ignition!); sudden expansion cools the gas (bursting tire!).',
      notes: ['Adiabatic curve is ALWAYS $\\gamma$ times steeper than an isothermal curve at the same $(P, V)$ point!'],
      tags: ['adiabatic', 'gamma', 'thermodynamics', 'jee'], related: ['p11-thermo-isothermal', 'p11-thermo-carnot']
    },
    {
      id: 'p11-thermo-carnot', title: 'Carnot Reversible Heat Engine & Efficiency', formula: '$\\eta = 1 - \\frac{T_2}{T_1} = \\frac{W}{Q_1}$',
      cls: '11', branch: 'WAVE', chapter: 'Thermodynamics & KTG', engine: 'thermo_ktg',
      controls: THERMO_CTRL(750, 2.8, 5),
      stats: [['Cycle', '2 Isothermals + 2 Adiabatics'], ['Max Efficiency', 'Depends ONLY on $T_1, T_2$ (Kelvin!)'], ['Refrigerator COP', '$\\beta = \\frac{T_2}{T_1 - T_2} = \\frac{1-\\eta}{\\eta}$'], ['100% Efficiency', 'Impossible ($T_2 = 0\\,\\text{K}$ unreachable)']],
      summary: 'No heat engine operating between two temperatures $T_1$ and $T_2$ can exceed Carnot efficiency. Lowering sink $T_2$ boosts $\\eta$ MORE than raising source $T_1$ by the same $\\Delta T$!',
      notes: ['Always convert °C to Kelvin before computing $\\eta = 1 - T_2/T_1$!'],
      tags: ['carnot engine', 'efficiency', 'refrigerator', 'cop', 'second law'], related: ['p11-thermo-adiabatic']
    },
    {
      id: 'p11-thermo-isobaric', title: 'Isobaric & Isochoric Processes ($C_p - C_v = R$)', formula: '$Q_p = nC_p\\Delta T,\\quad Q_v = nC_v\\Delta T$',
      cls: '11', branch: 'WAVE', chapter: 'Thermodynamics & KTG', engine: 'thermo_ktg',
      controls: THERMO_CTRL(450, 3.2, 5),
      stats: [['Isochoric ($\\Delta V=0$)', '$W = 0,\\; Q = \\Delta U$'], ['Isobaric ($\\Delta P=0$)', '$W = P\\Delta V = nR\\Delta T$'], ['Work Fraction', '$W/Q = 1 - 1/\\gamma$'], ['Mayer Relation', '$C_p - C_v = R$']],
      summary: 'In an isobaric process of a diatomic gas ($\\gamma = 1.4$), 2/7 of heat input performs expansion work while 5/7 raises internal energy.',
      notes: ['Polytropic molar heat capacity (JEE gold): $C = C_v + \\frac{R}{1 - x}$ for $PV^x = \\text{const}$.'],
      tags: ['isobaric', 'isochoric', 'mayer relation', 'polytropic', 'thermodynamics'], related: ['p11-thermo-ktg']
    }
  ];

  window.PHYS_LAB_DATA = (window.PHYS_LAB_DATA || []).concat(items);
})();
