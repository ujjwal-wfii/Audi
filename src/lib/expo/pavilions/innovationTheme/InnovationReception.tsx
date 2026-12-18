"use client";

import { RoundedBox } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import ReceptionistModel from "@/components/expo/stalls/ReceptionistModel";
import { createDemoScreenTexture } from "./InnovationTextures";

const DECK_HEIGHT = 0.15;
const OAK_TONES = ["#c9a171", "#c39967", "#cfa878", "#be9361", "#d2ac7e"];
const COUNTER = {
	x: -2.86,
	z: 1.94,
	width: 2.14,
	depth: 0.56,
	height: 1.04,
	cornerRadius: 0.24,
};

function createWelcomeTexture() {
	if (typeof document === "undefined") return null;

	const canvas = document.createElement("canvas");
	canvas.width = 1024;
	canvas.height = 512;
	const context = canvas.getContext("2d");
	if (!context) {
		throw new Error(
			"Unable to create the Innovation Pavilion welcome display.",
		);
	}

	const gradient = context.createRadialGradient(512, 256, 40, 512, 256, 560);
	gradient.addColorStop(0, "#ffffff");
	gradient.addColorStop(0.65, "#f7f6f2");
	gradient.addColorStop(1, "#eceae2");
	context.fillStyle = gradient;
	context.fillRect(0, 0, 1024, 512);
	context.strokeStyle = "rgba(200, 164, 90, 0.42)";
	context.lineWidth = 2.5;
	for (let index = 0; index < 4; index += 1) {
		context.beginPath();
		context.moveTo(0, 90 + index * 95);
		context.bezierCurveTo(
			320,
			30 + index * 70,
			700,
			480 - index * 70,
			1024,
			120 + index * 85,
		);
		context.stroke();
	}
	context.strokeStyle = "rgba(200, 164, 90, 0.55)";
	context.lineWidth = 3;
	context.strokeRect(24, 24, 976, 464);
	context.fillStyle = "#9a7b3e";
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.font = "600 24px Arial, sans-serif";
	context.fillText("WELCOME TO", 512, 184);
	context.fillStyle = "#2a2c2f";
	context.font = "700 54px Arial, sans-serif";
	context.fillText("INNOVATION PAVILION", 512, 266);
	context.fillStyle = "#64748b";
	context.font = "500 20px Arial, sans-serif";
	context.fillText(
		"CONCIERGE  ·  VISITOR CHECK-IN  ·  GUIDED TOURS",
		512,
		342,
	);

	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 8;
	texture.needsUpdate = true;
	return texture;
}

function createCounterSlats() {
	const radius = COUNTER.cornerRadius;
	const halfWidth = COUNTER.width / 2;
	const halfDepth = COUNTER.depth / 2;
	const frontStraight = COUNTER.width - radius * 2;
	const cornerArc = (Math.PI * radius) / 2;
	const totalLength = frontStraight + cornerArc * 2;
	const count = 66;
	const pitch = totalLength / count;

	return Array.from({ length: count }, (_, index) => {
		const distance = (index + 0.5) * pitch;
		if (distance < cornerArc) {
			const angle = Math.PI - distance / radius;
			const centerX = -halfWidth + radius;
			const centerZ = halfDepth - radius;
			const x = centerX + radius * Math.cos(angle);
			const z = centerZ + radius * Math.sin(angle);
			return {
				position: [x, 0, z] as [number, number, number],
				rotationY: Math.atan2(Math.cos(angle), Math.sin(angle)),
			};
		}

		if (distance < cornerArc + frontStraight) {
			const x = -halfWidth + radius + distance - cornerArc;
			return {
				position: [x, 0, halfDepth] as [number, number, number],
				rotationY: 0,
			};
		}

		const angle =
			Math.PI / 2 - (distance - cornerArc - frontStraight) / radius;
		const centerX = halfWidth - radius;
		const centerZ = halfDepth - radius;
		const x = centerX + radius * Math.cos(angle);
		const z = centerZ + radius * Math.sin(angle);
		return {
			position: [x, 0, z] as [number, number, number],
			rotationY: Math.atan2(Math.cos(angle), Math.sin(angle)),
		};
	});
}

