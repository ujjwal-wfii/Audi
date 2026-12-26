import * as THREE from "three";

import { GLTFLoader } from
    "three/examples/jsm/loaders/GLTFLoader.js";

import { DRACOLoader } from
    "three/examples/jsm/loaders/DRACOLoader.js";

import { clone as cloneSkeleton } from
    "three/examples/jsm/utils/SkeletonUtils.js";

import type {
    AxisStallConfig,
    FurnitureModel,
    ProductSlot,
    StallProduct,
} from "./types";


/* =========================================
   LOADER CONFIGURATION
========================================= */

const gltfLoader = new GLTFLoader();

const dracoLoader = new DRACOLoader();

dracoLoader.setDecoderPath("/draco/");

dracoLoader.setWorkerLimit(2);

gltfLoader.setDRACOLoader(dracoLoader);


/* =========================================
   SHARED MODEL CACHE
========================================= */

interface ModelCacheEntry {

    promise: Promise<THREE.Group>;

    model?: THREE.Group;

    references: number;
}

const modelCache = new Map<
    string,
    ModelCacheEntry
>();


/* =========================================
   FURNITURE SIZE CONFIGURATION
========================================= */

interface ModelBounds {

    width: number;

    height: number;

    depth: number;
}


function getFurnitureBounds(
    id: string,
    config: AxisStallConfig
): ModelBounds | undefined {

    const {
        width: W,
        height: H,
        depth: D,
    } = config.dimensions;


    /* ---------- CONFERENCE TABLE ---------- */

    if (id === "meeting-table") {

        return {
            width: W * 0.095,

            height: H * 0.16,

            depth: D * 0.15,
        };
    }


    /* ---------- CHAIRS ---------- */

    if (id.startsWith("chair-")) {

        return {
            width: W * 0.055,

            height: H * 0.20,

            depth: D * 0.075,
        };
    }


    /* ---------- PLANTS ---------- */

    if (id.startsWith("plant-")) {

        return {
            width: W * 0.085,

            height: H * 0.30,

            depth: D * 0.085,
        };
    }


    /* ---------- RECEPTION LAPTOP ---------- */

    if (id === "reception-laptop") {

        return {
            width: W * 0.055,

            height: H * 0.075,

            depth: D * 0.055,
        };
    }

    return undefined;
}


/* =========================================
   REMOVE IMPORTED LIGHTS AND CAMERAS
========================================= */

function optimizeModel(
    model: THREE.Group
) {

    const unwantedObjects: THREE.Object3D[] = [];

    model.traverse((child) => {

        if (
            child instanceof THREE.Light ||
            child instanceof THREE.Camera
        ) {

            unwantedObjects.push(child);

            return;
        }

        if (child instanceof THREE.Mesh) {

            child.castShadow = false;

            child.receiveShadow = false;

            child.frustumCulled = true;
        }
    });


    for (const object of unwantedObjects) {

        object.removeFromParent();
    }
}


/* =========================================
   DISPOSE MODEL RESOURCES
========================================= */

function disposeModelResources(
    model: THREE.Group
) {

    const geometries =
        new Set<THREE.BufferGeometry>();

    const materials =
        new Set<THREE.Material>();

    const textures =
        new Set<THREE.Texture>();

    const skeletons =
        new Set<THREE.Skeleton>();


    model.traverse((child) => {

        if (!(child instanceof THREE.Mesh)) {
            return;
        }

        geometries.add(child.geometry);

        if (child instanceof THREE.SkinnedMesh) {
            skeletons.add(child.skeleton);
        }

        const meshMaterials = Array.isArray(
            child.material
        )
            ? child.material
            : [child.material];


        for (const material of meshMaterials) {

            materials.add(material);

            for (const value of Object.values(material)) {

                if (value instanceof THREE.Texture) {

                    textures.add(value);
                }
            }
        }
    });


    geometries.forEach((geometry) => {
        geometry.dispose();
    });

    textures.forEach((texture) => {
        texture.dispose();
    });

    materials.forEach((material) => {
        material.dispose();
    });

    skeletons.forEach((skeleton) => {
        skeleton.dispose();
    });
}


