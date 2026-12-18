"use client";

import { useGLTF } from "@react-three/drei";
import { useContext, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { ModelCollisionContext } from "./ModelCollisionContext";

type ExpoModelProps = {
	url: string;
	position: [number, number, number];
} & (
	| { height: number; fitSize?: never }
	| { height?: never; fitSize: [number, number, number] }
);

export default function ExpoModel({
	url,
	position,
	height,
	fitSize,
}: ExpoModelProps) {
	const { scene } = useGLTF(url, "/draco/");
	const collisions = useContext(ModelCollisionContext);
	const targetWidth = fitSize?.[0];
	const targetHeight = fitSize?.[1];
	const targetDepth = fitSize?.[2];
	const model = useMemo(() => {
		const clone = scene.clone(true);
		const bounds = new THREE.Box3().setFromObject(clone);
		const center = bounds.getCenter(new THREE.Vector3());
		const modelSize = bounds.getSize(new THREE.Vector3());
		let scale: number;
		if (
			targetWidth !== undefined &&
			targetHeight !== undefined &&
			targetDepth !== undefined
		) {
			scale = Math.min(
				targetWidth / modelSize.x + 0.2,
				targetHeight / modelSize.y + 0.2,
				targetDepth / modelSize.z + 0.2,
			);
		} else if (height !== undefined) {
			scale = height / modelSize.y;
		} else {
			throw new Error("ExpoModel requires either height or fitSize.");
		}

		// Center the model horizontally and rest its base on the floor.
		const grounded = new THREE.Group();
		grounded.name = url;
		grounded.add(clone);
		clone.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));
		grounded.scale.setScalar(scale);
		return grounded;
	}, [scene, height, targetDepth, targetHeight, targetWidth, url]);

	useLayoutEffect(() => {
		// R3F has applied the primitive and its parent transforms before this effect.
		// Re-register when placement changes; the cleanup also covers unmount/StrictMode.
		return collisions?.register(model);
	}, [collisions, model, position]);

	return <primitive object={model} position={position} dispose={null} />;
}
