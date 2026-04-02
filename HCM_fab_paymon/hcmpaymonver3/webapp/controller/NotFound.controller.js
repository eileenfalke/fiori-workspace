/*
 * Copyright (C) 2009-2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
sap.ui.define([
	"hcmpaymonver3/controller/BaseController"
], function(BaseController) {
	"use strict";

	return BaseController.extend("hcmpaymonver3.controller.NotFound", {

		/**
		 * Navigates to the paystubs when the link is pressed
		 * @public
		 */
		onLinkPressed: function() {
			this.getRouter().navTo("paystubsList");
		}
	});
});