/* =========================================
   ACQUIRE CACHED MODEL
========================================= */

function acquireModel(
    url: string
) {

    let entry = modelCache.get(url);


    /* ---------- LOAD MODEL ONCE ---------- */

    if (!entry) {

        const newEntry: ModelCacheEntry = {

            references: 0,

            promise: gltfLoader
                .loadAsync(url)

                .then((gltf) => {

                    const model = gltf.scene;

                    optimizeModel(model);

                    newEntry.model = model;

                    // Handle removal before loading finishes.

                    if (newEntry.references === 0) {

                        disposeModelResources(model);

                        if (
                            modelCache.get(url) === newEntry
                        ) {

                            modelCache.delete(url);
                        }
                    }

                    return model;
                })

                .catch((error) => {

                    if (
                        modelCache.get(url) === newEntry
                    ) {

                        modelCache.delete(url);
                    }

                    throw error;
                }),
        };

        modelCache.set(url, newEntry);

        entry = newEntry;
    }


    /* ---------- INCREASE REFERENCE COUNT ---------- */

    entry.references++;

    const currentEntry = entry;

    let released = false;


    /* ---------- RELEASE MODEL ---------- */

    function release() {

        if (released) return;

        released = true;

        currentEntry.references--;

        if (currentEntry.references > 0) {
            return;
        }

        if (currentEntry.model) {

            disposeModelResources(
                currentEntry.model
            );

            if (
                modelCache.get(url) === currentEntry
            ) {

                modelCache.delete(url);
            }
        }
    }


    return {

        promise: currentEntry.promise,

        release,
    };
}


/* =========================================
   CREATE MODEL INSTANCE
========================================= */

function createModelInstance(
    source: THREE.Group
): THREE.Group {

    let hasSkinnedMesh = false;

    source.traverse((child) => {

        if (child instanceof THREE.SkinnedMesh) {

            hasSkinnedMesh = true;
        }
    });

    const instance = hasSkinnedMesh

        ? cloneSkeleton(source) as THREE.Group

        : source.clone(true);

    return instance;
}


/* =========================================
   DISPOSE INSTANCE SKELETONS
========================================= */

function disposeInstanceSkeletons(
    instance: THREE.Group
) {

    const skeletons = new Set<THREE.Skeleton>();

    instance.traverse((child) => {

        if (child instanceof THREE.SkinnedMesh) {

            skeletons.add(child.skeleton);
        }
    });

    skeletons.forEach((skeleton) => {

        skeleton.dispose();
    });
}


/* =========================================
   AUTOMATIC MODEL SCALING
========================================= */

function fitModelToBounds(
    model: THREE.Object3D,
    bounds: ModelBounds
) {

    model.updateMatrixWorld(true);

    const boundingBox = new THREE.Box3()
        .setFromObject(model);

    if (boundingBox.isEmpty()) {
        return;
    }

    const size = new THREE.Vector3();

    boundingBox.getSize(size);


    /* ---------- CALCULATE SCALE ---------- */

    const scaleX = size.x > 0

        ? bounds.width / size.x

        : Infinity;

    const scaleY = size.y > 0

        ? bounds.height / size.y

        : Infinity;

    const scaleZ = size.z > 0

        ? bounds.depth / size.z

        : Infinity;


    const finalScale = Math.min(
        scaleX,
        scaleY,
        scaleZ
    );


    if (
        !Number.isFinite(finalScale) ||
        finalScale <= 0
    ) {
        return;
    }


    /* ---------- MAINTAIN PROPORTIONS ---------- */

    model.scale.multiplyScalar(finalScale);

    model.updateMatrixWorld(true);
}


/* =========================================
   CENTER MODEL AND ALIGN TO BASE
========================================= */

