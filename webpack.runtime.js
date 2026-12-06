const Path = require("path");
const Webpack = require("webpack");
const {merge} = require("webpack-merge");
const common = require("./webpack.common.js");

const output = Path.resolve(__dirname, "dist");

const config = merge(common, {
	entry: "./core/Main.js",
	mode: "production",
	optimization: {minimize: true},
	plugins: [
		// Used by the core when serializing (e.g. Object3D.toJSON), the editor build defines its own
		new Webpack.DefinePlugin({
			"VERSION": JSON.stringify(require("./package.json").version)
		})
	]
});

module.exports = [
	merge(config, {
		output: {
			hashFunction: "sha256",
			filename: "nunu.min.js",
			path: output,
			library: "Nunu",
			libraryTarget: "umd"
		}
	}),
	merge(config, {
		output: {
			hashFunction: "sha256",
			filename: "nunu.module.min.js",
			path: output,
			libraryTarget: "umd"
		}
	})
];
