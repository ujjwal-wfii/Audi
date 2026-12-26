// ⚠️ adjust this one path to wherever stallTypes lives relative to this folder
import type { StallVisualProps } from "../../layout/stallTypes";

export type TechStallProps = StallVisualProps & {
	/** hide the side walls (back wall stays) for a cut-away view */
	cutaway?: boolean;
	/** cast/receive shadows on solid meshes (only matters if your Canvas has shadows on) */
	shadows?: boolean;
};

export type PosterBullet = { h: string; p: string };
export type PosterContent = {
	title: string;
	subtitle: string;
	accent: string;
	bullets: PosterBullet[];
};

export type TechLayout = {
	width: number;
	height: number;
	depth: number;
	halfW: number;
	halfD: number;
	frontZ: number;
	backZ: number;
	archZ: number;
	platformHeight: number;
	wallThickness: number;
	/** scale factors for free-standing furniture */
	sx: number;
	sz: number;
	screenY: number;
	markY: number;
	posterY: number;
	sideLogoY: number;
};
