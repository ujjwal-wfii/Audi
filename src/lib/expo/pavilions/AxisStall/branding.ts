import * as THREE from "three";

import { AXIS_LAYOUT, AXIS_COLORS } from "./config";

import type { AxisStallConfig } from "./types";


/* =========================================
   BRANDING SETTINGS
========================================= */

const BRANDING_SETTINGS = {

    textureWidth: 1024,

    maxTextureHeight: 512,

    fontFamily: "Arial, Helvetica, sans-serif",

    fontWeight: 800,

    horizontalPadding: 0.035,

    verticalPadding: 0.12,

    logoWidthRatio: 0.23,

    logoHeightRatio: 0.76,

    logoGapRatio: 0.035,

    surfaceOffset: 0.005,
} as const;


/* =========================================
   LOAD COMPANY LOGO
========================================= */

function loadLogo(
    url: string
): Promise<HTMLImageElement> {

    return new Promise((resolve, reject) => {

        const image = new Image();

        image.crossOrigin = "anonymous";

        image.onload = () => {
            resolve(image);
        };

        image.onerror = () => {
            reject(
                new Error(
                    `[AXIS] Failed to load logo: ${url}`
                )
            );
        };

        image.src = url;
    });
}


/* =========================================
   AUTOMATIC FONT SIZE CALCULATION
========================================= */

function calculateFontSize(
    context: CanvasRenderingContext2D,
    text: string,
    availableWidth: number,
    availableHeight: number
): number {

    let fontSize = Math.floor(
        availableHeight * 0.85
    );

    while (fontSize > 8) {

        context.font =
            `${BRANDING_SETTINGS.fontWeight} ` +
            `${fontSize}px ` +
            BRANDING_SETTINGS.fontFamily;

        const metrics = context.measureText(text);

        if (metrics.width <= availableWidth) {
            break;
        }

        fontSize -= 2;
    }

    return fontSize;
}


/* =========================================
   DRAW COMPANY LOGO
========================================= */

function drawCompanyLogo(
    context: CanvasRenderingContext2D,
    image: HTMLImageElement,
    x: number,
    y: number,
    maxWidth: number,
    maxHeight: number
): number {

    const imageWidth = image.naturalWidth;

    const imageHeight = image.naturalHeight;

    if (!imageWidth || !imageHeight) {
        return 0;
    }

    const scale = Math.min(
        maxWidth / imageWidth,
        maxHeight / imageHeight
    );

    const finalWidth = imageWidth * scale;

    const finalHeight = imageHeight * scale;

    context.save();

    context.imageSmoothingEnabled = true;

    context.imageSmoothingQuality = "high";

    // Subtle baked shadow

    context.shadowColor = "rgba(0, 0, 0, 0.20)";

    context.shadowBlur = 5;

    context.shadowOffsetX = 2;

    context.shadowOffsetY = 4;

    context.drawImage(
        image,

        x,

        y - finalHeight / 2,

        finalWidth,

        finalHeight
    );

    context.restore();

    return finalWidth;
}


/* =========================================
   DRAW COMPANY NAME
========================================= */

function drawCompanyName(
    context: CanvasRenderingContext2D,
    companyName: string,
    x: number,
    y: number,
    availableWidth: number,
    availableHeight: number,
    color: string
) {

    const fontSize = calculateFontSize(
        context,
        companyName,
        availableWidth,
        availableHeight
    );

    context.save();

    context.font =
        `${BRANDING_SETTINGS.fontWeight} ` +
        `${fontSize}px ` +
        BRANDING_SETTINGS.fontFamily;

    context.textAlign = "left";

    context.textBaseline = "middle";


    /* ---------- BAKED SHADOW ---------- */

    context.shadowColor =
        "rgba(0, 0, 0, 0.25)";

    context.shadowBlur = 6;

    context.shadowOffsetX = 3;

    context.shadowOffsetY = 5;

    context.fillStyle = color;

    context.fillText(
        companyName,
        x,
        y,
        availableWidth
    );


    /* ---------- SIMULATED LETTER DEPTH ---------- */

    context.shadowColor = "transparent";

    context.shadowBlur = 0;

    context.shadowOffsetX = 0;

    context.shadowOffsetY = 0;

    context.fillStyle =
        "rgba(0, 0, 0, 0.30)";

    context.fillText(
        companyName,
        x + 2,
        y + 3,
        availableWidth
    );


    /* ---------- MAIN LETTER SURFACE ---------- */

    context.fillStyle = color;

    context.fillText(
        companyName,
        x,
        y,
        availableWidth
    );

    context.restore();
}


