import * as THREE from "three";
import { TECH_ARCH } from "./techConfig";
import type { TechLayout } from "./types";

/** side wall with a rounded top-REAR corner. Local z = 0 is the back; it runs toward +z. */
export function createSideWallGeometry(
	depth: number,
	height: number,
	thickness: number,
	radius = 0.28,
) {
	const s = new THREE.Shape();
	s.moveTo(0, 0);
	s.lineTo(depth, 0);
	s.lineTo(depth, height);
	s.lineTo(radius, height);
	s.quadraticCurveTo(0, height, 0, height - radius);
	s.lineTo(0, 0);
	const g = new THREE.ExtrudeGeometry(s, {
		depth: thickness,
		bevelEnabled: false,
		curveSegments: 12,
	});
	g.rotateY(-Math.PI / 2); // shape x -> world +z
	g.translate(thickness / 2, 0, 0); // centred on x = 0
	return g;
}

/** the signature U-shaped front arch with rounded inner and outer corners */
export function createArchGeometry(layout: TechLayout) {
	const W = layout.halfW;
	const H = layout.height;
	const { radius: R, leg, beam, innerRadius: r, depth } = TECH_ARCH;

	const s = new THREE.Shape();
	s.moveTo(-W, 0);
	s.lineTo(-W, H - R);
	s.absarc(-W + R, H - R, R, Math.PI, Math.PI / 2, true);
	s.lineTo(W - R, H);
	s.absarc(W - R, H - R, R, Math.PI / 2, 0, true);
	s.lineTo(W, 0);
	s.lineTo(W - leg, 0);
	s.lineTo(W - leg, H - beam - r);
	s.absarc(W - leg - r, H - beam - r, r, 0, Math.PI / 2, false);
	s.lineTo(-W + leg + r, H - beam);
	s.absarc(-W + leg + r, H - beam - r, r, Math.PI / 2, Math.PI, false);
	s.lineTo(-W + leg, 0);
	s.closePath();

	return new THREE.ExtrudeGeometry(s, {
		depth,
		bevelEnabled: true,
		bevelThickness: 0.025,
		bevelSize: 0.02,
		bevelSegments: 3,
		curveSegments: 24,
	});
}

function archTrimPath(
	halfWidth: number,
	topY: number,
	radius: number,
	z: number,
) {
	const path = new THREE.CurvePath<THREE.Vector3>();
	const segs = 28;
	const v = (x: number, y: number) => new THREE.Vector3(x, y, z);
	const arc = (cx: number, cy: number, from: number, to: number) => {
		const pts: THREE.Vector3[] = [];
		for (let i = 0; i <= segs; i++) {
			const a = from + (to - from) * (i / segs);
			pts.push(v(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius));
		}
		return new THREE.CatmullRomCurve3(pts);
	};
	path.add(
		new THREE.LineCurve3(v(-halfWidth, 0), v(-halfWidth, topY - radius)),
	);
	path.add(arc(-halfWidth + radius, topY - radius, Math.PI, Math.PI / 2));
	path.add(
		new THREE.LineCurve3(
			v(-halfWidth + radius, topY),
			v(halfWidth - radius, topY),
		),
	);
	path.add(arc(halfWidth - radius, topY - radius, Math.PI / 2, 0));
	path.add(
		new THREE.LineCurve3(v(halfWidth, topY - radius), v(halfWidth, 0)),
	);
	return path;
}

/** continuous glowing LED tube that follows the arch outline */
export function createArchTrimGeometry(
	halfWidth: number,
	topY: number,
	radius: number,
	z: number,
	tubeRadius: number,
) {
	return new THREE.TubeGeometry(
		archTrimPath(halfWidth, topY, radius, z),
		96,
		tubeRadius,
		8,
		false,
	);
}

/** curved wooden lounge floor on the right side of the platform (top at y = 0.01) */
export function createWoodFloorGeometry(layout: TechLayout) {
	const { halfW, halfD } = layout;
	const x0 = halfW * 0.37;
	const x1 = halfW - 0.08;
	const x2 = halfW * 0.43;
	const z0 = -halfD + 0.07;
	const z1 = halfD - 0.03;

	const s = new THREE.Shape();
	s.moveTo(x0, z0);
	s.lineTo(x1, z0);
	s.lineTo(x1, z1);
	s.lineTo(x2, z1);
	s.quadraticCurveTo(halfW * 0.23, halfD * 0.267, x0, z0);

	const g = new THREE.ExtrudeGeometry(s, {
		depth: 0.008,
		bevelEnabled: false,
	});
	g.rotateX(Math.PI / 2); // shape y -> world z, thickness goes down
	return g;
}
