const Path = require("path");
const Webpack = require("webpack");
const spineNotice = require("./webpack.spine-notice.js");

/**
 * Configuration shared by the runtime and editor builds.
 */
module.exports = {
	context: Path.resolve(__dirname, "source"),
	target: "web",
	// URL imports are not left as externals, so the CDN import of opentype.js can be replaced by the local package
	externalsPresets: {web: false},
	devtool: false,
	// Force a single three.js instance, some dependencies (spine-threejs) ship their own copy
	resolve: {alias: {three$: Path.resolve(__dirname, "node_modules/three/build/three.module.js")}},
	performance: {
		hints: false
	},
	module: {
		// Importing a name a module does not export (e.g. removed three.js APIs) is a build error
		parser: {javascript: {exportsPresence: "error"}},
		rules: [
			{
				test: /\.glsl$/i,
				use: "raw-loader"
			},
			{
				test: /.*brython.*/,
				loader: "@shoutem/webpack-prepend-append",
				options: JSON.stringify({
					prepend: `(function (root, factory) {
						if (typeof define === 'function' && define.amd) { define([], factory); }  // AMD loader
						else if (typeof module === 'object' && module.exports) { module.exports = factory(); }  // CommonJS loader
						else { root.brython = factory(); }  // Script tag
						}(typeof self !== 'undefined' ? self : this, function () {
						var process = {release: {name: ''}};`,
					append: `window.__BRYTHON__ = __BRYTHON__;
						return __BRYTHON__;
						}));`
				})
			}
		]
	},
	plugins: [
		spineNotice,
		// three.js TTFLoader imports opentype.js from a CDN, bundle the local package instead (works offline)
		new Webpack.NormalModuleReplacementPlugin(/^https:\/\/cdn\.jsdelivr\.net\/npm\/opentype\.js@[^/]+\/\+esm$/, "opentype.js"),
		new Webpack.ProvidePlugin({
			THREE: "three",
			"window.THREE": "three"
		})
	]
};
