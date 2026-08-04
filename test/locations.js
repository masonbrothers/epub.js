import assert from 'assert';
import Locations from '../src/locations';
import * as core from '../src/utils/core';

describe('Locations', function() {

	describe('#parse', function() {
		var chapterModule = require('./fixtures/locations.xhtml');
		var chapter = chapterModule.default || chapterModule;

		it('parse locations from a document', function() {			
			var doc = core.parse(chapter, "application/xhtml+xml");
			var contents = doc.documentElement;
			var locations = new Locations();
			var result = locations.parse(contents, "/6/4[chap01ref]", 100);
			assert.equal(result.length, 15);

		});

		it('parse locations from xmldom', function() {
			var doc = core.parse(chapter, "application/xhtml+xml", true);
			var contents = doc.documentElement;

			var locations = new Locations();
			var result = locations.parse(contents, "/6/4[chap01ref]", 100);
			assert.equal(result.length, 15);

		});

		it('keeps one location for image-only sections', function() {
			var doc = core.parse(`
				<html xmlns="http://www.w3.org/1999/xhtml">
					<body>
						<section>
							<img src="cover.jpg" alt="Cover" />
						</section>
					</body>
				</html>
			`, "application/xhtml+xml");
			var contents = doc.documentElement;

			var locations = new Locations();
			var result = locations.parse(contents, "/6/2[cover]", 100);
			assert.equal(result.length, 1);
		});

	});

});
