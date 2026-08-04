import assert from "assert";
import Navigation from "../src/navigation";

if (typeof DOMParser === "undefined") {
	global.DOMParser = require("@xmldom/xmldom").DOMParser;
}

describe("Navigation", function () {
	it("resolves toc hrefs relative to the nav document directory", function () {
		const xml = new DOMParser().parseFromString(`
			<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
				<body>
					<nav epub:type="toc">
						<ol>
							<li>
								<a href="../Text/chapter1.xhtml">Chapter 1</a>
							</li>
							<li>
								<a href="../Text/sections/chapter2.xhtml#frag">Chapter 2</a>
							</li>
						</ol>
					</nav>
				</body>
			</html>
		`, "application/xhtml+xml");

		const navigation = new Navigation(xml, "/OPS/nav/toc.xhtml");

		assert.equal(navigation.toc[0].href, "/OPS/Text/chapter1.xhtml");
		assert.equal(navigation.toc[1].href, "/OPS/Text/sections/chapter2.xhtml#frag");
		assert.equal(navigation.get("/OPS/Text/chapter1.xhtml").label, "Chapter 1");
		assert.equal(navigation.get("/OPS/Text/sections/chapter2.xhtml#frag").label, "Chapter 2");
	});

	it("resolves nav items by fragment id without retaining the leading hash", function () {
		const xml = new DOMParser().parseFromString(`
			<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
				<body>
					<nav epub:type="toc">
						<ol>
							<li id="chapter-1">
								<a href="chapter1.xhtml">Chapter 1</a>
							</li>
						</ol>
					</nav>
				</body>
			</html>
		`, "application/xhtml+xml");

		const navigation = new Navigation(xml, "/OPS/nav/toc.xhtml");

		assert.equal(navigation.get("#chapter-1").href, "/OPS/nav/chapter1.xhtml");
	});
});
