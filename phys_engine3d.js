/* Phys3D Lab — 14 Real-Time Interactive 3D WebGL Physics Engines (Class 11, 12 & JEE) */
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
    constructor(containerEl, labelsEl, onTelemetry) {
      this.container = containerEl;
      this.labelsEl = labelsEl;
      this.onTelemetry = onTelemetry || (() => {});
      this.playing = true;
      this.timeScale = 1.0;
      this.showVectors = true;
      this.showTrails = true;
      this.autoRotate = false;
      this.darkMode = false;

      this.currentItem = null;
      this.params = {};
      this.simTime = 0;
      this.stepFn = null;
      this.labelAnchors = [];

      this.spherical = { theta: 0.45, phi: 1.22, radius: 11.5 };
      this.target = new THREE.Vector3(0, 0.5, 0);
      this.isDragging = false;
      this.isPanning = false;
      this.lastPointer = { x: 0, y: 0 };

      this._initScene();
      this._bindControls();
      this._animate();
    }

    _initScene() {
      const w = this.container.clientWidth || 720;
      const h = this.container.clientHeight || 440;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 250);
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);

      this.scene.add(new THREE.AmbientLight(0xffffff, 0.72));
      const d1 = new THREE.DirectionalLight(0xffffff, 0.8);
      d1.position.set(10, 16, 12);
      this.scene.add(d1);
      const d2 = new THREE.DirectionalLight(0x93c5fd, 0.35);
      d2.position.set(-10, -6, -8);
      this.scene.add(d2);

      this.rootGroup = new THREE.Group();
      this.scene.add(this.rootGroup);
      this._updateCamera();

      window.addEventListener('resize', () => {
        const nw = this.container.clientWidth || 600;
        const nh = this.container.clientHeight || 380;
        this.camera.aspect = nw / nh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(nw, nh);
      });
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

    resetCamera(radius = 11.5, theta = 0.42, phi = 1.24, ty = 0.5) {
      this.spherical = { theta, phi, radius };
      this.target.set(0, ty, 0);
      this._updateCamera();
    }

    setTheme(isDark) {
      this.darkMode = isDark;
      if (this.currentItem) this.rebuild(true);
    }

    clearScene() {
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
      this.simTime = 0;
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

    _addGrid(y = -1.6, size = 12) {
      const c1 = this.darkMode ? 0x334155 : 0xcbd5e1;
      const c2 = this.darkMode ? 0x1e293b : 0xe2e8f0;
      const g = new THREE.GridHelper(size, 12, c1, c2);
      g.position.y = y;
      this.rootGroup.add(g);
    }

    loadSim(item, params) {
      this.currentItem = item;
      this.params = Object.assign({}, params);
      this.rebuild(false);
    }

    updateParams(newParams) {
      Object.assign(this.params, newParams);
      this.rebuild(true);
    }

    rebuild(keepCamera = false) {
      if (!this.currentItem) return;
      this.clearScene();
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
    }

    /* 1. PROJECTILE & KINEMATICS */
    _buildProjectile(p, sub) {
      this._addGrid(-1.8, 16);
      const v0 = p.v0 ?? 18;
      const ang = ((p.angle ?? 45) * Math.PI) / 180;
      const g = p.g ?? 9.8;
      const h0 = p.h0 ?? 0;
      const drag = p.drag ?? 0;
      const incAng = sub === 'incline' ? ((p.inc ?? 20) * Math.PI) / 180 : 0;

      // Ground / Cliff / Incline
      if (h0 > 0) {
        const cliff = new THREE.Mesh(new THREE.BoxGeometry(2.2, h0 * 0.25, 2.2), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 }));
        cliff.position.set(-5.2, -1.8 + h0 * 0.125, 0);
        this.rootGroup.add(cliff);
      }
      if (incAng > 0) {
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(11, 0.18, 2.2), new THREE.MeshStandardMaterial({ color: 0x475569 }));
        ramp.position.set(0.3, -1.7 + Math.sin(incAng) * 5.2, 0);
        ramp.rotation.z = incAng;
        this.rootGroup.add(ramp);
      }

      // Simulate exact trajectory points (RK2 with optional air drag)
      const pts = [];
      let x = 0, y = h0, vx = v0 * Math.cos(ang), vy = v0 * Math.sin(ang);
      const dtStep = 0.015;
      let tTotal = 0, maxH = h0;
      for (let i = 0; i < 600; i++) {
        pts.push({ t: tTotal, x, y, vx, vy });
        const speed = Math.hypot(vx, vy);
        const ax = -drag * speed * vx * 0.02;
        const ay = -g - drag * speed * vy * 0.02;
        vx += ax * dtStep; vy += ay * dtStep;
        x += vx * dtStep; y += vy * dtStep;
        tTotal += dtStep;
        if (y > maxH) maxH = y;
        const groundY = Math.tan(incAng) * x;
        if (y <= groundY && tTotal > 0.05) {
          pts.push({ t: tTotal, x, y: groundY, vx, vy });
          break;
        }
      }
      const range = pts[pts.length - 1].x;
      const scale = 9.8 / Math.max(15, range, maxH * 1.4);

      if (this.showTrails) {
        const linePts = pts.map((pt) => new THREE.Vector3(-4.8 + pt.x * scale, -1.8 + pt.y * scale, 0));
        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePts), new THREE.LineBasicMaterial({ color: 0x2563eb })));
      }

      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 18), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.2 }));
      this.rootGroup.add(ball);
      const vArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.5, 0x10b981, 0.3, 0.2);
      const gArrow = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.1, 0xf59e0b, 0.28, 0.18);
      this.rootGroup.add(vArrow, gArrow);

      this.stepFn = (t) => {
        const cyc = (t % (tTotal + 0.6));
        const idx = Math.min(pts.length - 1, Math.floor((Math.min(cyc, tTotal) / Math.max(0.01, tTotal)) * (pts.length - 1)));
        const cur = pts[idx];
        const bx = -4.8 + cur.x * scale, by = -1.8 + cur.y * scale;
        ball.position.set(bx, by, 0);
        vArrow.visible = this.showVectors;
        gArrow.visible = this.showVectors;
        if (this.showVectors) {
          vArrow.position.set(bx, by, 0);
          const vVec = new THREE.Vector3(cur.vx, cur.vy, 0);
          vArrow.setDirection(vVec.clone().normalize());
          vArrow.setLength(Math.max(0.4, vVec.length() * 0.08), 0.28, 0.18);
          gArrow.position.set(bx, by, 0);
        }
        this.onTelemetry([
          ['Range R', `${range.toFixed(1)} m`],
          ['Max Height H', `${maxH.toFixed(1)} m`],
          ['Flight Time T', `${tTotal.toFixed(2)} s`],
          ['Speed |v|', `${Math.hypot(cur.vx, cur.vy).toFixed(1)} m/s`]
        ]);
      };
    }

    /* 2. INCLINED PLANE, FRICTION, PULLEY & ATWOOD */
    _buildInclinePulley(p, sub) {
      this._addGrid(-2.0, 14);
      const m1 = p.m1 ?? 5, m2 = p.m2 ?? 3, mu = p.mu ?? 0.2, g = p.g ?? 9.8;
      const theta = ((p.angle ?? 30) * Math.PI) / 180;

      if (sub === 'atwood') {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.25, 28), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6 }));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(0, 2.3, 0);
        this.rootGroup.add(wheel);
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
        this.rootGroup.add(b1, b2);
        const s1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.65, 2.3, 0), new THREE.Vector3(-0.65, 0, 0)]), new THREE.LineBasicMaterial({ color: 0x94a3b8 }));
        const s2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.65, 2.3, 0), new THREE.Vector3(0.65, 0, 0)]), new THREE.LineBasicMaterial({ color: 0x94a3b8 }));
        this.rootGroup.add(s1, s2);
        const acc = ((m1 - m2) / (m1 + m2)) * g;
        const T = (2 * m1 * m2 * g) / (m1 + m2);
        const l1 = this._addLabel(`m₁=${m1}kg`, -0.65, 0, 0);
        const l2 = this._addLabel(`m₂=${m2}kg`, 0.65, 0, 0);
        this.stepFn = (t) => {
          const disp = Math.sin(t * Math.min(3, Math.abs(acc) * 0.4 + 0.5)) * (acc >= 0 ? -1.1 : 1.1);
          const y1 = 0.2 + disp, y2 = 0.2 - disp;
          b1.position.set(-0.65, y1, 0); b2.position.set(0.65, y2, 0);
          wheel.rotation.y = disp * 1.5;
          l1.pos.set(-1.35, y1, 0); l2.pos.set(1.35, y2, 0);
          s1.geometry.setFromPoints([new THREE.Vector3(-0.65, 2.3, 0), new THREE.Vector3(-0.65, y1, 0)]);
          s2.geometry.setFromPoints([new THREE.Vector3(0.65, 2.3, 0), new THREE.Vector3(0.65, y2, 0)]);
          this.onTelemetry([['Accel a', `${Math.abs(acc).toFixed(2)} m/s²`], ['Tension T', `${T.toFixed(1)} N`], ['Net Force', `${Math.abs((m1 - m2) * g).toFixed(1)} N`]]);
        };
        return;
      }

      // Inclined plane with sliding block + real-time force vectors (N, f, mg sinθ)
      const rampLen = 7.2;
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.25, 2.4), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 }));
      ramp.position.set(0, -0.2, 0);
      ramp.rotation.z = -theta;
      this.rootGroup.add(ramp);

      const block = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 }));
      this.rootGroup.add(block);

      const fDrive = m1 * g * Math.sin(theta);
      const N = m1 * g * Math.cos(theta);
      const fMax = mu * N;
      const slides = fDrive > fMax;
      const fActual = slides ? fMax : fDrive;
      const acc = slides ? (fDrive - fMax) / m1 : 0;

      const nArrow = new THREE.ArrowHelper(new THREE.Vector3(Math.sin(theta), Math.cos(theta), 0), new THREE.Vector3(), 1.5, 0x10b981, 0.28, 0.18);
      const fArrow = new THREE.ArrowHelper(new THREE.Vector3(-Math.cos(theta), Math.sin(theta), 0), new THREE.Vector3(), 1.2, 0xef4444, 0.28, 0.18);
      const mgArrow = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.6, 0xf59e0b, 0.28, 0.18);
      this.rootGroup.add(nArrow, fArrow, mgArrow);

      this.stepFn = (t) => {
        const sPos = slides ? -2.4 + ((0.5 * acc * (t % 3.2) * (t % 3.2)) % 4.8) : -0.6;
        const bx = sPos * Math.cos(theta) + 0.45 * Math.sin(theta);
        const by = -0.2 - sPos * Math.sin(theta) + 0.45 * Math.cos(theta);
        block.position.set(bx, by, 0);
        block.rotation.z = -theta;
        nArrow.visible = fArrow.visible = mgArrow.visible = this.showVectors;
        if (this.showVectors) {
          nArrow.position.set(bx, by, 0); fArrow.position.set(bx, by, 0); mgArrow.position.set(bx, by, 0);
        }
        this.onTelemetry([
          ['State', slides ? 'SLIDING' : 'STATIC (At Rest)'],
          ['Accel a', `${acc.toFixed(2)} m/s²`],
          ['Normal N', `${N.toFixed(1)} N`],
          ['Friction f', `${fActual.toFixed(1)} N (θ_rep=${(Math.atan(mu)*180/Math.PI).toFixed(1)}°)`]
        ]);
      };
    }

    /* 3. SHM, SPRING-MASS, PENDULUM, DAMPED & RESONANCE */
    _buildShmPendulum(p, sub) {
      this._addGrid(-2.2, 12);
      const m = p.m ?? 2, k = p.k ?? 20, A = p.A ?? 1.8, damp = p.damp ?? 0;
      const L = p.L ?? 2.8, g = p.g ?? 9.8;

      if (sub === 'pendulum' || sub === 'conical') {
        const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0x64748b }));
        pivot.position.set(0, 2.6, 0);
        this.rootGroup.add(pivot);
        const bob = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 18), new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.3, roughness: 0.25 }));
        this.rootGroup.add(bob);
        const rod = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 2.6, 0), new THREE.Vector3(0, 0, 0)]), new THREE.LineBasicMaterial({ color: 0x94a3b8 }));
        this.rootGroup.add(rod);
        const thetaMax = ((p.angle ?? 32) * Math.PI) / 180;
        const omega = sub === 'conical' ? Math.sqrt(g / (L * Math.cos(thetaMax))) : Math.sqrt(g / L);
        const T = (2 * Math.PI) / omega;

        this.stepFn = (t) => {
          let bx, by, bz = 0;
          if (sub === 'conical') {
            const r = L * Math.sin(thetaMax);
            bx = r * Math.cos(omega * t);
            bz = r * Math.sin(omega * t);
            by = 2.6 - L * Math.cos(thetaMax);
          } else {
            const th = thetaMax * Math.exp(-damp * t * 0.2) * Math.cos(omega * t);
            bx = L * Math.sin(th);
            by = 2.6 - L * Math.cos(th);
          }
          bob.position.set(bx, by, bz);
          rod.geometry.setFromPoints([new THREE.Vector3(0, 2.6, 0), new THREE.Vector3(bx, by, bz)]);
          this.onTelemetry([
            ['Time Period T', `${T.toFixed(2)} s`],
            ['Angular Freq ω', `${omega.toFixed(2)} rad/s`],
            ['Length L', `${L.toFixed(1)} m`]
          ]);
        };
        return;
      }

      // 3D Helical Spring + Oscillating Mass
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 2.4), new THREE.MeshStandardMaterial({ color: 0x475569 }));
      wall.position.set(-4.2, 0, 0);
      this.rootGroup.add(wall);
      const mass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.25 }));
      this.rootGroup.add(mass);
      const springLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf59e0b }));
      this.rootGroup.add(springLine);

      const omega = Math.sqrt(k / m);
      const T = (2 * Math.PI) / omega;
      const vArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0x10b981, 0.26, 0.18);
      this.rootGroup.add(vArrow);

      this.stepFn = (t) => {
        const env = Math.exp(-damp * t * 0.25);
        const x = A * env * Math.cos(omega * t);
        const v = -A * omega * env * Math.sin(omega * t);
        const mx = 0.2 + x;
        mass.position.set(mx, 0, 0);
        // Build 3D helix from -4.05 to mx - 0.5
        const pts = [];
        const coils = 12, segs = 120;
        const startX = -4.05, endX = mx - 0.5;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const ang = u * coils * Math.PI * 2;
          pts.push(new THREE.Vector3(startX + (endX - startX) * u, 0.34 * Math.sin(ang), 0.34 * Math.cos(ang)));
        }
        springLine.geometry.setFromPoints(pts);
        vArrow.visible = this.showVectors && Math.abs(v) > 0.1;
        if (vArrow.visible) {
          vArrow.position.set(mx, 0.85, 0);
          vArrow.setDirection(new THREE.Vector3(v >= 0 ? 1 : -1, 0, 0));
          vArrow.setLength(Math.min(2.2, Math.abs(v) * 0.25 + 0.3), 0.24, 0.16);
        }
        const ke = 0.5 * m * v * v, pe = 0.5 * k * x * x;
        this.onTelemetry([
          ['Period T', `${T.toFixed(2)} s`],
          ['x(t)', `${x.toFixed(2)} m`],
          ['KE / PE', `${ke.toFixed(1)} J / ${pe.toFixed(1)} J`],
          ['Total E', `${(ke + pe).toFixed(1)} J`]
        ]);
      };
    }

    /* 4. ROTATION, ROLLING & GRAVITATIONAL ORBITS */
    _buildRotationOrbit(p, sub) {
      if (sub === 'orbit' || sub === 'grav_well') {
        const sun = new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 22), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45 }));
        this.rootGroup.add(sun);
        const e = Math.min(0.75, Math.max(0, p.ecc ?? 0.4));
        const a = p.a ?? 3.8;
        const b = a * Math.sqrt(1 - e * e);
        const c = a * e;
        if (this.showTrails) {
          const pts = [];
          for (let i = 0; i <= 120; i++) {
            const ang = (i / 120) * Math.PI * 2;
            pts.push(new THREE.Vector3(a * Math.cos(ang) - c, 0, b * Math.sin(ang)));
          }
          this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));
        }
        const planet = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 16), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
        this.rootGroup.add(planet);
        let E = 0;
        const speedMul = p.v0 ?? 1.2;
        this.stepFn = (_t, dt) => {
          const r = a * (1 - e * Math.cos(E));
          // Kepler 2nd law: dE/dt ∝ 1/r
          E += (dt * speedMul * 2.2) / Math.max(0.4, r / a);
          const px = a * Math.cos(E) - c, pz = b * Math.sin(E);
          planet.position.set(px, 0, pz);
          const rNow = Math.hypot(px, pz);
          const vVis = Math.sqrt(Math.max(0.1, (2 / rNow - 1 / a))) * 10;
          this.onTelemetry([
            ['Eccentricity e', e.toFixed(2)],
            ['Radius r', `${rNow.toFixed(2)} AU`],
            ['Orbital Speed v', `${vVis.toFixed(1)} km/s`],
            ['Period T² ∝ a³', `${Math.pow(a, 1.5).toFixed(2)} yr`]
          ]);
        };
        return;
      }

      // Rolling Cylinder / Sphere / Ring / Disc / Gyroscope
      this._addGrid(-1.6, 14);
      const R = p.R ?? 1.2, m = p.m ?? 4, omega = p.omega ?? 3.0;
      const shapeFactor = sub === 'ring' ? 1.0 : (sub === 'disc' ? 0.5 : (sub === 'hollow_sphere' ? 0.667 : 0.4));
      const I = shapeFactor * m * R * R;
      const geo = sub === 'ring' ? new THREE.TorusGeometry(R, 0.16, 16, 40)
                : sub === 'disc' ? new THREE.CylinderGeometry(R, R, 0.35, 36)
                : new THREE.SphereGeometry(R, 28, 22);
      const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2563eb, wireframe: sub === 'hollow_sphere', roughness: 0.35, metalness: 0.25 }));
      if (sub === 'disc') body.rotation.x = Math.PI / 2;
      this.rootGroup.add(body);
      // Spoke line so rotation is clearly visible
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(R * 1.9, 0.12, 0.55), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
      body.add(spoke);
      const LArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), 2.4, 0x10b981, 0.32, 0.2);
      this.rootGroup.add(LArrow);

      this.stepFn = (t) => {
        if (sub === 'disc') body.rotation.y = -omega * t;
        else body.rotation.z = -omega * t;
        LArrow.visible = this.showVectors;
        const keRot = 0.5 * I * omega * omega;
        const keTrans = 0.5 * m * (omega * R) * (omega * R);
        this.onTelemetry([
          ['Moment I', `${I.toFixed(2)} kg·m²`],
          ['Angular Mom L', `${(I * omega).toFixed(2)} J·s`],
          ['KE_rot / KE_tot', `${((keRot / (keRot + keTrans)) * 100).toFixed(0)}%`],
          ['v_cm = ωR', `${(omega * R).toFixed(1)} m/s`]
        ]);
      };
    }

    /* 5. COLLISIONS & FLUIDS */
    _buildCollisionFluid(p, sub) {
      this._addGrid(-1.6, 14);
      const m1 = p.m1 ?? 4, m2 = p.m2 ?? 2, v1 = p.v1 ?? 6, e = p.e ?? 1.0;
      const r1 = 0.35 + m1 * 0.04, r2 = 0.35 + m2 * 0.04;
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(r1, 24, 18), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(r2, 24, 18), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      this.rootGroup.add(b1, b2);

      // Post-collision velocities (1D exact)
      const v1f = ((m1 - e * m2) * v1) / (m1 + m2);
      const v2f = ((1 + e) * m1 * v1) / (m1 + m2);
      const keInit = 0.5 * m1 * v1 * v1;
      const keFin = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
      const tHit = 3.2 / Math.max(0.5, v1);

      this.stepFn = (t) => {
        const cyc = t % (tHit + 2.4);
        let x1, x2;
        if (cyc < tHit) {
          x1 = -3.8 + v1 * cyc * 0.85;
          x2 = 0.2;
        } else {
          const dt = cyc - tHit;
          x1 = -3.8 + v1 * tHit * 0.85 + v1f * dt * 0.85;
          x2 = 0.2 + v2f * dt * 0.85;
        }
        b1.position.set(x1, -1.6 + r1, 0);
        b2.position.set(x2, -1.6 + r2, 0);
        this.onTelemetry([
          ['Restitution e', e.toFixed(2)],
          ['v₁′ / v₂′', `${v1f.toFixed(2)} / ${v2f.toFixed(2)} m/s`],
          ['KE Retained', `${((keFin / Math.max(0.01, keInit)) * 100).toFixed(0)}%`],
          ['Momentum p', `${(m1 * v1).toFixed(1)} kg·m/s`]
        ]);
      };
    }

    /* 6. WAVES, STANDING WAVES, BEATS & DOPPLER */
    _buildWaveSound(p, sub) {
      const f = p.f ?? 2.0, A = p.A ?? 1.1, n = Math.round(p.n ?? 3), vs = p.vs ?? 0.4;
      const ptsCount = 120;
      const beads = [];
      for (let i = 0; i < ptsCount; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: i % 10 === 0 ? 0xef4444 : 0x2563eb }));
        this.rootGroup.add(m);
        beads.push(m);
      }
      this.stepFn = (t) => {
        for (let i = 0; i < ptsCount; i++) {
          const u = i / (ptsCount - 1);
          const x = (u - 0.5) * 9.5;
          let y = 0;
          if (sub === 'standing') {
            y = A * Math.sin(n * Math.PI * u) * Math.cos(2 * Math.PI * f * t);
          } else if (sub === 'beats') {
            y = A * 0.65 * (Math.sin(2 * Math.PI * (u * 5 - f * t)) + Math.sin(2 * Math.PI * (u * 5.4 - (f + 0.4) * t)));
          } else {
            const dopp = sub === 'doppler' ? (x > 0 ? 1 + vs : 1 - vs * 0.7) : 1;
            y = A * Math.sin(2 * Math.PI * (u * 3.5 * dopp - f * t));
          }
          beads[i].position.set(x, y, 0);
        }
        this.onTelemetry([
          ['Frequency f', `${f.toFixed(1)} Hz`],
          ['Amplitude A', `${A.toFixed(2)} m`],
          [sub === 'standing' ? 'Harmonic n' : 'Wave Speed v', sub === 'standing' ? `n = ${n} (${n+1} Nodes)` : `${(f * 3.0).toFixed(1)} m/s`]
        ]);
      };
    }

    /* 7. THERMODYNAMICS & KTG 3D PISTON GAS BOX */
    _buildThermoKtg(p) {
      const T = p.T ?? 350, V = p.V ?? 3.2, dof = p.dof ?? 3;
      const hBox = Math.max(1.4, Math.min(4.2, V));
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, hBox, 3.2)), new THREE.LineBasicMaterial({ color: 0x64748b }));
      this.rootGroup.add(wire);
      const piston = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.18, 3.16), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 }));
      piston.position.y = hBox / 2;
      this.rootGroup.add(piston);

      const gas = [];
      for (let i = 0; i < 36; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
        m.position.set((Math.random() - 0.5) * 2.8, (Math.random() - 0.5) * (hBox - 0.4), (Math.random() - 0.5) * 2.8);
        this.rootGroup.add(m);
        gas.push({ m, vx: (Math.random()-0.5)*3, vy: (Math.random()-0.5)*3, vz: (Math.random()-0.5)*3 });
      }
      const P = (1 * 8.314 * T) / V;
      const U = (dof / 2) * 8.314 * T / 1000;
      const gamma = 1 + 2 / dof;
      this.stepFn = (_t, dt) => {
        const spd = Math.sqrt(T / 300);
        const hy = hBox / 2 - 0.2;
        gas.forEach((g) => {
          g.m.position.x += g.vx * dt * spd; g.m.position.y += g.vy * dt * spd; g.m.position.z += g.vz * dt * spd;
          if (Math.abs(g.m.position.x) > 1.42) g.vx *= -1;
          if (Math.abs(g.m.position.y) > hy) g.vy *= -1;
          if (Math.abs(g.m.position.z) > 1.42) g.vz *= -1;
        });
        this.onTelemetry([
          ['Pressure P', `${(P / 1000).toFixed(2)} kPa`],
          ['Internal E (U)', `${U.toFixed(2)} kJ/mol`],
          ['γ = Cp/Cv', gamma.toFixed(2)],
          ['v_rms Ratio', `${spd.toFixed(2)}×`]
        ]);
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
          const slab = new THREE.Mesh(new THREE.BoxGeometry(d * 0.72, 2.9, 2.9), new THREE.MeshStandardMaterial({ color: 0x10b981, transparent: true, opacity: 0.35 }));
          this.rootGroup.add(slab);
        }
        if (this.showVectors) {
          for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
            this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-d / 2 + 0.18, y * 0.9, z * 0.9), d - 0.36, 0xf59e0b, 0.24, 0.14));
          }
        }
        const C = (8.85 * kappa) / d; // pF scaled
        const E = V / (d * 0.01);
        const U = 0.5 * C * V * V;
        this.stepFn = () => {
          this.onTelemetry([['Capacitance C', `${C.toFixed(1)} pF`], ['Electric Field E', `${E.toFixed(0)} V/m`], ['Stored Energy U', `${U.toFixed(0)} pJ`], ['Dielectric κ', kappa.toFixed(1)]]);
        };
        return;
      }

      // Point charges / Electric Dipole 3D Field Arrows
      const q1 = p.q1 ?? 4, q2 = p.q2 ?? -4, d = p.d ?? 2.8;
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshStandardMaterial({ color: q1 >= 0 ? 0xef4444 : 0x2563eb }));
      c1.position.set(-d / 2, 0, 0);
      this.rootGroup.add(c1);
      this._addLabel(`${q1 >= 0 ? '+' : ''}${q1} μC`, -d / 2, 0.68, 0);

      const charges = [{ x: -d / 2, y: 0, z: 0, q: q1 }];
      if (q2 !== 0) {
        const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshStandardMaterial({ color: q2 >= 0 ? 0xef4444 : 0x2563eb }));
        c2.position.set(d / 2, 0, 0);
        this.rootGroup.add(c2);
        this._addLabel(`${q2 >= 0 ? '+' : ''}${q2} μC`, d / 2, 0.68, 0);
        charges.push({ x: d / 2, y: 0, z: 0, q: q2 });
      }

      if (this.showVectors) {
        for (let ix = -3; ix <= 3; ix += 1.5) for (let iy = -2; iy <= 2; iy += 1.3) for (let iz = -1.5; iz <= 1.5; iz += 1.5) {
          let ex = 0, ey = 0, ez = 0;
          charges.forEach((ch) => {
            const dx = ix - ch.x, dy = iy - ch.y, dz = iz - ch.z;
            const r2 = dx*dx + dy*dy + dz*dz;
            if (r2 < 0.7) return;
            const r3 = r2 * Math.sqrt(r2);
            ex += ch.q * dx / r3; ey += ch.q * dy / r3; ez += ch.q * dz / r3;
          });
          const mag = Math.hypot(ex, ey, ez);
          if (mag > 0.08) {
            this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(ex/mag, ey/mag, ez/mag), new THREE.Vector3(ix, iy, iz), Math.min(0.85, 0.3 + mag * 0.25), 0xf59e0b, 0.2, 0.12));
          }
        }
      }
      const F = (9e9 * Math.abs(q1 * q2) * 1e-12) / Math.max(0.1, d * d);
      const dipole = Math.abs(q1) * d;
      this.stepFn = () => {
        this.onTelemetry([['Coulomb Force', `${(F * 1000).toFixed(2)} mN`], ['Dipole p = qd', `${dipole.toFixed(1)} μC·m`], ['Separation d', `${d.toFixed(1)} m`]]);
      };
    }

    /* 9. MAGNETISM & LORENTZ CYCLOTRON HELIX */
    _buildLorentzMag(p) {
      const v = p.v0 ?? 5.0, B = p.B ?? 2.0, q = p.q ?? 1.0, pitchDeg = p.angle ?? 25;
      const pitch = (pitchDeg * Math.PI) / 180;
      const vPerp = v * Math.cos(pitch), vPar = v * Math.sin(pitch);
      const r = Math.min(3.0, Math.max(0.4, vPerp / Math.max(0.3, Math.abs(q) * B)));
      const omega = (q * B) / 1.0;

      // Uniform B-field arrows along Z
      if (this.showVectors) {
        for (let x = -2.4; x <= 2.4; x += 2.4) for (let y = -2.0; y <= 2.0; y += 2.0) {
          this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, -3.5), 7.0, 0x10b981, 0.35, 0.2));
        }
      }
      if (this.showTrails) {
        const pts = [];
        for (let i = 0; i <= 220; i++) {
          const tt = i * 0.04;
          const z = -3.2 + ((vPar * tt * 0.5) % 6.4);
          pts.push(new THREE.Vector3(r * Math.cos(omega * tt), r * Math.sin(omega * tt), z));
        }
        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));
      }
      const part = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      this.rootGroup.add(part);
      const fArrow = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1.1, 0xf59e0b, 0.25, 0.16);
      this.rootGroup.add(fArrow);

      this.stepFn = (t) => {
        const ang = omega * t * 1.4;
        const px = r * Math.cos(ang), py = r * Math.sin(ang);
        const pz = -3.2 + ((vPar * t * 0.65) % 6.4);
        part.position.set(px, py, pz);
        fArrow.visible = this.showVectors;
        if (this.showVectors) {
          fArrow.position.set(px, py, pz);
          fArrow.setDirection(new THREE.Vector3(-px, -py, 0).normalize());
        }
        const T = (2 * Math.PI) / Math.max(0.1, Math.abs(omega));
        this.onTelemetry([
          ['Radius r=mv/qB', `${r.toFixed(2)} m`],
          ['Time Period T', `${T.toFixed(2)} s`],
          ['Pitch = v∥T', `${(vPar * T).toFixed(2)} m`],
          ['Lorentz F', `${(Math.abs(q) * vPerp * B).toFixed(1)} N`]
        ]);
      };
    }

    /* 10. EMI, FARADAY COIL & RLC AC RESONANCE */
    _buildEmiAc(p, sub) {
      const R = p.R ?? 30, L = (p.L ?? 100) / 1000, C = (p.C ?? 100) / 1e6, f = p.f ?? 50;
      const w = 2 * Math.PI * f;
      const XL = w * L, XC = 1 / Math.max(1e-9, w * C);
      const Z = Math.hypot(R, XL - XC);
      const phi = Math.atan2(XL - XC, R);
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));

      if (sub === 'faraday') {
        // 3D Solenoid Coil + Oscillating Bar Magnet
        const pts = [];
        for (let i = 0; i <= 180; i++) {
          const u = i / 180, a = u * 10 * Math.PI * 2;
          pts.push(new THREE.Vector3(-1.5 + u * 3.0, 1.3 * Math.cos(a), 1.3 * Math.sin(a)));
        }
        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xf59e0b })));
        const magN = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
        const magS = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
        const magGrp = new THREE.Group(); magN.position.x = 0.55; magS.position.x = -0.55; magGrp.add(magN, magS);
        this.rootGroup.add(magGrp);
        const spd = p.v0 ?? 2.2;
        this.stepFn = (t) => {
          const x = Math.sin(t * spd) * 2.6;
          const v = Math.cos(t * spd) * 2.6 * spd;
          magGrp.position.x = x;
          const emf = -v * (p.B ?? 1.5) * 4.2;
          this.onTelemetry([['Magnet Speed v', `${v.toFixed(1)} m/s`], ['Induced EMF ε', `${emf.toFixed(1)} V`], ['Lenz Law', emf >= 0 ? 'Opposes approach' : 'Opposes retreat']]);
        };
        return;
      }

      // 3D Rotating AC Phasor Diagram (VR, VL, VC, Vnet)
      const vr = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), Math.min(3.0, R / 20), 0x10b981, 0.3, 0.2);
      const vl = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), Math.min(3.0, XL / 20), 0x3b82f6, 0.3, 0.2);
      const vc = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), Math.min(3.0, XC / 20), 0xef4444, 0.3, 0.2);
      const vnet = new THREE.ArrowHelper(new THREE.Vector3(Math.cos(phi), Math.sin(phi), 0), new THREE.Vector3(), Math.min(3.4, Z / 20), 0xf59e0b, 0.34, 0.22);
      const phasorGrp = new THREE.Group();
      phasorGrp.add(vr, vl, vc, vnet);
      this.rootGroup.add(phasorGrp);
      this._addLabel('R (in-phase)', 2.1, -0.3, 0);
      this._addLabel('XL (+90°)', 0, 2.3, 0);
      this._addLabel('XC (−90°)', 0, -2.3, 0);

      this.stepFn = (t) => {
        phasorGrp.rotation.z = t * 1.4;
        this.onTelemetry([
          ['XL / XC', `${XL.toFixed(1)} Ω / ${XC.toFixed(1)} Ω`],
          ['Impedance Z', `${Z.toFixed(1)} Ω`],
          ['Phase φ', `${(phi * 180 / Math.PI).toFixed(1)}°`],
          ['Resonance f₀', `${f0.toFixed(1)} Hz`]
        ]);
      };
    }

    /* 11. RAY OPTICS (LENS, MIRROR, PRISM, TIR) */
    _buildRayOptics(p, sub) {
      // Optical axis
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6, 0, 0), new THREE.Vector3(6, 0, 0)]), new THREE.LineBasicMaterial({ color: 0x64748b })));

      if (sub === 'prism' || sub === 'tir') {
        const n = p.n ?? 1.52, incDeg = p.angle ?? 42;
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1.4, 3), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, roughness: 0.1 }));
        glass.rotation.x = Math.PI / 2;
        this.rootGroup.add(glass);
        const iRad = (incDeg * Math.PI) / 180;
        const sinR = Math.sin(iRad) / n;
        const critDeg = (Math.asin(Math.min(1, 1 / n)) * 180) / Math.PI;
        const isTir = sub === 'tir' && incDeg > critDeg;
        const rRad = Math.asin(Math.min(0.99, sinR));

        const inPts = [new THREE.Vector3(-4.5, -Math.tan(iRad) * 2.5, 0), new THREE.Vector3(-0.7, 0, 0)];
        this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(inPts), new THREE.LineBasicMaterial({ color: 0xfacc15 })));
        const outCols = isTir ? [0xef4444] : [0xef4444, 0x22c55e, 0x3b82f6];
        outCols.forEach((col, idx) => {
          const disp = isTir ? -iRad : (rRad + idx * 0.08);
          const end = isTir ? new THREE.Vector3(-3.8, Math.tan(iRad) * 2.5, 0) : new THREE.Vector3(4.5, -Math.sin(disp) * 3.0, 0);
          this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.7, 0, 0), new THREE.Vector3(0.7, 0, 0), end]), new THREE.LineBasicMaterial({ color: col })));
        });
        this.stepFn = () => {
          this.onTelemetry([['Refractive Index n', n.toFixed(2)], ['Critical Angle ic', `${critDeg.toFixed(1)}°`], ['Status', isTir ? 'TOTAL INTERNAL REFLECTION' : `Refracted (r=${(rRad*180/Math.PI).toFixed(1)}°)`]]);
        };
        return;
      }

      // Thin Convex / Concave Lens Ray Tracer
      const u = -(p.u ?? 3.2), f = p.f ?? 1.6;
      const lens = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 18), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 }));
      lens.scale.set(0.18, 1.35, 1.35);
      this.rootGroup.add(lens);
      const v = 1 / (1 / f + 1 / u);
      const m = v / u;
      const objH = 1.2, imgH = objH * m;

      // Object arrow
      this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(u, 0, 0), objH, 0x10b981, 0.25, 0.16));
      this._addLabel('Object', u, objH + 0.35, 0);

      // Image arrow (clamped for viewport)
      const vClamp = Math.max(-5.5, Math.min(5.5, v));
      const hClamp = Math.max(-2.6, Math.min(2.6, imgH));
      if (Math.abs(hClamp) > 0.05) {
        this.rootGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, hClamp >= 0 ? 1 : -1, 0), new THREE.Vector3(vClamp, 0, 0), Math.abs(hClamp), 0xef4444, 0.25, 0.16));
        this._addLabel(v > 0 ? 'Real Image' : 'Virtual Image', vClamp, hClamp + (hClamp >= 0 ? 0.35 : -0.35), 0);
      }

      // Principal Rays
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(u, objH, 0), new THREE.Vector3(0, objH, 0), new THREE.Vector3(vClamp, hClamp, 0)]), new THREE.LineBasicMaterial({ color: 0xf59e0b })));
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(u, objH, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(vClamp, hClamp, 0)]), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));

      this.stepFn = () => {
        this.onTelemetry([
          ['Object u', `${u.toFixed(1)} cm`],
          ['Image v', Math.abs(v) > 50 ? '∞' : `${v.toFixed(2)} cm`],
          ['Magnification m', Math.abs(m) > 20 ? '∞' : `${m.toFixed(2)}×`],
          ['Nature', v > 0 ? 'Real & Inverted' : 'Virtual & Erect']
        ]);
      };
    }

    /* 12. WAVE OPTICS (YDSE, DIFFRACTION & POLARIZATION) */
    _buildWaveOptics(p, sub) {
      const lam = p.lam ?? 550; // nm
      const d = p.d ?? 1.2; // mm
      const D = p.D ?? 2.0; // m
      const colHex = wavelengthToHex(lam);

      if (sub === 'polarizer') {
        const thetaDeg = p.angle ?? 45;
        const pol1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 3.0), new THREE.MeshStandardMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.35 })); pol1.position.x = -1.6;
        const pol2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 3.0), new THREE.MeshStandardMaterial({ color: 0xef4444, transparent: true, opacity: 0.35 })); pol2.position.x = 1.6;
        pol2.rotation.x = (thetaDeg * Math.PI) / 180;
        this.rootGroup.add(pol1, pol2);
        const Iratio = Math.pow(Math.cos((thetaDeg * Math.PI) / 180), 2);
        const waveLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: colHex }));
        this.rootGroup.add(waveLine);
        this.stepFn = (t) => {
          const pts = [];
          for (let i = 0; i <= 100; i++) {
            const x = -4.5 + (i / 100) * 9.0;
            const amp = x < -1.6 ? 1.1 : (x < 1.6 ? 0.9 : 0.9 * Math.sqrt(Iratio));
            pts.push(new THREE.Vector3(x, amp * Math.sin(x * 2.5 - t * 4), 0));
          }
          waveLine.geometry.setFromPoints(pts);
          this.onTelemetry([['Angle θ', `${thetaDeg}°`], ['Malus I/I₀', `${(Iratio * 100).toFixed(1)}%`], ['cos²θ', Iratio.toFixed(3)]]);
        };
        return;
      }

      // YDSE / Single Slit 3D Glowing Interference Fringe Screen
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.0, 3.0), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      barrier.position.x = -2.4;
      this.rootGroup.add(barrier);

      const beta = (lam * 1e-6 * D) / Math.max(0.2, d); // mm
      for (let i = -14; i <= 14; i++) {
        const y = i * 0.22;
        const phase = (Math.PI * d * y) / (lam * 0.0014 * D);
        const I = sub === 'single_slit'
          ? (Math.abs(phase) < 0.01 ? 1 : Math.pow(Math.sin(phase) / phase, 2))
          : Math.pow(Math.cos(phase), 2);
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(0.18 + I * 0.9, 0.19, 2.2),
          new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: I * 0.85, transparent: true, opacity: 0.25 + I * 0.75 })
        );
        strip.position.set(2.8, y, 0);
        this.rootGroup.add(strip);
      }
      // Coherent laser rays
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.4, 0.5, 0), new THREE.Vector3(2.8, 0, 0), new THREE.Vector3(-2.4, -0.5, 0)]), new THREE.LineBasicMaterial({ color: colHex })));
      this.stepFn = () => {
        this.onTelemetry([
          ['Wavelength λ', `${lam} nm`],
          ['Fringe Width β', `${beta.toFixed(2)} mm`],
          ['Slit Sep d', `${d.toFixed(1)} mm`],
          ['Screen D', `${D.toFixed(1)} m`]
        ]);
      };
    }

    /* 13. MODERN PHYSICS & QUANTUM (PHOTOELECTRIC, BOHR, NUCLEAR) */
    _buildModernQuantum(p, sub) {
      if (sub === 'photoelectric') {
        const lam = p.lam ?? 380, phi = p.phi ?? 2.3;
        const Ephoton = 1240 / lam; // eV
        const keMax = Math.max(0, Ephoton - phi);
        const colHex = wavelengthToHex(Math.max(380, Math.min(750, lam)));
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 2.6), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.2 }));
        plate.position.x = -2.2;
        this.rootGroup.add(plate);
        const photon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: 0.8 }));
        const elec = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshStandardMaterial({ color: 0x06b6d4 }));
        this.rootGroup.add(photon, elec);
        this.stepFn = (t) => {
          const cyc = (t * 0.85) % 1;
          if (cyc < 0.5) {
            const u = cyc * 2;
            photon.position.set(2.2 - u * 4.2, 1.8 - u * 1.8, 0);
            elec.visible = false;
          } else {
            const u = (cyc - 0.5) * 2;
            photon.position.set(-2.1, 0, 0);
            elec.visible = keMax > 0;
            elec.position.set(-2.0 + u * (1.2 + keMax * 1.6), -u * 0.5, 0);
          }
          this.onTelemetry([
            ['Photon hν', `${Ephoton.toFixed(2)} eV`],
            ['Work Func φ₀', `${phi.toFixed(2)} eV`],
            ['KE_max / V₀', keMax > 0 ? `${keMax.toFixed(2)} eV (${keMax.toFixed(2)} V)` : 'NO EMISSION (ν < ν₀)']
          ]);
        };
        return;
      }

      // Bohr Atom / Nuclear Decay
      const n = Math.round(p.n ?? 3), Z = Math.round(p.Z ?? 1);
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      this.rootGroup.add(nuc);
      const rOrb = 0.7 + n * 0.62;
      const pts = [];
      for (let i = 0; i <= 100; i++) {
        const a = (i / 100) * Math.PI * 2;
        pts.push(new THREE.Vector3(rOrb * Math.cos(a), 0, rOrb * Math.sin(a)));
      }
      this.rootGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b82f6 })));
      const eMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshStandardMaterial({ color: 0x06b6d4 }));
      this.rootGroup.add(eMesh);
      const En = (-13.6 * Z * Z) / (n * n);
      const rn = (0.529 * n * n) / Z;
      this.stepFn = (t) => {
        const a = t * (2.5 / n);
        eMesh.position.set(rOrb * Math.cos(a), 0, rOrb * Math.sin(a));
        this.onTelemetry([['Energy Eₙ', `${En.toFixed(2)} eV`], ['Radius rₙ', `${rn.toFixed(2)} Å`], ['Ang. Mom L', `${n} h/2π`], ['Speed vₙ', `${(2.18 * Z / n).toFixed(2)}×10⁶ m/s`]]);
      };
    }

    /* 14. SEMICONDUCTORS (p-n JUNCTION DEPLETION LAYER) */
    _buildSemiconductor(p) {
      const V = p.V ?? 0.4; // -3V Reverse to +1V Forward
      const depWidth = Math.max(0.28, Math.min(2.6, 1.15 - V * 0.65));
      const pSide = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), new THREE.MeshStandardMaterial({ color: 0xef4444, transparent: true, opacity: 0.35 }));
      pSide.position.x = -1.2 - depWidth / 2;
      const nSide = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x2563eb, transparent: true, opacity: 0.35 }));
      nSide.position.x = 1.2 + depWidth / 2;
      const dep = new THREE.Mesh(new THREE.BoxGeometry(depWidth, 2.22, 1.62), new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 }));
      this.rootGroup.add(pSide, nSide, dep);
      this._addLabel('p-type (Holes)', -2.2, 1.4, 0);
      this._addLabel('Depletion Layer', 0, 1.45, 0);
      this._addLabel('n-type (e⁻)', 2.2, 1.4, 0);

      const carriers = [];
      for (let i = 0; i < 16; i++) {
        const isE = i >= 8;
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: isE ? 0x38bdf8 : 0xf43f5e }));
        m.position.set(isE ? 1.5 + Math.random()*1.5 : -1.5 - Math.random()*1.5, (Math.random()-0.5)*1.6, (Math.random()-0.5)*1.1);
        this.rootGroup.add(m);
        carriers.push({ m, isE });
      }
      const I_mA = V > 0.65 ? (Math.exp((V - 0.65) * 6) * 2.5) : (V < 0 ? -0.002 : 0.05);
      this.stepFn = (_t, dt) => {
        const flow = V > 0.65 ? 2.4 : 0.0;
        carriers.forEach((c) => {
          if (flow > 0) {
            c.m.position.x += (c.isE ? -1 : 1) * dt * flow;
            if (c.isE && c.m.position.x < -3.0) c.m.position.x = 3.0;
            if (!c.isE && c.m.position.x > 3.0) c.m.position.x = -3.0;
          }
        });
        this.onTelemetry([
          ['Bias Mode', V > 0.05 ? 'FORWARD BIAS' : (V < -0.05 ? 'REVERSE BIAS' : 'UNBIASED')],
          ['Voltage V', `${V.toFixed(2)} V`],
          ['Depletion Width', `${depWidth.toFixed(2)} μm`],
          ['Current I', `${I_mA.toFixed(2)} mA`]
        ]);
      };
    }

    _updateLabels() {
      const w = this.container.clientWidth, h = this.container.clientHeight;
      const tmp = new THREE.Vector3();
      this.labelAnchors.forEach((item) => {
        tmp.copy(item.pos).applyMatrix4(this.rootGroup.matrixWorld).project(this.camera);
        if (tmp.z > 1) item.el.style.display = 'none';
        else {
          item.el.style.display = 'block';
          item.el.style.left = ((tmp.x * 0.5 + 0.5) * w) + 'px';
          item.el.style.top = ((-tmp.y * 0.5 + 0.5) * h) + 'px';
        }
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
