/* Phys3D Lab v2 — 14 Real-Time 3D WebGL Physics Engines with Instant Live Calculation Solver & High-Realism Geometry */
(function (global) {
  'use strict';

  function wavelengthToHex(nm) {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
    else if (nm <= 780) { r = 1; }
    else { r = 0.85; g = 0.2; b = 0.2; }
    return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
  }

  class Phys3DEngine {
    constructor(containerEl, labelsEl, onTelemetry, onCalc) {
      this.container = containerEl;
      this.labelsEl = labelsEl;
      this.onTelemetry = onTelemetry || (() => {});
      this.onCalc = onCalc || (() => {});
      this.playing = true;
      this.timeScale = 1.0;
      this.showVectors = true;
      this.showTrails = true;
      this.showBallCallout = true;
      this.calloutEl = document.getElementById('ball-callout');
      this.calloutPos = null;
      this.autoRotate = false;
      this.darkMode = false;

      this.currentItem = null;
      this.params = {};
      this.simTime = 0;
      this.stepFn = null;
      this.labelAnchors = [];
      this.calloutPos = null;
      if (this.calloutEl) this.calloutEl.classList.add('hidden');

      this.spherical = { theta: 0.42, phi: 1.24, radius: 11.2 };
      this.target = new THREE.Vector3(0, 0.4, 0);
      this.isDragging = false;
      this.isPanning = false;
      this.lastPointer = { x: 0, y: 0 };

      this._initScene();
      this._bindControls();
      this._animate();
    }

    _initScene() {
      const w = this.container.clientWidth || 720;
      const h = this.container.clientHeight || 500;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 250);
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);

      this.scene.add(new THREE.AmbientLight(0xffffff, 0.72));
      const d1 = new THREE.DirectionalLight(0xffffff, 0.82);
      d1.position.set(10, 18, 12);
      this.scene.add(d1);
      const d2 = new THREE.DirectionalLight(0x93c5fd, 0.36);
      d2.position.set(-10, -6, -8);
      this.scene.add(d2);

      this.rootGroup = new THREE.Group();
      this.scene.add(this.rootGroup);
      this._updateCamera();

      const doResize = () => {
        const nw = this.container.clientWidth || 600;
        const nh = this.container.clientHeight || 300;
        this.camera.aspect = nw / nh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(nw, nh);
      };
      window.addEventListener('resize', doResize);
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(doResize);
        this._ro.observe(this.container);
      }
    }

    _bindControls() {
      const dom = this.renderer.domElement;
      dom.addEventListener('contextmenu', (e) => e.preventDefault());
      dom.addEventListener('pointerdown', (e) => {
        this.isDragging = true;
        this.isPanning = (e.button === 2 || e.shiftKey);
        this.lastPointer = { x: e.clientX, y: e.clientY };
        try { dom.setPointerCapture(e.pointerId); } catch (_) {}
      });
      dom.addEventListener('pointermove', (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        if (this.isPanning) {
          const s = this.spherical.radius * 0.0018;
          const r = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
          const u = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
          this.target.addScaledVector(r, -dx * s);
          this.target.addScaledVector(u, dy * s);
        } else {
          this.spherical.theta -= dx * 0.008;
          this.spherical.phi = Math.max(0.12, Math.min(Math.PI - 0.12, this.spherical.phi - dy * 0.008));
        }
        this._updateCamera();
      });
      const stop = () => { this.isDragging = false; this.isPanning = false; };
      dom.addEventListener('pointerup', stop);
      dom.addEventListener('pointercancel', stop);
      dom.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.spherical.radius = Math.max(3, Math.min(36, this.spherical.radius * (e.deltaY > 0 ? 1.09 : 0.92)));
        this._updateCamera();
      }, { passive: false });

      // Mobile two-finger pinch-to-zoom
      let pinchDist = 0;
      dom.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          this.isDragging = false;
          pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        }
      }, { passive: true });
      dom.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && pinchDist > 0) {
          e.preventDefault();
          const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          const scale = pinchDist / Math.max(10, d);
          pinchDist = d;
          this.spherical.radius = Math.max(3, Math.min(36, this.spherical.radius * scale));
          this._updateCamera();
        }
      }, { passive: false });
    }

    _updateCamera() {
      const { theta, phi, radius } = this.spherical;
      this.camera.position.set(
        this.target.x + radius * Math.sin(phi) * Math.sin(theta),
        this.target.y + radius * Math.cos(phi),
        this.target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      this.camera.lookAt(this.target);
    }

    resetCamera(radius = 11.2, theta = 0.42, phi = 1.24, ty = 0.4) {
      this.spherical = { theta, phi, radius };
      this.target.set(0, ty, 0);
      this._updateCamera();
    }

    setTheme(isDark) {
      this.darkMode = isDark;
      if (this.currentItem) this.rebuild(true, true);
    }

    clearScene(preserveTime = false) {
      while (this.rootGroup.children.length > 0) {
        const o = this.rootGroup.children[0];
        this.rootGroup.remove(o);
        if (o.traverse) {
          o.traverse((c) => {
            if (c.geometry) c.geometry.dispose();
            if (c.material) {
              if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
              else c.material.dispose();
            }
          });
        }
      }
      this.labelsEl.innerHTML = '';
      this.labelAnchors = [];
      this.stepFn = null;
      if (!preserveTime) this.simTime = 0;
    }

    _addLabel(text, x, y, z) {
      const div = document.createElement('div');
      div.className = 'atom-label';
      div.textContent = text;
      this.labelsEl.appendChild(div);
      const anchor = { el: div, pos: new THREE.Vector3(x, y, z) };
      this.labelAnchors.push(anchor);
      return anchor;
    }

    _setCallout(x, y, z, title, rows) {
      if (!this.calloutEl) return;
      if (!this.showBallCallout) { this.calloutEl.classList.add('hidden'); return; }
      this.calloutPos = new THREE.Vector3(x, y, z);
      this.calloutEl.classList.remove('hidden');
      this.calloutEl.innerHTML = `<div class="bc-title">${title}</div>` + rows.map(([k, v]) => `<div class="bc-row"><span class="bc-k">${k}</span><span class="bc-v">${v}</span></div>`).join('');
    }

    _addGrid(y = -1.8, size = 16) {
      const c1 = 0x334155;
      const c2 = 0x1e293b;
      const g = new THREE.GridHelper(size, 16, c1, c2);
      g.position.y = y;
      this.rootGroup.add(g);
    }

    loadSim(item, params) {
      this.currentItem = item;
      this.params = Object.assign({}, params);
      this.rebuild(false, false);
    }

    updateParams(newParams) {
      Object.assign(this.params, newParams);
      // Preserve simTime while dragging sliders so animation stays fluid & calculations update instantaneously!
      this.rebuild(true, true);
    }

    rebuild(keepCamera = false, preserveTime = false) {
      if (!this.currentItem) return;
      this.clearScene(preserveTime);
      const eng = this.currentItem.engine || 'projectile';
      const p = this.params;
      const sub = this.currentItem.variant || '';

      if (eng === 'projectile') this._buildProjectile(p, sub);
      else if (eng === 'incline_pulley') this._buildInclinePulley(p, sub);
      else if (eng === 'shm_pendulum') this._buildShmPendulum(p, sub);
      else if (eng === 'rotation_orbit') this._buildRotationOrbit(p, sub);
      else if (eng === 'collision_fluid') this._buildCollisionFluid(p, sub);
      else if (eng === 'wave_sound') this._buildWaveSound(p, sub);
      else if (eng === 'thermo_ktg') this._buildThermoKtg(p, sub);
      else if (eng === 'electrostatics') this._buildElectrostatics(p, sub);
      else if (eng === 'lorentz_mag') this._buildLorentzMag(p, sub);
      else if (eng === 'emi_ac') this._buildEmiAc(p, sub);
      else if (eng === 'ray_optics') this._buildRayOptics(p, sub);
      else if (eng === 'wave_optics') this._buildWaveOptics(p, sub);
      else if (eng === 'modern_quantum') this._buildModernQuantum(p, sub);
      else if (eng === 'semiconductor') this._buildSemiconductor(p, sub);

      if (!keepCamera) {
        const cam = this.currentItem.cam || [11.2, 0.38, 1.24, 0.4];
        this.resetCamera(cam[0], cam[1], cam[2], cam[3]);
      }
      // Immediately evaluate one step so telemetry + 3D positions update EVEN WHEN PAUSED!
      if (this.stepFn) this.stepFn(this.simTime, 0);
    }

    /* 1. PROJECTILE & KINEMATICS */
    _buildProjectile(p, sub) {
      this._addGrid(-1.8, 16);
      const v0 = p.v0 ?? 20, deg = p.angle ?? 45, ang = (deg * Math.PI) / 180;
      const g = p.g ?? 9.8, h0 = p.h0 ?? 0, drag = p.drag ?? 0;
      const incDeg = sub === 'incline' ? (p.inc ?? 20) : 0;
      const incAng = (incDeg * Math.PI) / 180;

      // Realistic cannon barrel tilted to exact angle θ
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 1.1, 16),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 })
      );
      barrel.rotation.z = ang - Math.PI / 2;
      barrel.position.set(-4.8 + Math.cos(ang) * 0.45, -1.8 + h0 * 0.22 + Math.sin(ang) * 0.45, 0);
      this.rootGroup.add(barrel);

      if (h0 > 0) {
        const cliff = new THREE.Mesh(new THREE.BoxGeometry(2.2, h0 * 0.22, 2.2), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 }));
        cliff.position.set(-5.2, -1.8 + h0 * 0.11, 0);
        this.rootGroup.add(cliff);
      }
      if (incAng > 0) {
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(11, 0.18, 2.2), new THREE.MeshStandardMaterial({ color: 0x475569 }));
        ramp.position.set(0.3, -1.7 + Math.sin(incAng) * 5.2, 0);
        ramp.rotation.z = incAng;
        this.rootGroup.add(ramp);
      }

      const pts = [];
      let x = 0, y = h0, vx = v0 * Math.cos(ang), vy = v0 * Math.sin(ang);
      const dtStep = 0.015;
      let tTotal = 0, maxH = h0, apexX = 0;
      for (let i = 0; i < 650; i++) {
        pts.push({ t: tTotal, x, y, vx, vy });
        const speed = Math.hypot(vx, vy);
        vx += (-drag * speed * vx * 0.02) * dtStep;
        vy += (-g - drag * speed * vy * 0.02) * dtStep;
        x += vx * dtStep; y += vy * dtStep; tTotal += dtStep;
        if (y > maxH) { maxH = y; apexX = x; }
        const groundY = Math.tan(incAng) * x;
        if (y <= groundY && tTotal > 0.04) { pts.push({ t: tTotal, x, y: groundY, vx, vy }); break; }
      }
      const range = pts[pts.length - 1].x;
      const scale = 9.4 / Math.max(16, range, maxH * 1.45);

      if (this.showTrails) {
        const linePts = pts.map((pt) => new THREE.Vector3(-4.8 + pt.x * scale, -1.8 + pt.y * scale, 0));
        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePts), new THREE.LineBasicMaterial({ color: 0x2563eb })));
      }
      // Landing target ring at exact Range R
      const targetRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.38, 24), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide }));
      targetRing.rotation.x = -Math.PI / 2;
      targetRing.position.set(-4.8 + range * scale, -1.78 + Math.tan(incAng) * range * scale, 0);
      this.rootGroup.add(targetRing);

      // Apex height dashed vertical marker
      if (maxH > 0.5) {
        this.rootGroup.add(new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4.8 + apexX * scale, -1.8, 0), new THREE.Vector3(-4.8 + apexX * scale, -1.8 + maxH * scale, 0)]),
          new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.5 })
        ));
      }

      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 18), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.2 }));
      this.rootGroup.add(ball);
      const vArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.5, 0x10b981, 0.28, 0.18);
      const gArrow = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.05, 0xf59e0b, 0.26, 0.16);
      this.rootGroup.add(vArrow, gArrow);

      // Live substituted calculation lines
      const idealR = (v0 * v0 * Math.sin(2 * ang)) / g;
      const idealH = h0 + (v0 * v0 * Math.sin(ang) * Math.sin(ang)) / (2 * g);
      this.onCalc([
        [`$u_x = ${v0}\\cos ${deg}^\\circ$`, `${(v0 * Math.cos(ang)).toFixed(2)} m/s`],
        [`$u_y = ${v0}\\sin ${deg}^\\circ$`, `${(v0 * Math.sin(ang)).toFixed(2)} m/s`],
        [drag > 0 ? `$R\\;(\\text{drag}=${drag})$` : `$R = \\frac{${v0}^2\\sin ${2*deg}^\\circ}{${g}}$`, `${(drag > 0 || h0 > 0 || incAng > 0 ? range : idealR).toFixed(2)} m`],
        [`$H = \\frac{${v0}^2\\sin^2 ${deg}^\\circ}{2(${g})}$`, `${(drag > 0 ? maxH : idealH).toFixed(2)} m`],
        [`$T = \\frac{2(${v0})\\sin ${deg}^\\circ}{${g}}$`, `${tTotal.toFixed(2)} s`]
      ]);

      this.stepFn = (t) => {
        const cyc = (t % (tTotal + 0.5));
        const idx = Math.min(pts.length - 1, Math.floor((Math.min(cyc, tTotal) / Math.max(0.01, tTotal)) * (pts.length - 1)));
        const cur = pts[idx];
        const bx = -4.8 + cur.x * scale, by = -1.8 + cur.y * scale;
        ball.position.set(bx, by, 0);
        this._setCallout(bx, by + 0.35, 0, 'Projectile Live', [['x, y', `${cur.x.toFixed(1)}, ${cur.y.toFixed(1)} m`], ['vₓ, vᵧ', `${cur.vx.toFixed(1)}, ${cur.vy.toFixed(1)}`], ['|v|', `${Math.hypot(cur.vx, cur.vy).toFixed(1)} m/s`]]);
        vArrow.visible = gArrow.visible = this.showVectors;
        if (this.showVectors) {
          vArrow.position.set(bx, by, 0);
          const vVec = new THREE.Vector3(cur.vx, cur.vy, 0);
          if (vVec.length() > 0.05) vArrow.setDirection(vVec.clone().normalize());
          vArrow.setLength(Math.max(0.35, vVec.length() * 0.075), 0.26, 0.16);
          gArrow.position.set(bx, by, 0);
        }
        this.onTelemetry([
          ['Range R', `${range.toFixed(2)} m`],
          ['Max Height H', `${maxH.toFixed(2)} m`],
          ['Flight Time T', `${tTotal.toFixed(2)} s`],
          ['Live Speed |v|', `${Math.hypot(cur.vx, cur.vy).toFixed(1)} m/s`]
        ]);
      };
    }

    /* 2. INCLINED PLANE & ATWOOD */
    _buildInclinePulley(p, sub) {
      this._addGrid(-2.0, 14);
      const m1 = p.m1 ?? 5, m2 = p.m2 ?? 3, mu = p.mu ?? 0.2, g = p.g ?? 9.8;
      const deg = p.angle ?? 30, theta = (deg * Math.PI) / 180;

      if (sub === 'atwood') {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.26, 32), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6 }));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(0, 2.3, 0);
        this.rootGroup.add(wheel);
        const s1Size = 0.62 + m1 * 0.025, s2Size = 0.62 + m2 * 0.025;
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(s1Size, s1Size, s1Size), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(s2Size, s2Size, s2Size), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
        this.rootGroup.add(b1, b2);
        const s1 = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x94a3b8 }));
        const s2 = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x94a3b8 }));
        this.rootGroup.add(s1, s2);
        const acc = ((m1 - m2) / (m1 + m2)) * g;
        const T = (2 * m1 * m2 * g) / (m1 + m2);
        const l1 = this._addLabel(`m₁ = ${m1} kg`, -0.68, 0, 0);
        const l2 = this._addLabel(`m₂ = ${m2} kg`, 0.68, 0, 0);

        this.onCalc([
          [`a = (${m1}−${m2})/(${m1}+${m2})×${g}`, `${Math.abs(acc).toFixed(2)} m/s²`],
          [`T = 2(${m1})(${m2})(${g})/${m1+m2}`, `${T.toFixed(2)} N`],
          [`Clamp Force = 2T`, `${(2 * T).toFixed(2)} N`],
          [`Direction`, m1 > m2 ? 'm₁ descends' : (m2 > m1 ? 'm₂ descends' : 'Balanced')]
        ]);
        this.stepFn = (t) => {
          const disp = Math.abs(acc) < 0.01 ? 0 : Math.sin(t * Math.min(3.5, Math.abs(acc) * 0.35 + 0.5)) * (acc > 0 ? -1.15 : 1.15);
          const y1 = 0.2 + disp, y2 = 0.2 - disp;
          b1.position.set(-0.68, y1, 0); b2.position.set(0.68, y2, 0);
          wheel.rotation.y = disp * 1.5;
          l1.pos.set(-1.55, y1, 0); l2.pos.set(1.55, y2, 0);
          s1.geometry.setFromPoints([new THREE.Vector3(-0.68, 2.3, 0), new THREE.Vector3(-0.68, y1, 0)]);
          s2.geometry.setFromPoints([new THREE.Vector3(0.68, 2.3, 0), new THREE.Vector3(0.68, y2, 0)]);
          this.onTelemetry([['Accel a', `${Math.abs(acc).toFixed(2)} m/s²`], ['Tension T', `${T.toFixed(1)} N`], ['Clamp 2T', `${(2*T).toFixed(1)} N`], ['Net F', `${Math.abs((m1-m2)*g).toFixed(1)} N`]]);
        };
        return;
      }

      // Real 3D Right-Triangle Wedge sitting flush on the floor!
      const baseLen = 6.2;
      const height = Math.min(4.2, baseLen * Math.tan(theta));
      const shape = new THREE.Shape();
      shape.moveTo(-baseLen / 2, -2.0);
      shape.lineTo(baseLen / 2, -2.0);
      shape.lineTo(-baseLen / 2, -2.0 + height);
      shape.closePath();
      const wedgeGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: false });
      wedgeGeo.translate(0, 0, -1.1);
      this.rootGroup.add(new THREE.Mesh(wedgeGeo, new THREE.MeshStandardMaterial({ color: this.darkMode ? 0x334155 : 0x64748b, roughness: 0.65 })));

      const fDrive = m1 * g * Math.sin(theta);
      const N = m1 * g * Math.cos(theta);
      const fMax = mu * N;
      const slides = fDrive > fMax + 1e-4;
      const fActual = slides ? fMax : fDrive;
      const acc = slides ? (fDrive - fMax) / m1 : 0;
      const thetaRep = (Math.atan(mu) * 180) / Math.PI;

      const bSize = 0.72 + m1 * 0.02;
      const block = new THREE.Mesh(new THREE.BoxGeometry(bSize, bSize * 0.72, bSize), new THREE.MeshStandardMaterial({ color: slides ? 0xef4444 : 0x10b981, roughness: 0.3 }));
      this.rootGroup.add(block);

      const nArrow = new THREE.ArrowHelper(new THREE.Vector3(Math.sin(theta), Math.cos(theta), 0), new THREE.Vector3(), Math.min(2.2, N / 25 + 0.5), 0x10b981, 0.28, 0.18);
      const fArrow = new THREE.ArrowHelper(new THREE.Vector3(-Math.cos(theta), Math.sin(theta), 0), new THREE.Vector3(), Math.min(2.0, fActual / 20 + 0.35), 0xef4444, 0.26, 0.16);
      const mgArrow = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), Math.min(2.2, (m1 * g) / 25 + 0.5), 0xf59e0b, 0.28, 0.18);
      this.rootGroup.add(nArrow, fArrow, mgArrow);

      this.onCalc([
        [`mg·sin(${deg}°)`, `${fDrive.toFixed(2)} N`],
        [`Normal N = mg·cos(${deg}°)`, `${N.toFixed(2)} N`],
        [`f_max = μN (${mu}×${N.toFixed(1)})`, `${fMax.toFixed(2)} N`],
        [`Angle of Repose θᵣ`, `${thetaRep.toFixed(1)}°`],
        [slides ? `a = (mg·sinθ − f)/m` : `Static (θ ≤ θᵣ)`, slides ? `${acc.toFixed(2)} m/s²` : '0.00 m/s²']
      ]);

      const hyp = Math.hypot(baseLen, height);
      this.stepFn = (t) => {
        const sDist = slides ? ((0.5 * acc * (t % 3.0) * (t % 3.0)) % (hyp - 1.2)) : hyp * 0.35;
        const bx = -baseLen / 2 + sDist * Math.cos(theta) + (bSize * 0.38) * Math.sin(theta);
        const by = -2.0 + height - sDist * Math.sin(theta) + (bSize * 0.38) * Math.cos(theta);
        block.position.set(bx, by, 0);
        block.rotation.z = -theta;
        this._setCallout(bx, by + 0.55, 0, slides ? 'Sliding Block' : 'Static Block', [['a', `${acc.toFixed(2)} m/s²`], ['N', `${N.toFixed(1)} N`], ['f', `${fActual.toFixed(1)} N`]]);
        nArrow.visible = fArrow.visible = mgArrow.visible = this.showVectors;
        if (this.showVectors) { nArrow.position.set(bx, by, 0); fArrow.position.set(bx, by, 0); mgArrow.position.set(bx, by, 0); }
        this.onTelemetry([
          ['Status', slides ? 'SLIDING' : 'STATIC'],
          ['Accel a', `${acc.toFixed(2)} m/s²`],
          ['Normal N', `${N.toFixed(1)} N`],
          ['Friction f', `${fActual.toFixed(1)} N`]
        ]);
      };
    }

    /* 3. SHM & PENDULUM */
    _buildShmPendulum(p, sub) {
      this._addGrid(-2.2, 12);
      const m = p.m ?? 2, k = p.k ?? 20, A = p.A ?? 1.8, damp = p.damp ?? 0;
      const L = p.L ?? 2.8, g = p.g ?? 9.8, deg = p.angle ?? 30;

      if (sub === 'pendulum' || sub === 'conical') {
        const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0x64748b }));
        pivot.position.set(0, 2.6, 0); this.rootGroup.add(pivot);
        const bob = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 18), new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.3, roughness: 0.25 }));
        const rod = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x94a3b8 }));
        this.rootGroup.add(bob, rod);
        const thetaMax = (deg * Math.PI) / 180;
        const omega = sub === 'conical' ? Math.sqrt(g / (L * Math.cos(thetaMax))) : Math.sqrt(g / L);
        const T = (2 * Math.PI) / omega;

        this.onCalc([
          [sub === 'conical' ? `h = L·cos(${deg}°)` : `L = ${L} m, g = ${g}`, sub === 'conical' ? `${(L * Math.cos(thetaMax)).toFixed(2)} m` : `ω = ${omega.toFixed(2)} rad/s`],
          [`T = 2π√(L_eff/g)`, `${T.toFixed(3)} s`],
          [`Frequency f = 1/T`, `${(1 / T).toFixed(2)} Hz`]
        ]);
        this.stepFn = (t) => {
          let bx, by, bz = 0;
          if (sub === 'conical') {
            const r = L * Math.sin(thetaMax);
            bx = r * Math.cos(omega * t); bz = r * Math.sin(omega * t); by = 2.6 - L * Math.cos(thetaMax);
          } else {
            const th = thetaMax * Math.exp(-damp * t * 0.2) * Math.cos(omega * t);
            bx = L * Math.sin(th); by = 2.6 - L * Math.cos(th);
          }
          bob.position.set(bx, by, bz);
          this._setCallout(bx, by + 0.4, bz, 'Pendulum Bob', [['T', `${T.toFixed(2)} s`], ['ω', `${omega.toFixed(2)} rad/s`]]);
          rod.geometry.setFromPoints([new THREE.Vector3(0, 2.6, 0), new THREE.Vector3(bx, by, bz)]);
          this.onTelemetry([['Period T', `${T.toFixed(2)} s`], ['Freq f', `${(1/T).toFixed(2)} Hz`], ['ω', `${omega.toFixed(2)} rad/s`], ['Length L', `${L.toFixed(1)} m`]]);
        };
        return;
      }

      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 2.4), new THREE.MeshStandardMaterial({ color: 0x475569 }));
      wall.position.set(-4.2, 0, 0);
      const mass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.25 }));
      const springLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf59e0b }));
      const vArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0x10b981, 0.25, 0.16);
      this.rootGroup.add(wall, mass, springLine, vArrow);

      const omega = Math.sqrt(k / m), T = (2 * Math.PI) / omega, E0 = 0.5 * k * A * A;
      this.onCalc([
        [`ω = √(k/m) = √(${k}/${m})`, `${omega.toFixed(2)} rad/s`],
        [`T = 2π/ω`, `${T.toFixed(3)} s`],
        [`v_max = ωA`, `${(omega * A).toFixed(2)} m/s`],
        [`Total E = ½kA²`, `${E0.toFixed(2)} J`]
      ]);
      this.stepFn = (t) => {
        const env = Math.exp(-damp * t * 0.25);
        const x = A * env * Math.cos(omega * t);
        const v = -A * omega * env * Math.sin(omega * t);
        const mx = 0.2 + x;
        mass.position.set(mx, 0, 0);
        this._setCallout(mx, 0.8, 0, 'SHM Mass', [['x(t)', `${x.toFixed(2)} m`], ['v(t)', `${v.toFixed(2)} m/s`], ['KE/PE', `${(0.5*m*v*v).toFixed(0)}/${(0.5*k*x*x).toFixed(0)} J`]]);
        const pts = [];
        for (let i = 0; i <= 120; i++) {
          const u = i / 120, ang = u * 12 * Math.PI * 2;
          pts.push(new THREE.Vector3(-4.05 + (mx - 0.5 + 4.05) * u, 0.34 * Math.sin(ang), 0.34 * Math.cos(ang)));
        }
        springLine.geometry.setFromPoints(pts);
        vArrow.visible = this.showVectors && Math.abs(v) > 0.1;
        if (vArrow.visible) {
          vArrow.position.set(mx, 0.85, 0);
          vArrow.setDirection(new THREE.Vector3(v >= 0 ? 1 : -1, 0, 0));
          vArrow.setLength(Math.min(2.2, Math.abs(v) * 0.22 + 0.3), 0.24, 0.15);
        }
        const ke = 0.5 * m * v * v, pe = 0.5 * k * x * x;
        this.onTelemetry([['Period T', `${T.toFixed(2)} s`], ['x(t)', `${x.toFixed(2)} m`], ['KE', `${ke.toFixed(1)} J`], ['PE', `${pe.toFixed(1)} J`]]);
      };
    }

    /* 4. ROTATION & KEPLER ORBITS */
    _buildRotationOrbit(p, sub) {
      if (sub === 'orbit' || sub === 'grav_well') {
        this.rootGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 22), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45 })));
        const e = Math.min(0.75, Math.max(0, p.ecc ?? 0.4));
        const a = p.a ?? 3.8, b = a * Math.sqrt(1 - e * e), c = a * e;
        if (this.showTrails) {
          const pts = [];
          for (let i = 0; i <= 120; i++) { const ang = (i / 120) * Math.PI * 2; pts.push(new THREE.Vector3(a * Math.cos(ang) - c, 0, b * Math.sin(ang))); }
          this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));
        }
        const planet = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 16), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
        const radLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x10b981 }));
        this.rootGroup.add(planet, radLine);
        const vpRatio = Math.sqrt((1 + e) / Math.max(0.05, 1 - e));
        this.onCalc([
          [`r_peri = a(1−e)`, `${(a * (1 - e)).toFixed(2)} AU`],
          [`r_aph = a(1+e)`, `${(a * (1 + e)).toFixed(2)} AU`],
          [`v_max / v_min`, `${vpRatio.toFixed(2)}×`],
          [`Period T = a^(3/2)`, `${Math.pow(a, 1.5).toFixed(2)} yr`]
        ]);
        let E = 0;
        const speedMul = p.v0 ?? 1.2;
        this.stepFn = (_t, dt) => {
          const r = a * (1 - e * Math.cos(E));
          E += (dt * speedMul * 2.2) / Math.max(0.4, r / a);
          const px = a * Math.cos(E) - c, pz = b * Math.sin(E);
          planet.position.set(px, 0, pz);
          this._setCallout(px, 0.45, pz, 'Orbiting Body', [['r', `${Math.hypot(px,pz).toFixed(2)} AU`], ['v', `${(Math.sqrt(Math.max(0.1,(2/Math.hypot(px,pz)-1/a)))*10).toFixed(1)} km/s`]]);
          radLine.visible = this.showVectors;
          radLine.geometry.setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(px, 0, pz)]);
          const rNow = Math.hypot(px, pz);
          const vVis = Math.sqrt(Math.max(0.1, (2 / rNow - 1 / a))) * 10;
          this.onTelemetry([['Eccentricity e', e.toFixed(2)], ['Radius r', `${rNow.toFixed(2)} AU`], ['Speed v', `${vVis.toFixed(1)} km/s`], ['Period T', `${Math.pow(a, 1.5).toFixed(2)} yr`]]);
        };
        return;
      }

      this._addGrid(-1.6, 14);
      const R = p.R ?? 1.2, m = p.m ?? 4, omega = p.omega ?? 3.0;
      const sf = sub === 'ring' ? 1.0 : (sub === 'disc' ? 0.5 : (sub === 'hollow_sphere' ? 0.667 : 0.4));
      const I = sf * m * R * R, L = I * omega, keRot = 0.5 * I * omega * omega, keTrans = 0.5 * m * (omega * R) * (omega * R);
      const geo = sub === 'ring' ? new THREE.TorusGeometry(R, 0.16, 16, 40) : sub === 'disc' ? new THREE.CylinderGeometry(R, R, 0.35, 36) : new THREE.SphereGeometry(R, 28, 22);
      const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2563eb, wireframe: sub === 'hollow_sphere', roughness: 0.35, metalness: 0.25 }));
      if (sub === 'disc') body.rotation.x = Math.PI / 2;
      body.add(new THREE.Mesh(new THREE.BoxGeometry(R * 1.9, 0.12, 0.55), new THREE.MeshStandardMaterial({ color: 0xf59e0b })));
      const LArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 2.4, 0x10b981, 0.32, 0.2);
      this.rootGroup.add(body, LArrow);

      this.onCalc([
        [`I = ${sf.toFixed(2)}·M·R²`, `${I.toFixed(2)} kg·m²`],
        [`L = I·ω`, `${L.toFixed(2)} J·s`],
        [`KE_rot = ½Iω²`, `${keRot.toFixed(2)} J`],
        [`a_roll = g·sinθ/(1+K²/R²)`, `${(1 / (1 + sf)).toFixed(2)}·g·sinθ`]
      ]);
      this.stepFn = (t) => {
        if (sub === 'disc') body.rotation.y = -omega * t; else body.rotation.z = -omega * t;
        LArrow.visible = this.showVectors;
        this.onTelemetry([['Moment I', `${I.toFixed(2)} kg·m²`], ['Ang Mom L', `${L.toFixed(2)} J·s`], ['KE_rot %', `${((keRot/(keRot+keTrans))*100).toFixed(0)}%`], ['v_cm = ωR', `${(omega*R).toFixed(1)} m/s`]]);
      };
    }

    /* 5. COLLISIONS */
    _buildCollisionFluid(p) {
      this._addGrid(-1.6, 14);
      const m1 = p.m1 ?? 4, m2 = p.m2 ?? 2, v1 = p.v1 ?? 6, e = p.e ?? 1.0;
      const r1 = 0.35 + m1 * 0.035, r2 = 0.35 + m2 * 0.035;
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(r1, 24, 18), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(r2, 24, 18), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      this.rootGroup.add(b1, b2);
      const v1f = ((m1 - e * m2) * v1) / (m1 + m2);
      const v2f = ((1 + e) * m1 * v1) / (m1 + m2);
      const keInit = 0.5 * m1 * v1 * v1, keFin = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
      const tHit = 3.2 / Math.max(0.5, v1);

      this.onCalc([
        [`p_initial = m₁u₁`, `${(m1 * v1).toFixed(2)} kg·m/s`],
        [`v₁′ = (m₁−em₂)u₁/(m₁+m₂)`, `${v1f.toFixed(2)} m/s`],
        [`v₂′ = (1+e)m₁u₁/(m₁+m₂)`, `${v2f.toFixed(2)} m/s`],
        [`ΔKE Lost`, `${(keInit - keFin).toFixed(2)} J (${((1 - keFin / Math.max(0.01, keInit)) * 100).toFixed(0)}%)`]
      ]);
      this.stepFn = (t) => {
        const cyc = t % (tHit + 2.2);
        const x1 = cyc < tHit ? -3.8 + v1 * cyc * 0.85 : -3.8 + v1 * tHit * 0.85 + v1f * (cyc - tHit) * 0.85;
        const x2 = cyc < tHit ? 0.2 : 0.2 + v2f * (cyc - tHit) * 0.85;
        b1.position.set(x1, -1.6 + r1, 0); b2.position.set(x2, -1.6 + r2, 0);
        this.onTelemetry([['Restitution e', e.toFixed(2)], ['v₁′', `${v1f.toFixed(2)} m/s`], ['v₂′', `${v2f.toFixed(2)} m/s`], ['KE Kept', `${((keFin/Math.max(0.01,keInit))*100).toFixed(0)}%`]]);
      };
    }

    /* 6. WAVES & SOUND */
    _buildWaveSound(p, sub) {
      const f = p.f ?? 2.0, A = p.A ?? 1.1, n = Math.round(p.n ?? 3), vs = p.vs ?? 0.4;
      const beads = [];
      for (let i = 0; i < 110; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: i % 10 === 0 ? 0xef4444 : 0x2563eb }));
        this.rootGroup.add(m); beads.push(m);
      }
      const w = 2 * Math.PI * f;
      this.onCalc([
        [`ω = 2πf`, `${w.toFixed(2)} rad/s`],
        [`v_particle,max = ωA`, `${(w * A).toFixed(2)} m/s`],
        [sub === 'standing' ? `Nodes / Antinodes` : `Wavelength λ`, sub === 'standing' ? `${n + 1} / ${n}` : `${(3.0 / Math.max(0.1, f)).toFixed(2)} m`]
      ]);
      this.stepFn = (t) => {
        for (let i = 0; i < beads.length; i++) {
          const u = i / (beads.length - 1), x = (u - 0.5) * 9.2;
          let y = 0;
          if (sub === 'standing') y = A * Math.sin(n * Math.PI * u) * Math.cos(w * t);
          else if (sub === 'beats') y = A * 0.65 * (Math.sin(2 * Math.PI * (u * 5 - f * t)) + Math.sin(2 * Math.PI * (u * 5.4 - (f + 0.4) * t)));
          else { const dopp = sub === 'doppler' ? (x > 0 ? 1 + vs : 1 - vs * 0.7) : 1; y = A * Math.sin(2 * Math.PI * (u * 3.5 * dopp - f * t)); }
          beads[i].position.set(x, y, 0);
        }
        this.onTelemetry([['Freq f', `${f.toFixed(1)} Hz`], ['Amp A', `${A.toFixed(2)} m`], ['v_p,max', `${(w*A).toFixed(1)} m/s`], [sub==='standing'?'Harmonic':'Period T', sub==='standing'?`n = ${n}`:`${(1/f).toFixed(2)} s`]]);
      };
    }

    /* 7. THERMODYNAMICS & KTG */
    _buildThermoKtg(p) {
      const T = p.T ?? 350, V = p.V ?? 3.0, dof = p.dof ?? 3;
      const hBox = Math.max(1.4, Math.min(4.2, V));
      this.rootGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, hBox, 3.2)), new THREE.LineBasicMaterial({ color: 0x64748b })));
      const piston = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.18, 3.16), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 }));
      piston.position.y = hBox / 2; this.rootGroup.add(piston);
      const gas = [];
      for (let i = 0; i < 36; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
        m.position.set((Math.random()-0.5)*2.8, (Math.random()-0.5)*(hBox-0.4), (Math.random()-0.5)*2.8);
        this.rootGroup.add(m);
        gas.push({ m, vx: (Math.random()-0.5)*3, vy: (Math.random()-0.5)*3, vz: (Math.random()-0.5)*3 });
      }
      const P_kPa = (8.314 * T) / V / 1000;
      const U_kJ = (dof / 2) * 8.314 * T / 1000;
      const gamma = 1 + 2 / dof;
      const spd = Math.sqrt(T / 300);
      this.onCalc([
        [`P = RT/V (1 mol)`, `${P_kPa.toFixed(2)} kPa`],
        [`U = (f/2)RT (f=${dof})`, `${U_kJ.toFixed(2)} kJ/mol`],
        [`γ = 1 + 2/f`, `${gamma.toFixed(3)}`],
        [`v_rms / v_300K`, `${spd.toFixed(2)}×`]
      ]);
      this.stepFn = (_t, dt) => {
        const hy = hBox / 2 - 0.2;
        gas.forEach((g) => {
          g.m.position.x += g.vx * dt * spd; g.m.position.y += g.vy * dt * spd; g.m.position.z += g.vz * dt * spd;
          if (Math.abs(g.m.position.x) > 1.42) g.vx *= -1;
          if (Math.abs(g.m.position.y) > hy) g.vy *= -1;
          if (Math.abs(g.m.position.z) > 1.42) g.vz *= -1;
        });
        this.onTelemetry([['Pressure P', `${P_kPa.toFixed(2)} kPa`], ['Internal U', `${U_kJ.toFixed(2)} kJ`], ['γ = Cp/Cv', gamma.toFixed(2)], ['Temp T', `${T} K`]]);
      };
    }

    /* 8. ELECTROSTATICS & CAPACITORS */
    _buildElectrostatics(p, sub) {
      if (sub === 'capacitor') {
        const d = p.d ?? 2.2, kappa = p.kappa ?? 1.0, V = p.V ?? 12;
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 3.2), new THREE.MeshStandardMaterial({ color: 0xef4444 })); p1.position.x = -d / 2;
        const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 3.2), new THREE.MeshStandardMaterial({ color: 0x2563eb })); p2.position.x = d / 2;
        this.rootGroup.add(p1, p2);
        if (kappa > 1.05) {
          this.rootGroup.add(new THREE.Mesh(new THREE.BoxGeometry(d * 0.72, 2.9, 2.9), new THREE.MeshStandardMaterial({ color: 0x10b981, transparent: true, opacity: 0.35 })));
        }
        if (this.showVectors) {
          for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
            this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-d / 2 + 0.18, y * 0.9, z * 0.9), d - 0.36, 0xf59e0b, 0.24, 0.14));
          }
        }
        const C = (8.854 * kappa) / d; // pF
        const Q = C * V; // pC
        const E = V / (d * 0.01);
        const U = 0.5 * C * V * V;
        this.onCalc([
          [`C = κε₀A/d`, `${C.toFixed(2)} pF`],
          [`Charge Q = CV`, `${Q.toFixed(1)} pC`],
          [`Field E = V/d`, `${E.toFixed(0)} V/m`],
          [`Energy U = ½CV²`, `${U.toFixed(1)} pJ`]
        ]);
        this.stepFn = () => {
          this.onTelemetry([['Capacitance C', `${C.toFixed(2)} pF`], ['Charge Q', `${Q.toFixed(1)} pC`], ['Field E', `${E.toFixed(0)} V/m`], ['Energy U', `${U.toFixed(0)} pJ`]]);
        };
        return;
      }

      const q1 = p.q1 ?? 5, q2 = p.q2 ?? -5, d = p.d ?? 2.8;
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshStandardMaterial({ color: q1 >= 0 ? 0xef4444 : 0x2563eb }));
      c1.position.set(-d / 2, 0, 0); this.rootGroup.add(c1);
      this._addLabel(`${q1 >= 0 ? '+' : ''}${q1} μC`, -d / 2, 0.68, 0);
      const charges = [{ x: -d / 2, y: 0, z: 0, q: q1 }];
      if (q2 !== 0) {
        const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshStandardMaterial({ color: q2 >= 0 ? 0xef4444 : 0x2563eb }));
        c2.position.set(d / 2, 0, 0); this.rootGroup.add(c2);
        this._addLabel(`${q2 >= 0 ? '+' : ''}${q2} μC`, d / 2, 0.68, 0);
        charges.push({ x: d / 2, y: 0, z: 0, q: q2 });
      }
      if (this.showVectors) {
        for (let ix = -3; ix <= 3; ix += 1.5) for (let iy = -2; iy <= 2; iy += 1.3) for (let iz = -1.5; iz <= 1.5; iz += 1.5) {
          let ex = 0, ey = 0, ez = 0;
          charges.forEach((ch) => {
            const dx = ix - ch.x, dy = iy - ch.y, dz = iz - ch.z, r2 = dx*dx + dy*dy + dz*dz;
            if (r2 < 0.7) return;
            const r3 = r2 * Math.sqrt(r2);
            ex += ch.q * dx / r3; ey += ch.q * dy / r3; ez += ch.q * dz / r3;
          });
          const mag = Math.hypot(ex, ey, ez);
          if (mag > 0.08) this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(ex/mag, ey/mag, ez/mag), new THREE.Vector3(ix, iy, iz), Math.min(0.85, 0.3 + mag * 0.25), 0xf59e0b, 0.2, 0.12));
        }
      }
      const F_mN = (8.988e9 * Math.abs(q1 * q2) * 1e-12 / Math.max(0.1, d * d)) * 1000;
      const U_mJ = (8.988e9 * q1 * q2 * 1e-12 / Math.max(0.1, d)) * 1000;
      this.onCalc([
        [`F = k|q₁q₂|/d²`, `${F_mN.toFixed(2)} mN`],
        [`Nature`, q1 * q2 < 0 ? 'Attractive' : (q1 * q2 > 0 ? 'Repulsive' : 'Single Charge')],
        [`Potential E (U)`, `${U_mJ.toFixed(2)} mJ`],
        [`Dipole |q₁|·d`, `${(Math.abs(q1) * d).toFixed(1)} μC·m`]
      ]);
      this.stepFn = () => {
        this.onTelemetry([['Force F', `${F_mN.toFixed(2)} mN`], ['Energy U', `${U_mJ.toFixed(2)} mJ`], ['Dist d', `${d.toFixed(1)} m`], ['Dipole p', `${(Math.abs(q1)*d).toFixed(1)} μC·m`]]);
      };
    }

    /* 9. LORENTZ MAGNETIC CYCLOTRON & HELIX */
    _buildLorentzMag(p) {
      const v = p.v0 ?? 5.0, B = p.B ?? 2.0, q = p.q ?? 1.0, pitchDeg = p.angle ?? 25;
      const pitch = (pitchDeg * Math.PI) / 180;
      const vPerp = v * Math.cos(pitch), vPar = v * Math.sin(pitch);
      const qAbs = Math.max(0.25, Math.abs(q));
      const rPhys = vPerp / (qAbs * B);
      const rVis = Math.min(3.0, Math.max(0.4, rPhys));
      const omega = (q === 0 ? 0.001 : q) * B;
      const T = (2 * Math.PI) / Math.max(0.1, Math.abs(omega));
      const pitchDist = vPar * T;

      if (this.showVectors) {
        for (let x = -2.4; x <= 2.4; x += 2.4) for (let y = -2.0; y <= 2.0; y += 2.0) {
          this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, -3.5), 7.0, 0x10b981, 0.35, 0.2));
        }
      }
      if (this.showTrails) {
        const pts = [];
        for (let i = 0; i <= 220; i++) {
          const tt = i * 0.04;
          pts.push(new THREE.Vector3(rVis * Math.cos(omega * tt), rVis * Math.sin(omega * tt), -3.2 + ((vPar * tt * 0.5) % 6.4)));
        }
        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));
      }
      const part = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), new THREE.MeshStandardMaterial({ color: q >= 0 ? 0xef4444 : 0x2563eb }));
      const fArrow = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1.1, 0xf59e0b, 0.25, 0.16);
      this.rootGroup.add(part, fArrow);

      this.onCalc([
        [`r = mv⊥ / |q|B`, `${rPhys.toFixed(2)} m`],
        [`T = 2πm / |q|B`, `${T.toFixed(2)} s`],
        [`Pitch = v∥ · T`, `${pitchDist.toFixed(2)} m`],
        [`|F_B| = |q|v⊥B`, `${(qAbs * vPerp * B).toFixed(2)} N`]
      ]);
      this.stepFn = (t) => {
        const ang = omega * t * 1.4;
        const px = rVis * Math.cos(ang), py = rVis * Math.sin(ang), pz = -3.2 + ((vPar * t * 0.65) % 6.4);
        part.position.set(px, py, pz);
        this._setCallout(px, py + 0.4, pz, 'Charged Particle', [['r', `${rPhys.toFixed(2)} m`], ['F_B', `${(qAbs*vPerp*B).toFixed(1)} N`]]);
        fArrow.visible = this.showVectors;
        if (this.showVectors) { fArrow.position.set(px, py, pz); fArrow.setDirection(new THREE.Vector3(-px, -py, 0).normalize()); }
        this.onTelemetry([['Radius r', `${rPhys.toFixed(2)} m`], ['Period T', `${T.toFixed(2)} s`], ['Pitch', `${pitchDist.toFixed(2)} m`], ['Lorentz F', `${(qAbs*vPerp*B).toFixed(1)} N`]]);
      };
    }

    /* 10. EMI & RLC AC PHASORS */
    _buildEmiAc(p, sub) {
      if (sub === 'faraday') {
        const pts = [];
        for (let i = 0; i <= 180; i++) { const u = i / 180, a = u * 10 * Math.PI * 2; pts.push(new THREE.Vector3(-1.5 + u * 3.0, 1.3 * Math.cos(a), 1.3 * Math.sin(a))); }
        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xf59e0b })));
        const magGrp = new THREE.Group();
        const mN = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: 0xef4444 })); mN.position.x = 0.55;
        const mS = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: 0x2563eb })); mS.position.x = -0.55;
        magGrp.add(mN, mS); this.rootGroup.add(magGrp);
        const spd = p.v0 ?? 2.4, B = p.B ?? 1.5;
        const maxEmf = 2.6 * spd * B * 4.2;
        this.onCalc([
          [`Peak Speed v_max`, `${(2.6 * spd).toFixed(2)} m/s`],
          [`Peak EMF ε_max`, `${maxEmf.toFixed(2)} V`],
          [`Flux ∝ B`, `${B.toFixed(2)} T`]
        ]);
        this.stepFn = (t) => {
          const x = Math.sin(t * spd) * 2.6, v = Math.cos(t * spd) * 2.6 * spd;
          magGrp.position.x = x;
          const emf = -v * B * 4.2;
          this.onTelemetry([['Speed v', `${v.toFixed(1)} m/s`], ['Live EMF ε', `${emf.toFixed(1)} V`], ['Peak ε_max', `${maxEmf.toFixed(1)} V`], ['Lenz', emf >= 0 ? 'Opposes IN' : 'Opposes OUT']]);
        };
        return;
      }

      const R = p.R ?? 30, L = (p.L ?? 120) / 1000, C = (p.C ?? 80) / 1e6, f = p.f ?? 50;
      const w = 2 * Math.PI * f, XL = w * L, XC = 1 / Math.max(1e-9, w * C);
      const Z = Math.hypot(R, XL - XC), phiDeg = (Math.atan2(XL - XC, R) * 180) / Math.PI;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C)), pf = R / Z;
      const isRes = Math.abs(XL - XC) < 3.0;

      const phasorGrp = new THREE.Group();
      phasorGrp.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), Math.min(3.2, R / 18 + 0.3), 0x10b981, 0.3, 0.2));
      phasorGrp.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), Math.min(3.2, XL / 18 + 0.2), 0x3b82f6, 0.3, 0.2));
      phasorGrp.add(new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), Math.min(3.2, XC / 18 + 0.2), 0xef4444, 0.3, 0.2));
      phasorGrp.add(new THREE.ArrowHelper(new THREE.Vector3(Math.cos(phiDeg*Math.PI/180), Math.sin(phiDeg*Math.PI/180), 0), new THREE.Vector3(), Math.min(3.5, Z / 18 + 0.3), isRes ? 0x10b981 : 0xf59e0b, 0.34, 0.22));
      this.rootGroup.add(phasorGrp);

      this.onCalc([
        [`X_L = 2πfL`, `${XL.toFixed(2)} Ω`],
        [`X_C = 1/(2πfC)`, `${XC.toFixed(2)} Ω`],
        [`Z = √(R²+(X_L−X_C)²)`, `${Z.toFixed(2)} Ω`],
        [`cos φ = R/Z`, `${pf.toFixed(3)} ${isRes ? '★ RESONANCE' : ''}`],
        [`f₀ = 1/(2π√LC)`, `${f0.toFixed(2)} Hz`]
      ]);
      this.stepFn = (t) => {
        phasorGrp.rotation.z = t * 1.4;
        this.onTelemetry([['Impedance Z', `${Z.toFixed(1)} Ω`], ['Phase φ', `${phiDeg.toFixed(1)}°`], ['Power Factor', pf.toFixed(2)], ['Resonance f₀', `${f0.toFixed(1)} Hz`]]);
      };
    }

    /* 11. RAY OPTICS */
    _buildRayOptics(p, sub) {
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6, 0, 0), new THREE.Vector3(6, 0, 0)]), new THREE.LineBasicMaterial({ color: 0x64748b })));

      if (sub === 'prism' || sub === 'tir') {
        const n = p.n ?? 1.52, incDeg = p.angle ?? 42;
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1.4, 3), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, roughness: 0.1 }));
        glass.rotation.x = Math.PI / 2; this.rootGroup.add(glass);
        const iRad = (incDeg * Math.PI) / 180;
        const critDeg = (Math.asin(Math.min(1, 1 / n)) * 180) / Math.PI;
        const isTir = sub === 'tir' && incDeg > critDeg;
        const rRad = Math.asin(Math.min(0.99, Math.sin(iRad) / n));

        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4.5, -Math.tan(iRad) * 2.3, 0), new THREE.Vector3(-0.7, 0, 0)]), new THREE.LineBasicMaterial({ color: 0xfacc15 })));
        const cols = isTir ? [0xef4444] : [0xef4444, 0x22c55e, 0x3b82f6];
        cols.forEach((col, idx) => {
          const disp = isTir ? -iRad : (rRad + idx * 0.08);
          const end = isTir ? new THREE.Vector3(-3.8, Math.tan(iRad) * 2.3, 0) : new THREE.Vector3(4.5, -Math.sin(disp) * 3.0, 0);
          this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.7, 0, 0), new THREE.Vector3(0.7, 0, 0), end]), new THREE.LineBasicMaterial({ color: col })));
        });
        this.onCalc([
          [`Critical Angle sin⁻¹(1/${n})`, `${critDeg.toFixed(2)}°`],
          [`Snell r = sin⁻¹(sin i / n)`, `${(rRad * 180 / Math.PI).toFixed(2)}°`],
          [`Speed in Glass c/n`, `${(3.0 / n).toFixed(2)}×10⁸ m/s`],
          [`Condition`, isTir ? 'TIR ACTIVE (i > ic)' : 'Refraction']
        ]);
        this.stepFn = () => {
          this.onTelemetry([['Index n', n.toFixed(2)], ['Critical ic', `${critDeg.toFixed(1)}°`], ['Incident i', `${incDeg}°`], ['Mode', isTir ? 'TIR' : 'Refracted']]);
        };
        return;
      }

      const u = -(p.u ?? 3.2), f = p.f === 0 ? 0.1 : (p.f ?? 1.6);
      // Biconvex vs Biconcave lens geometry
      const lens = new THREE.Mesh(
        f > 0 ? new THREE.SphereGeometry(1.75, 24, 18) : new THREE.CylinderGeometry(1.7, 1.7, 0.35, 24),
        new THREE.MeshStandardMaterial({ color: f > 0 ? 0x38bdf8 : 0xa78bfa, transparent: true, opacity: 0.38 })
      );
      if (f > 0) lens.scale.set(0.18, 1.35, 1.35); else lens.rotation.z = Math.PI / 2;
      this.rootGroup.add(lens);

      // Moving F and 2F focus markers
      [-f, f, -2*f, 2*f].forEach((fx, i) => {
        if (Math.abs(fx) <= 5.5) {
          const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
          dot.position.set(fx, 0, 0); this.rootGroup.add(dot);
          this._addLabel(i < 2 ? 'F' : '2F', fx, -0.35, 0);
        }
      });

      const v = 1 / (1 / f + 1 / u), m = v / u, P = 100 / f;
      const objH = 1.25, imgH = objH * m;
      this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(u, 0, 0), objH, 0x10b981, 0.26, 0.16));
      this._addLabel('Obj', u, objH + 0.35, 0);
      const vC = Math.max(-5.5, Math.min(5.5, v)), hC = Math.max(-2.6, Math.min(2.6, imgH));
      if (Math.abs(hC) > 0.05) {
        this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, hC >= 0 ? 1 : -1, 0), new THREE.Vector3(vC, 0, 0), Math.abs(hC), 0xef4444, 0.26, 0.16));
        this._addLabel(v > 0 ? 'Real' : 'Virtual', vC, hC + (hC >= 0 ? 0.35 : -0.35), 0);
      }
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(u, objH, 0), new THREE.Vector3(0, objH, 0), new THREE.Vector3(vC, hC, 0)]), new THREE.LineBasicMaterial({ color: 0xf59e0b })));
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(u, objH, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(vC, hC, 0)]), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));

      this.onCalc([
        [`1/v = 1/${f} + 1/(${u.toFixed(1)})`, Math.abs(v) > 50 ? 'v = ∞' : `v = ${v.toFixed(2)} cm`],
        [`Magnification m = v/u`, Math.abs(m) > 20 ? '∞' : `${m.toFixed(2)}×`],
        [`Power P = 100/f`, `${P > 0 ? '+' : ''}${P.toFixed(1)} D`],
        [`Nature`, v > 0 ? 'Real & Inverted' : 'Virtual & Erect']
      ]);
      this.stepFn = () => {
        this.onTelemetry([['Image v', Math.abs(v) > 50 ? '∞' : `${v.toFixed(2)} cm`], ['Mag m', Math.abs(m) > 20 ? '∞' : `${m.toFixed(2)}×`], ['Power P', `${P.toFixed(1)} D`], ['Type', v > 0 ? 'Real' : 'Virtual']]);
      };
    }

    /* 12. WAVE OPTICS */
    _buildWaveOptics(p, sub) {
      const lam = p.lam ?? 550, d = p.d ?? 1.2, D = p.D ?? 2.0;
      const colHex = wavelengthToHex(lam);

      if (sub === 'polarizer') {
        const thetaDeg = p.angle ?? 45, Iratio = Math.pow(Math.cos((thetaDeg * Math.PI) / 180), 2);
        const pol1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 3.0), new THREE.MeshStandardMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.35 })); pol1.position.x = -1.6;
        const pol2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 3.0), new THREE.MeshStandardMaterial({ color: 0xef4444, transparent: true, opacity: 0.35 })); pol2.position.x = 1.6; pol2.rotation.x = (thetaDeg * Math.PI) / 180;
        const waveLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: colHex }));
        this.rootGroup.add(pol1, pol2, waveLine);
        this.onCalc([
          [`Malus I = I₀·cos²(${thetaDeg}°)`, `${(Iratio * 100).toFixed(1)}% of I₀`],
          [`From Unpolarized (½I₀cos²θ)`, `${(Iratio * 50).toFixed(1)}%`],
          [`Amplitude Ratio cos(${thetaDeg}°)`, `${Math.sqrt(Iratio).toFixed(3)}`]
        ]);
        this.stepFn = (t) => {
          const pts = [];
          for (let i = 0; i <= 100; i++) {
            const x = -4.5 + (i / 100) * 9.0;
            const amp = x < -1.6 ? 1.1 : (x < 1.6 ? 0.9 : 0.9 * Math.sqrt(Iratio));
            pts.push(new THREE.Vector3(x, amp * Math.sin(x * 2.5 - t * 4), 0));
          }
          waveLine.geometry.setFromPoints(pts);
          this.onTelemetry([['Angle θ', `${thetaDeg}°`], ['Transmitted', `${(Iratio*100).toFixed(1)}%`], ['cos²θ', Iratio.toFixed(3)], ['λ', `${lam} nm`]]);
        };
        return;
      }

      const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.0, 3.0), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      barrier.position.x = -2.4; this.rootGroup.add(barrier);
      const beta = (lam * 1e-6 * D) / Math.max(0.2, d);
      for (let i = -14; i <= 14; i++) {
        const y = i * 0.22, phase = (Math.PI * d * y) / (lam * 0.0014 * D);
        const I = sub === 'single_slit' ? (Math.abs(phase) < 0.01 ? 1 : Math.pow(Math.sin(phase) / phase, 2)) : Math.pow(Math.cos(phase), 2);
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(0.18 + I * 0.95, 0.19, 2.2),
          new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: I * 0.85, transparent: true, opacity: 0.25 + I * 0.75 })
        );
        strip.position.set(2.8, y, 0); this.rootGroup.add(strip);
      }
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.4, 0.5, 0), new THREE.Vector3(2.8, 0, 0), new THREE.Vector3(-2.4, -0.5, 0)]), new THREE.LineBasicMaterial({ color: colHex })));
      this.onCalc([
        [`β = λD / d`, `${beta.toFixed(3)} mm`],
        [`Angular Width θ = λ/d`, `${(lam * 1e-6 / d * 1000).toFixed(3)} mrad`],
        [`In Water (n=1.33)`, `${(beta / 1.33).toFixed(3)} mm`]
      ]);
      this.stepFn = () => {
        this.onTelemetry([['Wavelength λ', `${lam} nm`], ['Fringe β', `${beta.toFixed(2)} mm`], ['Slit d', `${d.toFixed(1)} mm`], ['Screen D', `${D.toFixed(1)} m`]]);
      };
    }

    /* 13. MODERN PHYSICS */
    _buildModernQuantum(p, sub) {
      if (sub === 'photoelectric') {
        const lam = p.lam ?? 380, phi = p.phi ?? 2.3;
        const Ephoton = 1240 / lam, keMax = Math.max(0, Ephoton - phi), lam0 = 1240 / phi;
        const colHex = wavelengthToHex(Math.max(380, Math.min(750, lam)));
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 2.6), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.2 }));
        plate.position.x = -2.2;
        const photon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: 0.8 }));
        const elec = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshStandardMaterial({ color: 0x06b6d4 }));
        this.rootGroup.add(plate, photon, elec);
        this.onCalc([
          [`E = 1240 / ${lam} nm`, `${Ephoton.toFixed(2)} eV`],
          [`Threshold λ₀ = 1240/φ₀`, `${lam0.toFixed(0)} nm`],
          [`K_max = E − φ₀`, keMax > 0 ? `${keMax.toFixed(2)} eV` : '0 eV (Below Threshold!)'],
          [`Stopping Potential V₀`, `${keMax.toFixed(2)} V`]
        ]);
        this.stepFn = (t) => {
          const cyc = (t * 0.85) % 1;
          if (cyc < 0.5) { const u = cyc * 2; photon.position.set(2.2 - u * 4.2, 1.8 - u * 1.8, 0); elec.visible = false; }
          else { const u = (cyc - 0.5) * 2; photon.position.set(-2.1, 0, 0); elec.visible = keMax > 0; elec.position.set(-2.0 + u * (1.2 + keMax * 1.6), -u * 0.5, 0); }
          this.onTelemetry([['Photon hν', `${Ephoton.toFixed(2)} eV`], ['Work φ₀', `${phi.toFixed(2)} eV`], ['K_max', `${keMax.toFixed(2)} eV`], ['Status', keMax > 0 ? 'EJECTING' : 'BLOCKED']]);
        };
        return;
      }

      const n = Math.round(p.n ?? 3), Z = Math.round(p.Z ?? 1);
      this.rootGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), new THREE.MeshStandardMaterial({ color: 0xef4444 })));
      const rOrb = 0.7 + n * 0.62, pts = [];
      for (let i = 0; i <= 100; i++) { const a = (i / 100) * Math.PI * 2; pts.push(new THREE.Vector3(rOrb * Math.cos(a), 0, rOrb * Math.sin(a))); }
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));
      const eMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshStandardMaterial({ color: 0x06b6d4 }));
      this.rootGroup.add(eMesh);
      const En = (-13.6 * Z * Z) / (n * n), rn = (0.529 * n * n) / Z, vn = (2.18 * Z) / n;
      this.onCalc([
        [`Eₙ = −13.6·${Z}²/${n}²`, `${En.toFixed(2)} eV`],
        [`rₙ = 0.529·${n}²/${Z}`, `${rn.toFixed(3)} Å`],
        [`vₙ = 2.18×10⁶·${Z}/${n}`, `${vn.toFixed(2)}×10⁶ m/s`],
        [`Max Lines n(n−1)/2`, `${(n * (n - 1)) / 2}`]
      ]);
      this.stepFn = (t) => {
        const a = t * (2.5 / n);
        eMesh.position.set(rOrb * Math.cos(a), 0, rOrb * Math.sin(a));
        this.onTelemetry([['Energy Eₙ', `${En.toFixed(2)} eV`], ['Radius rₙ', `${rn.toFixed(2)} Å`], ['Speed vₙ', `${vn.toFixed(2)}×10⁶`], ['Orbit', `n=${n}, Z=${Z}`]]);
      };
    }

    /* 14. SEMICONDUCTORS */
    _buildSemiconductor(p) {
      const V = p.V ?? 0.75;
      const depW = Math.max(0.28, Math.min(2.6, 1.15 - V * 0.65));
      const pSide = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), new THREE.MeshStandardMaterial({ color: 0xef4444, transparent: true, opacity: 0.35 })); pSide.position.x = -1.2 - depW / 2;
      const nSide = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x2563eb, transparent: true, opacity: 0.35 })); nSide.position.x = 1.2 + depW / 2;
      const dep = new THREE.Mesh(new THREE.BoxGeometry(depW, 2.22, 1.62), new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 }));
      this.rootGroup.add(pSide, nSide, dep);
      this._addLabel('p-type', -2.2, 1.4, 0); this._addLabel('Depletion', 0, 1.45, 0); this._addLabel('n-type', 2.2, 1.4, 0);
      const carriers = [];
      for (let i = 0; i < 16; i++) {
        const isE = i >= 8;
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: isE ? 0x38bdf8 : 0xf43f5e }));
        m.position.set(isE ? 1.5 + Math.random()*1.5 : -1.5 - Math.random()*1.5, (Math.random()-0.5)*1.6, (Math.random()-0.5)*1.1);
        this.rootGroup.add(m); carriers.push({ m, isE });
      }
      const I_mA = V > 0.65 ? (Math.exp((V - 0.65) * 6) * 2.5) : (V < 0 ? -0.002 : 0.05);
      const barrierV = Math.max(0.05, 0.7 - V);
      this.onCalc([
        [`Bias Mode`, V > 0.05 ? 'Forward Bias' : (V < -0.05 ? 'Reverse Bias' : 'Unbiased')],
        [`Net Barrier (V₀ − V)`, `${barrierV.toFixed(2)} V`],
        [`Depletion Width`, `${depW.toFixed(2)} μm`],
        [`Diode Current I`, `${I_mA.toFixed(2)} mA`]
      ]);
      this.stepFn = (_t, dt) => {
        const flow = V > 0.65 ? 2.4 : 0.0;
        carriers.forEach((c) => {
          if (flow > 0) {
            c.m.position.x += (c.isE ? -1 : 1) * dt * flow;
            if (c.isE && c.m.position.x < -3.0) c.m.position.x = 3.0;
            if (!c.isE && c.m.position.x > 3.0) c.m.position.x = -3.0;
          }
        });
        this.onTelemetry([['Bias', V > 0.05 ? 'FORWARD' : (V < -0.05 ? 'REVERSE' : 'ZERO')], ['Voltage V', `${V.toFixed(2)} V`], ['Depletion', `${depW.toFixed(2)} μm`], ['Current I', `${I_mA.toFixed(2)} mA`]]);
      };
    }

    _updateLabels() {
      const w = this.container.clientWidth, h = this.container.clientHeight;
      const tmp = new THREE.Vector3();
      if (this.calloutEl && this.calloutPos && this.showBallCallout) {
        tmp.copy(this.calloutPos).applyMatrix4(this.rootGroup.matrixWorld).project(this.camera);
        if (tmp.z > 1) this.calloutEl.classList.add('hidden');
        else {
          this.calloutEl.classList.remove('hidden');
          const lx = Math.max(12, Math.min(w - 175, (tmp.x * 0.5 + 0.5) * w));
          const ly = Math.max(85, Math.min(h - 70, (-tmp.y * 0.5 + 0.5) * h));
          this.calloutEl.style.left = lx + 'px';
          this.calloutEl.style.top = ly + 'px';
        }
      } else if (this.calloutEl) {
        this.calloutEl.classList.add('hidden');
      }
      this.labelAnchors.forEach((item) => {
        tmp.copy(item.pos).applyMatrix4(this.rootGroup.matrixWorld).project(this.camera);
        if (tmp.z > 1) item.el.style.display = 'none';
        else { item.el.style.display = 'block'; item.el.style.left = ((tmp.x * 0.5 + 0.5) * w) + 'px'; item.el.style.top = ((-tmp.y * 0.5 + 0.5) * h) + 'px'; }
      });
    }

    _animate() {
      let last = performance.now();
      const loop = (now) => {
        requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - last) / 1000) * this.timeScale;
        last = now;
        if (this.playing) this.simTime += dt;
        if (this.autoRotate && !this.isDragging) this.rootGroup.rotation.y += dt * 0.3;
        if (this.stepFn) this.stepFn(this.simTime, this.playing ? dt : 0);
        this.renderer.render(this.scene, this.camera);
        this._updateLabels();
      };
      requestAnimationFrame(loop);
    }
  }

  global.Phys3DEngine = Phys3DEngine;
  global.PHYS_LAB_DATA = global.PHYS_LAB_DATA || [];
})(window);
