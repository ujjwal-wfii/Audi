"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createAxisStall } from "./index";
import type { StallVisualProps } from "../../layout/stallTypes";

export default function AxisStall({
	stall,
	size,
	rotationY,
}: StallVisualProps) {
	const host = useRef<THREE.Group>(null);
	const [width, height, depth] = size;

	useEffect(() => {
		const parent = host.current;
		if (!parent) return;

		const axis = createAxisStall({
			stallId: stall.id,
			dimensions: { width, height, depth },
		});
		parent.add(axis.group);
		return () => axis.dispose();
	}, [stall.id, width, height, depth]);

	return <group ref={host} rotation={[0, rotationY, 0]} dispose={null} />;
}
