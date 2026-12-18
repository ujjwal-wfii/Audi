import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { LuxuryCorporateConfig, Vector3Tuple } from "./types";

/** Every resource here belongs to one pavilion; cached GLTF resources never enter this set. */
export class PavilionResources {
	private owned = new Set<{ dispose(): void }>();
	private alive = true;
	track<T extends { dispose(): void }>(resource: T): T {
		this.owned.add(resource);
		return resource;
	}
	dispose() {
		this.alive = false;
		this.owned.forEach((resource) => resource.dispose());
		this.owned.clear();
	}
	loadTexture(path: string, apply: (texture: THREE.Texture) => void) {
		const texture = new THREE.TextureLoader().load(path, (loaded) => {
			if (!this.alive) { loaded.dispose(); return; }
			loaded.colorSpace = THREE.SRGBColorSpace;
			apply(loaded);
		}, undefined, () => { /* Keep the procedural texture on load failure. */ });
		this.track(texture);
	}
}

export function canvasTexture(
	resources: PavilionResources, width: number, height: number,
	paint: (context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void,
) {
	const canvas = document.createElement("canvas");
	canvas.width = width; canvas.height = height;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Pavilion textures require a 2D canvas context.");
	paint(context, canvas);
	const texture = resources.track(new THREE.CanvasTexture(canvas));
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 4;
	return texture;
}

export function createMaterials(config: LuxuryCorporateConfig, resources: PavilionResources) {
	const basic = (color: string, map?: THREE.Texture, vertexColors = false) =>
		resources.track(new THREE.MeshBasicMaterial({ color, map, vertexColors, toneMapped: false }));
	const c = config.colors;
	const goldTexture = canvasTexture(resources, 128, 16, (ctx) => {
		const gradient = ctx.createLinearGradient(0, 0, 128, 0);
		gradient.addColorStop(0, c.gold); gradient.addColorStop(0.28, c.lightGold);
		gradient.addColorStop(0.4, "#FFF0C6"); gradient.addColorStop(0.62, c.gold);
		gradient.addColorStop(1, "#97713A");
		ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 16);
	});
	const woodTexture = canvasTexture(resources, 128, 512, (ctx) => {
		ctx.fillStyle = c.walnut; ctx.fillRect(0, 0, 128, 512);
		for (let x = 0; x < 128; x += 2) {
			ctx.fillStyle = x % 6 ? "rgba(24,10,0,0.14)" : "rgba(255,212,141,0.15)";
			ctx.fillRect(x, 0, 1, 512);
		}
		const gradient = ctx.createLinearGradient(0, 0, 128, 0);
		gradient.addColorStop(0, "rgba(0,0,0,0.45)"); gradient.addColorStop(0.3, "rgba(0,0,0,0)");
		gradient.addColorStop(1, "rgba(255,193,105,0.22)");
		ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 512);
	});
	const marbleTexture = canvasTexture(resources, 1024, 512, (ctx) => {
		ctx.fillStyle = c.floor; ctx.fillRect(0, 0, 1024, 512);
		for (let i = 0; i < 24; i++) {
			ctx.strokeStyle = i % 3 ? "rgba(112,98,82,0.07)" : "rgba(255,255,255,0.6)";
			ctx.lineWidth = i % 3 ? 1 : 2; ctx.beginPath();
			ctx.moveTo(i * 71 - 300, 0);
			ctx.bezierCurveTo(i * 71 - 160, 160, i * 71 + 180, 300, i * 71 + 280, 512);
			ctx.stroke();
		}
		ctx.strokeStyle = "rgba(123,112,96,0.1)"; ctx.lineWidth = 1;
		for (let x = 0; x < 1024; x += 205) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
		ctx.beginPath(); ctx.moveTo(0, 256); ctx.lineTo(1024, 256); ctx.stroke();
	});
	const materials = {
		solid: basic("#FFFFFF", undefined, true), gold: basic("#FFFFFF", goldTexture),
		wood: basic("#FFFFFF", woodTexture), marble: basic("#FFFFFF", marbleTexture),
		led: basic(c.ledStrip),
	};
	for (const [path, material] of [[config.textures.floorPath, materials.marble], [config.textures.woodPath, materials.wood]] as const) {
		if (path) resources.loadTexture(path, (map) => { material.map = map; material.needsUpdate = true; });
	}
	return materials;
}

export type PavilionMaterials = ReturnType<typeof createMaterials>;

/** Merge static parts by material and category, retaining separate performance accounting. */
export class GeometryBatch {
	private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
	private unitBox = new THREE.BoxGeometry(1, 1, 1);
	constructor(private resources: PavilionResources) {}
	add(geometry: THREE.BufferGeometry, material: THREE.Material, position: Vector3Tuple, scale: Vector3Tuple = [1, 1, 1], rotation: Vector3Tuple = [0, 0, 0], color?: string) {
		const copy = geometry.index ? geometry.toNonIndexed() : geometry.clone();
		copy.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(...scale)));
		if (color) {
			const tint = new THREE.Color(color);
			const colors = new Float32Array(copy.getAttribute("position").count * 3);
			const normals = copy.getAttribute("normal");
			for (let i = 0; i < colors.length / 3; i++) {
				// Painted ambient shading; independent of the scene's real-time lighting.
				const shade = 0.78 + Math.max(0, normals.getY(i)) * 0.22 + Math.max(0, -normals.getZ(i)) * 0.12;
				colors.set([tint.r * shade, tint.g * shade, tint.b * shade], i * 3);
			}
			copy.setAttribute("color", new THREE.BufferAttribute(colors, 3));
		}
		const bucket = this.buckets.get(material) ?? [];
		bucket.push(copy); this.buckets.set(material, bucket);
	}
	box(size: Vector3Tuple, position: Vector3Tuple, material: THREE.Material, color?: string, rotation?: Vector3Tuple) {
		this.add(this.unitBox, material, position, size, rotation, color);
	}
	flush(group: THREE.Group, category: "architecture" | "furniture") {
		for (const [material, parts] of this.buckets) {
			const geometry = mergeGeometries(parts);
			parts.forEach((part) => part.dispose());
			if (!geometry) throw new Error("Pavilion geometry attributes must match within each batch.");
			const mesh = new THREE.Mesh(this.resources.track(geometry), material);
			mesh.name = `${category}-${material.uuid}`; mesh.userData.category = category;
			group.add(mesh);
		}
		this.unitBox.dispose(); this.buckets.clear();
	}
}
