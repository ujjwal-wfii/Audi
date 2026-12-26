"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
	createDemoScreenTexture,
	type DemoScreenConfig,
} from "./InnovationTextures";

const DECK_HEIGHT = 0.15;
type TechMaterialSet = {
	white: THREE.MeshStandardMaterial;
	oak: THREE.MeshStandardMaterial;
	charcoal: THREE.MeshStandardMaterial;
	steel: THREE.MeshStandardMaterial;
	bezel: THREE.MeshStandardMaterial;
};

const pedestalScreens: Array<{
	x: number;
	z: number;
	rotationY: number;
	screen: DemoScreenConfig;
}> = [
	{
		x: 1.62,
		z: 1.92,
		rotationY: -0.35,
		screen: {
			tag: "01 · Spatial OS",
			title: "Digital Twin Engine",
			subtitle: "Real-time 3D facility telemetry",
			accentHex: "#38bdf8",
		},
	},
	{
		x: 2.66,
		z: 1.92,
		rotationY: -0.25,
		screen: {
			tag: "02 · Neural Twin",
			title: "Predictive Core",
			subtitle: "Autonomous flow optimization",
			accentHex: "#a78bfa",
		},
	},
	{
		x: 1.62,
		z: 0.65,
		rotationY: -0.45,
		screen: {
			tag: "03 · Edge Vision",
			title: "OpticSense Node",
			subtitle: "Sub-millisecond spatial tracking",
			accentHex: "#34d399",
		},
	},
	{
		x: 2.66,
		z: 0.65,
		rotationY: -0.3,
		screen: {
			tag: "04 · Holocore",
			title: "Volumetric Mesh",
			subtitle: "Zero-latency collaborative render",
			accentHex: "#fbbf24",
		},
	},
];

const STOOL_POSITIONS: Array<[number, number]> = [
	[3.56, 0.56],
	[3.56, 1.0],
	[3.56, 1.69],
	[3.56, 2.13],
];

const wallScreenConfig = (suite: number, bay: number): DemoScreenConfig => ({
	tag: `Suite 0${suite}`,
	title: bay === 0 ? "Cloud Grid" : "Edge Studio",
	subtitle: "Live Architecture Telemetry",
	accentHex: bay === 0 ? "#38bdf8" : "#34d399",
	mode: "wall",
});

function DemoScreen({
	position,
	rotation = [0, 0, 0],
	size,
	config,
}: {
	position: [number, number, number];
	rotation?: [number, number, number];
	size: [number, number];
	config: DemoScreenConfig;
}) {
	const texture = useMemo(() => createDemoScreenTexture(config), [config]);
	const material = useMemo(
		() =>
			new THREE.MeshStandardMaterial({
				color: "#ffffff",
				map: texture,
				roughness: config.mode === "wall" ? 0.22 : 0.2,
			}),
		[config.mode, texture],
	);
	useEffect(
		() => () => {
			material.dispose();
			texture?.dispose();
		},
		[material, texture],
	);

	return (
		<mesh position={position} rotation={rotation} material={material}>
			<planeGeometry args={size} />
		</mesh>
	);
}

