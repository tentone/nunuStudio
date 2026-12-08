const Fs = require("fs");
const Path = require("path");
const Os = require("os");
const {execFileSync} = require("child_process");
const {Builder} = require("nwjs-builder-phoenix");
const {BuildConfig} = require("nwjs-builder-phoenix/dist/lib/config");

const root = Path.resolve(__dirname, "..");
const editor = Path.join(root, "docs/editor");
const output = Path.join(root, "build/desktop");
const manifest = require("../package.json");
const platforms = {win32: "win", linux: "linux", darwin: "mac"};

/**
 * Prepare downloaded NW.js executables for installer metadata updates.
 *
 * @class DesktopBuilder
 * @extends Builder
 */
class DesktopBuilder extends Builder
{
	/**
	 * Clear the read-only attribute carried by some NW.js archives before rcedit runs.
	 *
	 * @param {string} targetDir Desktop build directory.
	 * @param {string} appRoot Application root directory.
	 * @param {Object} pkg Application manifest.
	 * @param {Object} config NW.js build configuration.
	 * @return {Promise<void>} Resolves after updating the executable resources.
	 */
	updateWinResources(targetDir, appRoot, pkg, config)
	{
		Fs.chmodSync(Path.join(targetDir, "nw.exe"), 0o644);
		return super.updateWinResources(targetDir, appRoot, pkg, config);
	}
}

/**
 * Run a packaging tool and propagate its exit status.
 *
 * @param {string} command Executable path or command name.
 * @param {Array<string>} args Command arguments.
 */
function run(command, args)
{
	execFileSync(command, args, {cwd: root, stdio: "inherit"});
}

/**
 * Write a file, creating its parent directory when needed.
 *
 * @param {string} file Destination path.
 * @param {string} content File contents.
 */
function write(file, content)
{
	Fs.mkdirSync(Path.dirname(file), {recursive: true});
	Fs.writeFileSync(file, content);
}

/**
 * Create a Debian package with an application menu entry and command launcher.
 *
 * @param {string} directory Built NW.js application directory.
 * @param {string} staging Temporary packaging directory.
 * @param {string} artifact Installer destination.
 */
function packageLinux(directory, staging, artifact)
{
	const packageRoot = Path.join(staging, "deb");
	const app = Path.join(packageRoot, "opt", manifest.name);
	Fs.cpSync(directory, app, {recursive: true});
	run("chmod", ["-R", "go-w", app]);
	Fs.chmodSync(Path.join(app, manifest.name), 0o755);
	const sandbox = Path.join(app, "chrome-sandbox");
	if (Fs.existsSync(sandbox))
	{
		Fs.chmodSync(sandbox, 0o4755);
	}
	write(Path.join(packageRoot, "DEBIAN/control"), `Package: ${manifest.name}
Version: ${manifest.version}
Section: graphics
Priority: optional
Architecture: amd64
Maintainer: ${manifest.author}
Homepage: ${manifest.homepage}
Depends: libasound2 | libasound2t64, libatk-bridge2.0-0 | libatk-bridge2.0-0t64, libatk1.0-0 | libatk1.0-0t64, libatspi2.0-0 | libatspi2.0-0t64, libc6, libcairo2, libcups2 | libcups2t64, libdbus-1-3, libdrm2, libexpat1, libgbm1, libglib2.0-0 | libglib2.0-0t64, libgtk-3-0 | libgtk-3-0t64, libnspr4, libnss3, libpango-1.0-0, libx11-6, libxcb1, libxcomposite1, libxdamage1, libxext6, libxfixes3, libxkbcommon0, libxrandr2
Description: ${manifest.description}
`);
	const launcher = Path.join(packageRoot, "usr/bin", manifest.name);
	write(launcher, `#!/bin/sh
cd /opt/${manifest.name} || exit 1
exec ./${manifest.name} "$@"
`);
	Fs.chmodSync(launcher, 0o755);
	write(Path.join(packageRoot, "usr/share/applications", manifest.name + ".desktop"), `[Desktop Entry]
Type=Application
Name=nunuStudio
Comment=${manifest.description}
Exec=${manifest.name} %F
Icon=${manifest.name}
Terminal=false
Categories=Development;Graphics;3DGraphics;
`);
	const icon = Path.join(packageRoot, "usr/share/pixmaps", manifest.name + ".png");
	Fs.mkdirSync(Path.dirname(icon), {recursive: true});
	Fs.copyFileSync(Path.join(editor, "files/icon.png"), icon);
	Fs.chmodSync(icon, 0o644);
	run("dpkg-deb", ["--build", "--root-owner-group", packageRoot, artifact]);
}

