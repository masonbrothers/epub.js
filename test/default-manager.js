import assert from "assert";
import DefaultViewManager from "../src/managers/default";
import Rendition from "../src/rendition";

describe("Default manager resize recovery", function () {
	it("remembers the requested target while the first view is displayed", async function () {
		const manager = {
			views: {
				find() {
					return undefined;
				},
				show() {}
			},
			layout: { name: "reflowable", divisor: 1 },
			settings: { direction: "ltr" },
			clear() {},
			add() {
				return Promise.resolve({
					locationOf() {
						return { left: 0, top: 0 };
					},
					width() {
						return 600;
					}
				});
			},
			handleNextPrePaginated() {},
			moveTo() {}
		};
		const section = {
			href: "chapter.xhtml",
			properties: []
		};
		const target = "epubcfi(/6/4!/4/2)";

		await DefaultViewManager.prototype.display.call(manager, section, target);

		assert.equal(manager.target, target);
	});

	it("carries an in-flight display target through a resize", function () {
		const hasBrowserWindow = typeof window !== "undefined";
		const previousWindow = global.window;
		if (!hasBrowserWindow) {
			global.window = {
				innerWidth: 600,
				innerHeight: 800
			};
		}
		let emittedTarget;
		const manager = {
			stage: {
				size() {
					return { width: 600, height: 800 };
				}
			},
			_stageSize: undefined,
			bounds() {
				return {};
			},
			clear() {},
			viewSettings: {},
			updateLayout() {},
			emit(event, size, target) {
				emittedTarget = target;
			},
			target: "epubcfi(/6/4!/4/2)"
		};

		try {
			DefaultViewManager.prototype.resize.call(manager);
			assert.equal(emittedTarget, manager.target);
		} finally {
			if (!hasBrowserWindow) {
				global.window = previousWindow;
			}
		}
	});

	it("redisplays an explicit resize target before a location exists", function () {
		let displayedTarget;
		const rendition = {
			emit() {},
			location: undefined,
			display(target) {
				displayedTarget = target;
			}
		};

		Rendition.prototype.onResized.call(
			rendition,
			{ width: 600, height: 800 },
			"epubcfi(/6/4!/4/2)"
		);

		assert.equal(displayedTarget, "epubcfi(/6/4!/4/2)");
	});
});
