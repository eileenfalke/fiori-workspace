sap.ui.define([
    //"sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageToast",
    "dpanspace/dpaname/util/CommHandler",
    "dpanspace/dpaname/util/CommonFunctions"
],
function (JSONModel, Fragment, Filter, FilterOperator, Sorter, DateFormat, MessageToast, CommHandler, CommonFunctions) {
    "use strict";

    return CommonFunctions.extend("dpanspace.dpaname.controller.ConsentList", {

        onInit () {
            
            const me = this;
            const meView = me.getView();
            const meComponent = me.getOwnerComponent();

            sap.ui.core.UIComponent.getRouterFor(this).getRoute("consentList").attachPatternMatched(this._onSwitchToList, this);


            me._updateTable();

            //me.addMessages([{type:"Success", message:"TEST test"}]);
        },

        
        async _updateTable(){
            const me = this;
            const meView = me.getView();
            const meComponent = me.getOwnerComponent();
            const appLanguage = sap.ui.getCore().getConfiguration().getLanguage();

            meView.byId("idTableConsentList").setBusy(true);

            const dataCallParams = {
                modelOwnerComponent: meComponent,
                language:  appLanguage
            };
            const {data:oData, statusCode: returnedStatus, sapMessage: returnedSapMessage} = await CommHandler.loadDocumentSet(dataCallParams);

            const goodToGo = CommHandler.checkStatusCodeAndReturnIfOk(me.getOwnerComponent(), {statusCode:returnedStatus, sapMessage: returnedSapMessage});

            if(goodToGo){

                if(oData && oData !== "Error"){
                    //behandle geladene Daten
                    const oModel = meView.getModel("userConsentForms");
                    oModel.setData(oData);

                    const oFilteredModel = meView.getModel("userConsentFormsFiltered");
                    oFilteredModel.setData(this._applyFilterOnDocuments(oData));
                    me._writeModelIntoTable(oFilteredModel);
                }
                else if (oData && oData ==="Error"){
                    //behandle Fehler
                    me._handleTableLoadError();
                }
                else {
                    //behandle unerwartete Antwort
                    me._handleTableLoadError();
                }
            }
            meView.byId("idTableConsentList").setBusy(false);

        },


        _applyFilterOnDocuments(oData){
            let oFilteredData = oData;

            //apply filter

            return oFilteredData;

        },

        async _onRefreshPressed(){
            const i18nTexts = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            const refreshButton = this.getView().byId("idButtonRefresh");
            const oUiModel = this.getOwnerComponent().getModel("uiModel");
            refreshButton.setBusy(true);
            await this._updateTable();
            refreshButton.setBusy(false);
            MessageToast.show(i18nTexts.getText("ConsentList.controller.RefreshSuccessfull"));
            oUiModel.setProperty("/ConsentListTable/reloadPossible",false);
            setTimeout(()=>{
                oUiModel.setProperty("/ConsentListTable/reloadPossible",true);
            }, 5000);
        },


        /*
        *
        *
        */
        /*_loadDocumentSet(){
            const oPromise = new Promise((resolve,reject)=>{
                this.getOwnerComponent().getModel("RemoteService").read('/DocumentSet', {
                    success: (oData,response)=>{
                        console.log(oData);
                        console.log(response);
                        resolve(oData);
                    },
                    error: (oError)=>{
                        console.log("Error in _loadDocumentSet");
                        console.log(oError);
                        resolve("Error");
                    }
                });
            });

            let {results: result} = await oPromise;
            return result;
        },*/

        onPressTableItem(oEvent){
            const oEventData = oEvent.getSource().getBindingContext();
            let oModelSelectedConsentForm = this.getOwnerComponent().getModel("selectedConsentForm");

            oModelSelectedConsentForm.setData(oEventData.getProperty(""));

            sap.ui.core.UIComponent.getRouterFor(this).navTo("displayPDF", {
				DocumentId: oEventData.getProperty("docId")
			});
        },

        _writeModelIntoTable(oGivenModel){
            let oTable = this.byId("idTableConsentList");
            oTable.setModel(oGivenModel);
            oTable.bindAggregation("items", {
				path: "/",
				template: this.byId("idColumnListItem")
			});
        },

        _handleTableLoadError(){
            const me = this;
            const meView = me.getView();

            meView.getModel("uiModel").setProperty("/ConsentListTable/loadError",true);
        },

        _onSwitchToList(oEvent){
            const me = this;
            const meView = me.getView();
            const bRefreshNeeded = meView.getModel("globalInformation").getProperty("/refreshNeeded")

            if(bRefreshNeeded){
                me._onRefreshPressed();
                meView.getModel("globalInformation").setProperty("/refreshNeeded", false)
            }
        }


    });
});
