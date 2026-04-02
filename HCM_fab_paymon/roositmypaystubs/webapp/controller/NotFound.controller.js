/*
 * Copyright (C) 2009-2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
sap.ui.define([
	"roosit.mypaystubs/controller/BaseController"
], function(BaseController) {
	"use strict";

	return BaseController.extend("roosit.mypaystubs.controller.NotFound", {

		/**
		 * Navigates to the paystubs when the link is pressed
		 * @public
		 */
		onLinkPressed: function() {
			this.getRouter().navTo("paystubsList");
		}
	});
});