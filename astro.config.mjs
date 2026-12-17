// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	site: 'https://spring-seed.dev',
	integrations: [
		starlight({
			title: 'Spring Seed',
			disable404Route: true,
			description: 'Scaffold Spring Boot projects directly from your terminal. Native binary for Linux, macOS, and WSL.',
			favicon: '/favicon.svg',
			customCss: ['./src/styles/starlight-theme.css'],
			components: {
				Head: './src/components/starlight/Head.astro',
				ThemeProvider: './src/components/starlight/ThemeProvider.astro',
				ThemeSelect: './src/components/starlight/ThemeSelect.astro',
				Header: './src/components/starlight/Header.astro',
				Footer: './src/components/starlight/Footer.astro',
			},
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/AymanHazem/Spring-Seed',
				},
			],
			sidebar: [
				{
					label: 'Getting Started',
					items: [
						{ label: 'Overview & Installation', slug: 'docs/getting-started' },
					],
				},
				{
					label: 'User Guide',
					items: [
						{ label: 'Interactive Wizard', slug: 'docs/interactive-wizard' },
						{ label: 'Non-Interactive Mode', slug: 'docs/non-interactive' },
						{ label: 'Configuration, .env & Git', slug: 'docs/configuration' },
						{ label: 'Output Directories & Safety', slug: 'docs/output-safety' },
						{ label: 'Caching & Updates', slug: 'docs/caching-and-updates' },
					],
				},
				{
					label: 'Reference',
					items: [
						{ label: 'CLI Commands & Flags', slug: 'docs/cli-reference' },
						{ label: 'Environment, UI & Fuzzy Match', slug: 'docs/environment-and-ui' },
					],
				},
				{
					label: 'Architecture & Support',
					items: [
						{ label: 'Architecture, Testing & Releases', slug: 'docs/architecture' },
						{ label: 'Troubleshooting & FAQ', slug: 'docs/troubleshooting' },
					],
				},
			],
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
