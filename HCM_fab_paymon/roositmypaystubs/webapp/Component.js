/*
 * Copyright (C) 2009-2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"roosit/mypaystubs/model/models",
	"roosit/mypaystubs/controller/ErrorHandler",
	"sap/ui/model/odata/v2/ODataModel",
], function(UIComponent, Device, models, ErrorHandler, ODataModel) {
    "use strict";    

	return UIComponent.extend("roosit.mypaystubs.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * In this function, the FLP and device models are set and the router is initialized.
		 * @public
		 * @override
		 */
		init: function () {
			var bMock = new URLSearchParams(window.location.search).has("mock");

			if (bMock) {
				sap.ui.require(["roosit/mypaystubs/localService/mockserver"], function (mockserver) {
					mockserver.init();
					// call the base component's init function after mock server is initialized
					// it has to be called after mockserver.init, as it establishes the oData Service. The mockserver has to
					// init before to intercept and reroute the oData Service
					// also call it here, as sap.ui.require is a slow async function
					this._initializeComponent();
				}.bind(this));
			} else {
				this._initializeComponent();
			}
		},

		_initializeComponent: function () {
			// Create and set OData Model
			// create main OData model here instead of in manifest
			// else SAPUI5 will already establish OData to the service in manifest, before mockserver can intercept
			var oModel = new ODataModel(
				this.getMetadata().getManifestEntry("sap.app").dataSources.HCMFAB_MYPAYSTUBS_SRV.uri,
				{
					"useBatch": true,
                    "disableHeadRequestForToken": true,
                    "metadataUrlParams": {
                        "sap-documentation": "heading"
                    }
				}
			);
			this.setModel(oModel);
			
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// initialize the error handler with the component
			this._oErrorHandler = new ErrorHandler(this);

			// set the device model
			this.setModel(models.createDeviceModel(), "device");

			// create the views based on the url/hash
			this.getRouter().initialize();
		},

		/**
		 * The component is destroyed by UI5 automatically.
		 * In this method, the ErrorHandler is destroyed.
		 * @public
		 * @override
		 */
		destroy: function() {
			this._oErrorHandler.destroy();
			// call the base component's destroy function
			UIComponent.prototype.destroy.apply(this, arguments);
		},

		/**
		 * This method can be called to determine whether the sapUiSizeCompact or sapUiSizeCozy
		 * design mode class should be set, which influences the size appearance of some controls.
		 * @public
		 * @return {string} css class, either 'sapUiSizeCompact' or 'sapUiSizeCozy' - or an empty string if no css class should be set
		 */
		getContentDensityClass: function() {
			if (this._sContentDensityClass === undefined) {
				// check whether FLP has already set the content density class; do nothing in this case
				if (jQuery(document.body).hasClass("sapUiSizeCozy") || jQuery(document.body).hasClass("sapUiSizeCompact")) {
					this._sContentDensityClass = "";
				} else if (!Device.support.touch) { // apply "compact" mode if touch is not supported
					this._sContentDensityClass = "sapUiSizeCompact";
				} else {
					// "cozy" in case of touch support; default for most sap.m controls, but needed for desktop-first controls like sap.ui.table.Table
					this._sContentDensityClass = "sapUiSizeCozy";
				}
			}
			return this._sContentDensityClass;
		}
	});

});