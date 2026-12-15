// Circle-vs-world collision, adapted from Dead Weight.
// Colliders: {x,z,r} circles or {x,z,hx,hz,rot} oriented boxes (rot = three.js rotation.y).
export function resolveCircle(pos, radius, colliders) {
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (c.r !== undefined) {
      const dx = pos.x - c.x, dz = pos.z - c.z, min = c.r + radius, d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 1e-10) { const d = Math.sqrt(d2); pos.x = c.x + (dx / d) * min; pos.z = c.z + (dz / d) * min; }
    } else {
      const rot = c.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot), dx = pos.x - c.x, dz = pos.z - c.z;
      const br = Math.hypot(c.hx, c.hz) + radius; if (dx * dx + dz * dz > br * br) continue;
      const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
      const ox = c.hx + radius - Math.abs(lx), oz = c.hz + radius - Math.abs(lz);
      if (ox > 0 && oz > 0) {
        let nx = lx, nz = lz;
        if (ox < oz) nx = Math.sign(lx || 1) * (c.hx + radius); else nz = Math.sign(lz || 1) * (c.hz + radius);
        pos.x = c.x + nx * cs + nz * sn; pos.z = c.z - nx * sn + nz * cs;
      }
    }
  }
}

export function pointInPolygon(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function signedArea(poly) { let a = 0; for (let i = 0; i < poly.length; i++) { const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % poly.length]; a += x1 * z2 - x2 * z1; } return a / 2; }

// Keeps a circle inside the country outline: the invisible "edge of the map" wall.
export function constrainToPolygon(pos, radius, poly, sign = Math.sign(signedArea(poly)) || 1) {
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < poly.length; i++) {
      const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length];
      const ex = bx - ax, ez = bz - az, len2 = ex * ex + ez * ez;
      let t = ((pos.x - ax) * ex + (pos.z - az) * ez) / len2; t = Math.max(0, Math.min(1, t));
      const cx = ax + ex * t, cz = az + ez * t, len = Math.sqrt(len2);
      const nx = (sign > 0 ? -ez : ez) / len, nz = (sign > 0 ? ex : -ex) / len; // inward normal
      const dx = pos.x - cx, dz = pos.z - cz, side = dx * nx + dz * nz;
      if (side < radius) { pos.x = cx + nx * radius; pos.z = cz + nz * radius; }
    }
  }
}

// Distance from a point to the nearest outline edge (used to fade the sound of the sea).
export function distanceToEdge(x, z, poly) {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length];
    const ex = bx - ax, ez = bz - az; let t = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez); t = Math.max(0, Math.min(1, t));
    best = Math.min(best, Math.hypot(x - (ax + ex * t), z - (az + ez * t)));
  }
  return best;
}
