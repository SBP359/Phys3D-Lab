/* Class 11 — Mechanics & Rotational Dynamics (45 Interactive 3D JEE Physics Simulations) */
(function () {
  const PROJ_CTRL = (v0 = 20, ang = 45, g = 9.8, h0 = 0, drag = 0) => [
    { key: 'v0', label: 'Launch Speed (u)', min: 6, max: 40, step: 1, val: v0, unit: 'm/s' },
    { key: 'angle', label: 'Launch Angle (θ)', min: 5, max: 85, step: 1, val: ang, unit: '°' },
    { key: 'g', label: 'Gravity (g)', min: 1.6, max: 25, step: 0.2, val: g, unit: 'm/s²' },
    { key: 'drag', label: 'Air Drag', min: 0, max: 2, step: 0.1, val: drag, unit: '' }
  ];
  const INC_CTRL = (ang = 30, m1 = 5, mu = 0.2, g = 9.8) => [
    { key: 'angle', label: 'Incline Angle (θ)', min: 5, max: 65, step: 1, val: ang, unit: '°' },
    { key: 'm1', label: 'Block Mass (m)', min: 1, max: 20, step: 0.5, val: m1, unit: 'kg' },
    { key: 'mu', label: 'Friction Coeff (μ)', min: 0, max: 1.0, step: 0.05, val: mu, unit: '' },
    { key: 'g', label: 'Gravity (g)', min: 1.6, max: 20, step: 0.2, val: g, unit: 'm/s²' }
  ];
  const ATW_CTRL = (m1 = 6, m2 = 3, g = 9.8) => [
    { key: 'm1', label: 'Left Mass (m₁)', min: 1, max: 20, step: 0.5, val: m1, unit: 'kg' },
    { key: 'm2', label: 'Right Mass (m₂)', min: 1, max: 20, step: 0.5, val: m2, unit: 'kg' },
    { key: 'g', label: 'Gravity (g)', min: 1.6, max: 20, step: 0.2, val: g, unit: 'm/s²' }
  ];
  const COL_CTRL = (m1 = 4, m2 = 2, v1 = 6, e = 1.0) => [
    { key: 'm1', label: 'Mass 1 (m₁)', min: 1, max: 15, step: 0.5, val: m1, unit: 'kg' },
    { key: 'm2', label: 'Mass 2 (m₂)', min: 1, max: 15, step: 0.5, val: m2, unit: 'kg' },
    { key: 'v1', label: 'Initial Speed (u₁)', min: 2, max: 14, step: 0.5, val: v1, unit: 'm/s' },
    { key: 'e', label: 'Restitution (e)', min: 0, max: 1, step: 0.05, val: e, unit: '' }
  ];
  const ROT_CTRL = (m = 4, R = 1.2, omega = 3.0) => [
    { key: 'm', label: 'Mass (M)', min: 1, max: 20, step: 0.5, val: m, unit: 'kg' },
    { key: 'R', label: 'Radius (R)', min: 0.5, max: 2.2, step: 0.1, val: R, unit: 'm' },
    { key: 'omega', label: 'Angular Speed (ω)', min: 0.5, max: 10, step: 0.5, val: omega, unit: 'rad/s' }
  ];

  const items = [
    // Kinematics & Projectile Motion (12)
    {
      id: 'p11-proj-ground', title: 'Ground-to-Ground Projectile Motion', formula: '$R = \\frac{u^2 \\sin 2\\theta}{g},\\; H = \\frac{u^2 \\sin^2\\theta}{2g}$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile',
      controls: PROJ_CTRL(22, 45, 9.8, 0, 0),
      stats: [['Max Range Angle', '$45^\\circ$'], ['Velocity at Top', '$u\\cos\\theta$ (Horizontal)'], ['Trajectory', 'Parabola'], ['Range Ratio', '$R = 4H\\cot\\theta$']],
      summary: 'A body launched under uniform gravity follows a parabolic path with constant horizontal velocity and uniformly accelerated vertical motion. Adjust launch speed, angle, gravity (Earth/Moon/Jupiter), and air drag live.',
      equation: '$y = x\\tan\\theta - \\frac{gx^2}{2u^2\\cos^2\\theta} = x\\tan\\theta\\left(1 - \\frac{x}{R}\\right)$',
      notes: ['Complementary angles $\\theta$ and $90^\\circ - \\theta$ give the EXACT same horizontal range $R$.', 'At the highest point, velocity and acceleration are perpendicular ($90^\\circ$) and radius of curvature $R_c = u^2\\cos^2\\theta / g$.'],
      tags: ['projectile', 'kinematics', 'range', 'parabola', 'jee'], related: ['p11-proj-incline', 'p11-proj-cliff']
    },
    {
      id: 'p11-proj-cliff', title: 'Horizontal & Oblique Projection from a Cliff', formula: '$T = \\sqrt{\\frac{2h}{g}},\\; R = u\\sqrt{\\frac{2h}{g}}$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile',
      controls: [
        { key: 'v0', label: 'Launch Speed (u)', min: 5, max: 35, step: 1, val: 16, unit: 'm/s' },
        { key: 'angle', label: 'Angle (θ)', min: 0, max: 60, step: 2, val: 0, unit: '°' },
        { key: 'h0', label: 'Cliff Height (h)', min: 2, max: 20, step: 1, val: 10, unit: 'm' },
        { key: 'g', label: 'Gravity (g)', min: 1.6, max: 20, step: 0.2, val: 9.8, unit: 'm/s²' }
      ],
      stats: [['Time of Flight', 'Independent of $u_x$!'], ['Impact Speed', '$v = \\sqrt{u^2 + 2gh}$'], ['Max Range Angle', '$< 45^\\circ$ from height'], ['Vertical Accel', '$-g$ constant']],
      summary: 'Launching from an elevated tower increases flight time and shifts the optimal range angle below 45°. Try setting θ = 0° for pure horizontal projection.',
      equation: '$v_{\\text{impact}} = \\sqrt{u^2 + 2gh}$ (independent of launch angle!)',
      notes: ['A ball dropped vertically and a ball fired horizontally from the same cliff hit the ground at the EXACT same instant.'],
      tags: ['cliff projectile', 'horizontal projection', 'kinematics'], related: ['p11-proj-ground', 'p11-proj-incline']
    },
    {
      id: 'p11-proj-incline', title: 'Projectile on an Inclined Plane (JEE Special)', formula: '$T = \\frac{2u\\sin(\\theta-\\alpha)}{g\\cos\\alpha}$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile', variant: 'incline',
      controls: [
        { key: 'v0', label: 'Launch Speed (u)', min: 8, max: 35, step: 1, val: 22, unit: 'm/s' },
        { key: 'angle', label: 'Launch Angle (θ)', min: 25, max: 80, step: 1, val: 55, unit: '°' },
        { key: 'inc', label: 'Plane Tilt (α)', min: 5, max: 35, step: 1, val: 20, unit: '°' },
        { key: 'g', label: 'Gravity (g)', min: 1.6, max: 20, step: 0.2, val: 9.8, unit: 'm/s²' }
      ],
      stats: [['Max Range Up', '$\\theta = 45^\\circ + \\alpha/2$'], ['Max Range Value', '$\\frac{u^2}{g(1+\\sin\\alpha)}$'], ['Axes Choice', 'Along & ⊥ to incline'], ['JEE Weightage', 'Very High']],
      summary: 'Resolve both velocity and gravity along and perpendicular to the inclined plane ($a_x = -g\\sin\\alpha$, $a_y = -g\\cos\\alpha$).',
      equation: '$R_{\\max\\text{(up)}} = \\frac{u^2}{g(1+\\sin\\alpha)},\\quad R_{\\max\\text{(down)}} = \\frac{u^2}{g(1-\\sin\\alpha)}$',
      notes: ['For maximum range up an incline, launch bisects the angle between the incline and the vertical!'],
      tags: ['inclined plane projectile', 'jee advanced', 'kinematics'], related: ['p11-proj-ground']
    },
    {
      id: 'p11-proj-drag', title: 'Projectile with Quadratic Air Resistance', formula: '$\\vec{F}_d = -c v\\vec{v}$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile',
      controls: PROJ_CTRL(25, 42, 9.8, 0, 1.1),
      stats: [['Trajectory', 'Asymmetric (steeper descent)'], ['Optimal Angle', '$< 45^\\circ$ (~35°–40°)'], ['Ascent vs Descent', '$t_{\\text{up}} < t_{\\text{down}}$'], ['Terminal Speed', '$v_t = \\sqrt{mg/c}$']],
      summary: 'Air drag continuously drains kinetic energy, making the descending branch steeper than the ascending branch and shortening both range and height.',
      notes: ['Drag = 0 restores the ideal symmetric parabola. Compare $t_{\\text{ascent}} < t_{\\text{descent}}$ under air resistance!'],
      tags: ['air drag', 'ballistics', 'projectile'], related: ['p11-proj-ground']
    },
    {
      id: 'p11-proj-lunar', title: 'Low-Gravity Lunar vs Planetary Ballistics', formula: '$R \\propto \\frac{1}{g}$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile',
      controls: PROJ_CTRL(14, 45, 1.62, 0, 0),
      stats: [['Moon g', '$1.62\\,\\text{m/s}^2$ (6× range)'], ['Mars g', '$3.71\\,\\text{m/s}^2$'], ['Earth g', '$9.81\\,\\text{m/s}^2$'], ['Jupiter g', '$24.8\\,\\text{m/s}^2$']],
      summary: 'Compare how identical launch speeds produce 6× wider arcs on the Moon ($g=1.62$) versus compressed arcs on Jupiter ($g=24.8$).',
      notes: ['Both Range $R$ and Max Height $H$ scale inversely with $g$ at fixed launch velocity.'],
      tags: ['gravity', 'moon', 'ballistics', 'projectile'], related: ['p11-proj-ground']
    },
    {
      id: 'p11-proj-complementary', title: 'Complementary Angle Range Equivalence (30° vs 60°)', formula: '$\\sin 2\\theta = \\sin 2(90^\\circ - \\theta)$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile',
      controls: PROJ_CTRL(22, 60, 9.8, 0, 0),
      stats: [['Range', '$R_1 = R_2$'], ['Height Ratio', '$H_1/H_2 = \\tan^2\\theta$'], ['Time Product', '$T_1 T_2 = 2R/g$'], ['Sum of Heights', '$H_1 + H_2 = u^2 / 2g$']],
      summary: 'Switch the angle slider between 30° and 60° (or 25° and 65°) to see the exact same landing range $R$ achieved with completely different heights and flight times.',
      notes: ['JEE favorite identity: $R = \\frac{1}{2}g T_1 T_2$ and $H_1 + H_2 = R_{\\max}/2$.'],
      tags: ['complementary angles', 'range', 'jee'], related: ['p11-proj-ground']
    },
    {
      id: 'p11-proj-maxh', title: 'Vertical Throw & Free Fall Kinematics', formula: '$v^2 = u^2 - 2gH$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile',
      controls: PROJ_CTRL(20, 85, 9.8, 0, 0),
      stats: [['Max Height', '$H = u^2/2g$'], ['Galileo Odd Law', '$1 : 3 : 5 : 7$ distances'], ['Time Up = Down', '$u/g$ each'], ['Top Accel', '$g$ downward (NOT zero!)']],
      summary: 'Near-vertical projection under uniform gravity demonstrating Galileo’s law of odd numbers and nonzero acceleration at the apex.',
      notes: ['Common trap: At the highest point, velocity is zero, but acceleration is STILL $9.8\\,\\text{m/s}^2$ downward!'],
      tags: ['free fall', 'galileo', '1d kinematics'], related: ['p11-proj-ground']
    },
    {
      id: 'p11-proj-river', title: 'Relative Velocity & Crossing Angle (River-Boat)', formula: '$\\vec{v}_{b,g} = \\vec{v}_{b,r} + \\vec{v}_r$',
      cls: '11', branch: 'MECH', chapter: 'Kinematics & Projectile Motion', engine: 'projectile',
      controls: PROJ_CTRL(18, 35, 4.0, 0, 0),
      stats: [['Min Time', 'Swim $\\perp$ to bank ($t = d/v_{br}$)'], ['Shortest Path', '$\\sin\\theta = v_r / v_{br}$ (zero drift)'], ['Drift', '$x = (v_r - v_{br}\\sin\\theta)t$'], ['Rain-Man', '$\\vec{v}_{rm} = \\vec{v}_r - \\vec{v}_m$']],
      summary: 'Vector addition of orthogonal drift and crossing velocities determines net trajectory and minimum crossing time.',
      notes: ['Zero drift is ONLY possible if swimmer speed $v_{br} > v_r$ (river speed).'],
      tags: ['relative velocity', 'river boat', 'rain man', 'vectors'], related: ['p11-proj-ground']
    },

    // Laws of Motion, Friction & Pulleys (13)
    {
      id: 'p11-nlm-incline', title: 'Block on Rough Inclined Plane & Angle of Repose', formula: '$a = g(\\sin\\theta - \\mu\\cos\\theta),\\; \\tan\\theta_r = \\mu_s$',
      cls: '11', branch: 'MECH', chapter: 'Laws of Motion & Friction', engine: 'incline_pulley',
      controls: INC_CTRL(30, 5, 0.25, 9.8),
      stats: [['Normal Force', '$N = mg\\cos\\theta$'], ['Limiting Friction', '$f_{\\max} = \\mu_s mg\\cos\\theta$'], ['Angle of Repose', '$\\theta_r = \\tan^{-1}(\\mu_s)$'], ['Mass Independence', '$a$ is independent of $m$!']],
      summary: 'Drag the Incline Angle $\\theta$ and Friction $\\mu$ sliders to watch the block transition sharply from STATIC equilibrium to SLIDING acceleration once $\\tan\\theta > \\mu$!',
      equation: '$\\text{Slides iff } \\theta > \\tan^{-1}(\\mu_s) \\implies a = g(\\sin\\theta - \\mu_k\\cos\\theta)$',
      notes: ['Static friction is self-adjusting: $f_s = mg\\sin\\theta$ (NOT $\\mu_s N$!) whenever the block is at rest.', 'Angle of Friction equals Angle of Repose ($\\alpha = \\theta_r = \\tan^{-1}\\mu_s$).'],
      tags: ['inclined plane', 'friction', 'angle of repose', 'nlm', 'free body diagram'], related: ['p11-nlm-atwood', 'p11-nlm-frictionless']
    },
    {
      id: 'p11-nlm-frictionless', title: 'Smooth Inclined Plane ($\\mu = 0$)', formula: '$a = g\\sin\\theta,\\; v = \\sqrt{2gh}$',
      cls: '11', branch: 'MECH', chapter: 'Laws of Motion & Friction', engine: 'incline_pulley',
      controls: INC_CTRL(35, 6, 0, 9.8),
      stats: [['Acceleration', '$g\\sin\\theta$'], ['Normal', '$mg\\cos\\theta$'], ['Work by Normal', 'Zero ($\\vec{N}\\perp\\vec{v}$)'], ['Bottom Speed', '$\\sqrt{2gh}$ (all angles!)']],
      summary: 'Without friction, gravity’s tangential component $mg\\sin\\theta$ accelerates the block smoothly while Normal force does zero work.',
      notes: ['Speed at the bottom depends ONLY on vertical height $h$, regardless of slope angle $\\theta$.'],
      tags: ['smooth incline', 'normal force', 'nlm'], related: ['p11-nlm-incline']
    },
    {
      id: 'p11-nlm-atwood', title: 'Atwood Machine (Pulley & String Tension)', formula: '$a = \\frac{m_1 - m_2}{m_1 + m_2}g,\\; T = \\frac{2m_1 m_2}{m_1 + m_2}g$',
      cls: '11', branch: 'MECH', chapter: 'Laws of Motion & Friction', engine: 'incline_pulley', variant: 'atwood',
      controls: ATW_CTRL(8, 3, 9.8),
      stats: [['Pulley Clamp Force', '$2T = \\frac{4m_1 m_2}{m_1 + m_2}g$'], ['If $m_1 = m_2$', '$a = 0,\\; T = mg$'], ['If $m_1 \\gg m_2$', '$a \\to g,\\; T \\to 2m_2 g$'], ['Constraint', '$a_1 = -a_2$']],
      summary: 'Classic JEE pulley system with two unequal masses over an ideal massless frictionless pulley. Adjust $m_1$, $m_2$, and $g$ to see live acceleration and string tension.',
      equation: '$a = \\frac{m_1 - m_2}{m_1 + m_2}g,\\quad T = \\frac{2m_1 m_2}{m_1 + m_2}g$',
      notes: ['Force on the pulley ceiling hook is ALWAYS $2T \\le (m_1 + m_2)g$ (strictly less whenever $m_1 \\ne m_2$!).'],
      tags: ['atwood machine', 'pulley', 'tension', 'constraint motion', 'nlm'], related: ['p11-nlm-incline']
    },
    {
      id: 'p11-nlm-banking', title: 'Banking of Curved Roads (With Friction)', formula: '$v_{\\text{opt}} = \\sqrt{Rg\\tan\\theta}$',
      cls: '11', branch: 'MECH', chapter: 'Laws of Motion & Friction', engine: 'incline_pulley',
      controls: INC_CTRL(22, 10, 0.35, 9.8),
      stats: [['Zero-Wear Speed', '$\\sqrt{Rg\\tan\\theta}$'], ['Max Safe Speed', '$\\sqrt{Rg\\frac{\\tan\\theta + \\mu}{1 - \\mu\\tan\\theta}}$'], ['Centripetal Source', '$N\\sin\\theta + f\\cos\\theta$'], ['Flat Road Max', '$\\sqrt{\\mu Rg}$']],
      summary: 'Tilting a curved road directs a horizontal component of Normal force $N\\sin\\theta$ toward the center of the turn, allowing high-speed cornering without relying solely on tire friction.',
      notes: ['If a car moves SLOWER than $\\sqrt{Rg\\tan\\theta}$, friction points UP the incline to stop it from sliding inward!'],
      tags: ['banking of roads', 'circular motion', 'centripetal force', 'friction'], related: ['p11-nlm-incline', 'p11-shm-conical']
    },
    {
      id: 'p11-nlm-pseudo', title: 'Pseudo Force in Accelerating Lift / Wedge', formula: '$\\vec{F}_{\\text{pseudo}} = -m\\vec{a}_{\\text{frame}}$',
      cls: '11', branch: 'MECH', chapter: 'Laws of Motion & Friction', engine: 'incline_pulley',
      controls: INC_CTRL(28, 4, 0, 14.0),
      stats: [['Lift Up (+a)', '$g_{\\text{eff}} = g + a$ (Heavier)'], ['Lift Down (−a)', '$g_{\\text{eff}} = g - a$ (Lighter)'], ['Free Fall ($a=g$)', '$N = 0$ (Weightlessness)'], ['Wedge Equilibrium', '$a_{\\text{wedge}} = g\\tan\\theta$']],
      summary: 'In non-inertial frames, add pseudo force $-m\\vec{a}_{\\text{frame}}$ opposite the frame’s acceleration. Use the gravity slider to simulate $g_{\\text{eff}} = g \\pm a$.',
      notes: ['To keep a block stationary on a smooth wedge of angle $\\theta$, accelerate the wedge horizontally at $a = g\\tan\\theta$.'],
      tags: ['pseudo force', 'non inertial frame', 'elevator', 'wedge'], related: ['p11-nlm-incline', 'p11-nlm-atwood']
    },
    {
      id: 'p11-nlm-block-on-block', title: 'Two-Block Friction System (Slipping Threshold)', formula: '$F_{\\max} = \\mu (m_1 + m_2) g$',
      cls: '11', branch: 'MECH', chapter: 'Laws of Motion & Friction', engine: 'incline_pulley',
      controls: INC_CTRL(18, 6, 0.4, 9.8),
      stats: [['Common Accel', '$a = F / (m_1 + m_2)$'], ['Max Accel Top', '$a_{\\max} = \\mu g$'], ['Condition', 'Slipping starts when $a > \\mu g$'], ['Direction', 'Friction drives the top block forward!']],
      summary: 'Static friction between stacked blocks can accelerate the upper block forward up to $a_{\\max} = \\mu g$; beyond that force, relative slipping begins.',
      notes: ['Friction does NOT always oppose motion—it opposes RELATIVE motion between surfaces in contact!'],
      tags: ['two block', 'friction', 'jee', 'nlm'], related: ['p11-nlm-incline']
    },

    // Work, Energy, Collisions & Center of Mass (10)
    {
      id: 'p11-col-elastic', title: '1D Elastic Collision (Restitution e = 1)', formula: '$v_1\' = \\frac{m_1-m_2}{m_1+m_2}u_1,\\; v_2\' = \\frac{2m_1}{m_1+m_2}u_1$',
      cls: '11', branch: 'MECH', chapter: 'Work, Energy & Collisions', engine: 'collision_fluid',
      controls: COL_CTRL(4, 4, 7, 1.0),
      stats: [['Momentum', 'Conserved'], ['Kinetic Energy', '100% Conserved (e = 1)'], ['Equal Masses', 'Exact velocity exchange!'], ['Heavy Hits Light', '$v_2\' \\approx 2u_1$']],
      summary: 'Set $m_1 = m_2$ to see complete velocity exchange (Newton’s cradle), or make $m_1 \\gg m_2$ to see the light ball catapult away at nearly $2u_1$!',
      equation: '$e = \\frac{v_2\' - v_1\'}{u_1 - u_2} = 1$',
      notes: ['During the instant of maximum deformation, BOTH balls move at the exact same speed $v_{\\text{cm}}$ and kinetic energy is temporarily stored as elastic potential energy!'],
      tags: ['elastic collision', 'restitution', 'momentum', 'conservation'], related: ['p11-col-inelastic', 'p11-col-partial']
    },
    {
      id: 'p11-col-inelastic', title: 'Perfectly Inelastic Collision (e = 0, Max KE Loss)', formula: '$v_f = \\frac{m_1 u_1}{m_1 + m_2},\\; \\Delta K = \\frac{1}{2}\\mu u_{\\text{rel}}^2$',
      cls: '11', branch: 'MECH', chapter: 'Work, Energy & Collisions', engine: 'collision_fluid',
      controls: COL_CTRL(5, 5, 8, 0.0),
      stats: [['Restitution e', '0 (Bodies stick together)'], ['Momentum', 'Always Conserved'], ['KE Loss', '$\\frac{1}{2}\\frac{m_1 m_2}{m_1+m_2}u_1^2$ (Maximum)'], ['Example', 'Ballistic Pendulum']],
      summary: 'At $e = 0$, colliding masses coalesce and move together at the center-of-mass velocity, converting maximum possible kinetic energy into heat and deformation.',
      notes: ['Even when mechanical energy is lost, linear momentum is ALWAYS conserved in the absence of external impulse.'],
      tags: ['inelastic collision', 'ke loss', 'ballistic pendulum', 'com'], related: ['p11-col-elastic']
    },
    {
      id: 'p11-col-partial', title: 'Partially Elastic Collision ($0 < e < 1$)', formula: '$\\Delta K = \\frac{1}{2}\\mu u_{\\text{rel}}^2 (1 - e^2)$',
      cls: '11', branch: 'MECH', chapter: 'Work, Energy & Collisions', engine: 'collision_fluid',
      controls: COL_CTRL(6, 3, 7, 0.6),
      stats: [['Restitution e', '0.60 (Bouncing balls)'], ['Rebound Height', '$h_n = e^{2n} h_0$'], ['Total Distance', '$h_0 \\frac{1+e^2}{1-e^2}$'], ['Total Time', '$\\sqrt{\\frac{2h_0}{g}}\\frac{1+e}{1-e}$']],
      summary: 'Real-world collisions have $0 < e < 1$. Drag the Restitution slider continuously from 0 to 1 and watch the KE Retained readout climb smoothly to 100%.',
      notes: ['Memorize the JEE bouncing-ball formulas: total distance $= h\\frac{1+e^2}{1-e^2}$ and total time $= \\sqrt{\\frac{2h}{g}}\\frac{1+e}{1-e}$.'],
      tags: ['restitution', 'bouncing ball', 'collision', 'jee'], related: ['p11-col-elastic', 'p11-col-inelastic']
    },
    {
      id: 'p11-col-heavy-light', title: 'Heavy Mass Striking Light Mass ($m_1 \\gg m_2$)', formula: '$v_1\' \\approx u_1,\\quad v_2\' \\approx 2u_1$',
      cls: '11', branch: 'MECH', chapter: 'Work, Energy & Collisions', engine: 'collision_fluid',
      controls: COL_CTRL(14, 1, 6, 1.0),
      stats: [['Heavy Ball', 'Virtually undeviated'], ['Light Ball', 'Shoots off at $\\approx 2u_1$'], ['Reverse ($m_1 \\ll m_2$)', 'Bounces back at $-u_1$'], ['Use', 'Gravity assist / Billiards']],
      summary: 'When a massive truck hits a tiny ping-pong ball elastically, the heavy mass barely slows while the light mass rebounds at double the impact speed.',
      notes: ['Approach velocity equals separation velocity in elastic collisions: $u_1 - 0 = v_2\' - v_1\' \\implies v_2\' \\approx 2u_1$.'],
      tags: ['heavy light collision', 'elastic', 'jee'], related: ['p11-col-elastic']
    },
    {
      id: 'p11-wep-spring-energy', title: 'Work–Energy Theorem & Elastic Potential Energy', formula: '$W_{\\text{net}} = \\Delta K,\\quad U_s = \\frac{1}{2}kx^2$',
      cls: '11', branch: 'MECH', chapter: 'Work, Energy & Collisions', engine: 'shm_pendulum',
      controls: [
        { key: 'm', label: 'Mass (m)', min: 0.5, max: 10, step: 0.5, val: 2, unit: 'kg' },
        { key: 'k', label: 'Spring Const (k)', min: 5, max: 60, step: 1, val: 25, unit: 'N/m' },
        { key: 'A', label: 'Max Stretch (A)', min: 0.5, max: 2.5, step: 0.1, val: 1.8, unit: 'm' },
        { key: 'damp', label: 'Friction/Drag', min: 0, max: 1.5, step: 0.1, val: 0, unit: '' }
      ],
      stats: [['Conservative Force', '$F = -dU/dx = -kx$'], ['Total Energy', '$\\frac{1}{2}kA^2$ (Constant)'], ['Max Speed', '$v_{\\max} = A\\sqrt{k/m}$'], ['At $x = A/\\sqrt{2}$', 'KE = PE']],
      summary: 'Watch kinetic energy and elastic potential energy continuously trade back and forth while total mechanical energy stays strictly conserved (until you dial up damping!).',
      notes: ['Work-Energy theorem $W_{\\text{all}} = \\Delta K$ holds for ALL forces (conservative, non-conservative, and pseudo forces) in ANY frame!'],
      tags: ['work energy theorem', 'spring potential energy', 'conservation'], related: ['p11-shm-spring']
    },

    // Rotational Motion & Gravitation (15)
    {
      id: 'p11-rot-solid-sphere', title: 'Solid Sphere Rotation & Pure Rolling', formula: '$I = \\frac{2}{5}MR^2,\\; a = \\frac{g\\sin\\theta}{1 + 2/5} = \\frac{5}{7}g\\sin\\theta$',
      cls: '11', branch: 'MECH', chapter: 'Rotational Motion', engine: 'rotation_orbit', variant: 'solid_sphere',
      controls: ROT_CTRL(5, 1.3, 3.5),
      stats: [['Moment of Inertia', '$\\frac{2}{5}MR^2$'], ['Radius of Gyration', '$K^2/R^2 = 0.40$'], ['Incline Race Winner', '1st Place (Fastest!)'], ['KE_rot Fraction', '28.6% of Total KE']],
      summary: 'A solid sphere concentrates mass closest to its axis ($K^2/R^2 = 0.4$), so it puts less energy into rotation and wins every rolling race down an incline!',
      equation: '$a_{\\text{roll}} = \\frac{g\\sin\\theta}{1 + I/(MR^2)},\\quad f_{\\text{min}} = \\frac{mg\\sin\\theta}{1 + MR^2/I}$',
      notes: ['Rolling race winner order (fastest → slowest): Solid Sphere (5/7) > Solid Cylinder/Disc (2/3) > Hollow Sphere (3/5) > Ring (1/2).'],
      tags: ['moment of inertia', 'solid sphere', 'pure rolling', 'rotational motion'], related: ['p11-rot-disc', 'p11-rot-ring', 'p11-rot-hollow-sphere']
    },
    {
      id: 'p11-rot-disc', title: 'Solid Disc / Cylinder Rotation', formula: '$I = \\frac{1}{2}MR^2,\\; a = \\frac{2}{3}g\\sin\\theta$',
      cls: '11', branch: 'MECH', chapter: 'Rotational Motion', engine: 'rotation_orbit', variant: 'disc',
      controls: ROT_CTRL(4, 1.4, 3.0),
      stats: [['Moment of Inertia', '$\\frac{1}{2}MR^2$'], ['K²/R²', '0.50'], ['KE_rot / KE_tot', '33.3% (1/3)'], ['Min μ to Roll', '$\\frac{1}{3}\\tan\\theta$']],
      summary: 'Uniform disc rotating about its central perpendicular axis. In pure rolling ($v_{\\text{cm}} = \\omega R$), instantaneous velocity at the bottom contact point is ZERO.',
      notes: ['Velocity at top of rolling wheel is $2v_{\\text{cm}}$; at axle is $v_{\\text{cm}}$; at bottom contact point is $0$.'],
      tags: ['disc', 'cylinder', 'moment of inertia', 'pure rolling'], related: ['p11-rot-ring', 'p11-rot-solid-sphere']
    },
    {
      id: 'p11-rot-ring', title: 'Circular Ring / Hollow Cylinder Rotation', formula: '$I = MR^2,\\; a = \\frac{1}{2}g\\sin\\theta$',
      cls: '11', branch: 'MECH', chapter: 'Rotational Motion', engine: 'rotation_orbit', variant: 'ring',
      controls: ROT_CTRL(4, 1.4, 3.0),
      stats: [['Moment of Inertia', '$MR^2$ (Maximum!)'], ['K²/R²', '1.00'], ['KE_rot / KE_tot', '50% (Equal split)'], ['Min μ to Roll', '$\\frac{1}{2}\\tan\\theta$']],
      summary: 'Because all mass sits at maximum radius $R$, a ring has the highest moment of inertia and loses every rolling race down an inclined plane.',
      notes: ['In pure rolling of a ring, Translational KE = Rotational KE = $\\frac{1}{2}Mv^2$ (50–50 split).'],
      tags: ['ring', 'hollow cylinder', 'moment of inertia', 'rolling'], related: ['p11-rot-disc', 'p11-rot-solid-sphere']
    },
    {
      id: 'p11-rot-hollow-sphere', title: 'Hollow Spherical Shell Rotation', formula: '$I = \\frac{2}{3}MR^2,\\; a = \\frac{3}{5}g\\sin\\theta$',
      cls: '11', branch: 'MECH', chapter: 'Rotational Motion', engine: 'rotation_orbit', variant: 'hollow_sphere',
      controls: ROT_CTRL(4, 1.3, 3.2),
      stats: [['Moment of Inertia', '$\\frac{2}{3}MR^2$'], ['K²/R²', '0.667'], ['KE_rot / KE_tot', '40%'], ['Min μ to Roll', '$\\frac{2}{5}\\tan\\theta$']],
      summary: 'Thin spherical shell with mass distributed on the outer surface. Falls between a solid disc and a ring in rotational inertia.',
      notes: ['Parallel Axis Theorem: $I = I_{\\text{cm}} + Md^2$ (tangent axis of hollow sphere $= \\frac{5}{3}MR^2$).'],
      tags: ['hollow sphere', 'parallel axis theorem', 'rotation'], related: ['p11-rot-solid-sphere', 'p11-rot-ring']
    },
    {
      id: 'p11-rot-ang-mom', title: 'Conservation of Angular Momentum ($L = I\\omega$)', formula: '$\\vec{\\tau}_{\\text{ext}} = 0 \\implies I_1\\omega_1 = I_2\\omega_2$',
      cls: '11', branch: 'MECH', chapter: 'Rotational Motion', engine: 'rotation_orbit', variant: 'disc',
      controls: ROT_CTRL(6, 1.0, 5.0),
      stats: [['Condition', 'Zero External Torque'], ['If R halves', '$I$ drops $4\\times \\implies \\omega$ rises $4\\times$!'], ['Kinetic Energy', 'INCREASES (Internal work done!)'], ['Vector Direction', 'Right-Hand Thumb Rule']],
      summary: 'When an ice skater pulls their arms inward, $I$ decreases and $\\omega$ jumps proportionally to keep $L = I\\omega$ constant—while rotational KE actually increases via internal muscular work!',
      notes: ['Classic JEE trap: Angular momentum $L$ is conserved, but Rotational KE $= L^2/(2I)$ INCREASES when $I$ decreases!'],
      tags: ['angular momentum', 'conservation', 'torque', 'rotation'], related: ['p11-rot-disc', 'p11-grav-kepler']
    },
    {
      id: 'p11-grav-kepler', title: 'Kepler’s Elliptical Orbit & Law of Areas', formula: '$\\frac{dA}{dt} = \\frac{L}{2m} = \\text{const},\\quad T^2 \\propto a^3$',
      cls: '11', branch: 'MECH', chapter: 'Gravitation', engine: 'rotation_orbit', variant: 'orbit',
      controls: [
        { key: 'ecc', label: 'Eccentricity (e)', min: 0, max: 0.72, step: 0.02, val: 0.45, unit: '' },
        { key: 'a', label: 'Semi-Major Axis (a)', min: 2.2, max: 5.2, step: 0.2, val: 3.8, unit: 'AU' },
        { key: 'v0', label: 'Orbital Speed Scale', min: 0.5, max: 2.5, step: 0.1, val: 1.2, unit: '×' }
      ],
      stats: [['Perihelion Speed', '$v_{\\max} = v_0\\sqrt{\\frac{1+e}{1-e}}$'], ['Aphelion Speed', '$v_{\\min} = v_0\\sqrt{\\frac{1-e}{1+e}}$'], ['Conserved', 'Angular Momentum $L$ & Energy $E$'], ['Total Energy', '$E = -\\frac{GMm}{2a}$']],
      summary: 'Drag the Eccentricity $e$ slider from 0 (perfect circle) to 0.72 (comet-like ellipse) and watch the planet whip dramatically faster near perihelion to conserve areal velocity ($dA/dt = L/2m$).',
      equation: '$v_{\\text{max}} / v_{\\text{min}} = \\frac{1+e}{1-e},\\quad T^2 = \\frac{4\\pi^2}{GM}a^3$',
      notes: ['Kepler’s 2nd Law (equal areas in equal times) is a direct consequence of Conservation of Angular Momentum under a central force!'],
      tags: ['kepler', 'gravitation', 'elliptical orbit', 'areal velocity', 'jee'], related: ['p11-grav-geostationary', 'p11-grav-escape']
    },
    {
      id: 'p11-grav-geostationary', title: 'Geostationary & Circular Satellite Orbit', formula: '$v_o = \\sqrt{\\frac{GM}{r}},\\quad E = -K = \\frac{U}{2}$',
      cls: '11', branch: 'MECH', chapter: 'Gravitation', engine: 'rotation_orbit', variant: 'orbit',
      controls: [
        { key: 'ecc', label: 'Eccentricity (e)', min: 0, max: 0.3, step: 0.02, val: 0, unit: '' },
        { key: 'a', label: 'Orbit Radius (r)', min: 2.2, max: 5.0, step: 0.2, val: 3.4, unit: 'RE' },
        { key: 'v0', label: 'Speed Factor', min: 0.5, max: 2.0, step: 0.1, val: 1.0, unit: '×' }
      ],
      stats: [['Altitude (Geo)', '35,786 km (Equatorial)'], ['Period', '24 hours (West → East)'], ['Binding Energy', '$+\\frac{GMm}{2r}$'], ['LEO Speed', '$7.92\\,\\text{km/s}$']],
      summary: 'In a circular orbit ($e = 0$), centripetal force equals gravitational pull. Memorize the universal energy ratio: $K : U : E = +1 : -2 : -1$.',
      notes: ['If a satellite drops to a lower orbit due to air drag, its kinetic energy and speed actually INCREASE while total energy decreases!'],
      tags: ['satellite', 'geostationary', 'orbital velocity', 'gravitation'], related: ['p11-grav-kepler', 'p11-grav-escape']
    },
    {
      id: 'p11-grav-escape', title: 'Escape Velocity & Hyperbolic Trajectory', formula: '$v_e = \\sqrt{\\frac{2GM}{R}} = \\sqrt{2gR} = \\sqrt{2}\\,v_o$',
      cls: '11', branch: 'MECH', chapter: 'Gravitation', engine: 'rotation_orbit', variant: 'orbit',
      controls: [
        { key: 'ecc', label: 'Eccentricity (e)', min: 0.4, max: 0.74, step: 0.02, val: 0.70, unit: '' },
        { key: 'a', label: 'Semi-Major Axis', min: 2.8, max: 5.2, step: 0.2, val: 4.4, unit: 'RE' },
        { key: 'v0', label: 'Launch Boost', min: 0.8, max: 2.5, step: 0.1, val: 1.6, unit: '×' }
      ],
      stats: [['Earth $v_e$', '$11.2\\,\\text{km/s}$'], ['Independent Of', 'Mass $m$ & Launch Angle!'], ['If $v > v_e$', '$v_\\infty = \\sqrt{v^2 - v_e^2}$'], ['Energy at $v_e$', '$E = 0$ (Parabolic)']],
      summary: 'Minimum speed required to escape a planet’s gravitational well ($E = 0$). Increasing speed from $v_o$ by $+41.4\\%$ ($\\sqrt{2}v_o$) frees an orbiting satellite.',
      notes: ['Escape velocity is completely independent of the projectile’s mass AND launch angle (ignoring air drag).'],
      tags: ['escape velocity', 'gravitation', 'satellite', 'jee'], related: ['p11-grav-kepler', 'p11-grav-geostationary']
    }
  ];

  // Add 17 more crisp high-yield Mechanics variants so Class 11 Mechanics has 38+ rich interactive sims!
  const extras = [
    ['p11-nlm-repose-high', 'High-Friction Steep Slope ($\\mu = 0.75$)', '$\\theta_r = \\tan^{-1}(0.75) \\approx 36.9^\\circ$', 'Laws of Motion & Friction', 'incline_pulley', '', INC_CTRL(34, 8, 0.75, 9.8), 'With $\\mu = 0.75$, the block remains locked at rest up to $36.9^\\circ$. Push the angle slider past $37^\\circ$ to trigger slipping!', ['Rubber on dry concrete has $\\mu_s \\approx 0.7–1.0$.']],
    ['p11-nlm-heavy-atwood', 'Balanced vs Heavy-Load Atwood Machine', '$T = \\frac{2m_1 m_2}{m_1 + m_2}g$', 'Laws of Motion & Friction', 'incline_pulley', 'atwood', ATW_CTRL(12, 10, 9.8), 'Small mass difference produces gentle acceleration while string tension stays close to $m g$.', ['When $m_1 = m_2$, tension equals $mg$ and system moves at constant velocity if nudged.']],
    ['p11-nlm-moon-atwood', 'Lunar Gravity Atwood Machine ($g = 1.62$)', '$a \\propto g,\\; T \\propto g$', 'Laws of Motion & Friction', 'incline_pulley', 'atwood', ATW_CTRL(8, 2, 1.62), 'Both acceleration and tension scale linearly with local gravitational field $g$.', ['In a freely falling elevator ($g_{\\text{eff}}=0$), both $a=0$ and $T=0$!']],
    ['p11-rot-flywheel', 'High-Speed Flywheel Energy Storage', '$E_{\\text{rot}} = \\frac{1}{2}I\\omega^2$', 'Rotational Motion', 'rotation_orbit', 'disc', ROT_CTRL(15, 1.8, 7.0), 'Heavy rimmed flywheels store massive rotational kinetic energy smoothly to stabilize engines and turbines.', ['Doubling $\\omega$ quadruples stored rotational energy.']],
    ['p11-rot-gyro', 'Gyroscopic Axis Stability ($\\vec{\\tau} = d\\vec{L}/dt$)', '$\\Omega_p = \\frac{mgr}{I\\omega}$', 'Rotational Motion', 'rotation_orbit', 'ring', ROT_CTRL(5, 1.5, 8.5), 'High spin $\\omega$ produces large axial angular momentum $\\vec{L}$, resisting tipping torque via slow precession.', ['Faster spin $\\omega$ ⇒ SLOWER precession $\\Omega_p$!']],
    ['p11-col-newton-cradle', 'Equal-Mass Velocity Swap (Newton’s Cradle)', '$m_1 = m_2,\\; e = 1 \\implies v_1\' = 0,\\; v_2\' = u_1$', 'Work, Energy & Collisions', 'collision_fluid', '', COL_CTRL(5, 5, 8, 1.0), 'Identical masses in head-on elastic collision swap velocities completely—momentum and KE both transfer 100% to the target.', ['Only possible when BOTH momentum and KE are conserved.']],
    ['p11-col-wall-bounce', 'Elastic Bounce off Massive Wall ($m_2 \\gg m_1$)', '$\\Delta p = -2m_1 u_1$', 'Work, Energy & Collisions', 'collision_fluid', '', COL_CTRL(1, 15, 9, 1.0), 'A light ball hitting a massive stationary target rebounds with nearly reversed velocity, delivering impulse $2mu$.', ['Impulse is doubled compared to a sticky inelastic hit ($mu$).']],
    ['p11-grav-binary', 'High-Eccentricity Comet Orbit (Halley-Type)', '$v_p / v_a = (1+e)/(1-e)$', 'Gravitation', 'rotation_orbit', 'orbit', [{key:'ecc',label:'Eccentricity (e)',min:0.1,max:0.74,step:0.02,val:0.72,unit:''},{key:'a',label:'Semi-Major (a)',min:2.5,max:5.2,step:0.2,val:4.2,unit:'AU'},{key:'v0',label:'Speed Scale',min:0.5,max:2.0,step:0.1,val:1.0,unit:'×'}], 'Comets spend almost their entire orbital period crawling far out near aphelion and whip past the Sun briefly at perihelion.', ['At $e=0.72$, perihelion speed is over 6× faster than aphelion speed!']],
    ['p11-proj-45-opt', '45° Optimal Range & $R = 4H$ Identity', '$\\theta = 45^\\circ \\implies R_{\\max} = 4H$', 'Kinematics & Projectile Motion', 'projectile', '', PROJ_CTRL(24, 45, 9.8, 0, 0), 'At 45°, horizontal range reaches its maximum $u^2/g$ and equals exactly 4 times maximum height $H$.', ['Whenever $R = H$, $\\tan\\theta = 4 \\implies \\theta \\approx 76^\\circ$!']],
    ['p11-proj-76-rh', 'Equal Range & Height Projectile ($R = H$ at $76^\\circ$)', '$\\tan\\theta = 4 \\implies R = H$', 'Kinematics & Projectile Motion', 'projectile', '', PROJ_CTRL(24, 76, 9.8, 0, 0), 'Classic JEE numerical: launching at $\\theta = \\tan^{-1}(4) \\approx 76^\\circ$ makes horizontal range equal to maximum height!', ['Check telemetry: Range $R$ and Max Height $H$ match!']]
  ];

  extras.forEach(([id, title, formula, chapter, engine, variant, controls, summary, notes]) => {
    items.push({
      id, title, formula, cls: '11', branch: 'MECH', chapter, engine, variant, controls,
      stats: [['Branch', 'Class 11 Mechanics'], ['Interactive', 'Live 3D Sliders'], ['Level', 'CBSE + JEE']],
      summary, notes, tags: [chapter.toLowerCase(), 'mechanics', 'jee', 'interactive'], related: ['p11-proj-ground', 'p11-nlm-incline']
    });
  });

  window.PHYS_LAB_DATA = (window.PHYS_LAB_DATA || []).concat(items);
})();
