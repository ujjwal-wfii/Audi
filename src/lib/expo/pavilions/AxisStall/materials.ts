import * as THREE from "three";

import type {
    AxisMaterials,
    AxisStallConfig,
} from "./types";

import { AXIS_COLORS } from "./config";

/* =========================================
   SHARED TEXTURE LOADER
========================================= */

const textureLoader = new THREE.TextureLoader();

textureLoader.setCrossOrigin("anonymous");

/* =========================================
   SHARED TEXTURE CACHE
========================================= */

interface CachedTexture {
    texture: THREE.Texture;
    references: number;
    loaded: boolean;
    failed: boolean;
    listeners: Set<(texture: THREE.Texture) => void>;
}

const textureCache = new Map<string, CachedTexture>();

/* =========================================
   LOAD AND REUSE TEXTURES
========================================= */

function acquireTexture(
    url: string,
    onLoad: (texture: THREE.Texture) => void
): () => void {

    let entry = textureCache.get(url);

    if (!entry) {

        const listeners = new Set<
            (texture: THREE.Texture) => void
        >();

        const texture = textureLoader.load(
            url,

            (loadedTexture) => {

                const current = textureCache.get(url);

                if (!current || current.texture !== loadedTexture) {
                    loadedTexture.dispose();
                    return;
                }

                current.loaded = true;

                current.listeners.forEach((listener) => {
                    listener(loadedTexture);
                });

                current.listeners.clear();
            },

            undefined,

            () => {

                const current = textureCache.get(url);

                if (!current || current.texture !== texture) {
                    return;
                }

                current.failed = true;
                current.listeners.clear();

                console.warn(
                    `[AXIS] Failed to load texture: ${url}`
                );
            }
        );

        texture.colorSpace = THREE.SRGBColorSpace;

        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;

        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;

        texture.generateMipmaps = true;

        texture.anisotropy = 2;

        entry = {
            texture,
            references: 0,
            loaded: false,
            failed: false,
            listeners,
        };

        textureCache.set(url, entry);
    }

    entry.references++;

    if (entry.loaded) {
        onLoad(entry.texture);
    } else if (!entry.failed) {
        entry.listeners.add(onLoad);
    }

    const cachedEntry = entry;

    let released = false;

    return () => {

        if (released) return;

        released = true;

        cachedEntry.listeners.delete(onLoad);

        cachedEntry.references--;

        if (cachedEntry.references <= 0) {

            cachedEntry.texture.dispose();

            textureCache.delete(url);
        }
    };
}

/* =========================================
   MATERIAL OPTIONS
========================================= */

interface MaterialOptions {
    color: string;
    textureUrl?: string;
    roughness?: number;
    metalness?: number;
    side?: THREE.Side;
    tintTexture?: boolean;
}

/* =========================================
   STANDARD MATERIAL FACTORY
========================================= */

function createStandardMaterial(
    options: MaterialOptions
): THREE.MeshStandardMaterial {

    const material = new THREE.MeshStandardMaterial({
        color: options.color,

        roughness: options.roughness ?? 0.8,

        metalness: options.metalness ?? 0,

        side: options.side ?? THREE.FrontSide,
    });

    if (options.textureUrl) {

        const releaseTexture = acquireTexture(
            options.textureUrl,

            (texture) => {

                material.map = texture;

                if (!options.tintTexture) {
                    material.color.set("#FFFFFF");
                }

                material.needsUpdate = true;
            }
        );

        material.addEventListener(
            "dispose",
            releaseTexture
        );
    }

    return material;
}

/* =========================================
   LIGHTWEIGHT GLASS MATERIAL
========================================= */

function createGlassMaterial():
    THREE.MeshStandardMaterial {

    return new THREE.MeshStandardMaterial({

        color: AXIS_COLORS.glass,

        transparent: true,

        opacity: 0.24,

        roughness: 0.08,

        metalness: 0.12,

        depthWrite: false,

        side: THREE.DoubleSide,
    });
}

/* =========================================
   DECORATIVE ACCENT MATERIAL

   No actual light source.
   No bloom.
   No additional illumination.
========================================= */

