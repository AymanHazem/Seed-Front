export const LINKS = {
	github: 'https://github.com/AymanHazem/Spring-Seed',
	releases: 'https://github.com/AymanHazem/Spring-Seed/releases',
	license: 'https://github.com/AymanHazem/Spring-Seed/blob/main/LICENSE',
	author: 'https://github.com/AymanHazem',
	initializr: 'https://start.spring.io',
	demoVideo: 'https://github.com/user-attachments/assets/5fcc9d53-3d83-452a-86fc-dced7e001a88',
} as const;

export const INSTALL_COMMANDS = {
	curl: 'curl -fsSL https://raw.githubusercontent.com/AymanHazem/Spring-Seed/main/install.sh | sh',
	version:
		'curl -fsSL https://raw.githubusercontent.com/AymanHazem/Spring-Seed/main/install.sh | SEED_VERSION=v1.1.0 sh',
	customDir:
		'curl -fsSL https://raw.githubusercontent.com/AymanHazem/Spring-Seed/main/install.sh | SEED_INSTALL_DIR="$HOME/bin" SEED_NO_MODIFY_PATH=1 sh',
	source: `# 1. Clone the repository
git clone https://github.com/AymanHazem/Spring-Seed.git
cd Spring-Seed

# 2. Build the native binary (requires GraalVM JDK 25 + native-image).
# Native compilation can take several minutes.
mvn -Pnative clean package

# 3. Install globally
sudo cp target/seed /usr/local/bin/seed
sudo chmod +x /usr/local/bin/seed`,
	uninstall: `rm ~/.local/bin/seed && rm -rf ~/.cache/seed
# Then remove the "# Added by Spring Seed installer" line from your shell rc file.`,
	verify: 'seed --version',
	verifyOutput: '# seed 1.1.2',
} as const;

export interface WizardStep {
	step: number;
	title: string;
	summary: string;
	detail: string;
	terminalPrompt: string;
	terminalLines: { text: string; tone?: 'muted' | 'accent' | 'success' | 'emphasis' }[];
}

export const WIZARD_STEPS: WizardStep[] = [
	{
		step: 1,
		title: 'Select project type',
		summary: 'Pick a build system offered live by Spring Initializr.',
		detail: 'Choose Maven, Gradle (Groovy), or Gradle (Kotlin) using numbered prompts, or press Enter for the default.',
		terminalPrompt: '? Project type (Enter for default):',
		terminalLines: [
			{ text: '  1) gradle-project          Gradle - Groovy', tone: 'muted' },
			{ text: '  2) gradle-project-kotlin   Gradle - Kotlin', tone: 'muted' },
			{ text: '> 3) maven-project           Maven Project', tone: 'accent' },
			{ text: 'Selected: maven-project', tone: 'success' },
		],
	},
	{
		step: 2,
		title: 'Language and Spring Boot version',
		summary: 'Choose Java, Kotlin, or Groovy and pick an active Boot release.',
		detail: 'Versions come straight from start.spring.io metadata, cached locally for one hour.',
		terminalPrompt: '? Language & Spring Boot version:',
		terminalLines: [
			{ text: 'Language:   [1] Java (default)  [2] Kotlin  [3] Groovy', tone: 'emphasis' },
			{ text: 'Boot:       [1] 3.5.0 (default) [2] 3.4.5   [3] 4.0.0-M1', tone: 'muted' },
			{ text: 'Selected:   Java · Spring Boot 3.5.0', tone: 'success' },
		],
	},
	{
		step: 3,
		title: 'Search and select dependencies',
		summary: 'Fuzzy-match names, IDs, and descriptions with typo tolerance.',
		detail: 'Starts with Web, Lombok, and DevTools featured. Up to 12 results per query. Toggle by number, confirm with :done or empty Enter, reset with :clear.',
		terminalPrompt: 'search> postgres',
		terminalLines: [
			{ text: '  [1] postgresql   PostgreSQL Driver (SQL)', tone: 'accent' },
			{ text: '  [2] r2dbc-postgresql  PostgreSQL R2DBC Driver', tone: 'muted' },
			{ text: 'Toggle number (or :done / :clear): 1', tone: 'emphasis' },
			{ text: 'Selected (4): web, data-jpa, postgresql, lombok', tone: 'success' },
		],
	},
	{
		step: 4,
		title: 'Project metadata',
		summary: 'Set group, artifact, name, description, version, and package.',
		detail: 'Press Enter at any prompt to keep the smart default derived from your artifact name.',
		terminalPrompt: '? Metadata (Enter accepts defaults):',
		terminalLines: [
			{ text: 'Group ID:        com.mycompany', tone: 'emphasis' },
			{ text: 'Artifact:        order-service', tone: 'accent' },
			{ text: 'Name:            order-service', tone: 'muted' },
			{ text: 'Package name:    com.mycompany.orderservice', tone: 'success' },
		],
	},
	{
		step: 5,
		title: 'Packaging and Java version',
		summary: 'Pick jar or war and the target JVM for the generated app.',
		detail: 'This Java version applies to the generated project (17, 21, 25, etc.). Seed itself runs natively with no JVM required.',
		terminalPrompt: '? Packaging & target Java version:',
		terminalLines: [
			{ text: 'Packaging:    [1] jar (default)  [2] war', tone: 'muted' },
			{ text: 'Java version: [1] 25  [2] 21 (selected)  [3] 17', tone: 'accent' },
			{ text: 'Selected:     jar · Java 21', tone: 'success' },
		],
	},
	{
		step: 6,
		title: 'Review output directory',
		summary: 'Confirm the resolved target folder before extraction.',
		detail: 'Seed creates <parent>/<artifact> and refuses to extract into a non-empty directory so existing files are never overwritten.',
		terminalPrompt: 'Output directory check:',
		terminalLines: [
			{ text: 'Parent (--path): ./projects', tone: 'muted' },
			{ text: 'Resolved target: ./projects/order-service', tone: 'accent' },
			{ text: 'Status:          directory is empty (safe to extract)', tone: 'success' },
		],
	},
	{
		step: 7,
		title: 'YAML, .env, and Git setup',
		summary: 'Finish with clean config, environment templates, and an initial commit.',
		detail: 'All three default to Yes; type n or no to skip. Converts properties to application.yml, writes .env/.env.example, ignores /.env, and creates Initial commit.',
		terminalPrompt: '? Post-generation setup (Y/n):',
		terminalLines: [
			{ text: 'Use application.yml instead of .properties? [Y/n] y', tone: 'emphasis' },
			{ text: 'Bootstrap .env, .env.example & .gitignore?  [Y/n] y', tone: 'emphasis' },
			{ text: 'Initialize Git repo with Initial commit?    [Y/n] y', tone: 'emphasis' },
			{ text: '✓ Created ./projects/order-service', tone: 'success' },
		],
	},
];

