"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import InnovationReception from "./InnovationReception";
import InnovationTechDemo from "./InnovationTechDemo";
import InnovationVipRoom from "./InnovationVipRoom";

const DECK_HEIGHT = 0.15;
const OAK_TONES = ["#c9a171", "#c39967", "#cfa878", "#be9361", "#d2ac7e"];

function createArchitectureMaterials() {
	return {
		satinWhite: new THREE.MeshStandardMaterial({
			color: "#f4f4f1",
			roughness: 0.42,
			metalness: 0.04,
		}),
		charcoal: new THREE.MeshStandardMaterial({
			color: "#2a2c2f",
			roughness: 0.58,
			metalness: 0.08,
		}),
		oak: new THREE.MeshStandardMaterial({
			color: "#c9a171",
			roughness: 0.48,
		}),
		screenBezel: new THREE.MeshStandardMaterial({
			color: "#16181c",
			roughness: 0.32,
		}),
		displayGlass: new THREE.MeshStandardMaterial({
			color: "#1e293b",
			roughness: 0.18,
			metalness: 0.12,
		}),
		brushedSteel: new THREE.MeshStandardMaterial({
			color: "#cbd5e1",
			roughness: 0.28,
			metalness: 0.82,
		}),
		moss: new THREE.MeshStandardMaterial({
			color: "#356830",
			roughness: 0.92,
		}),
	};
}

type ArchitectureMaterials = ReturnType<typeof createArchitectureMaterials>;

type Point3 = [number, number, number];
type PortalSpec = {
	id: string;
	position: Point3;
	rotationY: number;
	width: number;
	height: number;
	depth: number;
	pillarThickness: number;
	lintelThickness: number;
	outerRadius: number;
	innerRadius: number;
	hasOakAccent?: boolean;
};

const PORTALS: PortalSpec[] = [
	{
		id: "north-gateway",
		position: [0, DECK_HEIGHT, 2.76],
		rotationY: 0,
		width: 9.96,
		height: 3.05,
		depth: 0.44,
		pillarThickness: 0.34,
		lintelThickness: 0.38,
		outerRadius: 0.42,
		innerRadius: 0.22,
		hasOakAccent: true,
	},
	{
		id: "east-ne-tech",
		position: [4.76, DECK_HEIGHT, 1.5],
		rotationY: Math.PI / 2,
		width: 2.92,
		height: 2.9,
		depth: 0.44,
		pillarThickness: 0.3,
		lintelThickness: 0.34,
		outerRadius: 0.36,
		innerRadius: 0.18,
	},
	{
		id: "east-se-lounge",
		position: [4.74, DECK_HEIGHT, -1.48],
		rotationY: Math.PI / 2,
		width: 2.96,
		height: 3.05,
		depth: 0.48,
		pillarThickness: 0.32,
		lintelThickness: 0.36,
		outerRadius: 0.18,
		innerRadius: 0.08,
	},
	{
		id: "west-gallery",
		position: [-4.76, DECK_HEIGHT, 1.48],
		rotationY: Math.PI / 2,
		width: 2.96,
		height: 2.98,
		depth: 0.44,
		pillarThickness: 0.3,
		lintelThickness: 0.34,
		outerRadius: 0.38,
		innerRadius: 0.2,
	},
	{
		id: "south-east-lounge",
		position: [2, DECK_HEIGHT, -2.76],
		rotationY: 0,
		width: 5.96,
		height: 3.05,
		depth: 0.44,
		pillarThickness: 0.32,
		lintelThickness: 0.36,
		outerRadius: 0.24,
		innerRadius: 0.12,
	},
];

