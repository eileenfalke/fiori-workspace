sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"./model/models",
    "sap/ui/model/odata/v2/ODataModel",
], function (UIComponent, Device, models, ODataModel) {
        "use strict";

        return UIComponent.extend("z_a1antrag_roos_it.Component", {
            metadata: {
                manifest: "json"
            },

            init: function () {
                var bMock = new URLSearchParams(window.location.search).has("mock");

                if (bMock) {
                    sap.ui.require(["z_a1antrag_roos_it/localService/mockserver"], function (mockserver) {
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
					this.getMetadata().getManifestEntry("sap.app").dataSources.ZGW_RIT_A1_APP_SRV.uri,
                    {
						"defaultOperationMode": "Server",
                        "defaultBindingMode": "OneTime",
                        "defaultCountMode": "Request",
                        "useBatch": false
                    }
                );
                this.setModel(oModel);
				
				// call the base component's init function
				UIComponent.prototype.init.apply(this, arguments);
	
				// set the device model
				this.setModel(models.createDeviceModel(), "device");
            }
        });
    }
);