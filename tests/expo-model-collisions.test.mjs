import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as THREE from "three";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/expo/collision/modelCollisions.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 } }).outputText;
const compiledModule = { exports: {} };
new Function("require", "module", "exports", compiled)(createRequire(import.meta.url), compiledModule, compiledModule.exports);
const { ModelCollisionRegistry, circleHitsRect, MODEL_COLLISION_PADDING } = compiledModule.exports;

function box(width, height, depth) {
	return new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshBasicMaterial());
}

test("model boundaries include parent translation, rotation, and the loaded model scale", () => {
	const registry = new ModelCollisionRegistry();
	const parent = new THREE.Group(); parent.position.set(12, 0, -8); parent.rotation.y = Math.PI / 2;
	const model = box(2, 4, 6); model.scale.setScalar(0.5); model.position.set(2, 1, 0); parent.add(model);
	const unregister = registry.register(model);
	// Rotated 1x3 footprint: world X 10.5..13.5, Z -10.5..-9.5.
	assert.equal(registry.intersectsCircle(12, -10, 0.42), true);
	assert.equal(registry.intersectsCircle(13.5 + MODEL_COLLISION_PADDING + 0.41, -10, 0.42), true);
	assert.equal(registry.intersectsCircle(13.5 + MODEL_COLLISION_PADDING + 0.43, -10, 0.42), false);
	assert.equal(registry.intersectsCircle(12, -11, 0.42), false);
	unregister(); assert.equal(registry.intersectsCircle(12, -10, 0.42), false);
	model.geometry.dispose(); model.material.dispose();
});

test("separate cached-model instances keep independent boundaries and clean up safely", () => {
	const registry = new ModelCollisionRegistry(), first = box(1, 2, 1), second = first.clone();
	first.position.x = -6; second.position.x = 6;
	const removeFirst = registry.register(first), removeSecond = registry.register(second);
	assert.equal(registry.intersectsCircle(-6, 0, 0.42), true);
	assert.equal(registry.intersectsCircle(6, 0, 0.42), true);
	removeFirst(); removeFirst();
	assert.equal(registry.intersectsCircle(-6, 0, 0.42), false);
	assert.equal(registry.intersectsCircle(6, 0, 0.42), true);
	removeSecond(); assert.equal(registry.intersectsCircle(6, 0, 0.42), false);
	first.geometry.dispose(); first.material.dispose();
});

test("updated placement replaces old bounds, and empty model groups do not block the hall", () => {
	const registry = new ModelCollisionRegistry(), model = box(1, 1, 1);
	const unregister = registry.register(model);
	unregister(); model.position.set(8, 0, -4); const removeMoved = registry.register(model);
	assert.equal(registry.intersectsCircle(0, 0, 0.42), false);
	assert.equal(registry.intersectsCircle(8, -4, 0.42), true);
	const removeEmpty = registry.register(new THREE.Group()); removeEmpty();
	removeMoved(); assert.equal(registry.intersectsCircle(8, -4, 0.42), false);
	model.geometry.dispose(); model.material.dispose();
});

test("circle collision preserves sliding clearance around rectangular corners", () => {
	const rect = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
	assert.equal(circleHitsRect(1.3, 1.3, 0.42, rect), false);
	assert.equal(circleHitsRect(1.29, 1.29, 0.42, rect), true);
});
