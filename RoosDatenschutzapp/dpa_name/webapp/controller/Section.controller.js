sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageToast"
],
function (Controller, JSONModel, Fragment, Filter, FilterOperator, DateFormat, MessageToast) {
    "use strict";

    return Controller.extend("dpanspace.dpaname.controller.Section", {
        onInit () {
            
            const me = this;
            const meView = me.getView();
            //const meComponent = me.getOwnerComponent();
            //const meContext = meComponent.getContext();

            meView.setModel(new JSONModel(), "userConsentForms");

            this.oDataModel = this.getOwnerComponent().getModel();
            this.oDataModel.read('/DocumentSet', {
				success: function(data){meView.getModel("userConsentForms").setData(data);},
				error: function(data){console.warn("Error on read /DocumentSet")}
			});

        },

    });
});