export interface NonInteractiveTab {
	id: string;
	label: string;
	description: string;
	code: string;
}

export const NON_INTERACTIVE_TABS: NonInteractiveTab[] = [
	{
		id: 'quick',
		label: 'Quick start',
		description: 'Pass an artifact name and comma-separated dependencies to scaffold in one shot.',
		code: `# Quick start: artifact name + dependencies
seed init order-service -d web,data-jpa,postgresql,lombok`,
	},
	{
		id: 'full',
		label: 'Full options',
		description: 'Override build tool, Java version, group ID, display name, version, output directory, Git, and .env.',
		code: `# Full options example
seed init ecommerce-api \\
  --dependencies web,data-jpa,postgresql,security,lombok \\
  --type maven \\
  --java 21 \\
  --language java \\
  --group-id com.mycompany \\
  --name "E-Commerce Microservice" \\
  --project-version 1.0.0-SNAPSHOT \\
  --path ./test-projects \\
  --git \\
  --env`,
	},
	{
		id: 'aliases',
		label: 'Shortcuts & aliases',
		description: 'Use short flags (-t, -j, -g), build shortcuts (maven or gradle), aliases (new, create), or root options.',
		code: `# Specify Java version, build tool, and metadata
seed init auth-service -d web,security -t maven-project -j 21 -g com.mycompany

# Use build tool shortcuts ('maven' or 'gradle')
seed init payments-api -d web -t maven -j 21

# Use standard aliases or direct command
seed new inventory-service -d web,mysql
seed my-quick-app -d web,devtools --java 21`,
	},
	{
		id: 'config',
		label: 'Git, .env & properties',
		description: 'YAML is enabled by default. Opt into Git and .env templates, or switch back to application.properties.',
		code: `# Enable Git & .env file generation
seed init notification-service -d web,mail --git --env

# Use properties instead of YAML (YAML is default)
seed init legacy-service -d web --properties`,
	},
];

export interface CliFlag {
	flag: string;
	short: string;
	defaultVal: string;
	description: string;
	category: 'Project' | 'Build & Runtime' | 'Output & Config';
}

