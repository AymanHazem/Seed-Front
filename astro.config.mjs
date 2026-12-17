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
					label: 'Start Here',
					items: [
						{ label: 'Getting Started', slug: 'docs/getting-started' },
						{ label: 'CLI Options & Flags', slug: 'docs/cli-reference' },
						{ label: 'Interactive Wizard', slug: 'docs/interactive-wizard' },
					],
				},
				{
					label: 'Configuration & Runtime',
					items: [
						{ label: 'YAML & .env Support', slug: 'docs/configuration' },
						{ label: 'Metadata Cache & Updates', slug: 'docs/caching-and-updates' },
						{ label: 'Project Architecture', slug: 'docs/architecture' },
					],
				},
			],
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
