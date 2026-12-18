import type * as THREE from "three";

export type Vector3Tuple = [number, number, number];
export type FurnitureType = "chair" | "sofa" | "table" | "plant";

/** Positions are local, measured from the platform top. Rotations are radians. */
export type PavilionFurniture = {
	id: string;
	type: FurnitureType;
	/** Public GLB URL; null keeps this slot empty. */
	modelPath: string | null;
	position: Vector3Tuple;
	rotation: Vector3Tuple;
	scale: Vector3Tuple;
	visible: boolean;
};

export type LuxuryCorporateConfig = {
	dimensions: { width: number; height: number; depth: number };
	branding: { companyName: string; tagline: string; logoPath: string | null };
	colors: {
		primary: string; secondary: string; gold: string; lightGold: string;
		walnut: string; darkWalnut: string; ledStrip: string; floor: string;
		charcoal: string; bezel: string; furniture: string; foliage: string;
	};
	textures: { floorPath: string | null; woodPath: string | null };
	screen: { imagePath: string | null; videoPath: string | null };
	furniture: PavilionFurniture[];
	performance: { maxModelTriangles: number; maxModelDrawCalls: number };
};

export type PavilionCost = { triangles: number; drawCalls: number };
export type PavilionReport = {
	architecture: PavilionCost;
	furniture: PavilionCost;
	/** Loaded GLB costs; zero while all model paths are null. */
	importedFurniture: PavilionCost;
	localBounds: THREE.Box3;
	worldBounds: THREE.Box3;
	withinBounds: boolean;
	lights: number;
	shadowObjects: number;
};
