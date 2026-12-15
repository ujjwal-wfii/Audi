"use client";

import { useGLTF } from "@react-three/drei";
import { useContext, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { ModelCollisionContext } from "./ModelCollisionContext";

export default function ExpoModel({
	url,
	position,
	height,
}: {
	url: string;
	position: [number, number, number];
	height: number;
}) {
	const { scene } = useGLTF(url, "/draco/");
	const collisions = useContext(ModelCollisionContext);
	const model = useMemo(() => {
		const clone = scene.clone(true);
		const bounds = new THREE.Box3().setFromObject(clone);
		const center = bounds.getCenter(new THREE.Vector3());
		const scale = height / bounds.getSize(new THREE.Vector3()).y;

		// Center the model horizontally and rest its base on the floor.
		const grounded = new THREE.Group();
		grounded.name = url;
		grounded.add(clone);
		clone.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));
		grounded.scale.setScalar(scale);
		return grounded;
	}, [scene, height, url]);

	useLayoutEffect(() => {
		// R3F has applied the primitive and its parent transforms before this effect.
		// Re-register when placement changes; the cleanup also covers unmount/StrictMode.
		return collisions?.register(model);
	}, [collisions, model, position]);

	return <primitive object={model} position={position} dispose={null} />;
}
