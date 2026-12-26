import * as THREE from "three";

import { mergeGeometries } from
    "three/examples/jsm/utils/BufferGeometryUtils.js";

import { AXIS_LAYOUT } from "./config";

import type {
    AxisMaterials,
    AxisStallConfig,
    AxisStructure,
    ProductSlot,
    ScreenSlot,
} from "./types";


/* =========================================
   CREATE AXIS STALL STRUCTURE
========================================= */

export function createAxisStructure(
    config: AxisStallConfig,
    materials: AxisMaterials
): AxisStructure {

    const group = new THREE.Group();

    group.name = "AxisStall-Structure";

    const {
        width: W,
        height: H,
        depth: D,
    } = config.dimensions;

    const layout = AXIS_LAYOUT;

    const floorY = layout.floor.height;

    const productSlots: ProductSlot[] = [];

    const screenSlots: ScreenSlot[] = [];


    /* =====================================
       GEOMETRY BATCHING
    ===================================== */

    const batches = new Map<
        THREE.Material,
        THREE.BufferGeometry[]
    >();


    function addGeometry(
        geometry: THREE.BufferGeometry,
        material: THREE.Material,
        x: number,
        y: number,
        z: number,
        rotationX = 0,
        rotationY = 0,
        rotationZ = 0
    ) {

        const matrix = new THREE.Matrix4();

        const rotation = new THREE.Quaternion()
            .setFromEuler(
                new THREE.Euler(
                    rotationX,
                    rotationY,
                    rotationZ
                )
            );

        matrix.compose(
            new THREE.Vector3(x, y, z),
            rotation,
            new THREE.Vector3(1, 1, 1)
        );

        geometry.applyMatrix4(matrix);

        // Keep transparent geometry separate.

        if (material.transparent) {

            const mesh = new THREE.Mesh(
                geometry,
                material
            );

            mesh.name = "Axis-Glass";

            mesh.castShadow = false;
            mesh.receiveShadow = false;

            group.add(mesh);

            return;
        }

        const normalized = geometry.index
            ? geometry.toNonIndexed()
            : geometry;

        if (normalized !== geometry) {
            geometry.dispose();
        }

        if (!batches.has(material)) {
            batches.set(material, []);
        }

        batches.get(material)!.push(normalized);
    }


    /* =====================================
       BOX GEOMETRY HELPER
    ===================================== */

    function box(
        width: number,
        height: number,
        depth: number,
        x: number,
        y: number,
        z: number,
        material: THREE.Material,
        rotationX = 0,
        rotationY = 0,
        rotationZ = 0
    ) {

        const geometry = new THREE.BoxGeometry(
            width,
            height,
            depth
        );

        addGeometry(
            geometry,
            material,
            x,
            y,
            z,
            rotationX,
            rotationY,
            rotationZ
        );
    }


    /* =====================================
       CUSTOM POLYGON PANEL HELPER
    ===================================== */

    function polygonPanel(
        points: [number, number][],
        thickness: number,
        x: number,
        y: number,
        z: number,
        material: THREE.Material
    ) {

        const shape = new THREE.Shape();

        shape.moveTo(
            points[0][0],
            points[0][1]
        );

        for (let i = 1; i < points.length; i++) {

            shape.lineTo(
                points[i][0],
                points[i][1]
            );
        }

        shape.closePath();

        const geometry = new THREE.ExtrudeGeometry(
            shape,
            {
                depth: thickness,
                bevelEnabled: false,
                steps: 1,
                curveSegments: 1,
            }
        );

        geometry.translate(
            0,
            0,
            -thickness / 2
        );

        geometry.computeBoundingBox();

        const bounds = geometry.boundingBox!;

        const size = new THREE.Vector3();

        bounds.getSize(size);

        const positions =
            geometry.getAttribute("position");

        const normals =
            geometry.getAttribute("normal");

        const uv =
            geometry.getAttribute("uv");

        // Normalize front and back texture UVs.

        for (let i = 0; i < positions.count; i++) {

            if (Math.abs(normals.getZ(i)) < 0.9) {
                continue;
            }

            uv.setXY(
                i,

                (positions.getX(i) - bounds.min.x) /
                    Math.max(size.x, 0.001),

                (positions.getY(i) - bounds.min.y) /
                    Math.max(size.y, 0.001)
            );
        }

        uv.needsUpdate = true;

        addGeometry(
            geometry,
            material,
            x,
            y,
            z
        );
    }


    /* =====================================
       01. FLOOR PLATFORM
    ===================================== */

    const trim = Math.min(W, D) * 0.004;

    box(
        W - trim * 2,
        floorY,
        D - trim * 2,

        0,
        floorY / 2,
        0,

        materials.floor
    );


    /* =====================================
       02. METALLIC FLOOR EDGE TRIMS
    ===================================== */

    // Front edge

    box(
        W,
        floorY,
        trim,

        0,
        floorY / 2,
        D / 2 - trim / 2,

        materials.metal
    );

    // Back edge

    box(
        W,
        floorY,
        trim,

        0,
        floorY / 2,
        -D / 2 + trim / 2,

        materials.metal
    );

    // Left edge

    box(
        trim,
        floorY,
        D - trim * 2,

        -W / 2 + trim / 2,
        floorY / 2,
        0,

        materials.metal
    );

    // Right edge

    box(
        trim,
        floorY,
        D - trim * 2,

        W / 2 - trim / 2,
        floorY / 2,
        0,

        materials.metal
    );


    /* =====================================
       03. PRODUCT DISPLAY CARPET
    ===================================== */

    const carpetHeight = 0.006;

    box(
        W * 0.40,
        carpetHeight,
        D * 0.53,

        -W * 0.255,
        floorY + carpetHeight / 2,
        -D * 0.045,

        materials.carpet
    );


    /* =====================================
       04. OUTER LIGHT ARCHITECTURAL FRAME
    ===================================== */

    const outerHeight =
        H * layout.outerFrame.heightRatio;

    const outerThickness =
        W * layout.outerFrame.thicknessRatio;

    const outerBeamHeight = H * 0.065;

    const outerLeftX = -W * 0.46;

    const outerBackZ = -D * 0.44;


    // Rear-left supporting pillar

    box(
        outerThickness,
        outerHeight - floorY,
        D * 0.045,

        outerLeftX,
        (outerHeight + floorY) / 2,
        outerBackZ,

        materials.concrete
    );


    // Left overhead perimeter beam

    box(
        outerThickness,
        outerBeamHeight,
        D * 0.81,

        outerLeftX,
        outerHeight - outerBeamHeight / 2,
        -D * 0.035,

        materials.reception
    );


    // Front architectural beam

    box(
        W * 0.66,
        outerBeamHeight,
        D * 0.05,

        -W * 0.13,
        outerHeight - outerBeamHeight / 2,
        D * 0.345,

        materials.concrete
    );


    // Rear overhead architectural beam

    box(
        W * 0.68,
        outerBeamHeight,
        D * 0.05,

        -W * 0.12,
        outerHeight - outerBeamHeight / 2,
        outerBackZ,

        materials.reception
    );


    /* =====================================
       05. INCLINED LIGHT FRONT SUPPORT
    ===================================== */

    const whiteColumnWidth = W * 0.035;

    const whiteColumnOffset = Math.min(
        H * 0.11,
        W * 0.055
    );

    const whiteColumnHeight =
        outerHeight - floorY;

    polygonPanel(
        [
            [0, 0],

            [whiteColumnWidth, 0],

            [
                whiteColumnWidth + whiteColumnOffset,
                whiteColumnHeight,
            ],

            [
                whiteColumnOffset,
                whiteColumnHeight,
            ],
        ],

        D * 0.045,

        -W * 0.495,
        floorY,
        D * 0.345,

        materials.navy
    );


    /* =====================================
       06. PRIMARY DUST-BLUE FRAME
    ===================================== */

    const primaryHeight =
        H * layout.primaryFrame.heightRatio;

    const primaryWidth =
        W * layout.primaryFrame.thicknessRatio;

    const primaryDepth = D * 0.065;

    const primaryZ = D * 0.29;

    const primaryBeamHeight = H * 0.085;

    const primaryOffset = Math.min(

        (primaryHeight - floorY) *
            Math.tan(
                THREE.MathUtils.degToRad(
                    layout.primaryFrame.inclination
                )
            ),

        W * 0.1
    );

    const primaryStartX = -W * 0.465;

    const primaryTopX =
        primaryStartX + primaryOffset;

    const primaryEndX = W * 0.115;


    // Inclined dust-blue pillar

    polygonPanel(
        [
            [0, 0],

            [primaryWidth, 0],

            [
                primaryWidth + primaryOffset,
                primaryHeight - floorY,
            ],

            [
                primaryOffset,
                primaryHeight - floorY,
            ],
        ],

        primaryDepth,

        primaryStartX,
        floorY,
        primaryZ,

        materials.concrete
    );


    // Primary horizontal beam

    box(
        primaryEndX - primaryTopX+0.05,
        primaryBeamHeight,
        primaryDepth,

        (primaryEndX + primaryTopX) / 2,

        primaryHeight - primaryBeamHeight / 2,

        primaryZ,

        materials.concrete
    );


    // Side return beam

    box(
        primaryWidth,
        primaryBeamHeight,
        D * 0.52,

        primaryEndX - primaryWidth / 2,

        primaryHeight - primaryBeamHeight / 2,

        D * 0.03,

        materials.concrete
    );


    // Rear structural support

    box(
        primaryWidth,
        primaryHeight - floorY,
        primaryDepth,

        primaryEndX - primaryWidth / 2,

        (primaryHeight + floorY) / 2,

        -D * 0.23,

        materials.navy
    );


    /* =====================================
       07. SECONDARY DUST-BLUE FRAME
    ===================================== */

    const secondaryHeight =
        H * layout.secondaryFrame.heightRatio;

    const secondaryThickness =
        W * layout.secondaryFrame.thicknessRatio;

    const secondaryBeamHeight = H * 0.065;

    const secondaryZ = -D * 0.27;

    const secondaryLeft = -W * 0.405;

    const secondaryRight = W * 0.045;


    // Left vertical support

    box(
        secondaryThickness,
        secondaryHeight - floorY,
        D * 0.045,

        secondaryLeft,

        (secondaryHeight + floorY) / 2,

        secondaryZ,

        materials.navy
    );


    // Horizontal upper beam

    box(
        secondaryRight -
            secondaryLeft +
            secondaryThickness,

        secondaryBeamHeight,

        D * 0.045,

        (secondaryLeft + secondaryRight) / 2,

        secondaryHeight -
            secondaryBeamHeight / 2,

        secondaryZ,

        materials.navy
    );


    // Right vertical support

    box(
        secondaryThickness,
        secondaryHeight - floorY,
        D * 0.045,

        secondaryRight,

        (secondaryHeight + floorY) / 2,

        secondaryZ,

        materials.navy
    );


    /* =====================================
       08. MAIN BACK WALL
    ===================================== */

    const wallHeight =
        H * layout.backWall.heightRatio;

    const wallThickness =
        D * layout.backWall.thicknessRatio;

    const wallZ = -D * 0.455;

    box(
        W * 0.62,
        wallHeight,
        wallThickness,

        -W * 0.15,

        floorY + wallHeight / 2,

        wallZ,

        materials.concrete
    );


    /* =====================================
       09. ANGULAR DECORATIVE WALL PANELS
    ===================================== */

    const panelHeight = wallHeight * 0.94;

    const panelZ =
        wallZ + wallThickness / 2 + D * 0.006;


    // Left angular panel

    polygonPanel(
        [
            [0, 0],

            [W * 0.18, 0],

            [W * 0.105, panelHeight],

            [0, panelHeight],
        ],

        D * 0.01,

        -W * 0.24,
        floorY,
        panelZ,

        materials.navy
    );


    // Right angular panel

    polygonPanel(
        [
            [0, 0],

            [W * 0.15, 0],

            [W * 0.15, panelHeight],

            [-W * 0.07, panelHeight],
        ],

        D * 0.01,

        -W * 0.045,
        floorY,
        panelZ + D * 0.004,

        materials.reception
    );


    /* =====================================
       10. WOODEN ACCENT PARTITION
    ===================================== */

    // Single textured panel keeps geometry low.

    box(
        W * 0.13,
        wallHeight * 0.94,
        D * 0.018,

        W * 0.015,

        floorY + wallHeight * 0.47,

        wallZ + D * 0.035,

        materials.woodenSlats
    );


    /* =====================================
       11. VERTICAL DIGITAL SCREEN
    ===================================== */

    const screenWidth =
        W * layout.screen.widthRatio;

    const screenHeight =
        H * layout.screen.heightRatio;

    const screenX = -W * 0.315;

    const screenY = floorY + H * 0.285;

    const screenZ = -D * 0.345;

    const bezel = Math.min(W, D) * 0.006;


    // Screen architectural backing

    box(
        screenWidth + W * 0.035,
        wallHeight,
        D * 0.035,

        screenX,

        floorY + wallHeight / 2,

        screenZ - D * 0.025,

        materials.reception
    );


    // Black screen bezel

    box(
        screenWidth + bezel * 2,
        screenHeight + bezel * 2,
        D * 0.015,

        screenX,
        screenY,
        screenZ,

        materials.blackFrame
    );


    // Image will be added in displays.ts

    screenSlots.push({

        id: "main-screen",

        position: [
            screenX,
            screenY,
            screenZ + D * 0.0075 + 0.002,
        ],

        rotation: [0, 0, 0],

        width: screenWidth,

        height: screenHeight,
    });


    /* =====================================
       12. UPDATED CENTRAL BRANDING TOWER
    ===================================== */

    const towerWidth =
        W * layout.brandingTower.widthRatio;

    const towerHeight =
        H * layout.brandingTower.heightRatio;

    const towerDepth =
        D * layout.brandingTower.depthRatio;

    const towerOffset = Math.min(

        (towerHeight - floorY) *
            Math.tan(
                THREE.MathUtils.degToRad(
                    layout.brandingTower.inclination
                )
            ),

        W * 0.10
    );

    // Updated position

    const towerX = -W * 0.035;

    const towerZ = D * 0.045;


    // Narrow lower support and wide branding area

    polygonPanel(
        [
            // Bottom-left corner

            [0, 0],

            // Bottom-right corner

            [W * 0.12, 0],

            // Upper section of lower support

            [W * 0.15, H * 0.58],

            // Expanded branding section

            [
                towerWidth + towerOffset,
                H * 0.64,
            ],

            // Upper-right corner

            [
                towerWidth + towerOffset,
                towerHeight - floorY,
            ],

            // Upper-left inclined corner

            [
                towerOffset,
                towerHeight - floorY,
            ],
        ],

        towerDepth,

        towerX,
        floorY,
        towerZ,

        materials.concrete
    );


    /* =====================================
       13. GLASS MEETING CABIN
    ===================================== */

    const cabinWidth =
        W * layout.meetingCabin.widthRatio;

    const cabinDepth =
        D * layout.meetingCabin.depthRatio;

    const cabinHeight =
        H * layout.meetingCabin.heightRatio;

    const cabinX = W * 0.32;

    const cabinZ = -D * 0.24;

    const cabinLeft =
        cabinX - cabinWidth / 2;

    const cabinRight =
        cabinX + cabinWidth / 2;

    const cabinFront =
        cabinZ + cabinDepth / 2;

    const cabinBack =
        cabinZ - cabinDepth / 2;

    const cabinRoofHeight = H * 0.055;

    const frameThickness =
        Math.min(W, D) * 0.006;

    const glassHeight =
        cabinHeight - cabinRoofHeight;

    const glassY =
        floorY + glassHeight / 2;


    /* ---------- CABIN ROOF ---------- */

    box(
        cabinWidth,
        cabinRoofHeight,
        cabinDepth,

        cabinX,

        floorY +
            cabinHeight -
            cabinRoofHeight / 2,

        cabinZ,

        materials.navy
    );


    /* ---------- CABIN REAR WALL ---------- */

    box(
        cabinWidth,
        glassHeight,
        D * 0.015,

        cabinX,
        glassY,
        cabinBack,

        materials.reception
    );


    /* ---------- WOODEN FEATURE WALL ---------- */

    box(
        cabinWidth * 0.65,
        glassHeight * 0.95,
        D * 0.012,

        cabinX,

        glassY,

        cabinBack + D * 0.016,

        materials.woodenSlats
    );


    /* ---------- RIGHT GLASS WALL ---------- */

    box(
        frameThickness * 0.35,
        glassHeight,
        cabinDepth,

        cabinRight,
        glassY,
        cabinZ,

        materials.glass
    );


    /* ---------- LEFT CABIN WALL ---------- */

    box(
        frameThickness,
        glassHeight,
        cabinDepth,

        cabinLeft,
        glassY,
        cabinZ,

        materials.concrete
    );


    /* ---------- FRONT GLASS WALL ---------- */

    const entranceWidth = cabinWidth * 0.38;

    const fixedGlassWidth =
        cabinWidth - entranceWidth;

    box(
        fixedGlassWidth,
        glassHeight,
        frameThickness * 0.35,

        cabinRight - fixedGlassWidth / 2,

        glassY,

        cabinFront,

        materials.glass
    );


    /* ---------- CABIN CORNER FRAMES ---------- */

    const cabinCorners: [number, number][] = [

        [cabinLeft, cabinFront],

        [cabinRight, cabinFront],

        [cabinLeft, cabinBack],

        [cabinRight, cabinBack],
    ];

    for (const [x, z] of cabinCorners) {

        box(
            frameThickness,
            glassHeight,
            frameThickness,

            x,
            glassY,
            z,

            materials.blackFrame
        );
    }


    /* ---------- ENTRANCE FRAME ---------- */

    box(
        frameThickness,
        glassHeight,
        frameThickness,

        cabinLeft + entranceWidth,

        glassY,

        cabinFront,

        materials.blackFrame
    );


    /* ---------- SIDE GLASS FRAME ---------- */

    box(
        frameThickness,
        glassHeight,
        frameThickness,

        cabinRight,

        glassY,

        cabinZ,

        materials.blackFrame
    );


    /* ---------- FRONT BOTTOM FRAME ---------- */

    box(
        fixedGlassWidth,
        frameThickness,
        frameThickness,

        cabinRight - fixedGlassWidth / 2,

        floorY + frameThickness / 2,

        cabinFront,

        materials.blackFrame
    );


    /* ---------- RIGHT BOTTOM FRAME ---------- */

    box(
        frameThickness,
        frameThickness,
        cabinDepth,

        cabinRight,

        floorY + frameThickness / 2,

        cabinZ,

        materials.blackFrame
    );


    /* ---------- FRONT TOP FRAME ---------- */

    box(
        cabinWidth,
        frameThickness,
        frameThickness,

        cabinX,

        floorY + glassHeight - frameThickness / 2,

        cabinFront,

        materials.blackFrame
    );


    /* ---------- RIGHT TOP FRAME ---------- */

    box(
        frameThickness,
        frameThickness,
        cabinDepth,

        cabinRight,

        floorY + glassHeight - frameThickness / 2,

        cabinZ,

        materials.blackFrame
    );


    /* =====================================
       14. PRODUCT DISPLAY PODIUMS
    ===================================== */

    function createPodium(
        id: number,
        x: number,
        z: number,
        width: number,
        height: number,
        depth: number
    ) {

        const baseY = floorY + carpetHeight;

        const bottomHeight = height * 0.10;

        const topHeight = height * 0.055;

        const bodyHeight =
            height - bottomHeight - topHeight;


        // Recessed bottom base

        box(
            width * 0.92,
            bottomHeight,
            depth * 0.92,

            x,

            baseY + bottomHeight / 2,

            z,

            materials.blackFrame
        );


        // Concrete podium body

        box(
            width,
            bodyHeight,
            depth,

            x,

            baseY +
                bottomHeight +
                bodyHeight / 2,

            z,

            materials.concrete
        );


        // Metallic upper surface

        box(
            width,
            topHeight,
            depth,

            x,

            baseY +
                height -
                topHeight / 2,

            z,

            materials.metal
        );


        // Product placement information

        productSlots.push({

            id,

            position: [
                x,
                baseY + height + 0.002,
                z,
            ],

            maxWidth: width * 0.88,

            maxHeight: H * 0.22,

            maxDepth: depth * 0.88,
        });
    }


    /* ---------- PRIMARY PRODUCT PODIUM ---------- */

    createPodium(
        1,

        -W * 0.335,

        D * 0.115,

        W * 0.115,

        H * layout.podium.mediumHeightRatio,

        D * 0.14
    );


    /* ---------- WIDE PRODUCT PODIUM ---------- */

    createPodium(
        2,

        -W * 0.175,

        D * 0.055,

        W * 0.155,

        H * layout.podium.smallHeightRatio,

        D * 0.135
    );


    /* ---------- ELEVATED PRODUCT PODIUM ---------- */

    createPodium(
        3,

        -W * 0.19,

        -D * 0.15,

        W * 0.105,

        H * layout.podium.largeHeightRatio,

        D * 0.12
    );


    /* =====================================
       15. CUSTOM RECEPTION COUNTER
    ===================================== */

    const receptionWidth =
        W * layout.reception.widthRatio;

    const receptionHeight =
        H * layout.reception.heightRatio;

    const receptionDepth =
        D * layout.reception.depthRatio;

    const receptionX = W * 0.13;

    const receptionZ = D * 0.32;

    const receptionBaseHeight =
        receptionHeight * 0.07;

    const countertopHeight =
        receptionHeight * 0.065;

    const receptionBodyHeight =
        receptionHeight -
        receptionBaseHeight -
        countertopHeight;

    const receptionFrontZ =
        receptionZ + receptionDepth / 2;


    /* ---------- RECESSED BOTTOM BASE ---------- */

    box(
        receptionWidth * 0.94,
        receptionBaseHeight,
        receptionDepth * 0.88,

        receptionX,

        floorY + receptionBaseHeight / 2,

        receptionZ,

        materials.blackFrame
    );


    /* ---------- MAIN RECEPTION BODY ---------- */

    box(
        receptionWidth,
        receptionBodyHeight,
        receptionDepth,

        receptionX,

        floorY +
            receptionBaseHeight +
            receptionBodyHeight / 2,

        receptionZ,

        materials.reception
    );


    /* ---------- WHITE COUNTERTOP ---------- */

    box(
        receptionWidth * 1.025,
        countertopHeight,
        receptionDepth * 1.08,

        receptionX,

        floorY +
            receptionHeight -
            countertopHeight / 2,

        receptionZ,

        materials.concrete
    );


    /* ---------- ANGULAR GOLD ACCENT FRONT PANEL ---------- */

    const receptionPanelThickness =
        D * 0.004;

    polygonPanel(
        [
            [0, 0],

            [receptionWidth * 0.75, 0],

            [
                receptionWidth * 0.75,
                receptionBodyHeight * 0.90,
            ],

            [
                receptionWidth * 0.18,
                receptionBodyHeight * 0.32,
            ],
        ],

        receptionPanelThickness,

        receptionX - receptionWidth / 2,

        floorY + receptionBaseHeight,

        receptionFrontZ +
            receptionPanelThickness / 2,

        materials.accent
    );


    /* ---------- WOODEN FRONT PANEL ---------- */

    box(
        receptionWidth * 0.25,
        receptionBodyHeight,
        receptionPanelThickness,

        receptionX + receptionWidth * 0.375,

        floorY +
            receptionBaseHeight +
            receptionBodyHeight / 2,

        receptionFrontZ +
            receptionPanelThickness / 2,

        materials.woodenSlats
    );


    /* ---------- WOODEN SIDE PANEL ---------- */

    box(
        receptionPanelThickness,
        receptionBodyHeight,
        receptionDepth,

        receptionX +
            receptionWidth / 2 +
            receptionPanelThickness / 2,

        floorY +
            receptionBaseHeight +
            receptionBodyHeight / 2,

        receptionZ,

        materials.woodenSlats
    );


    /* =====================================
       17. MERGE STATIC GEOMETRIES
    ===================================== */

    let batchIndex = 0;

    batches.forEach((geometries, material) => {

        if (geometries.length === 0) {
            return;
        }

        const merged = mergeGeometries(
            geometries,
            false
        );


        // Fallback if merging fails

        if (!merged) {

            geometries.forEach((geometry) => {

                const mesh = new THREE.Mesh(
                    geometry,
                    material
                );

                mesh.castShadow = true;

                mesh.receiveShadow = true;

                mesh.frustumCulled = true;

                group.add(mesh);
            });

            return;
        }


        merged.computeBoundingBox();

        merged.computeBoundingSphere();


        const mesh = new THREE.Mesh(
            merged,
            material
        );

        mesh.name =
            `Axis-Static-${batchIndex++}`;

        mesh.castShadow = true;

        mesh.receiveShadow = true;

        mesh.frustumCulled = true;

        mesh.matrixAutoUpdate = false;

        mesh.updateMatrix();

        group.add(mesh);


        // Dispose temporary geometries

        geometries.forEach((geometry) => {
            geometry.dispose();
        });
    });

    batches.clear();


    /* =====================================
       18. RETURN COMPLETE STRUCTURE
    ===================================== */

    return {
        group,
        productSlots,
        screenSlots,
    };
}