/* =========================================
   DRAW COMPLETE BRANDING TEXTURE
========================================= */

function drawBrandingTexture(
    canvas: HTMLCanvasElement,
    config: AxisStallConfig,
    logo?: HTMLImageElement
) {

    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error(
            "[AXIS] Canvas context unavailable."
        );
    }

    const width = canvas.width;

    const height = canvas.height;

    const { branding } = config.data;

    const companyName =
        branding.companyName.trim() || "AXIS";

    const textColor =
        branding.primaryColor ??
        AXIS_COLORS.navy;


    /* ---------- CLEAR CANVAS ---------- */

    context.clearRect(
        0,
        0,
        width,
        height
    );

    context.imageSmoothingEnabled = true;

    context.imageSmoothingQuality = "high";


    /* ---------- CALCULATE AVAILABLE SPACE ---------- */

    const paddingX =
        width * BRANDING_SETTINGS.horizontalPadding;

    const paddingY =
        height * BRANDING_SETTINGS.verticalPadding;

    const availableWidth =
        width - paddingX * 2;

    const availableHeight =
        height - paddingY * 2;

    const centerY = height / 2;


    /* ---------- CALCULATE LOGO SIZE ---------- */

    let logoWidth = 0;

    let logoHeight = 0;

    let logoGap = 0;

    if (
        logo &&
        logo.naturalWidth > 0 &&
        logo.naturalHeight > 0
    ) {

        const maxLogoWidth =
            width * BRANDING_SETTINGS.logoWidthRatio;

        const maxLogoHeight =
            height * BRANDING_SETTINGS.logoHeightRatio;

        const logoScale = Math.min(

            maxLogoWidth / logo.naturalWidth,

            maxLogoHeight / logo.naturalHeight
        );

        logoWidth =
            logo.naturalWidth * logoScale;

        logoHeight =
            logo.naturalHeight * logoScale;

        logoGap =
            width * BRANDING_SETTINGS.logoGapRatio;
    }


    /* ---------- CALCULATE TEXT SPACE ---------- */

    const textAvailableWidth =
        availableWidth - logoWidth - logoGap;

    const fontSize = calculateFontSize(
        context,
        companyName,
        textAvailableWidth,
        availableHeight
    );

    context.font =
        `${BRANDING_SETTINGS.fontWeight} ` +
        `${fontSize}px ` +
        BRANDING_SETTINGS.fontFamily;

    const textWidth = Math.min(

        context.measureText(companyName).width,

        textAvailableWidth
    );


    /* ---------- CENTER LOGO AND TEXT ---------- */

    const totalContentWidth =
        logoWidth + logoGap + textWidth;

    const startX =
        (width - totalContentWidth) / 2;

    let textX = startX;


    /* ---------- DRAW LOGO ---------- */

    if (logo && logoWidth > 0) {

        drawCompanyLogo(
            context,
            logo,
            startX,
            centerY,
            logoWidth,
            logoHeight
        );

        textX += logoWidth + logoGap;
    }


    /* ---------- DRAW COMPANY NAME ---------- */

    drawCompanyName(
        context,
        companyName,
        textX,
        centerY,
        textAvailableWidth,
        availableHeight,
        textColor
    );
}


/* =========================================
   CREATE AXIS BRANDING
========================================= */

