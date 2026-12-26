import * as THREE from "three";
import type { HallLayout } from "@/lib/expo/layout/schema";

export type HallView = "walking" | "to-overview" | "overview" | "changing-angle" | "to-walk";

export type HallOverviewControls = {
	toggle: () => void;
	changeAngle: () => void;
};

export type CameraPose = {
	position: THREE.Vector3;
	rotation: THREE.Quaternion;
	fov: number;
};

/** Start above the entrance, then visit the right, rear and left walls. */
export function getHallOverviews(layout: HallLayout) {
	const { hall } = layout;
	const centerX = (hall.min.x + hall.max.x) / 2;
	const centerZ = (hall.min.z + hall.max.z) / 2;
	const y = hall.ceiling_height - 6;
	const inset = 0.8;
	const lookDistance = (y - hall.min.y) * 1.60;
	const walls = [
		{ x: centerX, z: hall.max.z - inset, inwardX: 0, inwardZ: -1 },
		{ x: hall.max.x - inset, z: centerZ, inwardX: -1, inwardZ: 0 },
		{ x: centerX, z: hall.min.z + inset, inwardX: 0, inwardZ: 1 },
		{ x: hall.min.x + inset, z: centerZ, inwardX: 1, inwardZ: 0 },
	];
	return walls.map(({ x, z, inwardX, inwardZ }) => getWallView(
		layout,
		new THREE.Vector3(x, y, z),
		new THREE.Vector3(x + inwardX * lookDistance, hall.min.y, z + inwardZ * lookDistance),
	));
}

function getWallView(layout: HallLayout, position: THREE.Vector3, focus: THREE.Vector3) {
	const { hall } = layout;
	const rotation = new THREE.Quaternion().setFromRotationMatrix(
		new THREE.Matrix4().lookAt(position, focus, new THREE.Vector3(0, 1, 0)),
	);
	const inverse = rotation.clone().invert();
	const point = new THREE.Vector3();
	let horizontal = 0;
	let vertical = 0;
	function includeCorners(xs: readonly number[], zs: readonly number[], y: number) {
		for (const x of xs) for (const z of zs) {
			point.set(x, y, z).sub(position).applyQuaternion(inverse);
			if (point.z >= 0) continue;
			horizontal = Math.max(horizontal, Math.abs(point.x / point.z));
			vertical = Math.max(vertical, Math.abs(point.y / point.z));
		}
	}
	includeCorners([hall.min.x, hall.max.x], [hall.min.z, hall.max.z], hall.min.y);
	for (const stall of layout.stalls) {
		includeCorners(stall.footprint_x, stall.footprint_z, stall.center[1] + layout.stall_sizes[stall.type][1]);
	}
	return {
		position,
		rotation,
		fovForAspect: (aspect: number) => THREE.MathUtils.radToDeg(
			2 * Math.atan(0.35 * Math.max(vertical, horizontal / aspect)),
		),
	};
}
