/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"dpa_nspace/dpa_name/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
