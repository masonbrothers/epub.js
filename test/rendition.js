import assert from "assert";
import Rendition from "../src/rendition";
import Stage from "../src/managers/helpers/stage";

describe("Rendition scroll stability", function () {
	it("disables scroll anchoring on section content documents", function () {
		const calls = [];
		const createStyle = () => ({
			setProperty(name, value, priority) {
				calls.push({ name, value, priority });
			}
		});
		const doc = {
			documentElement: { style: createStyle() },
			body: { style: createStyle() }
		};

		Rendition.prototype.disableScrollAnchoring({ document: doc });

		assert.equal(calls.length, 2);
		calls.forEach((call) => {
			assert.equal(call.name, "overflow-anchor");
			assert.equal(call.value, "none");
			assert.equal(call.priority, "important");
		});
	});

	it("marks the stage container as opt-out from scroll anchoring", function () {
		const hasBrowserDocument = typeof document !== "undefined";
		const previousDocument = global.document;
		if (!hasBrowserDocument) {
			global.document = {
				createElement() {
					return {
						id: "",
						dir: "",
						classList: { add() {} },
						style: {}
					};
				},
				body: {
					style: {}
				}
			};
		}

		try {
			const stage = new Stage({});
			assert.equal(stage.container.style.overflowAnchor, "none");
		} finally {
			if (!hasBrowserDocument) {
				global.document = previousDocument;
			}
		}
	});
});
