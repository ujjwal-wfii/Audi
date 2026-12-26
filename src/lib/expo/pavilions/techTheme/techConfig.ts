import type { TechLayout } from "./types";

export const TECH_COLORS = {
	wall: 0x4f6172,
	white: 0xf2f4f5,
	floor: 0x8a8f94,
	wood: 0xb98a5e,
	coral: 0xd9796a,
	cyan: 0x7fe3ff,
	silver: 0xcbd5e1,
	warm: 0xffe4b5,
} as const;

export const TECH_ARCH = {
	radius: 0.65,
	leg: 0.25,
	beam: 0.85,
	innerRadius: 0.35,
	depth: 0.32,
} as const;

// the furniture layout was designed on a 10 x 4.5 footprint
const REF_WIDTH = 10;
const REF_DEPTH = 4.5;

export function resolveTechLayout(
	size: readonly [number, number, number],
): TechLayout {
	const [width, height, depth] = size;
	const halfW = width / 2;
	const halfD = depth / 2;
	const frontZ = halfD;
	const beamBottom = height - TECH_ARCH.beam;

	return {
		width,
		height,
		depth,
		halfW,
		halfD,
		frontZ,
		backZ: -halfD,
		archZ: frontZ - TECH_ARCH.depth, // arch front face flush with platform edge
		platformHeight: 0.12,
		wallThickness: 0.15,
		sx: width / REF_WIDTH,
		sz: depth / REF_DEPTH,
		// keep screen / logo mark / posters clear of the arch beam on shorter stalls
		screenY: Math.min(2.4, beamBottom - 1.5),
		markY: beamBottom - 0.3,
		posterY: Math.min(2.3, beamBottom - 0.9),
		sideLogoY: height - 2.0,
	};
}
