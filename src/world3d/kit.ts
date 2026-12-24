import {
    BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, Euler, ExtrudeGeometry, LatheGeometry,
    Matrix3, Matrix4, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3,
} from 'three';

export type Vec = readonly [number, number, number];
export type Paint = (p: Vector3, c: Color, n: Vector3) => void;

export interface PartOptions {
    at?: Vec;
    /** Euler angles in degrees */
    rot?: Vec;
    scale?: number | Vec;
    /** Length of the fur on this part, 0 = smooth */
    fur?: number | ((p: Vector3) => number);
    /** Where the fur is combed to */
    comb?: Vec | ((p: Vector3) => Vec);
    /** Wet or polished: eyes, noses, glass */
    gloss?: boolean;
    /** 1 = lights up at night (windows, lamps) */
    glow?: number;
    /** Moves points before anything else */
    warp?: (p: Vector3) => void;
    /** Colours a point; gets its place in the part's own space */
    paint?: Paint;
    /** Multiplies the number of segments */
    detail?: number;
}

const RAD = Math.PI / 180;
const m4 = new Matrix4(), m3 = new Matrix3(), q = new Quaternion(), e = new Euler(), v = new Vector3(), n = new Vector3(), s = new Vector3(), t = new Vector3(), col = new Color();

function matrix({ at = [0, 0, 0], rot = [0, 0, 0], scale = 1 }: PartOptions, out: Matrix4) {
    q.setFromEuler(e.set(rot[0] * RAD, rot[1] * RAD, rot[2] * RAD));
    if (typeof scale === 'number') s.setScalar(scale); else s.set(scale[0], scale[1], scale[2]);
    return out.compose(t.set(at[0], at[1], at[2]), q, s);
}

/** Normals that ignore seams: points at the same place share one normal */
function smoothNormals(geo: BufferGeometry) {
    const pos = geo.getAttribute('position'), index = geo.getIndex()!, sums = new Map<string, Vector3>();
    const key = (i: number) => `${Math.round(pos.getX(i) * 5e3)},${Math.round(pos.getY(i) * 5e3)},${Math.round(pos.getZ(i) * 5e3)}`;
    const a = new Vector3(), b = new Vector3(), c = new Vector3();
    for (let i = 0; i < index.count; i += 3) {
        const ids = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
        a.fromBufferAttribute(pos, ids[0]); b.fromBufferAttribute(pos, ids[1]); c.fromBufferAttribute(pos, ids[2]);
        const face = c.sub(b).cross(a.sub(b));
        for (const id of ids) {
            const k = key(id), sum = sums.get(k);
            if (sum) sum.add(face); else sums.set(k, face.clone());
        }
    }
    const normals = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) n.copy(sums.get(key(i)) ?? n.set(0, 1, 0)).normalize().toArray(normals, i * 3);
    geo.setAttribute('normal', new BufferAttribute(normals, 3));
}