function alignModelToBase(
    model: THREE.Object3D
) {

    model.updateMatrixWorld(true);

    const boundingBox = new THREE.Box3()
        .setFromObject(model);

    if (boundingBox.isEmpty()) {
        return;
    }

    const center = new THREE.Vector3();

    boundingBox.getCenter(center);


    /* ---------- CENTER HORIZONTALLY ---------- */

    model.position.x -= center.x;

    model.position.z -= center.z;


    /* ---------- ALIGN BOTTOM TO ZERO ---------- */

    model.position.y -= boundingBox.min.y;

    model.updateMatrixWorld(true);
}


/* =========================================
   APPLY CUSTOM FURNITURE SCALE
========================================= */

function applyFurnitureScale(
    object: THREE.Object3D,
    scale: FurnitureModel["scale"]
) {

    if (scale === undefined) return;

    if (typeof scale === "number") {

        if (scale > 0 && Number.isFinite(scale)) {

            object.scale.multiplyScalar(scale);
        }

        return;
    }


    if (
        scale.every(
            (value) =>
                Number.isFinite(value) && value > 0
        )
    ) {

        object.scale.multiply(
            new THREE.Vector3(...scale)
        );
    }
}


/* =========================================
   CREATE FURNITURE INSTANCE
========================================= */

function createFurnitureInstance(
    source: THREE.Group,
    furniture: FurnitureModel,
    config: AxisStallConfig
): THREE.Group {

    const container = new THREE.Group();

    container.name =
        `Axis-Furniture-${furniture.id}`;


    /* ---------- CLONE MODEL ---------- */

    const model = createModelInstance(source);

    const transformGroup = new THREE.Group();

    transformGroup.add(model);


    /* ---------- APPLY ROTATION ---------- */

    if (furniture.rotation) {

        transformGroup.rotation.set(
            ...furniture.rotation
        );
    }


    /* ---------- AUTOMATIC SIZE ---------- */

    const bounds = getFurnitureBounds(
        furniture.id,
        config
    );

    if (bounds) {

        fitModelToBounds(
            transformGroup,
            bounds
        );
    }


    /* ---------- CUSTOM SCALE ---------- */

    applyFurnitureScale(
        transformGroup,
        furniture.scale
    );


    /* ---------- ALIGN MODEL ---------- */

    alignModelToBase(transformGroup);

    container.add(transformGroup);


    /* ---------- POSITION ---------- */

    container.position.set(
        ...furniture.position
    );


    /* ---------- METADATA ---------- */

    container.userData = {

        type: "stall-furniture",

        furnitureId: furniture.id,

        stallId: config.data.stallId,
    };


    container.updateMatrixWorld(true);

    return container;
}


/* =========================================
   CREATE PRODUCT INSTANCE
========================================= */

function createProductInstance(
    source: THREE.Group,
    product: StallProduct,
    slot: ProductSlot,
    config: AxisStallConfig
): THREE.Group {

    const container = new THREE.Group();

    container.name =
        `Axis-Product-${product.id}`;


    /* ---------- CLONE PRODUCT MODEL ---------- */

    const model = createModelInstance(source);

    const transformGroup = new THREE.Group();

    transformGroup.add(model);


    /* ---------- PRODUCT ROTATION ---------- */

    if (product.rotation) {

        transformGroup.rotation.set(
            ...product.rotation
        );
    }


    /* ---------- AUTOMATIC PODIUM FITTING ---------- */

    fitModelToBounds(
        transformGroup,
        {
            width: slot.maxWidth,

            height: slot.maxHeight,

            depth: slot.maxDepth,
        }
    );


    /* ---------- OPTIONAL CUSTOM SCALE ---------- */

    if (
        product.scale !== undefined &&
        Number.isFinite(product.scale) &&
        product.scale > 0
    ) {

        // Prevent oversized exhibitor models.

        const safeScale = Math.min(
            product.scale,
            1
        );

        transformGroup.scale.multiplyScalar(
            safeScale
        );
    }


    /* ---------- ALIGN PRODUCT TO PODIUM ---------- */

    alignModelToBase(transformGroup);

    container.add(transformGroup);

    container.position.set(
        ...slot.position
    );


    /* ---------- INTERACTION METADATA ---------- */

    container.userData = {

        type: "stall-product",

        stallId: config.data.stallId,

        exhibitorId: config.data.exhibitorId,

        productId: product.id,

        productName: product.name,

        description: product.description,

        imageUrl: product.imageUrl,

        slot: slot.id,
    };


    container.updateMatrixWorld(true);

    return container;
}


