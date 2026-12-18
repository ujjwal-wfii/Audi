"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createDemoScreenTexture } from "./InnovationTextures";

const DECK_HEIGHT = 0.15;
const ROOM_CENTER: [number, number, number] = [-3.49, DECK_HEIGHT, -1.49];
const ROOM_SIZE = 2.98;
const CLEAR_HEIGHT = 2.3;
const WALL_OFFSET = ROOM_SIZE / 2 - 0.045;
const WALL_SPAN = ROOM_SIZE - 0.18;

const chairPlacements = [
	{ x: -0.62, z: -0.38, rotationY: Math.PI / 2 - 0.06 },
	{ x: -0.62, z: 0.38, rotationY: Math.PI / 2 + 0.06 },
	{ x: 0.74, z: -0.38, rotationY: -Math.PI / 2 + 0.06 },
	{ x: 0.74, z: 0.38, rotationY: -Math.PI / 2 - 0.06 },
	{ x: 0.06, z: 1.0, rotationY: Math.PI },
	{ x: 0.06, z: -1.0, rotationY: 0 },
];

function VipChairs({
	black,
	steel,
	shell,
}: {
	black: THREE.MeshStandardMaterial;
	steel: THREE.MeshStandardMaterial;
	shell: THREE.MeshStandardMaterial;
}) {
	const baseRef = useRef<THREE.InstancedMesh>(null);
	const stemRef = useRef<THREE.InstancedMesh>(null);
	const seatRef = useRef<THREE.InstancedMesh>(null);
	const backRef = useRef<THREE.InstancedMesh>(null);
	const leftArmRef = useRef<THREE.InstancedMesh>(null);
	const rightArmRef = useRef<THREE.InstancedMesh>(null);
	const geometries = useMemo(
		() => ({
			base: new THREE.CylinderGeometry(0.22, 0.24, 0.024, 5),
			stem: new THREE.CylinderGeometry(0.024, 0.028, 0.4, 10),
			seat: new THREE.BoxGeometry(0.44, 0.055, 0.43),
			back: new THREE.BoxGeometry(0.42, 0.44, 0.052),
			arm: new THREE.BoxGeometry(0.032, 0.17, 0.28),
		}),
		[],
	);

	useLayoutEffect(() => {
		const dummy = new THREE.Object3D();
		const offset = new THREE.Vector3();
		const yAxis = new THREE.Vector3(0, 1, 0);

		chairPlacements.forEach((chair, index) => {
			dummy.position.set(chair.x, 0.024, chair.z);
			dummy.rotation.set(0, chair.rotationY, 0);
			dummy.updateMatrix();
			baseRef.current?.setMatrixAt(index, dummy.matrix);

			dummy.position.set(chair.x, 0.22, chair.z);
			dummy.updateMatrix();
			stemRef.current?.setMatrixAt(index, dummy.matrix);

			dummy.position.set(chair.x, 0.44, chair.z);
			dummy.updateMatrix();
			seatRef.current?.setMatrixAt(index, dummy.matrix);

			offset.set(0, 0.67, -0.19).applyAxisAngle(yAxis, chair.rotationY);
			dummy.position.set(
				chair.x + offset.x,
				offset.y,
				chair.z + offset.z,
			);
			dummy.rotation.set(-0.14, chair.rotationY, 0);
			dummy.updateMatrix();
			backRef.current?.setMatrixAt(index, dummy.matrix);

			offset
				.set(-0.215, 0.54, -0.02)
				.applyAxisAngle(yAxis, chair.rotationY);
			dummy.position.set(
				chair.x + offset.x,
				offset.y,
				chair.z + offset.z,
			);
			dummy.rotation.set(0, chair.rotationY, 0);
			dummy.updateMatrix();
			leftArmRef.current?.setMatrixAt(index, dummy.matrix);

			offset
				.set(0.215, 0.54, -0.02)
				.applyAxisAngle(yAxis, chair.rotationY);
			dummy.position.set(
				chair.x + offset.x,
				offset.y,
				chair.z + offset.z,
			);
			dummy.rotation.set(0, chair.rotationY, 0);
			dummy.updateMatrix();
			rightArmRef.current?.setMatrixAt(index, dummy.matrix);
		});

		[baseRef, stemRef, seatRef, backRef, leftArmRef, rightArmRef].forEach(
			(ref) => {
				if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
			},
		);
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
				args={[geometries.base, black, chairPlacements.length]}
				castShadow
			/>
			<instancedMesh
				ref={stemRef}
				args={[geometries.stem, steel, chairPlacements.length]}
			/>
			<instancedMesh
				ref={seatRef}
				args={[geometries.seat, shell, chairPlacements.length]}
				castShadow
				receiveShadow
			/>
			<instancedMesh
				ref={backRef}
				args={[geometries.back, shell, chairPlacements.length]}
				castShadow
				receiveShadow
			/>
			<instancedMesh
				ref={leftArmRef}
				args={[geometries.arm, black, chairPlacements.length]}
			/>
			<instancedMesh
				ref={rightArmRef}
				args={[geometries.arm, black, chairPlacements.length]}
			/>
		</>
	);
}

function VipMediaSlats({ material }: { material: THREE.MeshStandardMaterial }) {
	const count = 42;
	const meshRef = useRef<THREE.InstancedMesh>(null);
	const geometry = useMemo(
		() => new THREE.BoxGeometry(0.042, 2.22, 0.028),
		[],
	);
	useLayoutEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;
		const dummy = new THREE.Object3D();
		for (let index = 0; index < count; index += 1) {
			dummy.position.set(
				-1.315,
				1.12,
				-1.05 + ((index + 0.5) * 2.1) / count,
			);
			dummy.updateMatrix();
			mesh.setMatrixAt(index, dummy.matrix);
		}
		mesh.instanceMatrix.needsUpdate = true;
		mesh.computeBoundingSphere();
	}, []);
	useEffect(() => () => geometry.dispose(), [geometry]);

	return (
		<instancedMesh
			ref={meshRef}
			args={[geometry, material, count]}
			castShadow
			receiveShadow
		/>
	);
}