function createAccentMaterial(
    color: string,
    textureUrl?: string
): THREE.MeshBasicMaterial {

    const material = new THREE.MeshBasicMaterial({

        color,

        toneMapped: false,
    });

    if (textureUrl) {

        const releaseTexture = acquireTexture(
            textureUrl,

            (texture) => {

                material.map = texture;

                material.needsUpdate = true;
            }
        );

        material.addEventListener(
            "dispose",
            releaseTexture
        );
    }

    return material;
}

/* =========================================
   CREATE AXIS STALL MATERIALS
========================================= */

export function createAxisMaterials(
    config: AxisStallConfig
): AxisMaterials {

    const { textures, data } = config;

    const { branding } = data;

    /* ---------- FLOOR ---------- */

    const floor = createStandardMaterial({

        color: AXIS_COLORS.floor,

        textureUrl: textures.floor,

        roughness: 0.72,

        metalness: 0.02,
    });

    /* ---------- WHITE PANELS ---------- */

    const white = createStandardMaterial({

        color:
            branding.secondaryColor ??
            AXIS_COLORS.white,

        textureUrl: textures.wall,

        roughness: 0.62,

        metalness: 0.02,

        tintTexture: true,
    });

    /* ---------- NAVY BLUE PANELS ---------- */

    const navy = createStandardMaterial({

        color:
            branding.primaryColor ??
            AXIS_COLORS.navy,

        textureUrl: textures.wall,

        roughness: 0.58,

        metalness: 0.08,

        tintTexture: true,
    });

    /* ---------- CYAN ACCENT ---------- */

    const accent = createAccentMaterial(

        branding.accentColor ??
        AXIS_COLORS.accent,

        textures.bakedLighting
    );

    /* ---------- BRUSHED ALUMINIUM ---------- */

    const metal = createStandardMaterial({

        color: AXIS_COLORS.metal,

        textureUrl: textures.metal,

        roughness: 0.42,

        metalness: 0.65,
    });

    /* ---------- CONCRETE ---------- */

    const concrete = createStandardMaterial({

        color: AXIS_COLORS.concrete,

        textureUrl: textures.concrete,

        roughness: 0.92,

        metalness: 0,
    });

    /* ---------- NATURAL WOOD ---------- */

    const wood = createStandardMaterial({

        color: AXIS_COLORS.wood,

        textureUrl: textures.wood,

        roughness: 0.78,

        metalness: 0,
    });

    /* ---------- WOODEN SLATS ---------- */

    const woodenSlats = createStandardMaterial({

        color: AXIS_COLORS.wood,

        textureUrl:
            textures.woodenSlats ??
            textures.wood,

        roughness: 0.82,

        metalness: 0,
    });

    /* ---------- MEETING CABIN GLASS ---------- */

    const glass = createGlassMaterial();

    /* ---------- BLACK WINDOW FRAME ---------- */

    const blackFrame = createStandardMaterial({

        color: AXIS_COLORS.blackFrame,

        roughness: 0.48,

        metalness: 0.45,
    });

    /* ---------- CARPET ---------- */

    const carpet = createStandardMaterial({

        color: AXIS_COLORS.carpet,

        textureUrl: textures.carpet,

        roughness: 1,

        metalness: 0,
    });

    /* ---------- RECEPTION COUNTER ---------- */

    const reception = createStandardMaterial({

        color: AXIS_COLORS.reception,

        textureUrl: textures.reception,

        roughness: 0.52,

        metalness: 0.03,
    });

    /* ---------- RETURN MATERIALS ---------- */

    return {
        floor,
        white,
        navy,
        accent,
        metal,
        concrete,
        wood,
        woodenSlats,
        glass,
        blackFrame,
        carpet,
        reception,
    };
}

/* =========================================
   DISPOSE MATERIALS
========================================= */

export function disposeAxisMaterials(
    materials: AxisMaterials
): void {

    const uniqueMaterials = new Set<THREE.Material>(
        Object.values(materials)
    );

    uniqueMaterials.forEach((material) => {
        material.dispose();
    });
}