function CounterOakCladding() {
	const meshRef = useRef<THREE.InstancedMesh>(null);
	const slats = useMemo(() => createCounterSlats(), []);
	const geometry = useMemo(
		() => new THREE.BoxGeometry(0.026, COUNTER.height - 0.08, 0.024),
		[],
	);
	const material = useMemo(
		() =>
			new THREE.MeshStandardMaterial({
				color: "#ffffff",
				roughness: 0.48,
			}),
		[],
	);

	useLayoutEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;

		const transform = new THREE.Object3D();
		slats.forEach((slat, index) => {
			transform.position.set(...slat.position);
			transform.rotation.set(0, slat.rotationY, 0);
			transform.updateMatrix();
			mesh.setMatrixAt(index, transform.matrix);
			mesh.setColorAt(
				index,
				new THREE.Color(OAK_TONES[index % OAK_TONES.length]),
			);
		});
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		mesh.computeBoundingSphere();
	}, [slats]);

	useEffect(
		() => () => {
			geometry.dispose();
			material.dispose();
		},
		[geometry, material],
	);

	return (
		<instancedMesh
			ref={meshRef}
			args={[geometry, material, slats.length]}
			position={[COUNTER.x, DECK_HEIGHT + COUNTER.height / 2, COUNTER.z]}
			castShadow
			receiveShadow
		/>
	);
}

function CountertopProps({
	steelMaterial,
	screenMaterial,
}: {
	steelMaterial: THREE.MeshStandardMaterial;
	screenMaterial: THREE.MeshStandardMaterial;
}) {
	return (
		<group>
			{[-0.48, 0.48].map((offset) => (
				<group
					key={offset}
					position={[
						COUNTER.x + offset,
						DECK_HEIGHT + COUNTER.height,
						COUNTER.z + 0.04,
					]}
					rotation={[-0.16, 0, 0]}
				>
					<mesh position={[0, 0.08, -0.035]} material={steelMaterial}>
						<cylinderGeometry args={[0.018, 0.025, 0.16, 10]} />
					</mesh>
					<mesh position={[0, 0.18, 0]} material={screenMaterial}>
						<boxGeometry args={[0.3, 0.22, 0.025]} />
					</mesh>
					<mesh position={[0, 0.065, 0]} material={steelMaterial}>
						<boxGeometry args={[0.13, 0.018, 0.11]} />
					</mesh>
				</group>
			))}
			<group
				position={[
					COUNTER.x + 0.72,
					DECK_HEIGHT + COUNTER.height,
					COUNTER.z - 0.04,
				]}
			>
				<mesh position={[0, 0.08, 0]}>
					<boxGeometry args={[0.34, 0.16, 0.22]} />
					<meshPhysicalMaterial
						color="#dbeafe"
						transparent
						opacity={0.28}
						roughness={0.12}
						metalness={0}
						depthWrite={false}
					/>
				</mesh>
				{[-0.055, 0, 0.055].map((offset, index) => (
					<mesh
						key={offset}
						position={[offset, 0.17 + index * 0.006, -0.015]}
					>
						<boxGeometry args={[0.13, 0.2, 0.008]} />
						<meshStandardMaterial
							color={index === 0 ? "#c9a171" : "#f4f4f1"}
							roughness={0.68}
						/>
					</mesh>
				))}
			</group>
		</group>
	);
}

function ReceptionCounter() {
	const counterMaterials = useMemo(
		() => ({
			core: new THREE.MeshStandardMaterial({
				color: "#f4f4f1",
				roughness: 0.42,
				metalness: 0.04,
			}),
			toeKick: new THREE.MeshStandardMaterial({
				color: "#2a2c2f",
				roughness: 0.58,
				metalness: 0.08,
			}),
			steel: new THREE.MeshStandardMaterial({
				color: "#cbd5e1",
				roughness: 0.3,
				metalness: 0.82,
			}),
			screen: new THREE.MeshStandardMaterial({
				color: "#1e293b",
				roughness: 0.2,
				metalness: 0.12,
			}),
		}),
		[],
	);
	useEffect(
		() => () => {
			Object.values(counterMaterials).forEach((material) =>
				material.dispose(),
			);
		},
		[counterMaterials],
	);

	return (
		<group name="curved-oak-reception-counter">
			<RoundedBox
				position={[
					COUNTER.x,
					DECK_HEIGHT + COUNTER.height / 2,
					COUNTER.z,
				]}
				args={[COUNTER.width, COUNTER.height, COUNTER.depth]}
				radius={COUNTER.cornerRadius}
				smoothness={8}
			>
				<primitive object={counterMaterials.core} attach="material" />
			</RoundedBox>
			<RoundedBox
				position={[COUNTER.x, DECK_HEIGHT + 0.1, COUNTER.z - 0.015]}
				args={[1.92, 0.18, 0.39]}
				radius={0.06}
				smoothness={4}
			>
				<primitive
					object={counterMaterials.toeKick}
					attach="material"
				/>
			</RoundedBox>
			<RoundedBox
				position={[
					COUNTER.x,
					DECK_HEIGHT + COUNTER.height - 0.015,
					COUNTER.z,
				]}
				args={[COUNTER.width + 0.08, 0.07, COUNTER.depth + 0.08]}
				radius={0.08}
				smoothness={6}
			>
				<primitive object={counterMaterials.core} attach="material" />
			</RoundedBox>
			<CounterOakCladding />
		</group>
	);
}

