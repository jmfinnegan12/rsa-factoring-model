// The maths for the RSA factoring model. Reads the config in inputs.json.
// Each size is factored and published by a year if any one path gets there: quantum (machine meets the spec and the result is published),
// brute force with the known method, or a new classical method. Paths are treated as independent.
// The RSA-2048 quantum curve is the RSA-1024 curve stretched in time from today, so its base-case year lands where it is set.
(function () {
  // straight line through points [[t, p], ...], flat after the last point; 0 today unless a point is set for this year
  function interp(pts, t) {
    const all = pts[0][0] > 0 ? [[0, 0]].concat(pts) : pts;
    if (t <= all[0][0]) return all[0][1];
    for (let i = 1; i < all.length; i++) {
      const [t0, p0] = all[i - 1], [t1, p1] = all[i];
      if (t <= t1) return p0 + (p1 - p0) * (t - t0) / (t1 - t0);
    }
    return all[all.length - 1][1];
  }
  const points = (obj, y0) => Object.keys(obj).map((y) => [Number(y) - y0, obj[y]]).sort((a, b) => a[0] - b[0]);

  function fromConfig(cfg) {
    const Y0 = cfg.start_year;
    const YEARS = []; for (let y = Y0; y <= cfg.end_year; y++) YEARS.push(y);
    const DEFAULTS = JSON.parse(JSON.stringify(cfg));

    function run(prm) {
      const q1 = points(prm.quantum_1024, Y0);
      const k = (prm.base_2048 - Y0) / (prm.base_1024 - Y0);
      const q2 = q1.map(([t, p]) => [t * k, p]);
      const bf1 = points(prm.brute_force_1024, Y0);
      const rows = YEARS.map((y) => {
        const t = y - Y0;
        const s1 = { quantum: interp(q1, t) * prm.published_given_quantum['1024'], brute: interp(bf1, t), method: prm.new_method };
        const s2 = { quantum: interp(q2, t) * prm.published_given_quantum['2048'], brute: prm.brute_force_2048, method: prm.new_method };
        const any = (s) => 1 - (1 - s.quantum) * (1 - s.brute) * (1 - s.method);
        return { year: y, r1024: any(s1), r2048: any(s2), paths: { '1024': s1, '2048': s2 } };
      });
      return { rows, stretch: k };
    }
    return { DEFAULTS, AS_OF: cfg.as_of, YEARS, run };
  }
  window.RsaModel = { fromConfig };
})();
