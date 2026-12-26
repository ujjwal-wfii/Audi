import type {
    AxisStallConfig,
    StallData,
    StallDimensions,
    StallTextures,
    FurnitureModel,
} from "./types";

/* =========================================
   DEFAULT BRAND COLORS
========================================= */

export const AXIS_COLORS = {
    navy: "#71818A",
    white: "#ECE8DD",
    accent: "#B89A60",

    metal: "#A8A9A5",
    concrete: "#C4BFB4",

    wood: "#92704D",
    blackFrame: "#34383C",

    carpet: "#788276",
    floor: "#DDD7CB",

    glass: "#C8D6DC",
    reception: "#DECFC1",
} as const;

/* =========================================
   DEFAULT EXHIBITOR DATA

   Replace with database data in future.
========================================= */

export const DEFAULT_AXIS_DATA: StallData = {
    stallId: "AXIS-DEMO",

    branding: {
        companyName: "WFII",

        logoUrl: undefined,

        primaryColor: AXIS_COLORS.navy,
        secondaryColor: AXIS_COLORS.white,
        accentColor: AXIS_COLORS.accent,
    },

    screens: [
        {
            id: "main-screen",

            imageUrl: undefined,

            fit: "contain",

            backgroundColor: "#171B24",
        },
    ],

    products: [
        {
            id: "product-1",
            name: "Electric Motor",

            description: "Primary product display",

            modelUrl: "/models/sofa.glb",
            imageUrl: undefined,

            slot: 1,

            rotation: [0, 0, 0],
            scale: 1,
        },

        {
            id: "product-2",
            name: "Battery Pack",

            description: "Secondary product display",

            modelUrl: undefined,
            imageUrl: undefined,

            slot: 2,

            rotation: [0, 0, 0],
            scale: 1,
        },

        {
            id: "product-3",
            name: "Drive Unit",

            description: "Additional product display",

            modelUrl: undefined,
            imageUrl: undefined,

            slot: 3,

            rotation: [0, 0, 0],
            scale: 1,
        },
    ],
};

/* =========================================
   TEXTURE PATHS

   Undefined textures will use fallback
   material colors.
========================================= */

export const AXIS_TEXTURES: StallTextures = {
    floor: undefined,

    concrete: undefined,
    metal: undefined,

    wood: undefined,
    woodenSlats: undefined,

    carpet: undefined,

    wall: undefined,

    reception: undefined,

    bakedLighting: undefined,
};

/* =========================================
   EXTERNAL GLB MODEL PATHS
========================================= */

export const AXIS_MODELS = {
    plant: "/models/exhibition/expoplant.glb",

    chair: "/models/exhibition/white_chair-.glb",
    table: "/models/exhibition/round_base_table.glb",
    laptop: "",
    decorativePlant: "",
} as const;

/* =========================================
   ARCHITECTURAL SETTINGS

   Ratios relative to stall dimensions.
========================================= */

export const AXIS_LAYOUT = {
    floor: {
        height: 0.025,
    },

    outerFrame: {
        heightRatio: 0.90,
        thicknessRatio: 0.035,
    },

    primaryFrame: {
        heightRatio: 0.78,
        thicknessRatio: 0.045,
        inclination: 12,
    },

    secondaryFrame: {
        heightRatio: 0.62,
        thicknessRatio: 0.035,
    },

    brandingTower: {
        widthRatio: 0.34,
        heightRatio: 0.98,
        depthRatio: 0.055,
        inclination: 10,
    },

    backWall: {
        heightRatio: 0.60,
        thicknessRatio: 0.015,
    },

    meetingCabin: {
        widthRatio: 0.32,
        depthRatio: 0.48,
        heightRatio: 0.58,
    },

    reception: {
        widthRatio: 0.30,
        depthRatio: 0.12,
        heightRatio: 0.22,
    },

    screen: {
        widthRatio: 0.15,
        heightRatio: 0.42,
    },

    podium: {
        smallHeightRatio: 0.09,
        mediumHeightRatio: 0.13,
        largeHeightRatio: 0.17,
    },

} as const;