function WelcomeWall() {
	const welcomeTexture = useMemo(() => createWelcomeTexture(), []);
	const nicheTexture = useMemo(
		() =>
			createDemoScreenTexture({
				tag: "Reception Niche",
				title: "Welcome",
				subtitle: "Explore the Innovation Pavilion",
				accentHex: "#38bdf8",
				mode: "wall",
			}),
		[],
	);
	const materials = useMemo(
		() => ({
			wall: new THREE.MeshStandardMaterial({
				color: "#f4f4f1",
				roughness: 0.42,
				metalness: 0.04,
			}),
			frame: new THREE.MeshStandardMaterial({
				color: "#c8a45a",
				roughness: 0.42,
				metalness: 0.3,
			}),
			graphic: new THREE.MeshStandardMaterial({
				color: "#ffffff",
				map: welcomeTexture,
				roughness: 0.5,
			}),
			backing: new THREE.MeshStandardMaterial({
				color: "#2a2c2f",
				roughness: 0.58,
				metalness: 0.08,
			}),
			oakBase: new THREE.MeshStandardMaterial({
				color: "#ffffff",
				roughness: 0.48,
			}),
			screenBezel: new THREE.MeshStandardMaterial({
				color: "#16181c",
				roughness: 0.32,
			}),
			nicheScreen: new THREE.MeshStandardMaterial({
				color: "#ffffff",
				map: nicheTexture,
				roughness: 0.2,
			}),
		}),
		[nicheTexture, welcomeTexture],
	);
	useEffect(
		() => () => {
			Object.values(materials).forEach((material) => material.dispose());
			welcomeTexture?.dispose();
			nicheTexture?.dispose();
		},
		[materials, nicheTexture, welcomeTexture],
	);

	return (
		<group name="nw-reception-core">
			<mesh
				position={[-2.81, DECK_HEIGHT + 2.92 / 2, 0.96]}
				material={materials.wall}
			>
				<boxGeometry args={[3.42, 2.92, 0.2]} />
			</mesh>
			<mesh
				position={[-2.81, DECK_HEIGHT + 1.66, 1.082]}
				material={materials.frame}
			>
				<boxGeometry args={[2.05, 1.12, 0.032]} />
			</mesh>
			<mesh
				position={[-2.81, DECK_HEIGHT + 1.66, 1.102]}
				material={materials.graphic}
			>
				<planeGeometry args={[1.97, 1.04]} />
			</mesh>
			<mesh
				position={[-2.81, DECK_HEIGHT + 1.44, 0.848]}
				material={materials.backing}
			>
				<boxGeometry args={[3.34, 2.86, 0.025]} />
			</mesh>
			<CoreWallSlats material={materials.oakBase} />
			<mesh
				position={[-2.81, DECK_HEIGHT + 1.48, 0.758]}
				material={materials.screenBezel}
			>
				<boxGeometry args={[1.26, 0.72, 0.044]} />
			</mesh>
			<mesh
				position={[-2.81, DECK_HEIGHT + 1.48, 0.731]}
				rotation={[0, Math.PI, 0]}
				material={materials.nicheScreen}
			>
				<planeGeometry args={[1.2, 0.66]} />
			</mesh>
		</group>
	);
}