export const CLI_FLAGS: CliFlag[] = [
	{
		flag: '<artifact>',
		short: '',
		defaultVal: 'metadata default',
		description: 'Project artifact name (creates ./<artifact>).',
		category: 'Project',
	},
	{
		flag: '-d, --dependencies, --deps',
		short: '-d',
		defaultVal: '',
		description: 'Comma-separated dependencies (e.g. web,data-jpa,postgresql).',
		category: 'Build & Runtime',
	},
	{
		flag: '-t, --type, --build',
		short: '-t',
		defaultVal: 'metadata default',
		description:
			'Project type (gradle-project, gradle-project-kotlin, maven-project, or shortcuts maven, gradle, gradle-kotlin, gradle-kts).',
		category: 'Build & Runtime',
	},
	{
		flag: '-j, --java, --java-version',
		short: '-j',
		defaultVal: 'metadata default',
		description: 'Java version (17, 21, 25, etc.).',
		category: 'Build & Runtime',
	},
	{
		flag: '-b, --boot, --boot-version',
		short: '-b',
		defaultVal: 'metadata default',
		description: 'Spring Boot version.',
		category: 'Build & Runtime',
	},
	{
		flag: '-l, --lang, --language',
		short: '-l',
		defaultVal: 'metadata default',
		description: 'Language (java, kotlin, groovy).',
		category: 'Build & Runtime',
	},
	{
		flag: '-g, --group, --group-id',
		short: '-g',
		defaultVal: 'metadata default',
		description: 'Group ID.',
		category: 'Project',
	},
	{
		flag: '-n, --name',
		short: '-n',
		defaultVal: 'same as artifact',
		description: 'Project name.',
		category: 'Project',
	},
	{
		flag: '--description',
		short: '',
		defaultVal: 'metadata default',
		description: 'Project description.',
		category: 'Project',
	},
	{
		flag: '--package-name',
		short: '',
		defaultVal: '<groupId>.<artifact>',
		description: 'Package name.',
		category: 'Project',
	},
	{
		flag: '--packaging',
		short: '',
		defaultVal: 'metadata default',
		description: 'Packaging (jar, war).',
		category: 'Build & Runtime',
	},
	{
		flag: '-v, --project-version',
		short: '-v',
		defaultVal: 'metadata default',
		description: 'Project version.',
		category: 'Project',
	},
	{
		flag: '-p, --path',
		short: '-p',
		defaultVal: '. (current directory)',
		description: 'Parent directory for the generated project.',
		category: 'Output & Config',
	},
	{
		flag: '--yaml',
		short: '',
		defaultVal: 'enabled',
		description: 'Generate application.yml instead of .properties.',
		category: 'Output & Config',
	},
	{
		flag: '--properties, --no-yaml',
		short: '',
		defaultVal: '',
		description: 'Generate application.properties instead of application.yml.',
		category: 'Output & Config',
	},
	{
		flag: '--env / --no-env',
		short: '',
		defaultVal: 'false',
		description: 'Generate .env and .env.example templates.',
		category: 'Output & Config',
	},
	{
		flag: '--git / --no-git',
		short: '',
		defaultVal: 'false',
		description: 'Initialize a Git repository with an initial commit.',
		category: 'Output & Config',
	},
];

export interface TreeNode {
	name: string;
	note?: string;
	children?: TreeNode[];
}

export const PROJECT_TREE: TreeNode = {
	name: 'src/',
	children: [
		{
			name: 'main/',
			children: [
				{
					name: 'java/dev/ayman/seed/',
					children: [
						{ name: 'SeedCli.java', note: 'Picocli entry point and CLI dispatch' },
						{
							name: 'cli/',
							children: [
								{
									name: 'InitCommand.java',
									note: 'Non-interactive CLI command (aliases: new, create)',
								},
								{
									name: 'NonInteractiveRunner.java',
									note: 'Scaffolds projects via CLI options',
								},
								{
									name: 'ProjectOptions.java',
									note: 'Picocli options mixin for project generation',
								},
								{ name: 'UpdateCommand.java', note: 'Manual update check command' },
							],
						},
						{ name: 'model/', note: 'Initializr metadata and update models' },
						{
							name: 'service/',
							children: [
								{
									name: 'MetadataService.java',
									note: 'Fetch, validate, cache, and fallback',
								},
								{
									name: 'ProjectGeneratorService.java',
									note: 'Download and extract project ZIPs',
								},
								{
									name: 'UpdateService.java',
									note: 'GitHub Releases check, SemVer, and 24h caching',
								},
							],
						},
						{
							name: 'wizard/',
							children: [
								{
									name: 'WizardRunner.java',
									note: 'Interactive flow and output resolution',
								},
								{
									name: 'DependencySelector.java',
									note: 'Dependency search and multi-selection',
								},
								{ name: 'MetadataForm.java', note: 'Project metadata prompts' },
								{ name: 'ProjectConfig.java', note: 'Selected project configuration' },
								{
									name: 'SelectionPrompt.java',
									note: 'Single-choice and yes/no prompts',
								},
								{
									name: 'WizardCancelledException.java',
									note: 'End-of-input cancellation',
								},
							],
						},
						{
							name: 'util/',
							children: [
								{
									name: 'EnvFileWriter.java',
									note: 'Config format, .env, and .gitignore setup',
								},
								{ name: 'FuzzyMatcher.java', note: 'Dependency relevance ranking' },
								{
									name: 'GitInitializer.java',
									note: 'Repository and initial commit setup',
								},
								{
									name: 'TerminalUi.java',
									note: 'Console color/NO_COLOR setup and summary output',
								},
							],
						},
					],
				},
				{
					name: 'resources/META-INF/native-image/',
					note: 'GraalVM reflection configuration',
				},
			],
		},
		{
			name: 'test/java/dev/ayman/seed/',
			note: 'JUnit tests',
		},
	],
};