function createPortalGeometry({
	width,
	height,
	depth,
	pillarThickness,
	lintelThickness,
	outerRadius,
	innerRadius,
}: PortalSpec) {
	const halfWidth = width / 2;
	const openingLeft = -halfWidth + pillarThickness;
	const openingRight = halfWidth - pillarThickness;
	const openingTop = height - lintelThickness;
	const openingRadius = Math.min(
		innerRadius,
		(openingRight - openingLeft) / 2,
		openingTop / 2,
	);
	const shape = new THREE.Shape();
	shape.moveTo(-halfWidth, 0);
	shape.lineTo(-halfWidth, height - outerRadius);
	shape.absarc(
		-halfWidth + outerRadius,
		height - outerRadius,
		outerRadius,
		Math.PI,
		Math.PI / 2,
		true,
	);
	shape.lineTo(-halfWidth + outerRadius, height);
	shape.absarc(
		halfWidth - outerRadius,
		height - outerRadius,
		outerRadius,
		Math.PI / 2,
		0,
		true,
	);
	shape.lineTo(halfWidth, 0);
	shape.lineTo(openingRight, 0);
	shape.lineTo(openingRight, openingTop - openingRadius);
	shape.absarc(
		openingRight - openingRadius,
		openingTop - openingRadius,
		openingRadius,
		0,
		Math.PI / 2,
		false,
	);
	shape.lineTo(openingLeft + openingRadius, openingTop);
	shape.absarc(
		openingLeft + openingRadius,
		openingTop - openingRadius,
		openingRadius,
		Math.PI / 2,
		Math.PI,
		false,
	);
	shape.lineTo(openingLeft, 0);
	shape.closePath();

	const geometry = new THREE.ExtrudeGeometry(shape, {
		depth,
		bevelEnabled: true,
		bevelThickness: 0.012,
		bevelSize: 0.012,
		bevelSegments: 2,
		curveSegments: 18,
	});
	geometry.translate(0, 0, -depth / 2);
	return geometry;
}

function OakSlatArray({
	span,
	length,
	direction,
	position,
	rotation = [0, 0, 0],
	slatWidth = 0.032,
	slatDepth = 0.024,
	gap = 0.048,
}: {
	span: number;
	length: number;
	direction: "horizontal" | "vertical";
	position: Point3;
	rotation?: Point3;
	slatWidth?: number;
	slatDepth?: number;
	gap?: number;
}) {
	const pitch = slatWidth + gap;
	const count = Math.floor((span + gap) / pitch);
	const meshRef = useRef<THREE.InstancedMesh>(null);
	const geometry = useMemo(
		() =>
			direction === "horizontal"
				? new THREE.BoxGeometry(slatWidth, slatDepth, length)
				: new THREE.BoxGeometry(slatWidth, length, slatDepth),
		[direction, length, slatDepth, slatWidth],
	);
	const material = useMemo(
		() =>
			new THREE.MeshStandardMaterial({
				color: "#ffffff",
				roughness: 0.48,
				metalness: 0,
			}),
		[],
	);

	useLayoutEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;

		const instance = new THREE.Object3D();
		for (let index = 0; index < count; index += 1) {
			instance.position.set((index - (count - 1) / 2) * pitch, 0, 0);
			instance.updateMatrix();
			mesh.setMatrixAt(index, instance.matrix);
			mesh.setColorAt(
				index,
				new THREE.Color(OAK_TONES[index % OAK_TONES.length]),
			);
		}
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		mesh.computeBoundingSphere();
	}, [count, pitch]);

	if (count <= 0) return null;

	return (
		<instancedMesh
			ref={meshRef}
			args={[geometry, material, count]}
			position={position}
			rotation={rotation}
			castShadow
			receiveShadow
		/>
	);
}

