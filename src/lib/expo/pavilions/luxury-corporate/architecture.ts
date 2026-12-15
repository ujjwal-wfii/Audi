import * as THREE from "three";
import { createBrandTexture, frontPanel } from "./branding";
import { GeometryBatch, type PavilionMaterials, PavilionResources } from "./materials";
import type { LuxuryCorporateConfig } from "./types";

export const PLATFORM_HEIGHT = 0.1;
export const SCREEN_SIZE: [number, number] = [4.8, 2.7];
export const SCREEN_CENTER_Y = 2.08;
export const SCREEN_WALL_INSET = 0.255;

function createFloor(config: LuxuryCorporateConfig, batch: GeometryBatch, m: PavilionMaterials) {
	const { width: w, depth: d } = config.dimensions;
	// Inset the stone sides by 1 mm so the edge trim never shares a coplanar face.
	batch.box([w - 0.002, PLATFORM_HEIGHT, d - 0.002], [0, PLATFORM_HEIGHT / 2, 0], m.marble);
	batch.box([w - 0.02, 0.018, 0.018], [0, 0.068, -d / 2 + 0.009], m.gold);
	for (const side of [-1, 1]) batch.box([0.018, 0.018, d], [side * (w / 2 - 0.009), 0.068, 0], m.gold);
}

function createCanopy(config: LuxuryCorporateConfig, batch: GeometryBatch, m: PavilionMaterials) {
	const { width: w, height: h, depth: d } = config.dimensions;
	// Recess all fascia faces behind the trim; the front label remains inside Z = -depth/2.
	batch.box([w - 0.04, 0.56, d - 0.04], [0, h - 0.28, 0], m.solid, config.colors.primary);
	batch.box([w - 0.3, 0.13, d - 0.3], [0, h - 0.625, 0], m.solid, config.colors.secondary);
	for (const y of [h - 0.025, h - 0.535]) {
		for (const side of [-1, 1]) {
			batch.box([w, 0.035, 0.018], [0, y, side * (d / 2 - 0.009)], m.gold);
			batch.box([0.018, 0.035, d - 0.04], [side * (w / 2 - 0.009), y, 0], m.gold);
		}
	}
	// Decorative strips and recessed fixtures are unlit surfaces, with no transparent glow.
	for (const side of [-1, 1]) {
		batch.box([w - 0.4, 0.015, 0.035], [0, h - 0.698, side * (d / 2 - 0.23)], m.led);
		batch.box([0.035, 0.015, d - 0.46], [side * (w / 2 - 0.23), h - 0.698, 0], m.led);
	}
	const fixture = new THREE.CylinderGeometry(0.052, 0.052, 0.008, 12);
	for (const x of [-3.5, -1.2, 1.2, 3.5]) for (const z of [-1.8, 0.8]) batch.add(fixture, m.led, [x * w / 10, h - 0.695, z * d / 6]);
	fixture.dispose();
}

function createPillars(config: LuxuryCorporateConfig, batch: GeometryBatch, m: PavilionMaterials) {
	const { width: w, height: h, depth: d } = config.dimensions;
	const pillarHeight = h - 0.66 - PLATFORM_HEIGHT;
	for (const x of [-1, 1]) for (const z of [-1, 1]) {
		const px = x * (w / 2 - 0.22), pz = z * (d / 2 - 0.22);
		batch.box([0.16, pillarHeight, 0.16], [px, PLATFORM_HEIGHT + pillarHeight / 2, pz], m.gold);
		batch.box([0.025, pillarHeight - 0.08, 0.008], [px + 0.047, PLATFORM_HEIGHT + pillarHeight / 2, pz - 0.084], m.led);
	}
}

