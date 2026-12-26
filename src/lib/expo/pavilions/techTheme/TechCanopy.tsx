import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import type { TechLayout } from "./types";
import type { TechMaterials } from "./materials";

type Spot = { x: number; z: number; tilt: number };

function SpotInstances({
	spots,
	y,
	mats,
}: {
	spots: Spot[];
	y: number;
	mats: TechMaterials;
}) {
	const headsRef = useRef<THREE.InstancedMesh>(null);
	const lensesRef = useRef<THREE.InstancedMesh>(null);
	const headGeometry = useMemo(
		() => new THREE.CylinderGeometry(0.06, 0.08, 0.16, 8),
		[],
	);
	const lensGeometry = useMemo(
		() => new THREE.CircleGeometry(0.055, 8),
		[],
	);

	useLayoutEffect(() => {
		const heads = headsRef.current;
		const lenses = lensesRef.current;
		if (!heads || !lenses) return;

		const parent = new THREE.Object3D();
		const lens = new THREE.Object3D();
		spots.forEach((spot, index) => {
			parent.position.set(spot.x, y - 0.12, spot.z);
			parent.rotation.set(spot.tilt, 0, 0);
			parent.updateMatrix();
			heads.setMatrixAt(index, parent.matrix);

			lens.position.set(0, -0.082, 0);
			lens.rotation.set(Math.PI / 2, 0, 0);
			lens.updateMatrix();
			lens.matrix.premultiply(parent.matrix);
			lenses.setMatrixAt(index, lens.matrix);
		});
		heads.instanceMatrix.needsUpdate = true;
		lenses.instanceMatrix.needsUpdate = true;
		heads.computeBoundingSphere();
		lenses.computeBoundingSphere();
	}, [spots, y]);

	useEffect(
		() => () => {
			headGeometry.dispose();
			lensGeometry.dispose();
		},
		[headGeometry, lensGeometry],
	);

	return (
		<>
			<instancedMesh
				ref={headsRef}
				args={[headGeometry, mats.darkMetal, spots.length]}
				castShadow={false}
			/>
			<instancedMesh
				ref={lensesRef}
				args={[lensGeometry, mats.lens, spots.length]}
				castShadow={false}
			/>
		</>
	);
}

export default function TechCanopy({
	layout,
	mats,
}: {
	layout: TechLayout;
	mats: TechMaterials;
}) {
	const { width, depth, halfW, height } = layout;
	const y = height - 0.25;

	// all spot heads aim toward the back wall
	const spots = useMemo(() => {
		const out: { x: number; z: number; tilt: number }[] = [];
		[-0.62, 0, 0.62].forEach((kx) =>
			[-0.4, 0, 0.4].forEach((kz) =>
				out.push({
					x: kx * halfW,
					z: kz * depth,
					tilt: kz < 0 ? 0.25 : kz > 0 ? 0.35 : 0.1,
				}),
			),
		);
		return out;
	}, [halfW, depth]);

	return (
		<group>
			{/* chords along X */}
			{[-0.4, 0, 0.4].map((k) => (
				<mesh
					key={`x${k}`}
					position={[0, y, k * depth]}
					rotation={[0, 0, Math.PI / 2]}
					material={mats.silver}
				>
					<cylinderGeometry args={[0.03, 0.03, width * 0.96, 8]} />
				</mesh>
			))}
			{/* chords along Z */}
			{[-0.92, -0.31, 0.31, 0.92].map((k) => (
				<mesh
					key={`z${k}`}
					position={[k * halfW, y, 0]}
					rotation={[Math.PI / 2, 0, 0]}
					material={mats.silver}
				>
					<cylinderGeometry args={[0.03, 0.03, depth * 0.844, 8]} />
				</mesh>
			))}

			{/* translucent roof bays and an illuminated perimeter */}
			{[-0.32, 0, 0.32].map((k) => (
				<mesh
					key={`panel${k}`}
					position={[k * width, y + 0.045, 0]}
					material={mats.glass}
				>
					<boxGeometry args={[width * 0.3, 0.055, depth * 0.82]} />
				</mesh>
			))}
			{[-1, 1].map((side) => (
				<mesh
					key={`edge-x${side}`}
					position={[0, y + 0.12, side * depth * 0.48]}
					material={mats.cyan}
				>
					<boxGeometry args={[width * 0.94, 0.025, 0.025]} />
				</mesh>
			))}
			{[-1, 1].map((side) => (
				<mesh
					key={`edge-z${side}`}
					position={[side * width * 0.48, y + 0.12, 0]}
					material={mats.cyan}
				>
					<boxGeometry args={[0.025, 0.025, depth * 0.94]} />
				</mesh>
			))}

			<SpotInstances spots={spots} y={y} mats={mats} />
		</group>
	);
}
