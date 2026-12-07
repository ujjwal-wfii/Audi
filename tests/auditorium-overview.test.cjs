const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const THREE = require("three");
const { gsap } = require("gsap");
const { renderToStaticMarkup } = require("react-dom/server");

const moduleCache = new Map();
function loadTs(file) {
    if (moduleCache.has(file)) return moduleCache.get(file);
    const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
    const js = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    const mod = { exports: {} };
    const localRequire = (name) => {
        if (name === "@/utils/textureGenerator") return {};
        if (name === "@/utils/seatLayout") return loadTs("src/utils/seatLayout.ts");
        return require(name);
    };
    new Function("require", "module", "exports", js)(localRequire, mod, mod.exports);
    moduleCache.set(file, mod.exports);
    return mod.exports;
}

const { AuditoriumScene } = loadTs("src/components/scene/AuditoriumScene.ts");
const { AuditoriumHUD } = loadTs("src/components/ui/AuditoriumHUD.tsx");
const { generateSeatingLayout } = loadTs("src/utils/seatLayout.ts");

function createScene(aspect = 16 / 9) {
    const states = [];
    const scene = Object.create(AuditoriumScene.prototype);
    Object.assign(scene, {
        currentState: "SEATED",
        isDestroyed: false,
        referenceAspect: 16 / 9,
        referenceFov: 60,
        camera: new THREE.PerspectiveCamera(43, aspect, 0.05, 200),
        currentLookAt: new THREE.Vector3(0.3, 7.4, -8.2),
        seatViewBeforeOverview: null,
        overviewTween: null,
        callbacks: { onStateChange: (state) => states.push(state) },
        startContinuousRendering() { this.isContinuousAnimationActive = true; },
        stopContinuousRendering() { this.isContinuousAnimationActive = false; },
        requestRender() {},
    });
    scene.camera.position.set(0.6, 8.1, 26.2);
    scene.updateCameraForAspect(aspect, 1);
    return { scene, states };
}

test("overview animates above the gate and restores the saved seat view exactly", () => {
    const { scene, states } = createScene();
    const position = scene.camera.position.clone();
    const focus = scene.currentLookAt.clone();
    const fov = scene.camera.fov;
    scene.toggleHallOverview();
    const outward = scene.overviewTween.pause();
    try {
        assert.equal(scene.currentState, "TO_OVERVIEW");
        assert.equal(scene.isContinuousAnimationActive, true);
        scene.toggleHallOverview();
        assert.equal(scene.overviewTween, outward, "repeat clicks do not interrupt a move");
        outward.progress(0.5);
        assert.ok(scene.camera.position.y > position.y && scene.camera.position.y < 15.8);
        assert.ok(scene.camera.position.z > position.z && scene.camera.position.z < 32);
        assert.ok(scene.camera.fov > fov);
        outward.progress(1);
        assert.equal(scene.currentState, "OVERVIEW");
        assert.ok(scene.camera.position.y > 14 && scene.camera.position.y < 15.8);
        assert.ok(scene.camera.position.z > 30 && scene.camera.position.z < 32);
        assert.equal(scene.isContinuousAnimationActive, false);

        scene.toggleHallOverview();
        const inward = scene.overviewTween.pause();
        inward.progress(1);
        assert.equal(scene.currentState, "SEATED");
        assert.deepEqual(scene.camera.position, position);
        assert.deepEqual(scene.currentLookAt, focus);
        assert.equal(scene.camera.fov, fov);
        assert.equal(scene.seatViewBeforeOverview, null);
        assert.deepEqual(states, ["TO_OVERVIEW", "OVERVIEW", "TO_SEAT", "SEATED"]);
    } finally {
        outward.kill();
        scene.overviewTween?.kill();
    }
});

test("overview frames every seat, stage and screen at common landscape sizes", () => {
    for (const aspect of [16 / 9, 844 / 390, 4 / 3]) {
        const { scene } = createScene(aspect);
        scene.toggleHallOverview();
        scene.overviewTween.pause().progress(1);
        scene.camera.lookAt(scene.currentLookAt);
        scene.camera.updateMatrixWorld(true);
        const points = generateSeatingLayout().flatMap(({ position: p }) => [
            new THREE.Vector3(p.x - 0.5, p.y, p.z),
            new THREE.Vector3(p.x + 0.5, p.y + 2.5, p.z),
        ]);
        for (const x of [-17, 17]) {
            for (const z of [-9.2, -1.6]) points.push(new THREE.Vector3(x, 1.2, z));
        }
        for (const x of [-14, 14]) {
            for (const y of [1.6, 14.2]) points.push(new THREE.Vector3(x, y, -8.5));
        }
        for (const point of points) {
            const projected = point.clone().project(scene.camera);
            assert.ok(Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1 && Math.abs(projected.z) < 1,
                `point ${point.toArray()} is visible at aspect ${aspect}`);
        }
    }
});

test("resizing during the move preserves framing and the saved return position", () => {
    const { scene } = createScene();
    const position = scene.camera.position.clone();
    scene.toggleHallOverview();
    const outward = scene.overviewTween.pause();
    outward.progress(0.4);
    scene.updateCameraForAspect(4, 3);
    outward.progress(1);
    assert.equal(scene.camera.fov, scene.getCameraFov(4 / 3, true));
    scene.toggleHallOverview();
    scene.overviewTween.pause().progress(1);
    assert.deepEqual(scene.camera.position, position);
    assert.equal(scene.camera.fov, scene.getCameraFov(4 / 3));
});

test("lobby and entry states ignore the toggle; destruction cancels the move", () => {
    const { scene } = createScene();
    for (const state of ["LOBBY", "ENTERING", "CHANGING_SEAT"]) {
        scene.currentState = state;
        scene.toggleHallOverview();
        assert.equal(scene.overviewTween, null);
    }
    scene.currentState = "SEATED";
    scene.toggleHallOverview();
    const tween = scene.overviewTween.pause();
    const originalWindow = global.window;
    global.window = { removeEventListener() {} };
    Object.assign(scene, {
        animationFrameId: null,
        resizeObserver: null,
        renderer: { domElement: {}, dispose() {} },
        audienceMeshes: [],
    });
    try {
        scene.destroy();
        assert.equal(tween.parent, null);
        assert.equal(scene.overviewTween, null);
        assert.equal(scene.seatViewBeforeOverview, null);
        scene.toggleHallOverview();
        assert.equal(scene.overviewTween, null);
    } finally {
        global.window = originalWindow;
        tween.kill();
    }
});

test("the bottom-centre control changes labels and disables during camera moves", () => {
    for (const [state, label, disabled] of [
        ["SEATED", "Hall overview", false],
        ["TO_OVERVIEW", "Back to seat", true],
        ["OVERVIEW", "Back to seat", false],
        ["TO_SEAT", "Hall overview", true],
    ]) {
        const html = renderToStaticMarkup(AuditoriumHUD({ sceneState: state, onExit() {}, onToggleOverview() {} }));
        assert.ok(html.includes(label));
        assert.ok(html.includes("left-1/2") && html.includes("safe-area-inset-bottom"));
        assert.equal(html.includes('disabled=""'), disabled);
        assert.equal(html.includes('aria-pressed="true"'), state === "OVERVIEW" || state === "TO_OVERVIEW");
    }
    for (const state of ["LOBBY", "ENTERING"]) {
        const html = renderToStaticMarkup(AuditoriumHUD({ sceneState: state, onExit() {}, onToggleOverview() {} }));
        assert.ok(!html.includes("Hall overview") && !html.includes("Back to seat"));
    }
});

test.after(() => gsap.ticker.sleep());
