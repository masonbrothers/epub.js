import assert from "assert";
import Annotations from "../src/annotations";
import IframeView from "../src/managers/views/iframe";

class TestEvent {
	constructor(type) {
		this.type = type;
	}
}

class TestElement {
	constructor(tagName) {
		this.tagName = tagName.toLowerCase();
		this.attributes = {};
		this.children = [];
		this.parentNode = null;
		this.style = {};
		this.dataset = {};
		this.listeners = {};
		this.classList = {
			_tokens: [],
			add: (token) => {
				this.classList._tokens.push(token);
			}
		};
	}

	setAttribute(name, value) {
		this.attributes[name] = value;
	}

	getAttribute(name) {
		return this.attributes[name];
	}

	appendChild(child) {
		child.parentNode = this;
		this.children.push(child);
		return child;
	}

	addEventListener(type, listener) {
		if (!this.listeners[type]) {
			this.listeners[type] = [];
		}

		this.listeners[type].push(listener);
	}

	removeEventListener(type, listener) {
		if (!this.listeners[type]) {
			return;
		}

		this.listeners[type] = this.listeners[type].filter((item) => item !== listener);
	}

	dispatchEvent(event) {
		(this.listeners[event.type] || []).forEach((listener) => listener(event));
	}

	querySelector(tagName) {
		const normalizedTagName = tagName.toLowerCase();

		return this.children.find((child) => child.tagName === normalizedTagName);
	}

	remove() {
		if (!this.parentNode) {
			return;
		}

		this.parentNode.children = this.parentNode.children.filter((child) => child !== this);
	}
}

function createTestDocument() {
	const body = new TestElement("body");

	return {
		body,
		createElement(tagName) {
			return new TestElement(tagName);
		}
	};
}

function createRendition(views = []) {
	return {
		hooks: {
			render: {
				register() {}
			},
			unloaded: {
				register() {}
			}
		},
		views() {
			return views;
		}
	};
}

describe("Annotations", function () {
	const cfiRange = "epubcfi(/6/2[item]!/4/1:0)";

	it("keeps pending style updates and reapplies them when a view renders later", function () {
		const rendition = createRendition([]);
		const annotations = new Annotations(rendition);
		let attachedStyles;
		const view = {
			index: 0,
			highlight(range, data, cb, className, styles) {
				attachedStyles = styles;
				return {
					attributes: Object.assign({}, styles)
				};
			}
		};

		const annotation = annotations.highlight(cfiRange, { id: "highlight" }, null, "tts-highlight", {
			fill: "yellow"
		});

		annotation.update(undefined, {
			fill: "orange",
			"fill-opacity": "0.4"
		});
		annotations.inject(view);

		assert.equal(attachedStyles.fill, "orange");
		assert.equal(attachedStyles["fill-opacity"], "0.4");
	});

	it("updates rendered underline styling in place", function () {
		let renderedMark;
		const view = {
			index: 0,
			underline(range, data, cb, className, styles) {
				renderedMark = {
					attributes: Object.assign({}, styles)
				};
				return renderedMark;
			}
		};
		const rendition = createRendition([view]);
		const annotations = new Annotations(rendition);
		const annotation = annotations.underline(cfiRange, { id: "underline" }, null, "reader-underline", {
			stroke: "black",
			"stroke-opacity": "0.3"
		});

		annotation.update(undefined, {
			stroke: "rebeccapurple",
			"stroke-opacity": "0.8"
		});

		assert.equal(renderedMark.attributes.stroke, "rebeccapurple");
		assert.equal(renderedMark.attributes["stroke-opacity"], "0.8");
	});

	it("iterates live annotations and removes cleared entries", function () {
		const annotations = new Annotations(createRendition([]));
		const highlight = annotations.highlight(cfiRange, { id: "h1" });
		const underline = annotations.underline("epubcfi(/6/4[item]!/4/1:0)", { id: "u1" });
		const mark = annotations.mark("epubcfi(/6/6[item]!/4/1:0)", { id: "m1" });

		assert.deepEqual(annotations.each(), [highlight, underline, mark]);

		annotations.remove(underline.cfiRange, "underline");

		assert.deepEqual(annotations.each(), [highlight, mark]);
	});

	it("forwards custom mark classes and avoids touchstart click duplication", function () {
		if (typeof window !== "undefined") {
			this.skip();
		}

		const hasBrowserDocument = typeof document !== "undefined";
		const previousDocument = global.document;
		const previousEvent = global.Event;
		const testDocument = hasBrowserDocument
			? document.implementation.createHTMLDocument("annotations")
			: createTestDocument();
		const host = testDocument.createElement("div");
		const paragraph = testDocument.createElement("p");
		const textNode = {
			nodeType: 3,
			parentNode: paragraph
		};
		paragraph.appendChild(textNode);

		if (!hasBrowserDocument) {
			global.document = testDocument;
			global.Event = TestEvent;
		}

		const range = {
			commonAncestorContainer: textNode,
			collapsed: false,
			getBoundingClientRect() {
				return {
					top: 12,
					right: 34
				};
			}
		};

		const view = new IframeView({ index: 0 }, {
			layout: {
				name: "reflowable"
			}
		});
		const emitted = [];
		let callbackCount = 0;

		view.document = testDocument;
		view.element = host;
		view.layout = { name: "reflowable" };
		view.settings.axis = "vertical";
		view.contents = {
			range() {
				return range;
			}
		};
		view.emit = (type, rangeValue, data) => {
			emitted.push({ type, rangeValue, data });
		};

		view.mark(cfiRange, { note: "bookmark" }, () => {
			callbackCount += 1;
		}, "reader-mark", {
			color: "red"
		});

		const mark = host.querySelector("a");
		const EventConstructor = hasBrowserDocument ? Event : TestEvent;
		mark.dispatchEvent(new EventConstructor("touchstart"));
		mark.dispatchEvent(new EventConstructor("click"));

		assert.equal(mark.getAttribute("ref"), "reader-mark");
		assert.equal(mark.style.color, "red");
		assert.equal(mark.dataset.note, "bookmark");
		assert.equal(callbackCount, 1);
		assert.equal(emitted.length, 1);
		assert.equal(emitted[0].rangeValue, cfiRange);

		if (!hasBrowserDocument) {
			global.document = previousDocument;
			global.Event = previousEvent;
		}
	});
});