export default function InnovationTechDemo() {
	const materials = useMemo(
		() => ({
			white: new THREE.MeshStandardMaterial({
				color: "#f4f4f1",
				roughness: 0.42,
				metalness: 0.04,
			}),
			oak: new THREE.MeshStandardMaterial({
				color: "#c9a171",
				roughness: 0.48,
			}),
			charcoal: new THREE.MeshStandardMaterial({
				color: "#2a2c2f",
				roughness: 0.58,
				metalness: 0.08,
			}),
			steel: new THREE.MeshStandardMaterial({
				color: "#cbd5e1",
				roughness: 0.28,
				metalness: 0.82,
			}),
			bezel: new THREE.MeshStandardMaterial({
				color: "#16181c",
				roughness: 0.35,
				metalness: 0.25,
			}),
		}),
		[],
	);
	useEffect(
		() => () => {
			Object.values(materials).forEach((material) => material.dispose());
		},
		[materials],
	);

	return (
		<group name="innovation-tech-demo">
			{/* {[0.78, 1.91].map((z, bayIndex) => (
				<group key={`media-bay-${z}`}>
					<mesh
						position={[4.46, DECK_HEIGHT + 1.24, z]}
						material={materials.white}
						castShadow
						receiveShadow
					>
						<boxGeometry args={[0.06, 2.48, 0.94]} />
					</mesh>
					{[-0.23, 0.23].map((zOffset, screenIndex) => (
						<group
							key={zOffset}
							position={[4.415, DECK_HEIGHT + 1.66, z + zOffset]}
						>
							<mesh material={materials.bezel} castShadow>
								<boxGeometry args={[0.036, 0.42, 0.4]} />
							</mesh>
							<DemoScreen
								position={[-0.02, 0, 0]}
								rotation={[0, -Math.PI / 2, 0]}
								size={[0.36, 0.38]}
								config={wallScreenConfig(
									bayIndex * 2 + screenIndex + 1,
									bayIndex,
								)}
							/>
						</group>
					))}
					<group position={[4.02, DECK_HEIGHT, z]}>
						<mesh
							position={[0, 0.03, 0]}
							material={materials.charcoal}
						>
							<boxGeometry args={[0.42, 0.06, 0.84]} />
						</mesh>
						<mesh
							position={[0, 0.51, 0]}
							material={materials.oak}
							castShadow
							receiveShadow
						>
							<boxGeometry args={[0.46, 0.9, 0.88]} />
						</mesh>
						<mesh
							position={[0, 0.98, 0]}
							material={materials.white}
						>
							<boxGeometry args={[0.5, 0.04, 0.92]} />
						</mesh>
						<mesh
							position={[-0.04, 1.12, 0]}
							rotation={[-0.45, -Math.PI / 2, 0]}
							material={materials.bezel}
						>
							<boxGeometry args={[0.28, 0.36, 0.022]} />
						</mesh>
					</group>
				</group>
			))} */}

			{/* <mesh
				position={[4.24, DECK_HEIGHT + 1.54, 2.38]}
				material={materials.bezel}
				castShadow
			>
				<boxGeometry args={[0.52, 0.88, 0.038]} />
			</mesh> */}
			{/* <DemoScreen
				position={[4.24, DECK_HEIGHT + 1.54, 2.36]}
				rotation={[0, Math.PI, 0]}
				size={[0.48, 0.82]}
				config={{
					tag: "Live Benchmark",
					title: "99.98% Uptime",
					subtitle: "Global Pavilion Telemetry",
					accentHex: "#ffd9a0",
					mode: "wall",
				}}
			/> */}

			<HighStools materials={materials} />
		</group>
	);
}

function HighStools({ materials }: { materials: TechMaterialSet }) {
	const baseRef = useRef<THREE.InstancedMesh>(null);
	const stemRef = useRef<THREE.InstancedMesh>(null);
	const seatRef = useRef<THREE.InstancedMesh>(null);
	const ringRef = useRef<THREE.InstancedMesh>(null);
	const geometries = useMemo(
		() => ({
			base: new THREE.CylinderGeometry(0.18, 0.19, 0.018, 20),
			stem: new THREE.CylinderGeometry(0.018, 0.022, 0.68, 12),
			seat: new THREE.CylinderGeometry(0.15, 0.17, 0.045, 20),
			ring: new THREE.TorusGeometry(0.13, 0.01, 8, 20),
		}),
		[],
	);
	useLayoutEffect(() => {
		const dummy = new THREE.Object3D();
		STOOL_POSITIONS.forEach(([x, z], index) => {
			dummy.rotation.set(0, 0, 0);
			dummy.position.set(x, DECK_HEIGHT + 0.009, z);
			dummy.updateMatrix();
			baseRef.current?.setMatrixAt(index, dummy.matrix);

			dummy.position.set(x, DECK_HEIGHT + 0.35, z);
			dummy.updateMatrix();
			stemRef.current?.setMatrixAt(index, dummy.matrix);

			dummy.position.set(x, DECK_HEIGHT + 0.7, z);
			dummy.updateMatrix();
			seatRef.current?.setMatrixAt(index, dummy.matrix);

			dummy.rotation.set(Math.PI / 2, 0, 0);
			dummy.position.set(x, DECK_HEIGHT + 0.22, z);
			dummy.updateMatrix();
			ringRef.current?.setMatrixAt(index, dummy.matrix);
		});
		[baseRef, stemRef, seatRef, ringRef].forEach((ref) => {
			if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
		});
	}, []);
	useEffect(
		() => () => {
			Object.values(geometries).forEach((geometry) => geometry.dispose());
		},
		[geometries],
	);

	return (
		<>
			<instancedMesh
				ref={baseRef}
				args={[
					geometries.base,
					materials.charcoal,
					STOOL_POSITIONS.length,
				]}
				receiveShadow
			/>
			<instancedMesh
				ref={stemRef}
				args={[
					geometries.stem,
					materials.steel,
					STOOL_POSITIONS.length,
				]}
			/>
			<instancedMesh
				ref={seatRef}
				args={[
					geometries.seat,
					materials.white,
					STOOL_POSITIONS.length,
				]}
				castShadow
			/>
			<instancedMesh
				ref={ringRef}
				args={[
					geometries.ring,
					materials.steel,
					STOOL_POSITIONS.length,
				]}
			/>
		</>
	);
}
