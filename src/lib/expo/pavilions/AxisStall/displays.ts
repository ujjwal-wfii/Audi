import * as THREE from "three";

import { AXIS_COLORS } from "./config";

import type {
    AxisStallConfig,
    ScreenConfig,
    ScreenSlot,
} from "./types";


/* =========================================
   DISPLAY SETTINGS
========================================= */

const DISPLAY_SETTINGS = {

    maxTextureSize: 1024,

    defaultBackground: "#171B24",

    defaultTextColor: "#FFFFFF",

    fontFamily: "Arial, Helvetica, sans-serif",

    fontWeight: 700,

    anisotropy: 2,

} as const;


/* =========================================
   SHARED DISPLAY TEXTURE CACHE
========================================= */

interface DisplayTextureEntry {

    texture: THREE.CanvasTexture;

    canvas: HTMLCanvasElement;

    references: number;

    disposed: boolean;
}

const displayTextureCache = new Map<
    string,
    DisplayTextureEntry
>();


/* =========================================
   LOAD PRODUCT IMAGE
========================================= */

function loadDisplayImage(
    url: string
): Promise<HTMLImageElement> {

    return new Promise((resolve, reject) => {

        const image = new Image();

        image.crossOrigin = "anonymous";

        image.decoding = "async";

        image.onload = () => {
            resolve(image);
        };

        image.onerror = () => {

            reject(
                new Error(
                    `[AXIS] Failed to load display image: ${url}`
                )
            );
        };

        image.src = url;
    });
}


/* =========================================
   CALCULATE TEXTURE RESOLUTION
========================================= */

function getTextureDimensions(
    width: number,
    height: number
) {

    const aspectRatio = width / height;

    const maxSize =
        DISPLAY_SETTINGS.maxTextureSize;

    if (aspectRatio >= 1) {

        return {

            width: maxSize,

            height: Math.max(
                1,
                Math.round(maxSize / aspectRatio)
            ),
        };
    }

    return {

        width: Math.max(
            1,
            Math.round(maxSize * aspectRatio)
        ),

        height: maxSize,
    };
}


/* =========================================
   DRAW FALLBACK DISPLAY
========================================= */

function drawFallbackDisplay(
    canvas: HTMLCanvasElement,
    config: AxisStallConfig,
    screen: ScreenConfig
) {

    const context = canvas.getContext("2d");

    if (!context) return;

    const width = canvas.width;

    const height = canvas.height;

    const branding = config.data.branding;

    const companyName =
        branding.companyName.trim() || "AXIS";

    const primaryColor =
        branding.primaryColor ??
        AXIS_COLORS.navy;

    const accentColor =
        branding.accentColor ??
        AXIS_COLORS.accent;

    const backgroundColor =
        screen.backgroundColor ??
        DISPLAY_SETTINGS.defaultBackground;


    /* ---------- CLEAR CANVAS ---------- */

    context.clearRect(
        0,
        0,
        width,
        height
    );


    /* ---------- BACKGROUND GRADIENT ---------- */

    const gradient = context.createLinearGradient(
        0,
        0,
        width,
        height
    );

    gradient.addColorStop(
        0,
        backgroundColor
    );

    gradient.addColorStop(
        0.65,
        primaryColor
    );

    gradient.addColorStop(
        1,
        "#08111F"
    );

    context.fillStyle = gradient;

    context.fillRect(
        0,
        0,
        width,
        height
    );


    /* ---------- DECORATIVE GRAPHICS ---------- */

    context.save();

    context.globalAlpha = 0.18;

    context.fillStyle = accentColor;

    context.beginPath();

    context.moveTo(
        width * 0.65,
        0
    );

    context.lineTo(
        width,
        0
    );

    context.lineTo(
        width,
        height * 0.55
    );

    context.closePath();

    context.fill();

    context.restore();


    /* ---------- LOWER GRAPHIC ---------- */

    context.save();

    context.globalAlpha = 0.12;

    context.fillStyle = accentColor;

    context.beginPath();

    context.moveTo(
        0,
        height * 0.70
    );

    context.lineTo(
        width * 0.65,
        height
    );

    context.lineTo(
        0,
        height
    );

    context.closePath();

    context.fill();

    context.restore();


    /* ---------- COMPANY NAME ---------- */

    let fontSize = Math.floor(
        Math.min(width * 0.16, height * 0.14)
    );

    const maxTextWidth = width * 0.84;

    while (fontSize > 8) {

        context.font =
            `${DISPLAY_SETTINGS.fontWeight} ` +
            `${fontSize}px ` +
            DISPLAY_SETTINGS.fontFamily;

        if (
            context.measureText(companyName).width
            <= maxTextWidth
        ) {
            break;
        }

        fontSize -= 2;
    }

    context.font =
        `${DISPLAY_SETTINGS.fontWeight} ` +
        `${fontSize}px ` +
        DISPLAY_SETTINGS.fontFamily;

    context.fillStyle =
        DISPLAY_SETTINGS.defaultTextColor;

    context.textAlign = "center";

    context.textBaseline = "middle";

    context.fillText(
        companyName,
        width / 2,
        height * 0.46,
        maxTextWidth
    );


    /* ---------- DECORATIVE ACCENT ---------- */

    context.fillStyle = accentColor;

    context.fillRect(
        width * 0.35,
        height * 0.56,
        width * 0.30,
        Math.max(2, height * 0.005)
    );
}


