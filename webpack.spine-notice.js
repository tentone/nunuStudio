const Fs = require("fs");
const {createRequire} = require("module");

const requireFromSpine = createRequire(require.resolve("@esotericsoftware/spine-threejs"));
const licensePaths = new Set([
	require.resolve("@esotericsoftware/spine-core/LICENSE"),
	require.resolve("@esotericsoftware/spine-threejs/LICENSE"),
	requireFromSpine.resolve("@esotericsoftware/spine-core/LICENSE")
]);

module.exports = {
	apply(compiler)
	{
		const {Compilation, sources} = compiler.webpack;
		const name = "SpineNotice";
		compiler.hooks.thisCompilation.tap(name, (compilation) =>
		{
			for (const licensePath of licensePaths)
			{
				compilation.fileDependencies.add(licensePath);
			}
			compilation.hooks.processAssets.tap({
				name,
				// Keep the full notice in the script itself after minification.
				stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1
			}, () =>
			{
				const notices = new Set(Array.from(licensePaths, (path) => Fs.readFileSync(path, "utf8").trim()));
				const banner = "/*!\n" + Array.from(notices).join("\n\n") + "\n*/\n";
				const files = new Set();
				for (const entry of compilation.entrypoints.values())
				{
					for (const filename of entry.getFiles())
					{
						if (filename.endsWith(".js")) {files.add(filename);}
					}
				}
				for (const filename of files)
				{
					compilation.updateAsset(filename, (source) => new sources.ConcatSource(banner, source));
				}
			});
		});
	}
};
