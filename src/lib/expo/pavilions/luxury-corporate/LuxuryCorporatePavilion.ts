import * as THREE from "three";
import { createArchitecture } from "./architecture";
import { attachFurnitureModels, measureMeshCost } from "./modelAssets";
import { createMaterials, PavilionResources } from "./materials";
import type { LuxuryCorporateConfig, PavilionReport } from "./types";

export function inspectPavilion(group: THREE.Group, config: LuxuryCorporateConfig): PavilionReport {
	const architecture = { triangles: 0, drawCalls: 0 }, furniture = { triangles: 0, drawCalls: 0 };
	const importedFurniture = { triangles: 0, drawCalls: 0 };
	let lights = 0, shadowObjects = 0;
	group.traverse((object) => {
		if (object instanceof THREE.Light) lights++;
		if (object.castShadow || object.receiveShadow) shadowObjects++;
		if (!(object instanceof THREE.Mesh) || !object.visible) return;
		const target = object.userData.category === "furniture" ? furniture : architecture;
		const cost = measureMeshCost(object); target.triangles += cost.triangles; target.drawCalls += cost.drawCalls;
		if (object.userData.imported) { importedFurniture.triangles += cost.triangles; importedFurniture.drawCalls += cost.drawCalls; }
	});
	group.updateWorldMatrix(true, true);
	const worldBounds = new THREE.Box3().setFromObject(group, true);
	// Compute local bounds separately; rotating a world AABB back would overestimate it.
	const localBounds = new THREE.Box3();
	const inverseWorld = group.matrixWorld.clone().invert();
	group.traverse((object) => {
		if (!(object instanceof THREE.Mesh)) return;
		if (object instanceof THREE.InstancedMesh) {
			object.computeBoundingBox();
			if (object.boundingBox) localBounds.union(object.boundingBox.clone().applyMatrix4(inverseWorld.clone().multiply(object.matrixWorld)));
		} else {
			object.geometry.computeBoundingBox();
			if (object.geometry.boundingBox) localBounds.union(object.geometry.boundingBox.clone().applyMatrix4(inverseWorld.clone().multiply(object.matrixWorld)));
		}
	});
	const { width, height, depth } = config.dimensions;
	const allowed = new THREE.Box3(new THREE.Vector3(-width / 2, 0, -depth / 2), new THREE.Vector3(width / 2, height, depth / 2)).expandByScalar(0.00001);
	return { architecture, furniture, importedFurniture, localBounds, worldBounds, withinBounds: allowed.containsBox(localBounds), lights, shadowObjects };
}

/** Native, local-coordinate architecture. The caller owns placement and existing interactions. */
export function createLuxuryCorporatePavilion(config: LuxuryCorporateConfig, dependencies: { models?: ReadonlyMap<string, THREE.Object3D>; stallId?: string } = {}) {
	const group = new THREE.Group(); group.name = "LuxuryCorporatePavilion";
	const resources = new PavilionResources();
	try {
		const materials = createMaterials(config, resources);
		createArchitecture(config, group, materials, resources);
		attachFurnitureModels(config, group, resources, dependencies.models ?? new Map());
		group.userData.stallId = dependencies.stallId;
		group.traverse((object) => {
			object.castShadow = false; object.receiveShadow = false;
			object.userData.stallId = dependencies.stallId;
		});
		group.userData.pavilionReport = inspectPavilion(group, config);
		return { group, dispose: () => { group.removeFromParent(); resources.dispose(); group.clear(); } };
	} catch (error) { resources.dispose(); throw error; }
}