/* =========================================
   CREATE COMPLETE AXIS FURNITURE
========================================= */

export function createAxisFurniture(
    config: AxisStallConfig,
    productSlots: ProductSlot[]
): THREE.Group {

    const group = new THREE.Group();

    group.name = "AxisStall-Furniture";

    const furnitureGroup = new THREE.Group();

    furnitureGroup.name = "Axis-Furniture";

    const productGroup = new THREE.Group();

    productGroup.name = "Axis-Products";

    group.add(furnitureGroup);

    group.add(productGroup);


    /* ---------- RESOURCE MANAGEMENT ---------- */

    const releaseFunctions: Array<
        () => void
    > = [];

    const instances: THREE.Group[] = [];

    let disposed = false;


    /* =====================================
       LOAD FURNITURE MODELS
    ===================================== */

    for (const furniture of config.furniture) {

        if (furniture.enabled === false) {
            continue;
        }

        const url = furniture.modelUrl?.trim();

        if (!url) {
            continue;
        }


        const {
            promise,
            release,
        } = acquireModel(url);


        releaseFunctions.push(release);


        promise

            .then((source) => {

                if (disposed) return;

                const instance =
                    createFurnitureInstance(
                        source,
                        furniture,
                        config
                    );

                instances.push(instance);

                furnitureGroup.add(instance);
            })

            .catch((error: unknown) => {

                if (disposed) return;

                console.warn(

                    `[AXIS] Failed to load furniture: ` +
                    `${furniture.id}`,

                    error
                );
            });
    }


    /* =====================================
       LOAD PRODUCT MODELS
    ===================================== */

    const occupiedSlots = new Set<number>();

    for (const product of config.data.products) {

        const url = product.modelUrl?.trim();

        if (!url) {
            continue;
        }


        /* ---------- FIND MATCHING PODIUM ---------- */

        const slot = productSlots.find(

            (item) => item.id === product.slot
        );


        if (!slot) {

            console.warn(
                `[AXIS] Product slot not found: ` +
                `${product.slot}`
            );

            continue;
        }


        /* ---------- PREVENT DUPLICATE PRODUCTS ---------- */

        if (occupiedSlots.has(slot.id)) {

            console.warn(
                `[AXIS] Product slot already occupied: ` +
                `${slot.id}`
            );

            continue;
        }

        occupiedSlots.add(slot.id);


        /* ---------- LOAD PRODUCT ---------- */

        const {
            promise,
            release,
        } = acquireModel(url);


        releaseFunctions.push(release);


        promise

            .then((source) => {

                if (disposed) return;

                const instance =
                    createProductInstance(
                        source,
                        product,
                        slot,
                        config
                    );

                instances.push(instance);

                productGroup.add(instance);
            })

            .catch((error: unknown) => {

                if (disposed) return;

                console.warn(

                    `[AXIS] Failed to load product: ` +
                    `${product.name}`,

                    error
                );
            });
    }


    /* =====================================
       CLEANUP
    ===================================== */

    group.userData.dispose = () => {

        if (disposed) return;

        disposed = true;


        /* ---------- DISPOSE INSTANCE DATA ---------- */

        for (const instance of instances) {

            disposeInstanceSkeletons(instance);

            instance.removeFromParent();
        }

        instances.length = 0;


        /* ---------- RELEASE CACHED MODELS ---------- */

        for (const release of releaseFunctions) {

            release();
        }

        releaseFunctions.length = 0;


        /* ---------- CLEAR GROUPS ---------- */

        furnitureGroup.clear();

        productGroup.clear();

        group.clear();
    };


    return group;
}