function PortalFrame({
	spec,
	materials,
	stallId,
}: {
	spec: PortalSpec;
	materials: ArchitectureMaterials;
	stallId: string;
}) {
	const geometry = useMemo(() => createPortalGeometry(spec), [spec]);
	const openingLeft = -spec.width / 2 + spec.pillarThickness;
	const openingRight = spec.width / 2 - spec.pillarThickness;
	const openingWidth = openingRight - openingLeft;
	const openingTop = spec.height - spec.lintelThickness;
	const slatDepth = 0.032;
	return (
		<group
			name={spec.id}
			position={spec.position}
			rotation={[0, spec.rotationY, 0]}
		>
			<mesh
				geometry={geometry}
				material={materials.satinWhite}
				castShadow
				receiveShadow
			/>
			<OakSlatArray
				span={openingWidth - spec.innerRadius * 2}
				length={spec.depth - 0.08}
				direction="horizontal"
				position={[0, openingTop - slatDepth / 2, 0]}
				slatDepth={slatDepth}
			/>
			<OakSlatArray
				span={spec.depth - 0.08}
				length={openingTop - 0.08}
				direction="vertical"
				position={[openingLeft - 0.01, (openingTop - 0.08) / 2, 0]}
				rotation={[0, Math.PI / 2, 0]}
			/>
			<OakSlatArray
				span={spec.depth - 0.08}
				length={openingTop - 0.08}
				direction="vertical"
				position={[openingRight + 0.01, (openingTop - 0.08) / 2, 0]}
				rotation={[0, -Math.PI / 2, 0]}
			/>
			{spec.hasOakAccent && (
				<>
					<mesh
						position={[0, spec.height - 0.13, 0]}
						material={materials.oak}
					>
						<boxGeometry args={[2.6, 0.24, spec.depth + 0.02]} />
					</mesh>
					<Text
						position={[
							0,
							spec.height - 0.13,
							spec.depth / 2 + 0.025,
						]}
						fontSize={0.28}
						maxWidth={2.5}
						color="#2a2c2f"
						anchorX="center"
						anchorY="middle"
					>
						{stallId}
					</Text>
				</>
			)}
		</group>
	);
}

function GreenWallCore({ materials }: { materials: ArchitectureMaterials }) {
	const wallHeight = 2.95;
	const wallDepth = 2.28;
	const mossHeight = 2.58;
	const mossDepth = 1.98;
	const sideWidth = (wallDepth - mossDepth) / 2;
	const verticalRim = (wallHeight - mossHeight) / 2;

	return (
		<group position={[1.08, DECK_HEIGHT, -1.4]} name="green-wall-core">
			{[-1, 1].map((side) => (
				<mesh
					key={`side-${side}`}
					position={[
						0,
						wallHeight / 2,
						side * (wallDepth / 2 - sideWidth / 2),
					]}
					material={materials.satinWhite}
				>
					<boxGeometry args={[0.22, wallHeight, sideWidth]} />
				</mesh>
			))}
			{[-1, 1].map((side) => (
				<mesh
					key={`rim-${side}`}
					position={[
						0,
						side < 0
							? verticalRim / 2
							: wallHeight - verticalRim / 2,
						0,
					]}
					material={materials.satinWhite}
				>
					<boxGeometry args={[0.22, verticalRim, mossDepth]} />
				</mesh>
			))}
			<mesh
				position={[0.07, wallHeight / 2, 0]}
				material={materials.moss}
			>
				<boxGeometry args={[0.04, mossHeight, mossDepth]} />
			</mesh>
			<mesh position={[-0.135, 1.6, 0]} material={materials.screenBezel}>
				<boxGeometry args={[0.035, 0.82, 1.28]} />
			</mesh>
			{/* <mesh position={[-0.158, 1.6, 0]} material={materials.displayGlass}>
				<boxGeometry args={[0.012, 0.68, 1.14]} />
			</mesh> */}
		</group>
	);
}

export default function InnovationArchitecture({
	stallId,
}: {
	stallId: string;
}) {
	const materials = useMemo(() => createArchitectureMaterials(), []);
	useEffect(
		() => () => {
			Object.values(materials).forEach((material) => material.dispose());
		},
		[materials],
	);

	return (
		<group name="archGroup">
			{PORTALS.map((spec) => (
				<PortalFrame
					key={spec.id}
					spec={spec}
					materials={materials}
					stallId={stallId}
				/>
			))}
			<mesh position={[4.94, 1.45, 1.5]} material={materials.oak}>
				<boxGeometry args={[0.06, 2.6, 2.8]} />
			</mesh>
			<InnovationReception />
			<InnovationVipRoom />
			<GreenWallCore materials={materials} />
			<InnovationTechDemo />
		</group>
	);
}