function CoreWallSlats({ material }: { material: THREE.MeshStandardMaterial }) {
	const count = 42;
	const meshRef = useRef<THREE.InstancedMesh>(null);
	const geometry = useMemo(
		() => new THREE.BoxGeometry(0.032, 2.84, 0.048),
		[],
	);

	useLayoutEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;
		const object = new THREE.Object3D();
		for (let index = 0; index < count; index += 1) {
			object.position.set(
				-2.81 + (index - (count - 1) / 2) * 0.08,
				DECK_HEIGHT + 1.44,
				0.808,
			);
			object.updateMatrix();
			mesh.setMatrixAt(index, object.matrix);
			mesh.setColorAt(
				index,
				new THREE.Color(OAK_TONES[index % OAK_TONES.length]),
			);
		}
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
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

function WestSlattedWall({
	slatsMaterial,
	bezelMaterial,
}: {
	slatsMaterial: THREE.MeshStandardMaterial;
	bezelMaterial: THREE.MeshStandardMaterial;
}) {
	const count = 30;
	const meshRef = useRef<THREE.InstancedMesh>(null);
	const geometry = useMemo(
		() => new THREE.BoxGeometry(0.042, 2.64, 0.03),
		[],
	);
	const screenTexture = useMemo(
		() =>
			createDemoScreenTexture({
				tag: "Keynote Stage",
				title: "Future Systems 2026",
				subtitle: "Live Architecture & AI Telemetry",
				accentHex: "#ffd9a0",
				mode: "wall",
			}),
		[],
	);
	const screenMaterial = useMemo(
		() =>
			new THREE.MeshStandardMaterial({
				color: "#ffffff",
				map: screenTexture,
				roughness: 0.22,
			}),
		[screenTexture],
	);

	useLayoutEffect(() => {
		const mesh = meshRef.current;
		if (!mesh) return;

		const object = new THREE.Object3D();
		for (let index = 0; index < count; index += 1) {
			const z = 1.1 + ((index + 0.5) * 1.4) / count;
			object.position.set(-4.502, DECK_HEIGHT + 1.33, z);
			object.updateMatrix();
			mesh.setMatrixAt(index, object.matrix);
			mesh.setColorAt(
				index,
				new THREE.Color(OAK_TONES[index % OAK_TONES.length]),
			);
		}
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		mesh.computeBoundingSphere();
	}, []);

	useEffect(() => () => geometry.dispose(), [geometry]);
	useEffect(
		() => () => {
			screenMaterial.dispose();
			screenTexture?.dispose();
		},
		[screenMaterial, screenTexture],
	);

	return (
		<group name="west-slatted-wall-keynote-screen">
			<mesh position={[-4.53, DECK_HEIGHT + 1.33, 1.81]}>
				<boxGeometry args={[0.03, 2.66, 1.42]} />
				<meshStandardMaterial color="#2a2c2f" roughness={0.58} />
			</mesh>
			<instancedMesh
				ref={meshRef}
				args={[geometry, slatsMaterial, count]}
				castShadow
				receiveShadow
			/>
			<mesh
				position={[-4.47, DECK_HEIGHT + 1.54, 1.81]}
				material={bezelMaterial}
			>
				<boxGeometry args={[0.044, 0.62, 1.06]} />
			</mesh>
			<mesh
				position={[-4.438, DECK_HEIGHT + 1.54, 1.81]}
				rotation={[0, Math.PI / 2, 0]}
				material={screenMaterial}
			>
				<planeGeometry args={[1.0, 0.56]} />
			</mesh>
		</group>
	);
}

function ReceptionStaff() {
	return (
		<group name="reception-staff">
			<Suspense fallback={null}>
				{[-3.34, -2.38].map((x) => (
					<ReceptionistModel
						key={x}
						position={[x, DECK_HEIGHT + 0.95 * 0.85, 1.38]}
						scale={0.85}
					/>
				))}
			</Suspense>
		</group>
	);
}

export default function InnovationReception() {
	const materials = useMemo(
		() => ({
			oakSlats: new THREE.MeshStandardMaterial({
				color: "#ffffff",
				roughness: 0.48,
			}),
			screenBezel: new THREE.MeshStandardMaterial({
				color: "#16181c",
				roughness: 0.32,
			}),
			screen: new THREE.MeshStandardMaterial({
				color: "#1e293b",
				roughness: 0.2,
				metalness: 0.12,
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
		<group name="innovation-reception-zone">
			<WelcomeWall />
			<WestSlattedWall
				slatsMaterial={materials.oakSlats}
				bezelMaterial={materials.screenBezel}
			/>
			<ReceptionCounter />
			<ReceptionStaff />
		</group>
	);
}
