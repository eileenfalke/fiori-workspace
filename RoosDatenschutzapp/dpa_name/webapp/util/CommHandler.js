sap.ui.define([
    //"sap/ui/base/Object",
    //"sap/ui/core"
    //"sap/ui/core/mvc/Controller",
],
function (){
    "use strict";

    //return Object.extend("dpanspace.dpaname.util.CommHandler",{
    return {
        /*
        *   Macht einen method-Aufruf an einen Service serviceName mit den Parametern setParams. In setParams.model muss sich das gemeinte Model befinden.
        *   Beispiel: read, '/DocumentSet', this.getOwnerComponent().getModel()
        *   return {Promise}   
        */
        _execute(method, serviceName, odataContent, setParams){
            if(setParams && !setParams.model){
                console.log(`Aufruf ${method} an ${serviceName} fehlt model in params ${setParams}`);
            }
            const oPromise = new Promise( (resolve, reject)=>{
                const oModel = setParams.model;
                const params =  {
                    filters: setParams.filters,
                    sorters: setParams.sorters,
                    merge: setParams.merge,
                    urlParameters: setParams.urlParameters,
                    //method: setParams.method,
                    success: (oData, oResponse)=>{
                        let oSapMessage = undefined;
                        if(oResponse.headers['sap-message']){
                            oSapMessage = oResponse.headers['sap-message'];
                        }

                        let returnData = oData ? oData.results : undefined; 
                        resolve({data:returnData, statusCode:oResponse.statusCode, sapMessage: oSapMessage});
                    },
                    error: (error)=>{
                        console.warn(error);
                        reject({data:error, statusCode:"Error", oSapMessage:undefined});
                    }
                };
                if(odataContent){
                    oModel[method](encodeURI(serviceName), odataContent, params);
                }
                else{
                    oModel[method](encodeURI(serviceName),params);
                }
            });
            return oPromise;
        },

        loadDocumentSet({modelOwnerComponent,language}){
            return this._execute(
                "read",
                '/DocumentSet',
                null,
                {
                    method:"read",
                    model: modelOwnerComponent.getModel("RemoteService"),
                    urlParameters: {
                        "xlanguage": language,
                    }
                });
        },

        //params = {statusCode:returnedStatus, sapMessage: returnedSapMessage}
        checkStatusCodeAndReturnIfOk(thatOwnerComponent, params){
            return true;
        },

        saveDocumentSet({modelOwnerComponent, documentId, newStatus}){
            this._execute(
                "update",
                `/DocumentSet('${documentId}')`,
                {
                    status:newStatus
                },
                {
                    model: modelOwnerComponent.getModel("RemoteService"),
                }
            )
        },
    
    };
});