/** Box with round edges: all points are pulled onto a smaller box plus a radius */
function roundBox(w: number, h: number, d: number, r: number, steps: number) {
    const half = [w / 2, h / 2, d / 2], pos: number[] = [], nor: number[] = [], idx: number[] = [];
    const stops = (a: number) => {
        const out: number[] = [];
        for (let i = 0; i <= steps; i++) out.push(-a + (r * i) / steps);
        for (let i = 0; i <= steps; i++) out.push(a - r + (r * i) / steps);
        return out;
    };
    for (let axis = 0; axis < 3; axis++) {
        const u = (axis + 1) % 3, w2 = (axis + 2) % 3, us = stops(half[u]), ws = stops(half[w2]);
        for (const side of [-1, 1]) {
            const base = pos.length / 3;
            for (const b of ws) for (const a of us) {
                const p = [0, 0, 0];
                p[axis] = side * half[axis]; p[u] = a; p[w2] = b;
                const inner = p.map((x, i) => Math.max(-half[i] + r, Math.min(half[i] - r, x)));
                const dir = p.map((x, i) => x - inner[i]), len = Math.hypot(...dir) || 1;
                for (let i = 0; i < 3; i++) { nor.push(dir[i] / len); pos.push(inner[i] + (dir[i] / len) * r); }
            }
            const row = us.length;
            for (let j = 0; j < ws.length - 1; j++) for (let i = 0; i < row - 1; i++) {
                const a = base + j * row + i, b = a + 1, c = a + row, k = c + 1;
                if (side > 0) idx.push(a, b, k, a, k, c); else idx.push(a, k, b, a, c, k);
            }
        }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    geo.setIndex(idx);
    return geo;
}

/**
 * Collects simple shapes into one mesh with vertex colours, so that a whole house or animal is a single draw call.
 * `fine` sets how round things are: 1 for the live island, 3 and more for the rendered pictures.
 */
export class Kit {
    private readonly pos: number[] = [];
    private readonly nor: number[] = [];
    private readonly rgb: number[] = [];
    private readonly fx: number[] = [];
    private readonly comb: number[] = [];
    private readonly idx: number[] = [];
    private readonly stack: Matrix4[] = [new Matrix4()];
    readonly fine: number;

    constructor(fine = 1) {
        this.fine = fine;
    }

    private seg(base: number, o: PartOptions, min = 4) {
        return Math.max(min, Math.round(base * this.fine * (o.detail ?? 1)));
    }

    /** Size after all scaling; small things need fewer corners */
    private real(r: number, { scale = 1 }: PartOptions) {
        return r * this.stack[this.stack.length - 1].getMaxScaleOnAxis() * (typeof scale === 'number' ? scale : Math.max(...scale.map(Math.abs)));
    }

    add(geo: BufferGeometry, color: string, o: PartOptions = {}) {
        if (!geo.getIndex()) geo.setIndex([...Array(geo.getAttribute('position').count).keys()]);
        const p = geo.getAttribute('position');
        if (o.warp) {
            for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); o.warp(v); p.setXYZ(i, v.x, v.y, v.z); }
            smoothNormals(geo);
        }
        const nn = geo.getAttribute('normal'), base = this.pos.length / 3;
        const world = matrix(o, m4).premultiply(this.stack[this.stack.length - 1]);
        m3.getNormalMatrix(world);
        const flip = world.determinant() < 0;
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i); n.fromBufferAttribute(nn, i);
            col.set(color);
            o.paint?.(v, col, n);
            const fur = o.gloss ? -1 : typeof o.fur === 'function' ? o.fur(v) : o.fur ?? 0, comb = typeof o.comb === 'function' ? o.comb(v) : o.comb ?? [0, -1, 0];
            v.applyMatrix4(world); n.applyMatrix3(m3).normalize();
            this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.rgb.push(col.r, col.g, col.b); this.fx.push(fur, o.glow ?? 0);
            if (this.fine >= 2) { t.set(comb[0], comb[1], comb[2]).applyMatrix3(m3).normalize(); this.comb.push(t.x, t.y, t.z); }
        }
        const index = geo.getIndex()!;
        for (let i = 0; i < index.count; i += 3) {
            const a = base + index.getX(i), b = base + index.getX(i + 1), c = base + index.getX(i + 2);
            if (flip) this.idx.push(a, c, b); else this.idx.push(a, b, c);
        }
        geo.dispose();
        return this;
    }

    /** Takes over a finished model with its colours */
    merge(geo: BufferGeometry, o: PartOptions = {}) {
        const p = geo.getAttribute('position'), nn = geo.getAttribute('normal'), c = geo.getAttribute('color'), f = geo.getAttribute('fx'), h = geo.getAttribute('comb'), base = this.pos.length / 3;
        const world = matrix(o, m4).premultiply(this.stack[this.stack.length - 1]);
        m3.getNormalMatrix(world);
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).applyMatrix4(world); n.fromBufferAttribute(nn, i).applyMatrix3(m3).normalize();
            this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.rgb.push(c.getX(i), c.getY(i), c.getZ(i)); this.fx.push(f.getX(i), f.getY(i));
            if (this.fine >= 2) { if (h) t.fromBufferAttribute(h, i).applyMatrix3(m3).normalize(); else t.set(0, -1, 0); this.comb.push(t.x, t.y, t.z); }
        }
        const index = geo.getIndex()!;
        for (let i = 0; i < index.count; i++) this.idx.push(base + index.getX(i));
        return this;
    }

    /** Everything built inside `build` is moved together */
    group(o: PartOptions, build: () => void) {
        this.stack.push(matrix(o, new Matrix4()).premultiply(this.stack[this.stack.length - 1]));
        build();
        this.stack.pop();
        return this;
    }

    /** The same thing on the left and, mirrored, on the right */
    both(build: () => void) {
        build();
        return this.group({ scale: [-1, 1, 1] }, build);
    }

    ball(r: number, color: string, o: PartOptions = {}) {
        const big = this.real(r, o), k = this.seg(big < 0.03 ? 3.6 : big < 0.06 ? 5 : big < 0.12 ? 6.5 : big < 0.3 ? 9.5 : 13, o, 4);
        return this.add(new SphereGeometry(r, Math.round(k * 1.5), k), color, o);
    }

    box(w: number, h: number, d: number, color: string, o: PartOptions & { round?: number } = {}) {
        const r = Math.min(o.round ?? Math.min(w, h, d) * 0.18, Math.min(w, h, d) / 2 - 1e-4);
        return this.add(roundBox(w, h, d, r, this.fine > 1 ? Math.ceil(this.fine * 1.5) : 1), color, o);
    }

    /** Upright pole; stands on its foot */
    rod(bottom: number, top: number, h: number, color: string, o: PartOptions & { open?: boolean } = {}) {
        const geo = new CylinderGeometry(top, bottom, h, this.seg(Math.max(bottom, top) < 0.04 ? 5 : Math.max(bottom, top) < 0.1 ? 7 : 16, o, 5), o.warp ? this.seg(6, o) : 1, o.open ?? false);
        geo.translate(0, h / 2, 0);
        return this.add(geo, color, o);
    }

    ring(r: number, tube: number, color: string, o: PartOptions & { arc?: number } = {}) {
        return this.add(new TorusGeometry(r, tube, this.seg(tube < 0.03 ? 4 : 6, o), this.seg(r < 0.12 ? 11 : r < 0.3 ? 16 : 28, o, 8), (o.arc ?? 360) * RAD), color, o);
    }

    /** Turned on a lathe; points are [radius, height] from bottom to top */
    lathe(points: [number, number][], color: string, o: PartOptions = {}) {
        const geo = new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), this.seg(16, o, 8));
        return this.add(geo, color, o);
    }

    /** Soft sausage through the points; the radius may change along the way */
    tube(points: Vec[], radius: number | ((t: number) => number), color: string, o: PartOptions & { closed?: boolean } = {}) {
        const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)), o.closed ?? false);
        const thin = (typeof radius === 'number' ? radius : radius(0.5)) < 0.03, along = this.seg(Math.max(thin ? 6 : 8, points.length * (thin ? 2.6 : 4)), o), around = this.seg(thin ? 4 : 8, o, 4);
        const frames = curve.computeFrenetFrames(along, o.closed ?? false), pos: number[] = [], nor: number[] = [], idx: number[] = [];
        for (let i = 0; i <= along; i++) {
            const at = curve.getPointAt(i / along), r = typeof radius === 'number' ? radius : radius(i / along);
            for (let j = 0; j <= around; j++) {
                const a = (j / around) * Math.PI * 2;
                n.copy(frames.normals[i]).multiplyScalar(-Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a)).normalize();
                pos.push(at.x + n.x * r, at.y + n.y * r, at.z + n.z * r); nor.push(n.x, n.y, n.z);
                if (i < along && j < around) { const k = i * (around + 1) + j, l = k + around + 1; idx.push(k, l, k + 1, l, l + 1, k + 1); }
            }
        }
        const geo = new BufferGeometry();
        geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
        geo.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
        geo.setIndex(idx);
        if (typeof radius === 'function' && !o.warp) smoothNormals(geo);
        return this.add(geo, color, o);
    }

    /** Flat shape cut out of a thick plate, with soft edges. Lies in the x-y plane, centred in depth */
    plate(shape: Shape | [number, number][], depth: number, color: string, o: PartOptions & { bevel?: number } = {}) {
        const bevel = Math.min(o.bevel ?? depth * 0.25, depth / 2 - 1e-3);
        const outline = shape instanceof Shape ? shape : new Shape(shape.map(([x, y]) => new Vector2(x, y)));
        const geo = new ExtrudeGeometry(outline, { depth: Math.max(1e-3, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: this.fine > 1 ? 4 : 1, curveSegments: this.seg(6, o) });
        geo.translate(0, 0, -depth / 2 + bevel);
        return this.add(geo, color, o);
    }

    get empty() {
        return this.idx.length === 0;
    }

    build() {
        const geo = new BufferGeometry(), count = this.pos.length / 3;
        geo.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3));
        geo.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3));
        geo.setAttribute('color', new BufferAttribute(new Float32Array(this.rgb), 3));
        geo.setAttribute('fx', new BufferAttribute(new Float32Array(this.fx), 2));
        if (this.comb.length) geo.setAttribute('comb', new BufferAttribute(new Float32Array(this.comb), 3));
        geo.setIndex(new BufferAttribute(count > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
        geo.computeBoundingSphere();
        return geo;
    }
}

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
export const smooth = (lo: number, hi: number, x: number) => { const k = clamp((x - lo) / (hi - lo)); return k * k * (3 - 2 * k); };

/** Two colours with a soft border; `k` 0 = first, 1 = second */
export function blend(c: Color, a: string, b: string, k: number) {
    c.set(a);
    if (k > 0) c.lerp(blendTo.set(b), clamp(k));
}
const blendTo = new Color();

export function starShape(outer: number, inner: number, points = 5) {
    const shape = new Shape();
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 ? inner : outer, a = Math.PI / 2 + (i * Math.PI) / points;
        if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r); else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();
    return shape;
}

export function heartShape(size: number) {
    const k = size, shape = new Shape();
    shape.moveTo(0, -0.9 * k);
    shape.bezierCurveTo(-1.5 * k, 0.1 * k, -0.9 * k, 1.05 * k, 0, 0.45 * k);
    shape.bezierCurveTo(0.9 * k, 1.05 * k, 1.5 * k, 0.1 * k, 0, -0.9 * k);
    return shape;
}
