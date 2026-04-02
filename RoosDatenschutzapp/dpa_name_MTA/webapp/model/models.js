sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/ui/Device"
], 
function (JSONModel, Device) {
    "use strict";

    return {
        /**
         * Provides runtime info for the device the UI5 app is running on as JSONModel
         */
        createDeviceModel() {
            var oModel = new JSONModel(Device);
            oModel.setDefaultBindingMode("OneWay");
            return oModel;
        },

        createGenericModel(){
            let oModel = new JSONModel();
            this._addHelperFunctionsToModel(oModel);
            return oModel;
        },

        createDefaultUimodel(){
            let oModel = new JSONModel({ 
                "ConsentListTable":{
                    "busy":false,
                    "loadError":false,
                    "reloadPossible": true,
                },
                "DisplayPDF":{
                    "busy":true,
                    "statusChangeEnabled":true,
                    "showManualDownloadButton": false,
                    "showMobileMessageStrip" : false,
                    "showTryManualDownloadMessageStrip": false,
                    "showPopupActuallyBlockedMessageStrip": false,
                    "showManualDownloadButton": false,
                    "multipleStatusChange": false,
                    "uiReflectsMultipleStatusChange": false,
                    "delay": 0,
                    "statusChangeAllowedByValidity":true,
                    "statusChangeAllowedOpenChangable":false,
                    "statusChangeAllowedIsRelevant":true,
                    "statusChangeAllowedDifferentStatusAvailable":false,
                    "textMessageStripNotChangeableReason":"",
                }
            });
            return oModel;
        },

        createDefaultGlobalInformationModel(){
            let oModel = new JSONModel({ 
                acceptStateColor: "DarkGreen",
                acceptStateColorBasic: "#006400",
                rejectStateColor: "red",
                rejectStateColorBasic: "red",
                neutralStateColor: "GoldenRod",
                neutralStateColorBasic: "#DAA520",
                emptyStateColor: "grey",
                emptyStateColorBasic: "grey",
                invalidStateColor: "silver",
                invalidStateColorBasic: "#C0C0C0",
                notRelevantAnymoreStateColor : "grey",
                notRelevantAnymoreStateColorBasic : "grey",
                acceptStates: ["Z"],
                rejectStates: ["A"],
                neutralStates: ["O"],
                notRelevantAnymoreStates: ["N"],
                emptyStates: [""],
                otherStates: [],
                refreshNeeded: true,
                //validStates: [].concat(acceptStates,rejectStates,neutralStates,otherStates),
            });
            return oModel;
        },

        _addHelperFunctionsToModel(oModel){
            oModel.getLength = () =>{
                return oModel.oData.length;
            };

        },

    };

});