import * as THREE from "three";

import {
    createAxisConfig,
    DEFAULT_AXIS_DATA,
} from "./config";

import {
    createAxisMaterials,
    disposeAxisMaterials,
} from "./materials";

import { createAxisStructure } from "./structure";

import { createAxisBranding } from "./branding";

import { createAxisDisplays } from "./displays";

import { createAxisFurniture } from "./furniture";

import type {
    AxisStallConfig,
    AxisStallResult,
    StallData,
    StallDimensions,
} from "./types";


/* =========================================
   AXIS STALL OPTIONS
========================================= */

export interface AxisStallOptions {

    stallId: string;

    dimensions: StallDimensions;

    data?: StallData;

    textures?: Partial<AxisStallConfig["textures"]>;

    furniture?: AxisStallConfig["furniture"];

    enableBranding?: boolean;

    enableDisplays?: boolean;

    enableFurniture?: boolean;
}


/* =========================================
   VALIDATE STALL DIMENSIONS
========================================= */

function validateDimensions(
    dimensions: StallDimensions
): void {

    const {
        width,
        height,
        depth,
    } = dimensions;

    if (
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        !Number.isFinite(depth) ||
        width <= 0 ||
        height <= 0 ||
        depth <= 0
    ) {

        throw new Error(
            "[AXIS] Invalid stall dimensions."
        );
    }
}


/* =========================================
   DISPOSE STRUCTURAL GEOMETRIES
========================================= */

function disposeStructureGeometry(
    group: THREE.Group
): void {

    const geometries =
        new Set<THREE.BufferGeometry>();

    group.traverse((child) => {

        if (child instanceof THREE.Mesh) {

            geometries.add(child.geometry);
        }
    });

    geometries.forEach((geometry) => {

        geometry.dispose();
    });

    geometries.clear();
}


/* =========================================
   DISPOSE INDIVIDUAL COMPONENTS
========================================= */

function disposeComponent(
    component: THREE.Group | undefined
): void {

    if (!component) return;

    const dispose = component.userData.dispose;

    if (typeof dispose === "function") {

        dispose();
    }

    component.removeFromParent();

    component.clear();
}


/* =========================================
   CREATE COMPLETE AXIS STALL
========================================= */

