/** Local, dependency-free browser check: node scripts/validate-luxury-pavilion.mjs */
import { createServer } from "node:http";
import { existsSync, readFileSync, mkdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { resolve, join, extname, sep, basename } from "node:path";
import { tmpdir } from "node:os";
import { spawn } from "node:child_process";
import ts from "typescript";

const root = process.cwd();
const output = resolve(root, "artifacts/luxury-pavilion");
const profile = mkdtempSync(join(tmpdir(), "luxury-pavilion-"));
const browserPath = process.env.PAVILION_BROWSER ?? [
	"C:/Program Files/Google/Chrome/Application/chrome.exe",
	"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
if (!browserPath) throw new Error("Set PAVILION_BROWSER to a Chromium browser executable.");

const client = `
import * as THREE from 'three';
import { createLuxuryCorporatePavilion, inspectPavilion } from '/src/lib/expo/pavilions/luxury-corporate/LuxuryCorporatePavilion.js';
import { luxuryCorporateConfig as config } from '/src/lib/expo/pavilions/luxury-corporate/luxuryCorporateConfig.js';
import { resolveActiveStall } from '/src/lib/expo/stall-interactivity/stallProximity.js';
const assert = (condition, message) => { if (!condition) throw new Error(message); };
try {
	const scene = new THREE.Scene(); scene.background = new THREE.Color('#D8D4CE');
	const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
	const renderer = new THREE.WebGLRenderer({ antialias: true });
	renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight);
	document.body.appendChild(renderer.domElement);
	const parent = new THREE.Group(); parent.position.set(-19, 0, 26); scene.add(parent);
	const pavilion = createLuxuryCorporatePavilion(config, { stallId: 'L1' }); parent.add(pavilion.group);
	const report = inspectPavilion(pavilion.group, config);
	assert(report.withinBounds, 'Local bounds exceeded');
	assert(report.worldBounds.min.distanceTo(new THREE.Vector3(-24, 0, 23)) < 0.0001, 'World minimum incorrect');
	assert(report.worldBounds.max.distanceTo(new THREE.Vector3(-14, 4.5, 29)) < 0.0001, 'World maximum incorrect');
	assert(report.worldBounds.min.z >= 23, 'Reserved collision strip occupied');
	assert(report.architecture.triangles < 10000, 'Architecture triangle budget exceeded');
	assert(report.furniture.triangles === 0 && report.furniture.drawCalls === 0, 'Unconfigured furniture slots must stay empty');
	assert(report.architecture.drawCalls + report.furniture.drawCalls <= 20, 'Draw call budget exceeded');
	assert(report.lights === 0 && report.shadowObjects === 0, 'Lights or shadows found');
	pavilion.group.traverse(object => {
		if (object instanceof THREE.Mesh) for (const material of [object.material].flat()) assert(material instanceof THREE.MeshBasicMaterial, 'Lit material found');
	});
	for (const name of ['fascia-branding', 'reception-branding', 'presentation-screen']) {
		const panel = pavilion.group.getObjectByName(name);
		const normal = new THREE.Vector3(0, 0, 1).transformDirection(panel.matrixWorld);
		assert(normal.z < -0.999, name + ' faces the wrong direction');
		const ray = new THREE.Raycaster(panel.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, -1)), new THREE.Vector3(0, 0, 1));
		assert(ray.intersectObject(panel).length > 0, name + ' is not visible to entrance raycasts');
		assert(ray.intersectObject(pavilion.group, true)[0]?.object === panel, name + ' is occluded by pavilion geometry');
	}
	const layout = await (await fetch('/src/lib/expo/layout/hall-layout.json')).json();
	const l1 = layout.stalls.find(stall => stall.id === 'L1');
	const hit = resolveActiveStall(-19, 20.5, [{id: l1.id, type: l1.type, footprintX: l1.footprint_x, footprintZ: l1.footprint_z, front: -1}], null);
	assert(hit?.id === 'L1', 'L1 interaction registration failed');
	const sourceMaterial = new THREE.MeshStandardMaterial({color:'#E8DED0'});
	const source = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), sourceMaterial);
	let sharedDisposed = false; sourceMaterial.addEventListener('dispose', () => sharedDisposed = true);
	const custom = structuredClone(config); custom.furniture = [structuredClone(config.furniture[0])]; custom.furniture[0].modelPath = '/test.glb';
	const imported = createLuxuryCorporatePavilion(custom, { models: new Map([['/test.glb', source]]) });
	assert(imported.group.userData.furnitureSources['lounge-left'] === 'imported', 'Custom model was not accepted');
	imported.dispose(); assert(source.material === sourceMaterial && !sharedDisposed, 'Cached model material was mutated or disposed');
	const heavySource = new THREE.Mesh(new THREE.SphereGeometry(1, 100, 100), sourceMaterial);
	const heavy = createLuxuryCorporatePavilion(custom, { models: new Map([['/test.glb', heavySource]]) });
	assert(heavy.group.userData.furnitureSources['lounge-left'].startsWith('skipped'), 'Over-budget model was accepted');
	assert(inspectPavilion(heavy.group, custom).furniture.triangles === 0, 'Skipped model created fallback furniture'); heavy.dispose();
	const missing = createLuxuryCorporatePavilion(custom);
	assert(inspectPavilion(missing.group, custom).furniture.triangles === 0, 'Missing GLB created fallback furniture'); missing.dispose();
	source.geometry.dispose(); heavySource.geometry.dispose(); sourceMaterial.dispose();
	const renderView = (view, width = 1440, height = 900) => {
		renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix();
		const positions = { front: [0, 3.1, -14], left: [9, 5.6, -12], right: [-9, 5.6, -12], mobile: [0, 3.4, -15] };
		camera.position.set(...positions[view]); camera.position.add(parent.position);
		camera.lookAt(parent.position.clone().add(new THREE.Vector3(0, 2, 0)));
		renderer.render(scene, camera); return { ...renderer.info.render };
	};
	const actual = renderView('front');
	assert(actual.calls <= 20, 'Measured draw call budget exceeded');
	window.pavilionValidation = { ready: true, report, actual, sources: pavilion.group.userData.furnitureSources, renderView };
} catch (error) { window.pavilionValidation = {error: String(error.stack ?? error)}; }
`;

const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;overflow:hidden}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/":"/node_modules/three/"}}</script>
</head><body><script type="module" src="/validation-client.js"></script></body></html>`;

const server = createServer((request, response) => {
	const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
	try {
		if (pathname === "/") { response.setHeader("Content-Type", "text/html"); response.end(html); return; }
		if (pathname === "/validation-client.js") { response.setHeader("Content-Type", "text/javascript"); response.end(client); return; }
		const filename = resolve(root, `.${pathname}`);
		if (!filename.startsWith(root + sep)) { response.writeHead(403); response.end(); return; }
		if (pathname.startsWith("/src/") && pathname.endsWith(".js")) {
			const source = readFileSync(filename.slice(0, -3) + ".ts", "utf8");
			const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
			response.setHeader("Content-Type", "text/javascript");
			response.end(compiled.replace(/(from\s+["'])(\.\.?\/[^"']+)(["'])/g, (match, before, path, after) => before + path + (extname(path) ? "" : ".js") + after)); return;
		}
		response.setHeader("Content-Type", extname(filename) === ".js" ? "text/javascript" : "application/json");
		response.end(readFileSync(filename));
	} catch (error) { response.writeHead(404); response.end(String(error)); }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const port = server.address().port;
const browser = spawn(browserPath, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--enable-unsafe-swiftshader", "about:blank"], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
let socket;
try {
	const debuggerUrl = await new Promise((done, reject) => {
		const timeout = setTimeout(() => reject(new Error("Browser startup timed out")), 20000);
		let startupLog = "";
		browser.on("error", (error) => { clearTimeout(timeout); reject(error); });
		browser.once("exit", (code) => { clearTimeout(timeout); reject(new Error(`Browser exited (${code}): ${startupLog}`)); });
		browser.stderr.on("data", (data) => { startupLog += data.toString(); const match = startupLog.match(/DevTools listening on (ws:\/\/[^\s]+)/); if (match) { clearTimeout(timeout); done(match[1]); } });
	});
	socket = new WebSocket(debuggerUrl);
	await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
	let nextId = 0; const pending = new Map(); const errors = []; const assetErrors = [];
	const requests = new Map();
	socket.onmessage = (event) => {
		const message = JSON.parse(event.data);
		if (message.id) { const call = pending.get(message.id); pending.delete(message.id); if (message.error) call?.reject(message.error); else call?.resolve(message.result); }
		if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails);
		if (message.method === "Network.requestWillBeSent") requests.set(message.params.requestId, message.params.request.url);
		if (message.method === "Network.responseReceived" && message.params.response.status >= 400 && /\/(models|textures)\//.test(message.params.response.url)) assetErrors.push(message.params.response.url);
		if (message.method === "Network.loadingFailed" && /\/(models|textures)\//.test(requests.get(message.params.requestId) ?? "")) assetErrors.push(requests.get(message.params.requestId));
	};
	const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params, sessionId })); });
	const { targetId } = await send("Target.createTarget", { url: "about:blank" });
	const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
	const command = (method, params) => send(method, params, sessionId);
	await command("Runtime.enable"); await command("Page.enable"); await command("Network.enable");
	await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
	await command("Page.navigate", { url: `http://127.0.0.1:${port}/` });
	let validation;
	for (let i = 0; i < 100; i++) {
		const result = await command("Runtime.evaluate", { expression: "window.pavilionValidation", returnByValue: true });
		validation = result.result?.value;
		if (validation) break;
		await new Promise((done) => setTimeout(done, 200));
	}
	if (!validation || validation.error || errors.length) throw new Error(JSON.stringify({ validation, errors }));
	mkdirSync(output, { recursive: true });
	for (const view of ["front", "left", "right", "mobile"]) {
		const width = view === "mobile" ? 844 : 1440, height = view === "mobile" ? 390 : 900;
		await command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: view === "mobile" });
		await command("Runtime.evaluate", { expression: `window.pavilionValidation.renderView('${view}', ${width}, ${height})` });
		const screenshot = await command("Page.captureScreenshot", { format: "png" });
		writeFileSync(join(output, `${view}.png`), Buffer.from(screenshot.data, "base64"));
	}
	delete validation.renderView;
	writeFileSync(join(output, "report.json"), JSON.stringify(validation, null, 2) + "\n");
	console.log(JSON.stringify(validation, null, 2));
	console.log(`Screenshots saved to ${output}`);
	if (process.env.PAVILION_APP_URL) {
		errors.length = 0;
		await command("Page.addScriptToEvaluateOnNewDocument", { source: `
			window.__pavilionRoots = [];
			window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
				supportsFiber: true, renderers: new Map(),
				inject(renderer) { const id = this.renderers.size + 1; this.renderers.set(id, renderer); return id; },
				onCommitFiberRoot(id, root) { if (!window.__pavilionRoots.includes(root)) window.__pavilionRoots.push(root); },
				onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {}
			};
		` });
		await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
		await command("Page.navigate", { url: process.env.PAVILION_APP_URL });
		let app;
		for (let i = 0; i < 100; i++) {
			const result = await command("Runtime.evaluate", { expression: `(() => {
				const state = window.__pavilionRoots?.map(root => root.current.stateNode?.containerInfo?.getState?.()).find(state => state?.scene);
				if (!state) return {ready: false, text: document.body.innerText};
				let pavilion; state.scene.traverse(object => { if (object.name === 'LuxuryCorporatePavilion') pavilion = object; });
				if (!pavilion) return {ready: false, text: document.body.innerText};
				window.__pavilionHallState = state;
				return {ready: true, pavilionCount: state.scene.getObjectsByProperty('name', 'LuxuryCorporatePavilion').length, report: pavilion.userData.pavilionReport, sceneChildren: state.scene.children.length};
			})()`, returnByValue: true });
			app = result.result?.value;
			if (app?.ready || errors.length) break;
			await new Promise((done) => setTimeout(done, 200));
		}
		const appReport = { ...app, errors, assetErrors };
		if (!app?.ready || (!process.env.PAVILION_TEST_MODEL_COLLISIONS && app.pavilionCount !== 1) || !app.report?.withinBounds) throw new Error("Full hall pavilion validation failed: " + JSON.stringify(appReport));
		if (app?.ready) {
			if (process.env.PAVILION_TEST_MODEL_COLLISIONS) {
				let models;
				for (let i = 0; i < 100; i++) {
					const result = await command("Runtime.evaluate", { expression: `(() => {
						const models = []; const state = window.__pavilionHallState;
						state.scene.traverse(object => {
							if (!/^\\/models\\/exhibition\\/(expoplant|longchair|plantchair)\\.glb$/.test(object.name)) return;
							object.updateWorldMatrix(true, true);
							models.push({name: object.name, uuid: object.uuid});
						}); return models;
					})()`, returnByValue: true });
					models = result.result?.value;
					if (models?.length === 8) break;
					await new Promise((done) => setTimeout(done, 200));
				}
				if (models?.length !== 8) throw new Error("Expected all eight exhibition models to load");
				appReport.modelCollisions = [];
				for (const model of models) {
					const setup = await command("Runtime.evaluate", { expression: `(() => {
						const state = window.__pavilionHallState, model = state.scene.getObjectByProperty('uuid', '${model.uuid}');
						let player; state.scene.traverse(object => {
							if (!object.visible && object.children.some(child => child.geometry?.type === 'CapsuleGeometry')) player = object;
						});
						// Box3 is obtained through the existing report to avoid adding another Three.js copy.
						const pavilion = state.scene.getObjectByName('LuxuryCorporatePavilion');
						const bounds = pavilion.userData.pavilionReport.worldBounds.clone().setFromObject(model);
						const centerX = (bounds.min.x + bounds.max.x) / 2;
						player.position.set(centerX, 0, bounds.min.z - 0.9);
						return {boundary: bounds.min.z - 0.05 - 0.42, startZ: player.position.z};
					})()`, returnByValue: true });
					await new Promise((done) => setTimeout(done, 150));
					await command("Runtime.evaluate", { expression: "window.dispatchEvent(new KeyboardEvent('keydown', {key: 's'}))" });
					await new Promise((done) => setTimeout(done, 600));
					await command("Runtime.evaluate", { expression: "window.dispatchEvent(new KeyboardEvent('keyup', {key: 's'}))" });
					await new Promise((done) => setTimeout(done, 250));
					const result = await command("Runtime.evaluate", { expression: "window.__pavilionHallState.camera.position.z", returnByValue: true });
					const { boundary, startZ } = setup.result.value, finalZ = result.result.value;
					if (finalZ <= startZ + 0.05 || finalZ > boundary + 0.001) throw new Error("Model collision failed: " + JSON.stringify({ model, startZ, finalZ, boundary }));
					appReport.modelCollisions.push({name: model.name, boundary, finalZ, blocked: true});
				}
			}
			if (!process.env.PAVILION_TEST_MODEL_COLLISIONS) {
			const positioned = await command("Runtime.evaluate", { expression: `(() => {
				let player; window.__pavilionHallState.scene.traverse(object => {
					if (!object.visible && object.children.some(child => child.geometry?.type === 'CapsuleGeometry')) player = object;
				});
				if (!player) return false; player.position.set(-19, 0, 20.5); return true;
			})()`, returnByValue: true });
			if (!positioned.result?.value) throw new Error("Could not locate the existing player for interaction validation");
			await new Promise((done) => setTimeout(done, 300));
			await command("Runtime.evaluate", { expression: "window.dispatchEvent(new KeyboardEvent('keydown', {key: 's'}))" });
			await new Promise((done) => setTimeout(done, 500));
			await command("Runtime.evaluate", { expression: "window.dispatchEvent(new KeyboardEvent('keyup', {key: 's'}))" });
			await new Promise((done) => setTimeout(done, 200));
			const interaction = await command("Runtime.evaluate", { expression: `({ prompt: document.body.innerText.includes('L1'), collision: window.__pavilionHallState.camera.position.z <= 21.081, z: window.__pavilionHallState.camera.position.z })`, returnByValue: true });
			appReport.interaction = interaction.result?.value;
			if (!appReport.interaction?.prompt || !appReport.interaction?.collision) throw new Error("Existing prompt/collision validation failed: " + JSON.stringify(appReport.interaction));
			await command("Runtime.evaluate", { expression: "window.dispatchEvent(new KeyboardEvent('keydown', {key: 'e'}))" });
			await new Promise((done) => setTimeout(done, 150));
			for (const label of ["View details", "Watch video"]) {
				await command("Runtime.evaluate", { expression: `document.querySelector('button[aria-label="${label}"]')?.click()` });
				await new Promise((done) => setTimeout(done, 100));
				const result = await command("Runtime.evaluate", { expression: `document.body.innerText.includes('Mock: "${label}" for L1')`, returnByValue: true });
				if (!result.result?.value) throw new Error("Existing interaction action failed: " + label);
			}
			appReport.interaction.detailsAndVideoActions = true;
			await command("Runtime.evaluate", { expression: "window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))" });
			await command("Runtime.evaluate", { expression: `(() => {
				const state = window.__pavilionHallState;
				state.setFrameloop('never');
				state.camera.position.set(-19, 3.2, 14.5); state.camera.lookAt(-19, 2, 26);
				state.gl.render(state.scene, state.camera);
			})()` });
			}
		}
		writeFileSync(join(output, process.env.PAVILION_TEST_MODEL_COLLISIONS ? "model-collision-report.json" : "hall-report.json"), JSON.stringify(appReport, null, 2) + "\n");
		const screenshot = await command("Page.captureScreenshot", { format: "png" });
		writeFileSync(join(output, process.env.PAVILION_TEST_MODEL_COLLISIONS ? "model-collisions.png" : "hall.png"), Buffer.from(screenshot.data, "base64"));
		console.log("Full hall:", JSON.stringify(appReport, null, 2));
		if (errors.length) throw new Error("Full hall browser exceptions: " + JSON.stringify(errors));
	}
} catch (error) {
	console.error(error); process.exitCode = 1;
} finally {
	socket?.close(); server.close();
	if (browser.exitCode === null && browser.signalCode === null) {
		const stopped = new Promise((done) => browser.once("exit", done));
		browser.kill(); await Promise.race([stopped, new Promise((done) => setTimeout(done, 3000))]);
	}
	if (profile.startsWith(resolve(tmpdir()) + sep) && basename(profile).startsWith("luxury-pavilion-")) {
		try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chromium can briefly retain its temporary profile. */ }
	}
}