function createBackWall(config: LuxuryCorporateConfig, group: THREE.Group, batch: GeometryBatch, m: PavilionMaterials, resources: PavilionResources) {
	const { width: w, height: h, depth: d } = config.dimensions;
	const wallHeight = h - 0.66 - PLATFORM_HEIGHT, wallY = PLATFORM_HEIGHT + wallHeight / 2;
	batch.box([w - 0.2, wallHeight, 0.14], [0, wallY, d / 2 - 0.08], m.solid, config.colors.darkWalnut);
	const count = Math.floor((w - 0.28) / 0.125), pitch = (w - 0.28) / count;
	const slats = resources.track(new THREE.InstancedMesh(resources.track(new THREE.BoxGeometry(0.078, wallHeight - 0.025, 0.055)), m.wood, count));
	const matrix = new THREE.Matrix4();
	for (let i = 0; i < count; i++) {
		matrix.makeTranslation(-w / 2 + 0.14 + pitch * (i + 0.5), wallY, d / 2 - 0.175);
		slats.setMatrixAt(i, matrix);
		slats.setColorAt(i, new THREE.Color().setScalar(0.82 + (i * 17 % 11) / 50));
	}
	slats.instanceMatrix.needsUpdate = true; slats.computeBoundingBox(); slats.computeBoundingSphere();
	slats.name = "walnut-slats"; slats.userData.category = "architecture"; group.add(slats);
	for (const x of [-w / 2 + 0.32, w / 2 - 0.32]) batch.box([0.014, wallHeight - 0.03, 0.012], [x, wallY, d / 2 - 0.212], m.gold);
	batch.box([w - 0.4, 0.025, 0.035], [0, h - 0.7, d / 2 - 0.235], m.led);
}

function createPresentationScreen(config: LuxuryCorporateConfig, group: THREE.Group, batch: GeometryBatch, m: PavilionMaterials, resources: PavilionResources) {
	const z = config.dimensions.depth / 2 - SCREEN_WALL_INSET;
	batch.box([4.9, 2.8, 0.075], [0, SCREEN_CENTER_Y, z + 0.04], m.solid, config.colors.bezel);
	const screen = frontPanel(resources, null, ...SCREEN_SIZE, [0, SCREEN_CENTER_Y, z]);
	screen.material.color.set(config.colors.bezel);
	screen.name = "presentation-screen"; group.add(screen);
}

function createReceptionCounter(config: LuxuryCorporateConfig, group: THREE.Group, batch: GeometryBatch, m: PavilionMaterials, resources: PavilionResources) {
	const x = config.dimensions.width / 2 - 2.05, z = -config.dimensions.depth / 2 + 1.15;
	const base = PLATFORM_HEIGHT;
	batch.box([2.6, 0.95, 0.75], [x, base + 0.555, z], m.solid, config.colors.primary);
	batch.box([2.64, 0.065, 0.79], [x, base + 1.0175, z], m.solid, config.colors.secondary);
	batch.box([2.64, 0.016, 0.79], [x, base + 0.98, z], m.gold);
	batch.box([2.5, 0.07, 0.69], [x, base + 0.045, z], m.gold);
	batch.box([2.55, 0.018, 0.025], [x, base + 0.09, z - 0.379], m.led);
	const accent = new THREE.Shape();
	// Mirrored in world X so the accent sits on the visitor's right of the counter.
	accent.moveTo(0.68, -0.435); accent.lineTo(1.3, -0.435);
	accent.lineTo(1.3, 0.435); accent.lineTo(1.12, 0.435); accent.closePath();
	const geometry = new THREE.ShapeGeometry(accent);
	batch.add(geometry, m.gold, [x, base + 0.555, z - 0.378], [1, 1, 1], [0, Math.PI, 0]);
	geometry.dispose();
	batch.box([0.018, 0.96, 0.015], [x - 0.89, base + 0.555, z - 0.39], m.led, undefined, [0, 0, 0.45]);
	const brand = frontPanel(resources, createBrandTexture(config, resources, true), 1.5, 0.47, [x + 0.22, base + 0.56, z - 0.381], 0.9);
	brand.name = "reception-branding"; group.add(brand);
}

export function createArchitecture(config: LuxuryCorporateConfig, group: THREE.Group, m: PavilionMaterials, resources: PavilionResources) {
	const batch = new GeometryBatch(resources);
	createFloor(config, batch, m); createCanopy(config, batch, m); createPillars(config, batch, m);
	createBackWall(config, group, batch, m, resources);
	createPresentationScreen(config, group, batch, m, resources);
	createReceptionCounter(config, group, batch, m, resources);
	const branding = frontPanel(resources, createBrandTexture(config, resources), Math.min(4.2, config.dimensions.width - 0.8), 0.49, [0, config.dimensions.height - 0.28, -config.dimensions.depth / 2 + 0.003], 0.9);
	branding.name = "fascia-branding"; group.add(branding);
	batch.flush(group, "architecture");
}