export function createAxisBranding(
    config: AxisStallConfig
): THREE.Group {

    const group = new THREE.Group();

    group.name = "AxisStall-Branding";

    const {
        width: W,
        height: H,
        depth: D,
    } = config.dimensions;

    const { branding } = config.data;


    /* =====================================
       BRANDING TOWER DIMENSIONS

       Matches structure.ts
    ===================================== */

    const towerWidth =
        W * AXIS_LAYOUT.brandingTower.widthRatio;

    const towerHeight =
        H * AXIS_LAYOUT.brandingTower.heightRatio;

    const towerDepth =
        D * AXIS_LAYOUT.brandingTower.depthRatio;

    const floorY =
        AXIS_LAYOUT.floor.height;

    const towerOffset = Math.min(

        (towerHeight - floorY) *
            Math.tan(
                THREE.MathUtils.degToRad(
                    AXIS_LAYOUT.brandingTower.inclination
                )
            ),

        W * 0.10
    );

    const towerX = -W * 0.035;

    const towerZ = D * 0.045;


    /* =====================================
       BRANDING POSITION
    ===================================== */

    const brandingLeft = Math.max(
        towerX + towerOffset + W * 0.012,
        W * 0.125
    );

    const brandingRight =
        towerX + towerWidth + towerOffset - W * 0.012;

    const brandingWidth =
        brandingRight - brandingLeft;

    const brandingHeight =
        H * 0.145;

    const brandingX =
        (brandingLeft + brandingRight) / 2;

    const brandingY =
        H * 0.755;

    const brandingZ =
        towerZ +
        towerDepth / 2 +
        BRANDING_SETTINGS.surfaceOffset;


    /* =====================================
       CREATE CANVAS
    ===================================== */

    const canvas = document.createElement("canvas");

    const aspectRatio =
        brandingWidth / brandingHeight;

    canvas.width =
        BRANDING_SETTINGS.textureWidth;

    canvas.height = Math.min(

        BRANDING_SETTINGS.maxTextureHeight,

        Math.max(
            64,
            Math.round(
                canvas.width / aspectRatio
            )
        )
    );

    // Keep canvas proportions consistent with
    // the available branding surface.

    if (
        canvas.height ===
        BRANDING_SETTINGS.maxTextureHeight
    ) {

        canvas.width = Math.max(
            1,
            Math.round(canvas.height * aspectRatio)
        );
    }


    /* =====================================
       DRAW INITIAL COMPANY NAME
    ===================================== */

    // Display company name immediately.
    // Logo is added once loading completes.

    drawBrandingTexture(
        canvas,
        config
    );


    /* =====================================
       CREATE CANVAS TEXTURE
    ===================================== */

    const texture = new THREE.CanvasTexture(canvas);

    texture.name = "Axis-Branding-Texture";

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.minFilter =
        THREE.LinearMipmapLinearFilter;

    texture.magFilter =
        THREE.LinearFilter;

    texture.generateMipmaps = true;

    texture.anisotropy = 2;

    texture.needsUpdate = true;


    /* =====================================
       CREATE BRANDING MATERIAL
    ===================================== */

    const material = new THREE.MeshBasicMaterial({

        map: texture,

        transparent: true,

        alphaTest: 0.01,

        depthWrite: false,

        depthTest: true,

        side: THREE.FrontSide,

        toneMapped: false,
    });

    material.name = "Axis-Branding-Material";


    /* =====================================
       CREATE BRANDING PLANE
    ===================================== */

    const geometry = new THREE.PlaneGeometry(
        brandingWidth,
        brandingHeight
    );

    const brandingMesh = new THREE.Mesh(
        geometry,
        material
    );

    brandingMesh.name = "Axis-Company-Branding";

    brandingMesh.position.set(
        brandingX,
        brandingY,
        brandingZ
    );

    brandingMesh.castShadow = false;

    brandingMesh.receiveShadow = false;

    brandingMesh.frustumCulled = true;

    brandingMesh.matrixAutoUpdate = false;

    brandingMesh.updateMatrix();


    /* =====================================
       BRANDING METADATA
    ===================================== */

    brandingMesh.userData = {

        type: "stall-branding",

        stallId: config.data.stallId,

        exhibitorId: config.data.exhibitorId,

        companyName: branding.companyName,
    };

    group.add(brandingMesh);


    /* =====================================
       LOAD REPLACEABLE COMPANY LOGO
    ===================================== */

    let disposed = false;

    if (branding.logoUrl?.trim()) {

        loadLogo(branding.logoUrl)

            .then((image) => {

                if (disposed) return;

                drawBrandingTexture(
                    canvas,
                    config,
                    image
                );

                texture.needsUpdate = true;
            })

            .catch(() => {

                if (disposed) return;

                console.warn(
                    `[AXIS] Logo unavailable for stall ` +
                    `${config.data.stallId}. ` +
                    `Using company name only.`
                );
            });
    }


    /* =====================================
       RESOURCE CLEANUP
    ===================================== */

    group.userData.dispose = () => {

        if (disposed) return;

        disposed = true;

        geometry.dispose();

        material.dispose();

        texture.dispose();

        canvas.width = 0;

        canvas.height = 0;
    };


    return group;
}