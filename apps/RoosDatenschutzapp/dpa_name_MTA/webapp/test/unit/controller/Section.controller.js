/*global QUnit*/

sap.ui.define([
	"dpa_nspace/dpa_name/controller/Section.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Section Controller");

	QUnit.test("I should test the Section controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