/**
 * Create a macOS disk image with a drag-to-Applications installation shortcut.
 *
 * @param {string} directory Built NW.js application directory.
 * @param {string} staging Temporary packaging directory.
 * @param {string} artifact Installer destination.
 */
function packageMac(directory, staging, artifact)
{
	const image = Path.join(staging, "dmg");
	Fs.mkdirSync(image);
	const app = Path.join(image, "nunuStudio.app");
	run("ditto", [Path.join(directory, manifest.build.mac.displayName + ".app"), app]);
	// Refresh the bundled runtime's signature after changing its executable and metadata.
	run("codesign", ["--force", "--deep", "--sign", "-", app]);
	Fs.symlinkSync("/Applications", Path.join(image, "Applications"));
	run("hdiutil", ["create", "-volname", "nunuStudio", "-srcfolder", image, "-ov", "-format", "UDZO", artifact]);
}

/**
 * Build the editor and package an x64 installer for the current operating system.
 *
 * @return {Promise<void>} Resolves when the installer is ready.
 */
async function packageDesktop()
{
	if (process.argv.length > 2)
	{
		throw new Error("Usage: npm run package (builds an x64 installer for the current operating system).");
	}

	const platform = platforms[process.platform];
	if (platform === undefined)
	{
		throw new Error("Desktop packaging supports Windows, Linux and macOS only.");
	}

	if (platform === "linux")
	{
		run("dpkg-deb", ["--version"]);
	}

	// The editor build also compiles and bundles the runtime used by project exports.
	run(process.execPath, [require.resolve("webpack-cli/bin/cli.js"), "--config", "webpack.prod.js"]);
	Fs.mkdirSync(output, {recursive: true});
	const staging = Fs.mkdtempSync(Path.join(Os.tmpdir(), "nunustudio-package-"));
	const name = `${manifest.name}_${manifest.version}_${platform}_x64`;
	const directory = Path.join(output, name);
	const extensions = {win: "-Setup.exe", linux: ".deb", mac: ".dmg"};
	const artifact = Path.join(output, name + extensions[platform]);

	try
	{
		const app = Path.join(staging, "app");
		Fs.cpSync(editor, app, {recursive: true});
		const pkg = JSON.parse(JSON.stringify(manifest));
		delete pkg.dependencies;
		delete pkg.devDependencies;
		delete pkg.scripts;
		pkg.build.output = output;
		pkg.build.outputPattern = name;
		pkg.build.targets = platform === "win" ? ["nsis"] : [];
		pkg.build.excludes = pkg.build.excludes.concat(["config", "config.json", "*.log"]);
		pkg.build.nsis = {icon: "files/icon.ico", unIcon: "files/icon.ico"};
		write(Path.join(app, "package.json"), JSON.stringify(pkg, null, "\t") + "\n");
		Fs.rmSync(artifact, {force: true});
		console.info("Packaging " + platform + " x64 installer...");
		const builder = new DesktopBuilder({mirror: "https://dl.nwjs.io", mute: false}, app);
		// Builder.build() swallows task errors; invoke the task directly so failures stop packaging.
		await builder.buildTask(platform, "x64", pkg, new BuildConfig(pkg));

		if (platform === "linux")
		{
			packageLinux(directory, staging, artifact);
		}
		else if (platform === "mac")
		{
			packageMac(directory, staging, artifact);
		}

		if (Fs.statSync(artifact).size === 0)
		{
			throw new Error("The desktop installer is empty: " + artifact);
		}
		console.info("Desktop installer created: " + artifact);
	}
	catch (error)
	{
		Fs.rmSync(artifact, {force: true});
		throw error;
	}
	finally
	{
		Fs.rmSync(staging, {recursive: true, force: true});
	}
}

packageDesktop().catch(function(error)
{
	console.error(error);
	process.exitCode = 1;
});
