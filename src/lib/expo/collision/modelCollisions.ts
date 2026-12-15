import * as THREE from "three";

export type CollisionRect = {
	minX: number;
	maxX: number;
	minZ: number;
	maxZ: number;
};

/** Small clearance outside the visible model, in addition to the player's radius. */
export const MODEL_COLLISION_PADDING = 0.7;

export function circleHitsRect(x: number, z: number, radius: number, rect: CollisionRect) {
	const nearestX = THREE.MathUtils.clamp(x, rect.minX, rect.maxX);
	const nearestZ = THREE.MathUtils.clamp(z, rect.minZ, rect.maxZ);
	return (x - nearestX) ** 2 + (z - nearestZ) ** 2 < radius ** 2;
}

/** One registry per hall; loaded static models are measured once, never per frame. */
export class ModelCollisionRegistry {
	private rectangles = new Map<symbol, CollisionRect>();

	register(model: THREE.Object3D, padding = MODEL_COLLISION_PADDING): () => void {
		model.updateWorldMatrix(true, true);
		const bounds = new THREE.Box3().setFromObject(model);
		if (bounds.isEmpty()) return () => {};

		const key = Symbol("model-collision");
		this.rectangles.set(key, {
			minX: bounds.min.x - padding,
			maxX: bounds.max.x + padding,
			minZ: bounds.min.z - padding,
			maxZ: bounds.max.z + padding,
		});
		return () => { this.rectangles.delete(key); };
	}

	intersectsCircle(x: number, z: number, radius: number): boolean {
		for (const rect of this.rectangles.values()) {
			if (circleHitsRect(x, z, radius, rect)) return true;
		}
		return false;
	}
}