/* =========================================
   FURNITURE CONFIGURATION

   Positions relative to stall center.
   Front: positive Z
   Back: negative Z
   Left: negative X
   Right: positive X
========================================= */

export function createFurnitureConfig(
    dimensions: StallDimensions
): FurnitureModel[] {

    const { width, depth } = dimensions;

    const floorY = AXIS_LAYOUT.floor.height;

    return [
        {
            id: "meeting-table",

            modelUrl: AXIS_MODELS.table,

            position: [
                width * 0.32,
                floorY,
                -depth * 0.24,
            ],

            rotation: [0, 0, 0],
            scale: 1.2,

            enabled: Boolean(AXIS_MODELS.table),
        },

        {
            id: "chair-1",

            modelUrl: AXIS_MODELS.chair,

            position: [
                width * 0.26,
                floorY,
                -depth * 0.24,
            ],

            rotation: [0, Math.PI / 2, 0],
            scale: 1.2,

            enabled: Boolean(AXIS_MODELS.chair),
        },

        {
            id: "chair-2",

            modelUrl: AXIS_MODELS.chair,

            position: [
                width * 0.38,
                floorY,
                -depth * 0.24,
            ],

            rotation: [0, -Math.PI / 2, 0],
            scale: 1.2,

            enabled: Boolean(AXIS_MODELS.chair),
        },

        {
            id: "chair-3",

            modelUrl: AXIS_MODELS.chair,

            position: [
                width * 0.32,
                floorY,
                -depth * 0.34,
            ],

            rotation: [0, 0, 0],
            scale: 1.2,

            enabled: Boolean(AXIS_MODELS.chair),
        },

        {
            id: "chair-4",

            modelUrl: AXIS_MODELS.chair,

            position: [
                width * 0.32,
                floorY,
                -depth * 0.14,
            ],

            rotation: [0, Math.PI, 0],
            scale: 1.2,

            enabled: Boolean(AXIS_MODELS.chair),
        },

        {
            id: "plant-left",

            modelUrl: AXIS_MODELS.plant,

            position: [
                -width * 0.42,
                floorY,
                depth * 0.15,
            ],

            rotation: [0, 0, 0],
            scale: 1.5,

            enabled: true,
        },

        {
            id: "plant-right",

            modelUrl: AXIS_MODELS.plant,

            position: [
                width * 0.43,
                floorY,
                depth * 0.12,
            ],

            rotation: [0, Math.PI / 3, 0],
            scale: 1.5,

            enabled: true,
        },

        {
            id: "plant-back",

            modelUrl: AXIS_MODELS.plant,

            position: [
                -width * 0.08,
                floorY,
                -depth * 0.38,
            ],

            rotation: [0, Math.PI / 4, 0],
            scale: 1.5,

            enabled: true,
        },

        {
            id: "reception-laptop",

            modelUrl: AXIS_MODELS.laptop,

            position: [
                width * 0.10,
                floorY +
                    dimensions.height *
                    AXIS_LAYOUT.reception.heightRatio,
                depth * 0.32,
            ],

            rotation: [0, Math.PI, 0],
            scale: 1,

            enabled: Boolean(AXIS_MODELS.laptop),
        },
    ];
}

/* =========================================
   MAIN CONFIGURATION FACTORY
========================================= */

export function createAxisConfig(
    dimensions: StallDimensions,
    data: StallData = DEFAULT_AXIS_DATA
): AxisStallConfig {

    return {
        dimensions: {
            ...dimensions,
        },

        textures: {
            ...AXIS_TEXTURES,
        },

        furniture: createFurnitureConfig(dimensions),

        data: {
            ...data,

            branding: {
                ...DEFAULT_AXIS_DATA.branding,
                ...data.branding,
            },

            screens: data.screens.map(
                (screen) => ({ ...screen })
            ),

            products: data.products.map(
                (product) => ({
                    ...product,
                    rotation: product.rotation
                        ? [...product.rotation]
                        : undefined,
                })
            ),
        },
    };
}