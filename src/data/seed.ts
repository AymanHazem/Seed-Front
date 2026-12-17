export const PRODUCT = {
	name: 'Spring Seed',
	binary: 'seed',
	version: '1.1.2',
	mavenCoordinates: 'dev.ayman:seed:1.1.2',
	tagline: 'Scaffold Spring Boot projects directly from your terminal.',
	license: 'MIT License',
	author: 'Ayman Hazem',
} as const;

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
		'curl -fsSL https://raw.githubusercontent.com/AymanHazem/Spring-Seed/main/install.sh | SEED_VERSION=v1.1.2 sh',
	customDir: `# Install to a custom directory without modifying shell rc files
curl -fsSL https://raw.githubusercontent.com/AymanHazem/Spring-Seed/main/install.sh | SEED_INSTALL_DIR="$HOME/bin" SEED_NO_MODIFY_PATH=1 sh

# Install from a private mirror or local HTTP server
curl -fsSL https://raw.githubusercontent.com/AymanHazem/Spring-Seed/main/install.sh | SEED_DOWNLOAD_BASE_URL="https://mirror.internal/seed/v1.1.2" sh`,
	source: `# 1. Clone the repository
git clone https://github.com/AymanHazem/Spring-Seed.git
cd Spring-Seed

# 2. Load GraalVM JDK 25 (optional, if using SDKMAN!)
sdk env

# 3. Build the self-contained native binary (can take several minutes)
mvn -Pnative clean package

# 4. Install globally
sudo cp target/seed /usr/local/bin/seed
sudo chmod +x /usr/local/bin/seed`,
	shadedJar: `# Build and run the executable shaded JAR (requires JDK 25)
git clone https://github.com/AymanHazem/Spring-Seed.git
cd Spring-Seed

mvn clean package
java -jar target/seed-1.1.2.jar --version`,
	uninstall: `rm -f ~/.local/bin/seed
rm -rf ~/.cache/seed
# Then remove the "# Added by Spring Seed installer" block from your shell rc file.`,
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
		title: 'Project type',
		summary: 'Pick Maven, Gradle Groovy, or Gradle Kotlin offered live by Initializr.',
		detail: 'Lists every Initializr project type with tags.format = "project". The default is marked with a green arrow; enter a number or press Enter to accept.',
		terminalPrompt: 'Step 1 · Project Type [1-3] (Enter for default):',
		terminalLines: [
			{ text: '  1) Gradle - Groovy     gradle-project', tone: 'muted' },
			{ text: '  2) Gradle - Kotlin     gradle-project-kotlin', tone: 'muted' },
			{ text: '► 3) Maven               maven-project (default)', tone: 'accent' },
			{ text: 'Selected: Maven [maven-project]', tone: 'success' },
		],
	},
	{
		step: 2,
		title: 'Language',
		summary: 'Choose Java, Kotlin, or Groovy for the generated project.',
		detail: 'Single-choice numbered prompt populated from start.spring.io metadata, cached locally for one hour with automatic stale fallback.',
		terminalPrompt: 'Step 2 · Language [1-3] (Enter for default):',
		terminalLines: [
			{ text: '► 1) Java (default)', tone: 'accent' },
			{ text: '  2) Kotlin', tone: 'muted' },
			{ text: '  3) Groovy', tone: 'muted' },
			{ text: 'Selected: Java', tone: 'success' },
		],
	},
	{
		step: 3,
		title: 'Spring Boot version',
		summary: 'Pick a Boot release with automatic Gradle stability protection.',
		detail: 'SNAPSHOT and milestone (.M*) releases are highlighted in yellow. When Gradle is selected, unstable versions are automatically hidden so start.spring.io BOM resolution succeeds.',
		terminalPrompt: 'Step 3 · Spring Boot Version [1-N] (Enter for default):',
		terminalLines: [
			{ text: '► 1) 3.5.0 (default)', tone: 'accent' },
			{ text: '  2) 3.4.5', tone: 'muted' },
			{ text: '  3) 4.0.0-SNAPSHOT  (yellow highlight, hidden for Gradle)', tone: 'emphasis' },
			{ text: 'Selected: Spring Boot 3.5.0', tone: 'success' },
		],
	},
	{
		step: 4,
		title: 'Dependencies (fuzzy search)',
		summary: 'Search across IDs, names, tokens, and descriptions with typo tolerance.',
		detail: 'Opens with web, lombok, and devtools featured. Displays up to 12 matches with ✔/○ toggles and green chips. Confirm with :done or empty Enter, reset with :clear, cancel with Ctrl+D.',
		terminalPrompt: 'Selected:  web  data-jpa  lombok  | search> postgrs',
		terminalLines: [
			{ text: '  1) ○ PostgreSQL Driver [postgresql] · SQL', tone: 'accent' },
			{ text: '  2) ○ PostgreSQL R2DBC Driver [r2dbc-postgresql] · SQL', tone: 'muted' },
			{ text: 'Toggle number (or :done / :clear): 1', tone: 'emphasis' },
			{ text: 'Selected:  web  data-jpa  lombok  postgresql', tone: 'success' },
		],
	},
	{
		step: 5,
		title: 'Project metadata',
		summary: 'Configure group, artifact, app name, description, version, and package.',
		detail: 'Six sequential prompts with defaults in [brackets]. App Name defaults to Artifact, and Package derives <group>.<sanitizedArtifact> automatically.',
		terminalPrompt: 'Step 5 · Project Metadata (Enter accepts [default]):',
		terminalLines: [
			{ text: 'Group [com.example]:          com.mycompany', tone: 'emphasis' },
			{ text: 'Artifact [demo]:              order-service', tone: 'accent' },
			{ text: 'App Name [order-service]:     Order Service', tone: 'muted' },
			{ text: 'Package [com.mycompany.orderservice]: Enter', tone: 'success' },
		],
	},
	{
		step: 6,
		title: 'Packaging',
		summary: 'Choose Jar or War archive packaging.',
		detail: 'Single-choice prompt backed by Initializr packaging options. Press Enter to accept Jar.',
		terminalPrompt: 'Step 6 · Packaging [1-2] (Enter for default):',
		terminalLines: [
			{ text: '► 1) Jar (default)', tone: 'accent' },
			{ text: '  2) War', tone: 'muted' },
			{ text: 'Selected: Jar', tone: 'success' },
		],
	},
	{
		step: 7,
		title: 'Java version',
		summary: 'Set the target JDK for the generated Spring Boot application.',
		detail: 'Configures the generated project (17, 21, 25, etc.). Independent of Seed itself, which runs as a native binary with zero JVM required.',
		terminalPrompt: 'Step 7 · Java Version [1-3] (Enter for default):',
		terminalLines: [
			{ text: '  1) 25', tone: 'muted' },
			{ text: '  2) 21', tone: 'accent' },
			{ text: '► 3) 17 (default)', tone: 'muted' },
			{ text: 'Selected: Java 21 (for generated application)', tone: 'success' },
		],
	},
	{
		step: 8,
		title: 'Output directory & post-processing',
		summary: 'Confirm <parent>/<artifact>, YAML migration, .env files, and Git init.',
		detail: 'Verifies target folder is new or empty and guards against Zip Slip. YAML, .env/.env.example, and Git init all default to Yes ([Y/n]); enter n or no to skip.',
		terminalPrompt: 'Step 8 · Output & Post-Generation [Y/n]:',
		terminalLines: [
			{ text: 'Target: /workspace/projects/order-service', tone: 'accent' },
			{ text: 'Use YAML (application.yml) instead of .properties? [Y/n] y', tone: 'emphasis' },
			{ text: 'Create .env and .env.example files?                [Y/n] y', tone: 'emphasis' },
			{ text: 'Initialize a git repository?                       [Y/n] y', tone: 'emphasis' },
			{ text: '✔ Project Created · Initial commit recorded', tone: 'success' },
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
		description: 'Use seed init, aliases new/create, direct root flags, or zero-flag seed init for all Initializr defaults.',
		code: `# Using the init subcommand
seed init order-service -d web,data-jpa,postgresql,lombok

# Subcommand aliases ('new' or 'create')
seed new inventory-service -d web,mysql
seed create billing-service -d web,actuator

# Direct root invocation (no 'init' needed when flags or artifact are present)
seed my-quick-app -d web,devtools --java 21

# Use all Spring Initializr defaults with zero prompts
seed init`,
	},
	{
		id: 'full',
		label: 'Production microservice',
		description: 'Override dependencies, build tool, Java version, group, name, description, package, parent path, Git, and .env.',
		code: `seed init ecommerce-api \\
  --dependencies web,data-jpa,postgresql,security,actuator,lombok \\
  --type maven \\
  --java 21 \\
  --language java \\
  --group-id com.mycompany \\
  --name "E-Commerce API" \\
  --description "Core commerce REST service" \\
  --project-version 1.0.0-SNAPSHOT \\
  --package-name com.mycompany.ecommerce \\
  --path ./services \\
  --git \\
  --env`,
	},
	{
		id: 'kotlin',
		label: 'Kotlin & Gradle DSL',
		description: 'Pair the gradle-kts build shortcut with Kotlin, Java 21, reactive/streaming starters, and Git initialization.',
		code: `# Gradle Kotlin DSL shortcut (-t gradle-kts / gradle-kotlin)
seed init analytics-worker \\
  -t gradle-kts \\
  -l kotlin \\
  -j 21 \\
  -d webflux,kafka \\
  --git`,
	},
	{
		id: 'legacy',
		label: 'Properties & WAR',
		description: 'Keep application.properties instead of migrating to application.yml and switch packaging to WAR.',
		code: `# YAML is enabled by default; pass --properties (or --no-yaml) to keep .properties
seed init legacy-portal \\
  -t maven \\
  -d web \\
  --packaging war \\
  --properties`,
	},
	{
		id: 'ci',
		label: 'CI & automation',
		description: 'Disable background update checks and ANSI colors while forcing a fresh metadata pull.',
		code: `# Suppress update checks and ANSI escape codes in CI pipelines
SEED_NO_UPDATE_CHECK=1 NO_COLOR=1 seed init smoke-test \\
  -d web,actuator \\
  -p /tmp/ci-workspace \\
  --refresh`,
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
		defaultVal: '--name or demo',
		description:
			'Positional output subdirectory name. Must not be blank, ".", "..", or contain "/" or "\\".',
		category: 'Project',
	},
	{
		flag: '-d, --deps, --dependencies',
		short: '-d',
		defaultVal: '',
		description:
			'Comma-separated dependency IDs (e.g. web,data-jpa,postgresql). Validated case-insensitively with fuzzy "Did you mean...?" hints.',
		category: 'Build & Runtime',
	},
	{
		flag: '-t, --type, --build',
		short: '-t',
		defaultVal: 'maven-project',
		description:
			'Build system: shortcuts maven, gradle, gradle-kotlin, gradle-kts, or exact Initializr IDs (maven-project, gradle-project, gradle-project-kotlin).',
		category: 'Build & Runtime',
	},
	{
		flag: '-l, --lang, --language',
		short: '-l',
		defaultVal: 'java',
		description: 'Project language validated against metadata (java, kotlin, groovy).',
		category: 'Build & Runtime',
	},
	{
		flag: '-b, --boot, --boot-version',
		short: '-b',
		defaultVal: 'metadata default',
		description: 'Spring Boot version validated case-insensitively against Initializr metadata.',
		category: 'Build & Runtime',
	},
	{
		flag: '-j, --java, --java-version',
		short: '-j',
		defaultVal: '17 (metadata)',
		description:
			'Generated application Java version (e.g. 17, 21, 25). Invalid values list all available versions.',
		category: 'Build & Runtime',
	},
	{
		flag: '-g, --group, --group-id',
		short: '-g',
		defaultVal: 'com.example',
		description: 'Maven or Gradle group ID.',
		category: 'Project',
	},
	{
		flag: '-n, --name',
		short: '-n',
		defaultVal: '<artifact>',
		description: 'Application display name (defaults to the resolved artifact name).',
		category: 'Project',
	},
	{
		flag: '--description',
		short: '',
		defaultVal: 'metadata default',
		description: 'Project description (defaults to Initializr metadata, e.g. Spring Boot application).',
		category: 'Project',
	},
	{
		flag: '--package-name',
		short: '',
		defaultVal: '<groupId>.<sanitized>',
		description:
			'Base package name. Auto-derived by stripping non-alphanumeric characters from artifact and lowercasing.',
		category: 'Project',
	},
	{
		flag: '--packaging',
		short: '',
		defaultVal: 'jar',
		description: 'Archive packaging type (jar or war), lowercased and trimmed.',
		category: 'Build & Runtime',
	},
	{
		flag: '-v, --project-version',
		short: '-v',
		defaultVal: '0.0.1-SNAPSHOT',
		description: 'Initial project artifact version. Note lowercase -v (-V prints the CLI version).',
		category: 'Project',
	},
	{
		flag: '-p, --path',
		short: '-p',
		defaultVal: '. (cwd)',
		description:
			'Parent directory where <artifact> will be created. Missing parent directories are created automatically.',
		category: 'Output & Config',
	},
	{
		flag: '--yaml',
		short: '',
		defaultVal: 'true (enabled)',
		description: 'Migrate generated application.properties into application.yml and delete .properties.',
		category: 'Output & Config',
	},
	{
		flag: '--properties, --no-yaml',
		short: '',
		defaultVal: 'false',
		description: 'Keep application.properties instead of migrating to application.yml. Overrides --yaml.',
		category: 'Output & Config',
	},
	{
		flag: '--env',
		short: '',
		defaultVal: 'false',
		description:
			'Create .env and .env.example, add /.env to .gitignore, and idempotently inject spring.config.import.',
		category: 'Output & Config',
	},
	{
		flag: '--no-env',
		short: '',
		defaultVal: 'false',
		description: 'Explicitly disable .env scaffolding. Overrides --env if both flags are passed.',
		category: 'Output & Config',
	},
	{
		flag: '--git',
		short: '',
		defaultVal: 'false',
		description: 'Run git init, git add ., and git commit -m "Initial commit" (non-fatal if Git fails).',
		category: 'Output & Config',
	},
	{
		flag: '--no-git',
		short: '',
		defaultVal: 'false',
		description: 'Explicitly disable Git initialization. Overrides --git if both flags are passed.',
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
						{
							name: 'SeedCli.java',
							note: 'Picocli root command, VERSION constant, mode dispatch, exit codes',
						},
						{
							name: 'cli/',
							children: [
								{
									name: 'InitCommand.java',
									note: 'init / new / create subcommand',
								},
								{
									name: 'NonInteractiveRunner.java',
									note: 'Resolves flags + metadata defaults, runs generation pipeline',
								},
								{
									name: 'ProjectOptions.java',
									note: 'Picocli @Mixin holding all project flags & hasExplicitGenerationOptions()',
								},
								{
									name: 'UpdateCommand.java',
									note: 'update / check-update subcommand',
								},
							],
						},
						{
							name: 'model/',
							note: 'Initializr metadata & update DTOs',
							children: [
								{
									name: 'InitializrMetadata.java',
									note: 'Root DTO for /metadata/client (+ SelectGroup, DependencyGroups, TextDefault)',
								},
								{
									name: 'ProjectType.java',
									note: 'Build system DTO + isProjectFormat() filter',
								},
								{
									name: 'Option.java',
									note: 'Generic id/name option DTO + isUnstable() (SNAPSHOT/.M detection)',
								},
								{
									name: 'DependencyGroup.java',
									note: 'Category group containing List<Dependency>',
								},
								{
									name: 'Dependency.java',
									note: 'Dependency id/name/description/category DTO',
								},
								{
									name: 'UpdateInfo.java',
									note: 'Update cache JSON model (lastChecked, latestVersion)',
								},
							],
						},
						{
							name: 'service/',
							children: [
								{
									name: 'MetadataService.java',
									note: 'Fetches, validates, caches (1h), and falls back on stale cache',
								},
								{
									name: 'ProjectGeneratorService.java',
									note: 'Builds /starter.zip URL, downloads, Zip-Slip/overwrite-safe extract, pom.xml fix',
								},
								{
									name: 'UpdateService.java',
									note: 'Async & sync GitHub Releases check, SemVer comparator, 24h cache',
								},
							],
						},
						{
							name: 'wizard/',
							children: [
								{
									name: 'WizardRunner.java',
									note: '8-step interactive orchestrator, Gradle Boot filtering, path resolution',
								},
								{
									name: 'SelectionPrompt.java',
									note: 'Numbered single-choice and [Y/n] prompts',
								},
								{
									name: 'DependencySelector.java',
									note: 'Interactive paginated fuzzy search & multi-select loop',
								},
								{ name: 'MetadataForm.java', note: '6-field metadata prompt form' },
								{
									name: 'ProjectConfig.java',
									note: 'Mutable config aggregate + derivePackageName()',
								},
								{
									name: 'WizardCancelledException.java',
									note: 'Unchecked signal for EOF / Ctrl+D cancellation (exit 130)',
								},
							],
						},
						{
							name: 'util/',
							children: [
								{
									name: 'EnvFileWriter.java',
									note: 'YAML migration, .env/.env.example/.gitignore, idempotent spring.config.import',
								},
								{
									name: 'FuzzyMatcher.java',
									note: '7-tier scored search + Levenshtein edit distance matcher',
								},
								{
									name: 'GitInitializer.java',
									note: 'Runs git init, git add ., git commit -m "Initial commit"',
								},
								{
									name: 'TerminalUi.java',
									note: 'Jansi setup, NO_COLOR/TERM/TTY detection, Project Created summary banner',
								},
							],
						},
					],
				},
				{
					name: 'resources/META-INF/native-image/',
					children: [
						{
							name: 'reflect-config.json',
							note: 'GraalVM reflection metadata for all 9 Jackson DTO classes',
						},
					],
				},
			],
		},
		{
			name: 'test/java/dev/ayman/seed/',
			note: '14 JUnit 5 test classes (with SnakeYAML strict validation)',
		},
	],
};
