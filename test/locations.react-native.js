import assert from "assert";
import Locations from "../src/locations";
import * as core from "../src/utils/core";

describe("Locations react-native regressions", function () {
	it("keeps one location for image-only sections", function () {
		const doc = core.parse(`
			<html xmlns="http://www.w3.org/1999/xhtml">
				<body>
					<section>
						<img src="cover.jpg" alt="Cover" />
					</section>
				</body>
			</html>
		`, "application/xhtml+xml");
		const contents = doc.documentElement;
		const locations = new Locations();
		const result = locations.parse(contents, "/6/2[cover]", 100);

		assert.equal(result.length, 1);
	});
});