/* =========================================
   DRAW PRODUCT IMAGE
========================================= */

function drawDisplayImage(
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    screen: ScreenConfig
) {

    const context = canvas.getContext("2d");

    if (!context) return;

    const canvasWidth = canvas.width;

    const canvasHeight = canvas.height;

    const imageWidth = image.naturalWidth;

    const imageHeight = image.naturalHeight;

    if (!imageWidth || !imageHeight) {
        return;
    }


    /* ---------- BACKGROUND ---------- */

    context.clearRect(
        0,
        0,
        canvasWidth,
        canvasHeight
    );

    context.fillStyle =
        screen.backgroundColor ??
        DISPLAY_SETTINGS.defaultBackground;

    context.fillRect(
        0,
        0,
        canvasWidth,
        canvasHeight
    );


    /* ---------- IMAGE QUALITY ---------- */

    context.imageSmoothingEnabled = true;

    context.imageSmoothingQuality = "high";


    /* ---------- IMAGE FITTING ---------- */

    const fit = screen.fit ?? "contain";

    const scaleX =
        canvasWidth / imageWidth;

    const scaleY =
        canvasHeight / imageHeight;

    const scale = fit === "cover"

        ? Math.max(scaleX, scaleY)

        : Math.min(scaleX, scaleY);


    /* ---------- FINAL IMAGE DIMENSIONS ---------- */

    const finalWidth = imageWidth * scale;

    const finalHeight = imageHeight * scale;


    /* ---------- CENTER IMAGE ---------- */

    const offsetX =
        (canvasWidth - finalWidth) / 2;

    const offsetY =
        (canvasHeight - finalHeight) / 2;


    /* ---------- DRAW IMAGE ---------- */

    context.drawImage(
        image,
        offsetX,
        offsetY,
        finalWidth,
        finalHeight
    );
}


/* =========================================
   GET AVAILABLE DISPLAY IMAGES
========================================= */

function getDisplayImageUrls(
    config: AxisStallConfig,
    screen: ScreenConfig
): string[] {

    const urls: string[] = [];


    // First priority: assigned screen image.

    if (screen.imageUrl?.trim()) {

        urls.push(
            screen.imageUrl.trim()
        );
    }


    // Second priority: available product images.

    for (const product of config.data.products) {

        if (product.imageUrl?.trim()) {

            urls.push(
                product.imageUrl.trim()
            );
        }
    }


    // Remove duplicate URLs.

    return [...new Set(urls)];
}


/* =========================================
   CREATE OR REUSE DISPLAY TEXTURE
========================================= */

function acquireDisplayTexture(
    config: AxisStallConfig,
    screen: ScreenConfig,
    slot: ScreenSlot
) {

    const dimensions = getTextureDimensions(
        slot.width,
        slot.height
    );

    const imageUrls = getDisplayImageUrls(
        config,
        screen
    );

    const branding = config.data.branding;


    /* ---------- GENERATE CACHE KEY ---------- */

    const cacheKey = JSON.stringify({

        images: imageUrls,

        width: dimensions.width,

        height: dimensions.height,

        fit: screen.fit ?? "contain",

        background: screen.backgroundColor,

        companyName: branding.companyName,

        primaryColor: branding.primaryColor,

        accentColor: branding.accentColor,
    });


    /* ---------- CHECK EXISTING CACHE ---------- */

    const existing =
        displayTextureCache.get(cacheKey);

    if (existing) {

        existing.references++;

        return {

            texture: existing.texture,

            release: createReleaseFunction(
                cacheKey,
                existing
            ),
        };
    }


    /* ---------- CREATE CANVAS ---------- */

    const canvas = document.createElement("canvas");

    canvas.width = dimensions.width;

    canvas.height = dimensions.height;


    /* ---------- DRAW INITIAL FALLBACK ---------- */

    drawFallbackDisplay(
        canvas,
        config,
        screen
    );


    /* ---------- CREATE THREE.JS TEXTURE ---------- */

    const texture = new THREE.CanvasTexture(
        canvas
    );

    texture.name = `Axis-Display-${screen.id}`;

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.minFilter =
        THREE.LinearMipmapLinearFilter;

    texture.magFilter =
        THREE.LinearFilter;

    texture.wrapS =
        THREE.ClampToEdgeWrapping;

    texture.wrapT =
        THREE.ClampToEdgeWrapping;

    texture.generateMipmaps = true;

    texture.anisotropy =
        DISPLAY_SETTINGS.anisotropy;

    texture.needsUpdate = true;


    /* ---------- STORE IN CACHE ---------- */

    const entry: DisplayTextureEntry = {

        texture,

        canvas,

        references: 1,

        disposed: false,
    };

    displayTextureCache.set(
        cacheKey,
        entry
    );


    /* ---------- LOAD PRODUCT IMAGES ---------- */

    async function loadAvailableImage() {

        for (const url of imageUrls) {

            if (entry.disposed) return;

            try {

                const image =
                    await loadDisplayImage(url);

                if (entry.disposed) return;

                drawDisplayImage(
                    canvas,
                    image,
                    screen
                );

                texture.needsUpdate = true;

                return;

            } catch {

                if (entry.disposed) return;

                console.warn(
                    `[AXIS] Unable to load image for ` +
                    `${screen.id}. Trying fallback.`
                );
            }
        }

        // Branded fallback remains visible
        // when no valid image is available.
    }

    if (imageUrls.length > 0) {

        void loadAvailableImage();
    }


    return {

        texture,

        release: createReleaseFunction(
            cacheKey,
            entry
        ),
    };
}


