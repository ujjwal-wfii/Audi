import { Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import ExpoModel from "@/components/expo/world/ExpoModel";
import type { TechLayout } from "./types";

const CHAIR_MODEL_URL =
	"/models/exhibition/white_chair_triangle_legs-lowpoly.glb";
const TABLE_MODEL_URL =
	"/models/exhibition/round_base_table-lowpoly.glb";

function InstancedChairs({ radius }: { radius: number }) {
	const { scene } = useGLTF(CHAIR_MODEL_URL, "/draco/");
	const placements = useMemo(
		() =>
			Array.from({ length: 4 }, (_, index) => {
				const angle = (index / 4) * Math.PI * 2;
				const x = Math.sin(angle) * radius;
				const z = Math.cos(angle) * radius;
				return { x, z, rotationY: Math.atan2(-x, -z) };
			}),
		[radius],
	);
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
				placements.length,
			);
			mesh.name = `${object.name || "tech-chair"}-instances`;
			mesh.castShadow = object.castShadow;
			mesh.receiveShadow = object.receiveShadow;
			const normalizedMesh = normalize
				.clone()
				.multiply(object.matrixWorld);

			placements.forEach((chair, index) => {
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
	}, [placements, scene]);

	useEffect(
		() => () => instances.forEach((mesh) => mesh.dispose()),
		[instances],
	);

	return (
		<group>
			{instances.map((mesh) => (
				<primitive key={mesh.uuid} object={mesh} dispose={null} />
			))}
		</group>
	);
}

export default function TechLounge({
	layout,
}: {
	layout: TechLayout;
}) {
	return (
		<group position={[3.4 * layout.sx, 0, 0.2 * layout.sz]}>
			<Suspense fallback={null}>
				<ExpoModel
					url={TABLE_MODEL_URL}
					position={[0, 0, 0]}
					height={0.74}
				/>
				<InstancedChairs radius={1.12 * layout.sx} />
			</Suspense>
		</group>
	);
}

useGLTF.preload(CHAIR_MODEL_URL, "/draco/");
