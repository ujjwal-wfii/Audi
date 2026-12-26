import type * as THREE from "three";

/* =========================================
   BASIC TYPES
========================================= */

export type Vector3Tuple = [number, number, number];

export type AssetUrl = string;

/* =========================================
   STALL DIMENSIONS
========================================= */

export interface StallDimensions {
    width: number;
    height: number;
    depth: number;
}

/* =========================================
   BRANDING CONFIGURATION
========================================= */

export interface StallBranding {
    companyName: string;

    logoUrl?: AssetUrl;

    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
}

/* =========================================
   SCREEN CONFIGURATION
========================================= */

export interface ScreenConfig {
    id: string;

    imageUrl?: AssetUrl;

    fit?: "contain" | "cover";

    backgroundColor?: string;
}

/* =========================================
   PRODUCT CONFIGURATION
========================================= */

export interface StallProduct {
    id: string;

    name: string;
    description?: string;

    modelUrl?: AssetUrl;
    imageUrl?: AssetUrl;

    slot: number;

    rotation?: Vector3Tuple;

    scale?: number;
}

/* =========================================
   FURNITURE CONFIGURATION
========================================= */

export interface FurnitureModel {
    id: string;

    modelUrl: AssetUrl;

    position: Vector3Tuple;

    rotation?: Vector3Tuple;

    scale?: number | Vector3Tuple;

    enabled?: boolean;
}

/* =========================================
   EXHIBITOR DATA
   Future database-compatible structure
========================================= */

export interface StallData {
    stallId: string;

    exhibitorId?: string;

    branding: StallBranding;

    screens: ScreenConfig[];

    products: StallProduct[];
}

/* =========================================
   TEXTURE CONFIGURATION
========================================= */

export interface StallTextures {
    floor?: AssetUrl;

    concrete?: AssetUrl;
    metal?: AssetUrl;

    wood?: AssetUrl;
    woodenSlats?: AssetUrl;

    carpet?: AssetUrl;

    wall?: AssetUrl;

    reception?: AssetUrl;

    bakedLighting?: AssetUrl;
}

/* =========================================
   STALL CONFIGURATION
========================================= */

export interface AxisStallConfig {
    dimensions: StallDimensions;

    textures: StallTextures;

    furniture: FurnitureModel[];

    data: StallData;
}

/* =========================================
   SHARED MATERIALS
========================================= */

export interface AxisMaterials {
    floor: THREE.Material;

    white: THREE.Material;
    navy: THREE.Material;
    accent: THREE.Material;

    metal: THREE.Material;
    concrete: THREE.Material;

    wood: THREE.Material;
    woodenSlats: THREE.Material;

    glass: THREE.Material;
    blackFrame: THREE.Material;

    carpet: THREE.Material;
    reception: THREE.Material;
}

/* =========================================
   PRODUCT DISPLAY SLOT
========================================= */

export interface ProductSlot {
    id: number;

    position: Vector3Tuple;

    maxWidth: number;
    maxHeight: number;
    maxDepth: number;
}

/* =========================================
   SCREEN DISPLAY SLOT
========================================= */

export interface ScreenSlot {
    id: string;

    position: Vector3Tuple;

    rotation: Vector3Tuple;

    width: number;
    height: number;
}

/* =========================================
   STRUCTURE OUTPUT
========================================= */

export interface AxisStructure {
    group: THREE.Group;

    productSlots: ProductSlot[];

    screenSlots: ScreenSlot[];
}

/* =========================================
   COMPLETE STALL OUTPUT
========================================= */

export interface AxisStallResult {
    group: THREE.Group;

    dispose: () => void;
}