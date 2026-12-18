"use client";

import { Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import ExpoModel from "@/components/expo/world/ExpoModel";

const DECK_HEIGHT = 0.15;
const OUTDOOR_TABLE_POSITION: [number, number, number] = [
	3.35,
	DECK_HEIGHT,
	1.4,
];
const OUTDOOR_CHAIR_MODEL_URL =
	"/models/exhibition/white_chair_triangle_legs.glb";
const OUTDOOR_TABLE_MODEL_URL = "/models/exhibition/round_base_table.glb";
const OUTDOOR_SHELF_MODEL_URL = "/models/exhibition/3tier-shelf-draco.glb";
const OUTDOOR_CHAIR_COUNT = 4;
const OUTDOOR_CHAIR_RADIUS = 0.92;

const chairPlacements = Array.from(
	{ length: OUTDOOR_CHAIR_COUNT },
	(_, index) => {
		const angle = (index / OUTDOOR_CHAIR_COUNT) * Math.PI * 2;
		const x = Math.sin(angle) * OUTDOOR_CHAIR_RADIUS;
		const z = Math.cos(angle) * OUTDOOR_CHAIR_RADIUS;
		return { x, z, rotationY: Math.atan2(-x, -z) };
	},
);

export default function InnovationTechDemo() {
	return (
		<group name="innovation-tech-demo">
			<Suspense fallback={null}>
				<ExpoModel
					url={OUTDOOR_TABLE_MODEL_URL}
					position={OUTDOOR_TABLE_POSITION}
					height={0.74}
				/>
				<OutdoorChairInstances />
			</Suspense>
		</group>
	);
}

function OutdoorChairInstances() {
	const { scene } = useGLTF(OUTDOOR_CHAIR_MODEL_URL, "/draco/");
	const instances = useMemo(() => {
		scene.updateWorldMatrix(true, true);
		const bounds = new THREE.Box3().setFromObject(scene);
		const center = bounds.getCenter(new THREE.Vector3());
		const scale = 0.88 / bounds.getSize(new THREE.Vector3()).y;
		const normalize = new THREE.Matrix4()
			.makeScale(scale, scale, scale)
			.multiply(
				new THREE.Matrix4().makeTranslation(
					-center.x,
					-bounds.min.y,
					-center.z,
				),
			);
		const placement = new THREE.Matrix4();
		const modelMatrix = new THREE.Matrix4();
		const parts: THREE.InstancedMesh[] = [];

		scene.traverse((object) => {
			if (!(object instanceof THREE.Mesh)) return;

			const mesh = new THREE.InstancedMesh(
				object.geometry,
				object.material,
				chairPlacements.length,
			);
			mesh.name = `${object.name || "outdoor-chair"}-instances`;
			mesh.castShadow = object.castShadow;
			mesh.receiveShadow = object.receiveShadow;
			const normalizedMesh = normalize
				.clone()
				.multiply(object.matrixWorld);

			chairPlacements.forEach((chair, index) => {
				placement.makeRotationY(chair.rotationY);
				placement.setPosition(chair.x, 0, chair.z);
				modelMatrix.multiplyMatrices(placement, normalizedMesh);
				mesh.setMatrixAt(index, modelMatrix);
			});
			mesh.instanceMatrix.needsUpdate = true;
			mesh.computeBoundingSphere();
			parts.push(mesh);
		});

		return parts;
	}, [scene]);

	useEffect(
		() => () => instances.forEach((mesh) => mesh.dispose()),
		[instances],
	);

	return (
		<group
			name="innovation-outdoor-chair-instances"
			position={OUTDOOR_TABLE_POSITION}
		>
			{instances.map((mesh) => (
				<primitive key={mesh.uuid} object={mesh} dispose={null} />
			))}
		</group>
	);
}

useGLTF.preload(OUTDOOR_CHAIR_MODEL_URL, "/draco/");
useGLTF.preload(OUTDOOR_TABLE_MODEL_URL, "/draco/");
useGLTF.preload(OUTDOOR_SHELF_MODEL_URL, "/draco/");
