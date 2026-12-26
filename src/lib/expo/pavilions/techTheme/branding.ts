import type { PosterContent } from "./types";

export const TECH_BRAND = {
	name: "ASTRONEX",
	domain: "ASTRONEX.TECH",
	edition: "EXHIBIT 2026",
	screenTitle: "NEXT-GEN INTELLIGENT PLATFORM",
	desk: {
		title: "Chat with us",
		subtitle: "Ask for a live demo or brochure",
	},
	posters: {
		left: [
			{
				title: "Problem",
				subtitle: "Fragmented workflows slow down growth",
				accent: "#7FE3FF",
				bullets: [
					{
						h: "Data Silos",
						p: "Teams struggle with disconnected tools.",
					},
					{
						h: "Manual Overhead",
						p: "High costs from repetitive reporting.",
					},
					{
						h: "Slow Decisions",
						p: "Lack of real-time operational clarity.",
					},
				],
			},
			{
				title: "Solution",
				subtitle: "Unified AI-driven command platform",
				accent: "#38BDF8",
				bullets: [
					{
						h: "Single Source",
						p: "Connect every system in minutes.",
					},
					{
						h: "Live Automation",
						p: "Cut manual workflows by up to 70%.",
					},
					{
						h: "Instant Insights",
						p: "Predictive analytics built right in.",
					},
				],
			},
		] as PosterContent[],
		right: [
			{
				title: "Features",
				subtitle: "Engineered for speed and scale",
				accent: "#7FE3FF",
				bullets: [
					{
						h: "Cloud Native",
						p: "Global edge delivery with 99.99% uptime.",
					},
					{
						h: "Open API",
						p: "Plug seamlessly into existing stacks.",
					},
					{
						h: "Enterprise Security",
						p: "End-to-end encrypted by default.",
					},
				],
			},
			{
				title: "Team",
				subtitle: "Builders, designers & engineers",
				accent: "#F472B6",
				bullets: [
					{ h: "Leadership", p: "Decades of cloud & AI experience." },
					{
						h: "Global Support",
						p: "Dedicated 24/7 customer engineers.",
					},
					{ h: "Community", p: "Backed by 12,000+ active builders." },
				],
			},
		] as PosterContent[],
	},
};
