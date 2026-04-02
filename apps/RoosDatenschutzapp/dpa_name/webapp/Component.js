/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define([
        "sap/ui/core/UIComponent",
        "sap/ui/Device",
        "dpanspace/dpaname/model/models",
        "sap/ui/model/json/JSONModel",
    ],
    function (UIComponent, Device, models, JSONModel) {
        "use strict";

        return UIComponent.extend("dpanspace.dpaname.Component", {
            metadata: {
                manifest: "json"
            },

            /**
             * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
             * @public
             * @override
             */
            init: function () {
                // call the base component's init function
                UIComponent.prototype.init.apply(this, arguments);

                // enable routing
                this.getRouter().initialize();

                // set the device model
                this.setModel(models.createDeviceModel(), "device");

                this.setModel(models.createGenericModel(), "userConsentForms"); //alle Dokumente
                this.setModel(models.createGenericModel(), "userConsentFormsFiltered"); //nur die Dokumente passend zur lokalen Filterung
                this.setModel(models.createGenericModel(), "selectedConsentForm"); //das zuletzt ausgewählte Dokument

                this.setModel(models.createDefaultUimodel(), "uiModel"); // UI Model, zur Bedienung der Oberfläche

                this.setModel(models.createDefaultGlobalInformationModel(), "globalInformation") // Model um View-übergreifende Infos zu speichern

                this.setModel(models.createGenericModel(), "message");
            },

        });
    }
);