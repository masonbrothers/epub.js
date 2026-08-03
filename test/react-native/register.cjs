const fs = require("fs");
const path = require("path");
const Module = require("module");
const { transformSync } = require("@babel/core");
const presetEnv = require("@babel/preset-env");

const rootDir = path.resolve(__dirname, "..", "..");
const originalJsLoader = Module._extensions[".js"];

process.env.BROWSERSLIST_IGNORE_OLD_DATA = "1";

Module._extensions[".js"] = function transpileRepoJs(module, filename) {
	if (!filename.startsWith(rootDir) || filename.includes(`${path.sep}node_modules${path.sep}`)) {
		return originalJsLoader(module, filename);
	}

	const source = fs.readFileSync(filename, "utf8");
	const { code } = transformSync(source, {
		filename,
		babelrc: false,
		configFile: false,
		sourceType: "unambiguous",
		presets: [[presetEnv, {
			targets: {
				node: process.versions.node
			},
			modules: "commonjs",
			bugfixes: true
		}]]
	});

	return module._compile(code, filename);
};
