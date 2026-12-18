import * as THREE from "three";

/**
 * Pure camera-pose math for the Hall Overview. No React, no DOM: easy to unit test.
 * World axes: +x right, +y up. The main entrance / front wall is at max.z.
 * Left and right are from the entrance-facing perspective.
 */

export type OverviewPresetId = "entrance" | "back" | "left" | "right";

export const OVERVIEW_PRESETS: {
	id: OverviewPresetId;
	label: string;
	key: string;
}[] = [
	{ id: "entrance", label: "Entrance", key: "1" },
	{ id: "left", label: "Left", key: "2" },
	{ id: "back", label: "Back", key: "3" },
	{ id: "right", label: "Right", key: "4" },
];

/** Hall box in metres: floor rectangle plus wall height. */
export type HallBounds = {
	minX: number;
	maxX: number;
	minZ: number;
	maxZ: number;
	height: number;
};

export type OverviewPose = {
	position: THREE.Vector3;
	quaternion: THREE.Quaternion;
	fov: number;
	distance: number;
	target: THREE.Vector3;
};

const DEFAULT_CONTENT_HEIGHT = 20;
const DEFAULT_ROOF_CLEARANCE = 0.5;
const DEFAULT_CAMERA_CLEARANCE = 0.5;
const CAMERA_INSET = -20; // keep the camera clear of wall geometry
const MAX_FOV = 100;
const EPS = 0.01;

const WALLS: Record<OverviewPresetId, "minX" | "maxX" | "minZ" | "maxZ"> = {
	entrance: "maxZ",
	back: "minZ",
	left: "minX",
	right: "maxX",
};

export function getHallCorners(
	b: HallBounds,
	contentHeight = b.height,
): THREE.Vector3[] {
	const out: THREE.Vector3[] = [];
	for (const x of [b.minX, b.maxX])
		for (const y of [0, Math.min(contentHeight, b.height)])
			for (const z of [b.minZ, b.maxZ])
				out.push(new THREE.Vector3(x, y, z));
	return out;
}

/**
 * Each preset places the camera at the midpoint of one wall, just inside the hall
 * at stall height plus clearance. FOV widens as needed to frame the opposite end
 * at any viewport aspect ratio.
 */
export function computeOverviewPose(
	bounds: HallBounds,
	preset: OverviewPresetId,
	opts: {
		fovDeg: number;
		aspect: number;
		margin?: number;
		contentHeight?: number;
		roofClearance?: number;
		cameraClearance?: number;
	},
): OverviewPose {
	const usable = 1 - (opts.margin ?? 0.08);
	const contentHeight = opts.contentHeight ?? DEFAULT_CONTENT_HEIGHT;
	const roofClearance = Math.min(
		opts.roofClearance ?? DEFAULT_ROOF_CLEARANCE,
		bounds.height * 0.1,
	);
	const maxCameraHeight = bounds.height - roofClearance;
	const cameraY = Math.min(
		contentHeight + (opts.cameraClearance ?? DEFAULT_CAMERA_CLEARANCE),
		maxCameraHeight,
	);
	const centerX = (bounds.minX + bounds.maxX) / 2;
	const centerZ = (bounds.minZ + bounds.maxZ) / 2;

	const insetX = Math.min(CAMERA_INSET, (bounds.maxX - bounds.minX) / 4);
	const insetZ = Math.min(CAMERA_INSET, (bounds.maxZ - bounds.minZ) / 4);
	const position = new THREE.Vector3(centerX, cameraY, centerZ);
	const wall = WALLS[preset];
	switch (wall) {
		case "maxZ":
			position.z = bounds.maxZ - insetZ;
			break;
		case "minZ":
			position.z = bounds.minZ + insetZ;
			break;
		case "minX":
			position.x = bounds.minX + insetX;
			break;
		case "maxX":
			position.x = bounds.maxX - insetX;
			break;
	}
	const target = new THREE.Vector3(
		centerX,
		Math.min(contentHeight, bounds.height) * 0.4,
		centerZ,
	);
	const up = new THREE.Vector3(0, 1, 0);

	const forward = target.clone().sub(position).normalize();
	const right = new THREE.Vector3().crossVectors(forward, up).normalize();
	const camUp = new THREE.Vector3().crossVectors(right, forward).normalize();

	let tanV = 0;
	let used = 0;
	const axis = wall === "minX" || wall === "maxX" ? "x" : "z";
	for (const corner of getHallCorners(bounds, contentHeight)) {
		if (Math.abs(corner[axis] - bounds[wall]) < EPS) continue;
		const relative = corner.sub(position);
		const depth = relative.dot(forward);
		if (depth <= 0) continue;
		used++;
		tanV = Math.max(
			tanV,
			Math.abs(relative.dot(camUp)) / (depth * usable),
			Math.abs(relative.dot(right)) / (depth * opts.aspect * usable),
		);
	}
	if (used < 4)
		throw new RangeError(
			`Overview preset "${preset}" cannot frame the hall from inside.`,
		);

	const fov = Math.min(
		MAX_FOV,
		Math.max(opts.fovDeg, THREE.MathUtils.radToDeg(2 * Math.atan(tanV))),
	);
	const quaternion = new THREE.Quaternion().setFromRotationMatrix(
		new THREE.Matrix4().lookAt(position, target, up),
	);
	return {
		position,
		quaternion,
		fov,
		distance: position.distanceTo(target),
		target,
	};
}
