import { create } from "zustand";
import { interactionStore } from "@/lib/expo/stall-interactivity/interactionStore";
import type { OverviewPresetId } from "./overviewPose";

/**
 * Overview mode state, shared between the DOM controls and the R3F scene.
 *   walk       normal first-person walking (player controller owns the camera)
 *   overview   overview camera owns the camera (includes the flight into a view)
 *   returning  overview camera is flying back to the saved walking pose
 */
export type OverviewMode = "walk" | "overview" | "returning";

type OverviewState = {
	mode: OverviewMode;
	preset: OverviewPresetId;
	enter: (preset?: OverviewPresetId) => void;
	setPreset: (preset: OverviewPresetId) => void;
	exit: () => void;
	toggle: () => void;
	/** Called by the camera controller when the return flight has finished. */
	finishReturn: () => void;
};

export const useOverviewStore = create<OverviewState>((set, get) => ({
	mode: "walk",
	preset: "entrance",
	enter: (preset) => {
		const { mode } = get();
		if (mode === "overview") return;
		if (interactionStore.getState().panelOpen) return; // no overview while a stall panel is open
		set({ mode: "overview", preset: preset ?? get().preset });
	},
	setPreset: (preset) => {
		if (get().mode === "overview") set({ preset });
	},
	exit: () => {
		if (get().mode === "overview") set({ mode: "returning" });
	},
	toggle: () => {
		const { mode, enter, exit } = get();
		if (mode === "overview") exit();
		else enter();
	},
	finishReturn: () => {
		if (get().mode === "returning") set({ mode: "walk" });
	},
}));
