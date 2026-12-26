"use client";

import { useGLTF } from "@react-three/drei";

interface ReceptionistModelProps {
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: number | [number, number, number];
	modelUrl?: string;
}

export default function ReceptionistModel({
	position = [0, 0, 0],
	rotation = [0, 0, 0],
	scale = 1,
	modelUrl = "/models/exhibition/receptionist-draco.glb",
}: ReceptionistModelProps) {
	const { scene } = useGLTF(modelUrl, "/draco/");

	return (
		<primitive
			object={scene.clone(true)}
			position={position}
			rotation={rotation}
			scale={scale}
		/>
	);
}

useGLTF.preload("/models/exhibition/receptionist-draco.glb", "/draco/");