export function createAxisStall(
    options: AxisStallOptions
): AxisStallResult {

    const {

        stallId,

        dimensions,

        data = DEFAULT_AXIS_DATA,

        enableBranding = true,

        enableDisplays = true,

        enableFurniture = true,

    } = options;


    /* =====================================
       01. VALIDATION
    ===================================== */

    validateDimensions(dimensions);

    if (
        (enableBranding || enableDisplays) &&
        typeof document === "undefined"
    ) {

        throw new Error(
            "[AXIS] Create the stall on the client side."
        );
    }


    /* =====================================
       02. CREATE ROOT GROUP
    ===================================== */

    const group = new THREE.Group();

    group.name = `AxisStall-${stallId}`;


    /* =====================================
       03. CREATE STALL CONFIGURATION
    ===================================== */

    const config = createAxisConfig(
        dimensions,
        {
            ...data,

            stallId,
        }
    );


    /* ---------- CUSTOM TEXTURES ---------- */

    if (options.textures) {

        config.textures = {

            ...config.textures,

            ...options.textures,
        };
    }


    /* ---------- CUSTOM FURNITURE ---------- */

    if (options.furniture) {

        config.furniture = options.furniture.map(
            (item) => ({
                ...item,
            })
        );
    }


    /* =====================================
       04. STALL METADATA
    ===================================== */

    group.userData = {

        type: "stall",

        template: "axis",

        stallType: "large",

        stallId,

        exhibitorId: config.data.exhibitorId,

        companyName:
            config.data.branding.companyName,

        dimensions: {

            width: dimensions.width,

            height: dimensions.height,

            depth: dimensions.depth,
        },
    };


    /* =====================================
       05. CREATE SHARED MATERIALS
    ===================================== */

    const materials = createAxisMaterials(
        config
    );


    /* =====================================
       06. COMPONENT REFERENCES
    ===================================== */

    let structureGroup: THREE.Group | undefined;

    let brandingGroup: THREE.Group | undefined;

    let displaysGroup: THREE.Group | undefined;

    let furnitureGroup: THREE.Group | undefined;

    let disposed = false;


    /* =====================================
       07. RESOURCE CLEANUP
    ===================================== */

    function dispose(): void {

        if (disposed) return;

        disposed = true;


        /* ---------- REMOVE FROM SCENE ---------- */

        group.removeFromParent();


        /* ---------- DISPOSE BRANDING ---------- */

        disposeComponent(brandingGroup);


        /* ---------- DISPOSE DISPLAYS ---------- */

        disposeComponent(displaysGroup);


        /* ---------- DISPOSE FURNITURE ---------- */

        disposeComponent(furnitureGroup);


        /* ---------- DISPOSE STRUCTURE ---------- */

        if (structureGroup) {

            disposeStructureGeometry(
                structureGroup
            );

            structureGroup.removeFromParent();

            structureGroup.clear();
        }


        /* ---------- DISPOSE MATERIALS ---------- */

        disposeAxisMaterials(materials);


        /* ---------- CLEAR ROOT GROUP ---------- */

        group.clear();


        /* ---------- RELEASE REFERENCES ---------- */

        structureGroup = undefined;

        brandingGroup = undefined;

        displaysGroup = undefined;

        furnitureGroup = undefined;

        delete group.userData.dispose;
    }


    /* =====================================
       08. BUILD STALL
    ===================================== */

    try {

        /* ---------- ARCHITECTURAL STRUCTURE ---------- */

        const structure = createAxisStructure(
            config,
            materials
        );

        structureGroup = structure.group;

        structureGroup.name =
            `Axis-Structure-${stallId}`;

        group.add(structureGroup);


        /* ---------- COMPANY BRANDING ---------- */

        if (enableBranding) {

            brandingGroup = createAxisBranding(
                config
            );

            brandingGroup.name =
                `Axis-Branding-${stallId}`;

            group.add(brandingGroup);
        }


        /* ---------- DIGITAL DISPLAYS ---------- */

        if (enableDisplays) {

            displaysGroup = createAxisDisplays(

                config,

                structure.screenSlots
            );

            displaysGroup.name =
                `Axis-Displays-${stallId}`;

            group.add(displaysGroup);
        }


        /* ---------- FURNITURE AND PRODUCTS ---------- */

        if (enableFurniture) {

            furnitureGroup = createAxisFurniture(

                config,

                structure.productSlots
            );

            furnitureGroup.name =
                `Axis-Furniture-${stallId}`;

            group.add(furnitureGroup);
        }


        /* =================================
           09. REGISTER INTERACTION METADATA
        ================================= */

        if (structureGroup) {

            structureGroup.traverse((child) => {

                if (!(child instanceof THREE.Mesh)) {
                    return;
                }

                child.userData = {

                    ...child.userData,

                    type: "stall-structure",

                    template: "axis",

                    stallId,

                    stallType: "large",

                    exhibitorId:
                        config.data.exhibitorId,
                };
            });
        }


        /* =================================
           10. PERFORMANCE SETTINGS
        ================================= */

        group.traverse((child) => {

            if (child instanceof THREE.Mesh) {

                child.castShadow = false;

                child.receiveShadow = false;

                child.frustumCulled = true;
            }
        });


        /* =================================
           11. UPDATE TRANSFORM MATRICES
        ================================= */

        group.updateMatrixWorld(true);


        /* =================================
           12. REGISTER CLEANUP FUNCTION
        ================================= */

        group.userData.dispose = dispose;


        /* =================================
           13. RETURN COMPLETE STALL
        ================================= */

        return {

            group,

            dispose,
        };

    } catch (error) {

        dispose();

        console.error(
            `[AXIS] Failed to create stall ${stallId}`,
            error
        );

        throw error;
    }
}


/* =========================================
   EXPORT TYPES
========================================= */

export type {

    AxisStallConfig,

    AxisStallResult,

    StallData,

    StallDimensions,

    StallBranding,

    StallProduct,

    StallTextures,

    FurnitureModel,

    ScreenConfig,

    ProductSlot,

    ScreenSlot,

} from "./types";


/* =========================================
   EXPORT CONFIGURATION
========================================= */

export {

    DEFAULT_AXIS_DATA,

    AXIS_COLORS,

    AXIS_LAYOUT,

    AXIS_MODELS,

    AXIS_TEXTURES,

    createAxisConfig,

} from "./config";


/* =========================================
   DEFAULT EXPORT
========================================= */

export default createAxisStall;