export default function InnovationVipRoom() {
	const screenTexture = useMemo(
		() =>
			createDemoScreenTexture({
				tag: "VIP Briefing Room",
				title: "Executive Roadmap",
				subtitle: "Partner & Enterprise Strategy",
				accentHex: "#ffd9a0",
				mode: "wall",
			}),
		[],
	);
	const materials = useMemo(
		() => ({
			black: new THREE.MeshStandardMaterial({
				color: "#16181c",
				roughness: 0.35,
				metalness: 0.25,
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
			steel: new THREE.MeshStandardMaterial({
				color: "#cbd5e1",
				roughness: 0.28,
				metalness: 0.82,
			}),
			white: new THREE.MeshStandardMaterial({
				color: "#f4f4f1",
				roughness: 0.42,
				metalness: 0.04,
			}),
			glass: new THREE.MeshPhysicalMaterial({
				color: "#dbeafe",
				roughness: 0.08,
				metalness: 0.05,
				transparent: true,
				opacity: 0.24,
				reflectivity: 0.85,
				clearcoat: 1,
				clearcoatRoughness: 0.06,
				depthWrite: false,
				side: THREE.DoubleSide,
			}),
			frost: new THREE.MeshPhysicalMaterial({
				color: "#f4f4f1",
				roughness: 0.78,
				transparent: true,
				opacity: 0.66,
				clearcoat: 0.15,
				depthWrite: false,
				side: THREE.DoubleSide,
			}),
			shell: new THREE.MeshStandardMaterial({
				color: "#d8dce3",
				roughness: 0.68,
				metalness: 0.04,
			}),
			screen: new THREE.MeshStandardMaterial({
				color: "#ffffff",
				map: screenTexture,
				roughness: 0.22,
			}),
		}),
		[screenTexture],
	);

	useEffect(
		() => () => {
			Object.values(materials).forEach((material) => material.dispose());
			screenTexture?.dispose();
		},
		[materials, screenTexture],
	);

	const wallPanels: Array<{
		key: string;
		position: [number, number, number];
		rotationY: number;
	}> = [
		{
			key: "south",
			position: [0, CLEAR_HEIGHT / 2, -WALL_OFFSET],
			rotationY: 0,
		},
		{
			key: "north",
			position: [0, CLEAR_HEIGHT / 2, WALL_OFFSET],
			rotationY: Math.PI,
		},
		{
			key: "west",
			position: [-WALL_OFFSET, CLEAR_HEIGHT / 2, 0],
			rotationY: Math.PI / 2,
		},
	];
	const frostBottom = 0.84;
	const frostHeight = 0.74;

	return (
		<group name="innovation-vip-meeting-room" position={ROOM_CENTER}>
			<mesh
				position={[0, 2.675, 0]}
				material={materials.charcoal}
				castShadow
				receiveShadow
			>
				<boxGeometry args={[ROOM_SIZE, 0.75, ROOM_SIZE]} />
			</mesh>
			<mesh position={[0, 3.1, 0]} material={materials.white} castShadow>
				<boxGeometry
					args={[ROOM_SIZE + 0.04, 0.05, ROOM_SIZE + 0.04]}
				/>
			</mesh>
			{[-1, 1].flatMap((xSide) =>
				[-1, 1].map((zSide) => (
					<mesh
						key={`vip-post-${xSide}-${zSide}`}
						position={[
							xSide * WALL_OFFSET,
							CLEAR_HEIGHT / 2,
							zSide * WALL_OFFSET,
						]}
						material={materials.black}
						castShadow
					>
						<boxGeometry args={[0.09, CLEAR_HEIGHT, 0.09]} />
					</mesh>
				)),
			)}
			{wallPanels.map((wall) => (
				<group
					key={wall.key}
					position={wall.position}
					rotation={[0, wall.rotationY, 0]}
				>
					<mesh position={[0, 0, 0]} material={materials.glass}>
						<planeGeometry
							args={[WALL_SPAN, CLEAR_HEIGHT - 0.072]}
						/>
					</mesh>
					<mesh
						position={[0, -CLEAR_HEIGHT / 2 + 0.018, 0]}
						material={materials.black}
					>
						<boxGeometry args={[WALL_SPAN, 0.036, 0.046]} />
					</mesh>
					<mesh
						position={[0, CLEAR_HEIGHT / 2 - 0.018, 0]}
						material={materials.black}
					>
						<boxGeometry args={[WALL_SPAN, 0.036, 0.046]} />
					</mesh>
					<mesh
						position={[
							0,
							frostBottom + frostHeight / 2 - CLEAR_HEIGHT / 2,
							0.006,
						]}
						material={materials.frost}
					>
						<planeGeometry
							args={[WALL_SPAN - 0.004, frostHeight]}
						/>
					</mesh>
					<mesh
						position={[
							0,
							frostBottom + frostHeight / 2 - CLEAR_HEIGHT / 2,
							-0.006,
						]}
						material={materials.frost}
					>
						<planeGeometry
							args={[WALL_SPAN - 0.004, frostHeight]}
						/>
					</mesh>
				</group>
			))}

			<group position={[WALL_OFFSET, 0, 0]}>
				<group
					position={[0, CLEAR_HEIGHT / 2, -0.594]}
					rotation={[0, -Math.PI / 2, 0]}
				>
					<mesh material={materials.glass}>
						<planeGeometry args={[1.612, CLEAR_HEIGHT - 0.072]} />
					</mesh>
					<mesh
						position={[
							0,
							frostBottom + frostHeight / 2 - CLEAR_HEIGHT / 2,
							0.006,
						]}
						material={materials.frost}
					>
						<planeGeometry args={[1.608, frostHeight]} />
					</mesh>
				</group>
				<mesh
					position={[0, CLEAR_HEIGHT / 2, 0.24]}
					material={materials.black}
				>
					<boxGeometry args={[0.062, CLEAR_HEIGHT, 0.056]} />
				</mesh>
				<mesh
					position={[-0.046, CLEAR_HEIGHT - 0.032, 0.42]}
					material={materials.black}
				>
					<boxGeometry args={[0.052, 0.048, 1.96]} />
				</mesh>
				<group position={[-0.048, 0.015, 0.83]}>
					{[-1, 1].map((side) => (
						<mesh
							key={side}
							position={[0, 1.11, side * (1.14 / 2 - 0.022)]}
							material={materials.black}
						>
							<boxGeometry args={[0.034, 2.22, 0.044]} />
						</mesh>
					))}
					<mesh position={[0, 0.022, 0]} material={materials.black}>
						<boxGeometry args={[0.034, 0.044, 1.096]} />
					</mesh>
					<mesh position={[0, 2.198, 0]} material={materials.black}>
						<boxGeometry args={[0.034, 0.044, 1.096]} />
					</mesh>
					<mesh
						position={[0, 1.11, 0]}
						rotation={[0, -Math.PI / 2, 0]}
						material={materials.glass}
					>
						<planeGeometry args={[1.052, 2.132]} />
					</mesh>
					<mesh
						position={[-0.006, frostBottom + frostHeight / 2, 0]}
						rotation={[0, -Math.PI / 2, 0]}
						material={materials.frost}
					>
						<planeGeometry args={[1.052, frostHeight]} />
					</mesh>
					<mesh
						position={[0.006, frostBottom + frostHeight / 2, 0]}
						rotation={[0, -Math.PI / 2, 0]}
						material={materials.frost}
					>
						<planeGeometry args={[1.052, frostHeight]} />
					</mesh>
					{[-0.036, 0.036].map((x) => (
						<mesh
							key={x}
							position={[x, 1.06, -0.46]}
							material={materials.black}
						>
							<boxGeometry args={[0.016, 0.68, 0.022]} />
						</mesh>
					))}
				</group>
			</group>

			<group name="vip-oak-media-wall">
				<mesh
					position={[-1.35, 1.12, 0]}
					material={materials.charcoal}
					receiveShadow
				>
					<boxGeometry args={[0.045, 2.24, 2.18]} />
				</mesh>
				<VipMediaSlats material={materials.oak} />
				<mesh position={[-1.278, 1.44, 0]} material={materials.black}>
					<boxGeometry args={[0.044, 0.66, 1.16]} />
				</mesh>
				<mesh
					position={[-1.254, 1.44, 0]}
					rotation={[0, Math.PI / 2, 0]}
					material={materials.screen}
				>
					<planeGeometry args={[1.1, 0.6]} />
				</mesh>
			</group>

			<group name="vip-conference-table" position={[0.06, 0, 0]}>
				<mesh
					position={[0, 0.704, 0]}
					material={materials.white}
					castShadow
					receiveShadow
				>
					<boxGeometry args={[0.82, 0.032, 1.48]} />
				</mesh>
				<mesh position={[0, 0.692, 0]} material={materials.oak}>
					<boxGeometry args={[0.66, 0.024, 1.24]} />
				</mesh>
				<mesh position={[0, 0.741, 0]} material={materials.steel}>
					<boxGeometry args={[0.14, 0.004, 0.44]} />
				</mesh>
				{[-0.44, 0.44].map((z) => (
					<group key={z}>
						<mesh
							position={[0, 0.34, z]}
							material={materials.black}
							castShadow
						>
							<boxGeometry args={[0.08, 0.68, 0.08]} />
						</mesh>
						<mesh
							position={[0, 0.011, z]}
							material={materials.black}
						>
							<boxGeometry args={[0.54, 0.022, 0.07]} />
						</mesh>
					</group>
				))}
				<mesh position={[0, 0.18, 0]} material={materials.black}>
					<boxGeometry args={[0.045, 0.035, 0.88]} />
				</mesh>
			</group>
			<VipChairs
				black={materials.black}
				steel={materials.steel}
				shell={materials.shell}
			/>
		</group>
	);
}
