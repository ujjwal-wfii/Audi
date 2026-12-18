import * as THREE from "three";
import { PLATFORM_HEIGHT } from "./architecture";
import type { PavilionResources } from "./materials";
import type { LuxuryCorporateConfig, PavilionFurniture, Vector3Tuple } from "./types";

const MODEL_ENVELOPES: Record<PavilionFurniture["type"], Vector3Tuple> = {
	chair: [0.84, 0.95, 0.86], sofa: [1.8, 0.95, 0.86], table: [0.82, 0.45, 0.82], plant: [0.95, 2, 0.95],
};

/** Count rendered instances and material groups, rather than only unique buffers. */
export function measureMeshCost(mesh: THREE.Mesh) {
	const count = mesh instanceof THREE.InstancedMesh ? mesh.count : 1;
	return {
		triangles: (mesh.geometry.index?.count ?? mesh.geometry.getAttribute("position").count) / 3 * count,
		drawCalls: Array.isArray(mesh.material) ? mesh.geometry.groups.length : 1,
	};
}

function measureCost(root: THREE.Object3D) {
	let triangles = 0, drawCalls = 0;
	root.traverseVisible((object) => {
		if (!(object instanceof THREE.Mesh)) return;
		const cost = measureMeshCost(object);
		triangles += cost.triangles; drawCalls += cost.drawCalls;
	});
	return { triangles, drawCalls };
}

/** Adapt cached GLB scenes without modifying their original geometry, textures or materials. */
function prepareModel(source: THREE.Object3D, item: PavilionFurniture, config: LuxuryCorporateConfig, resources: PavilionResources) {
	const cost = measureCost(source);
	if (cost.triangles > config.performance.maxModelTriangles || cost.drawCalls > config.performance.maxModelDrawCalls) return null;
	let unsupported = false;
	source.traverse((object) => { if (object instanceof THREE.SkinnedMesh || object instanceof THREE.Light) unsupported = true; });
	if (unsupported) return null;
	const clone = source.clone(true);
	const bounds = new THREE.Box3().setFromObject(clone), size = bounds.getSize(new THREE.Vector3());
	if (bounds.isEmpty() || Math.min(size.x, size.y, size.z) <= 0) return null;
	const center = bounds.getCenter(new THREE.Vector3()), target = MODEL_ENVELOPES[item.type];
	const fit = Math.min(target[0] / size.x, target[1] / size.y, target[2] / size.z);
	const grounded = new THREE.Group();
	clone.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z)); grounded.add(clone);
	grounded.scale.setScalar(fit);
	const slot = new THREE.Group(); slot.add(grounded);
	slot.position.set(item.position[0], PLATFORM_HEIGHT + item.position[1], item.position[2]);
	slot.rotation.set(...item.rotation); slot.scale.set(...item.scale); slot.updateMatrixWorld(true);
	const finalBounds = new THREE.Box3().setFromObject(slot);
	const { width, height, depth } = config.dimensions;
	if (!new THREE.Box3(new THREE.Vector3(-width / 2, PLATFORM_HEIGHT, -depth / 2), new THREE.Vector3(width / 2, height - 0.72, depth / 2)).containsBox(finalBounds)) return null;
	const materialCache = new Map<THREE.Material, THREE.MeshBasicMaterial>();
	clone.traverse((object) => {
		object.castShadow = false; object.receiveShadow = false;
		object.userData.category = "furniture"; object.userData.imported = true;
		if (!(object instanceof THREE.Mesh)) return;
		const convert = (original: THREE.Material) => {
			const cached = materialCache.get(original); if (cached) return cached;
			const material = original as THREE.MeshStandardMaterial;
			const unlit = resources.track(new THREE.MeshBasicMaterial({
				color: material.color ?? "#FFFFFF", map: material.map ?? null,
				alphaMap: material.alphaMap ?? null, alphaTest: material.alphaTest,
				transparent: material.transparent, opacity: material.opacity, side: material.side,
				vertexColors: material.vertexColors, depthWrite: material.depthWrite, toneMapped: false,
			}));
			materialCache.set(original, unlit); return unlit;
		};
		object.material = Array.isArray(object.material) ? object.material.map(convert) : convert(object.material);
	});
	slot.name = item.id; slot.userData.imported = true; return slot;
}

/** Empty slots stay empty. Furniture appears only when a configured GLB is available. */
export function attachFurnitureModels(config: LuxuryCorporateConfig, group: THREE.Group, resources: PavilionResources, models: ReadonlyMap<string, THREE.Object3D>) {
	let importedDrawCalls = 0;
	const decisions: Record<string, string> = {};
	for (const item of config.furniture) {
		if (!item.visible) continue;
		if (!item.modelPath) { decisions[item.id] = "empty"; continue; }
		const source = models.get(item.modelPath);
		const candidate = source && importedDrawCalls + measureCost(source).drawCalls <= 6 ? prepareModel(source, item, config, resources) : null;
		if (!candidate) {
			decisions[item.id] = "skipped (model unavailable, unsupported, outside bounds, or over budget)";
			continue;
		}
		importedDrawCalls += measureCost(candidate).drawCalls;
		group.add(candidate); decisions[item.id] = "imported";
	}
	group.userData.furnitureSources = decisions;
}