/* =========================================
   RELEASE CACHED TEXTURE
========================================= */

function createReleaseFunction(
    cacheKey: string,
    entry: DisplayTextureEntry
): () => void {

    let released = false;

    return () => {

        if (released) return;

        released = true;

        entry.references--;

        if (entry.references > 0) {
            return;
        }

        entry.disposed = true;

        entry.texture.dispose();

        entry.canvas.width = 0;

        entry.canvas.height = 0;

        displayTextureCache.delete(cacheKey);
    };
}


/* =========================================
   CREATE AXIS DISPLAYS
========================================= */

export function createAxisDisplays(
    config: AxisStallConfig,
    screenSlots: ScreenSlot[]
): THREE.Group {

    const group = new THREE.Group();

    group.name = "AxisStall-Displays";

    const cleanupFunctions: Array<() => void> = [];


    /* =====================================
       CREATE INDIVIDUAL SCREENS
    ===================================== */

    for (const slot of screenSlots) {

        if (
            slot.width <= 0 ||
            slot.height <= 0
        ) {

            console.warn(
                `[AXIS] Invalid screen dimensions: ${slot.id}`
            );

            continue;
        }


        /* ---------- FIND SCREEN CONFIG ---------- */

        const screen: ScreenConfig =

            config.data.screens.find(
                (item) => item.id === slot.id
            ) ?? {

                id: slot.id,

                fit: "contain",

                backgroundColor:
                    DISPLAY_SETTINGS.defaultBackground,
            };


        /* ---------- GET DISPLAY TEXTURE ---------- */

        const {
            texture,
            release,
        } = acquireDisplayTexture(
            config,
            screen,
            slot
        );


        /* ---------- SCREEN MATERIAL ---------- */

        const material =
            new THREE.MeshBasicMaterial({

                map: texture,

                side: THREE.FrontSide,

                toneMapped: false,

                transparent: false,

                depthWrite: true,

                depthTest: true,
            });

        material.name =
            `Axis-Screen-Material-${slot.id}`;


        /* ---------- SCREEN GEOMETRY ---------- */

        const geometry = new THREE.PlaneGeometry(

            slot.width,

            slot.height
        );


        /* ---------- CREATE SCREEN MESH ---------- */

        const mesh = new THREE.Mesh(
            geometry,
            material
        );

        mesh.name = `Axis-Screen-${slot.id}`;


        /* ---------- POSITION ---------- */

        mesh.position.set(
            ...slot.position
        );


        /* ---------- ROTATION ---------- */

        mesh.rotation.set(
            ...slot.rotation
        );


        /* ---------- PERFORMANCE ---------- */

        mesh.castShadow = false;

        mesh.receiveShadow = false;

        mesh.frustumCulled = true;

        mesh.matrixAutoUpdate = false;

        mesh.updateMatrix();


        /* ---------- INTERACTION METADATA ---------- */

        mesh.userData = {

            type: "stall-display",

            screenId: slot.id,

            stallId: config.data.stallId,

            exhibitorId: config.data.exhibitorId,

            companyName:
                config.data.branding.companyName,

            imageUrl: screen.imageUrl,
        };


        group.add(mesh);


        /* ---------- REGISTER CLEANUP ---------- */

        cleanupFunctions.push(() => {

            geometry.dispose();

            material.dispose();

            release();
        });
    }


    /* =====================================
       RESOURCE CLEANUP
    ===================================== */

    let disposed = false;

    group.userData.dispose = () => {

        if (disposed) return;

        disposed = true;

        for (const cleanup of cleanupFunctions) {
            cleanup();
        }

        cleanupFunctions.length = 0;
    };


    return group;
}