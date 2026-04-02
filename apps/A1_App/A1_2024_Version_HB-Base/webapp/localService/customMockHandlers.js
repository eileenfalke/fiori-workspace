sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
],
function (Controller, JSONModel){
    "use strict";

    
    return Controller.extend("z_a1antrag_roos_it.controller.customMockHandlers", {

        getCustomMockHandlersData(){
            let aMockHandlerData = [];
            let _oMockModel = new JSONModel({
                aOrderedA1Assignments: []
            });
            let oUriParameters = jQuery.sap.getUriParameters();
            let _bGlobalDebug = false || JSON.parse(oUriParameters.get('debugMode')) ;
            let _bPostError = false || JSON.parse(oUriParameters.get('postError')) ;



            /*
            aMockHandlerData.push({
                method:"POST",                                  // methode von diesem handler
                regex:"ItExtDataDxa1Set(.*)",                   // regex auf das dieser handler reagiert. Regex wird angewendet auf den Teil der aufgerufenen URL ab dem Odata Service Namen
                clashingRegex:"ItExtDataDxa1Set",               // auto-generated handler die diesen regex enthalten werden auch entfernt. Zu nutzen wenn Überschneidung im regex ein Problem machen würde
                handlerFunction: function(){}                   // funktion, die der handler ausführt
            });*/
            
            /*
            *   EINZELANTRAG BZW ItExtDataDxa1Set ODATA
            */

            aMockHandlerData.push({
                internalName: "ItExtDataDxa1Set pure",
                method:"POST", 
                regex:"(ItExtDataDxa1Set$)",
                clashingRegex:"ItExtDataDxa1Set",
                handlerFunction: (oXhr, ...regexGroups)=>{
                    if(_bPostError){
                        oXhr.respondJSON(400, {}, {
                                "error": {
                                    "code": "/IWBEP/CM_MGW_RT/022",
                                    "message": {
                                        "lang": "de",
                                        "value": "Es ist ein Fehler aufgetreten. Message ID: HRPAYDESV Message Number: 100."
                                    },
                                    "innererror": {
                                        "application": {
                                            "component_id": "PA",
                                            "service_namespace": "/SAP/",
                                            "service_id": "ZGW_AUSLANDS_BESCHEINIGUNG_SRV",
                                            "service_version": "0001"
                                        },
                                        "transactionid": "04A78A10DB5F4A1DA56DBB69FAF372CB",
                                        "timestamp": "",
                                        "Error_Resolution": {
                                            "SAP_Transaction": "",
                                            "SAP_Note": "See SAP Note 1797736 for error analysis (https://service.sap.com/sap/support/notes/1797736)"
                                        },
                                        "errordetails": [
                                            {
                                                "code": "/IWBEP/CX_MGW_BUSI_EXCEPTION",
                                                "message": "Es ist ein Fehler aufgetreten. Message ID: HRPAYDESV Message Number: 100",
                                                "propertyref": "",
                                                "severity": "error",
                                                "target": ""
                                            }
                                        ]
                                    }
                                }
                        });
                    }
                    else
                    {
                        oXhr.respondJSON(201, {}, {
                            d: {
                                status: "ok"
                            }
                        });
                    }
                }
            });

            aMockHandlerData.push({
                internalName:"POST ItExtDataDxa1Set with params",
                method:"POST", 
                regex:"(ItExtDataDxa1Set\\(.*\\))",
                clashingRegex:"ItExtDataDxa1Set",
                handlerFunction: (oXhr, ...regexGroups)=>{

                    if(Math.random()){
                        oXhr.respondJSON(204, {}, {
                            d: {
                                status: "ok",
                            }
                        });
                    }
                }
            });

            /*
            *   DAUERANTRAG bzw DauerantragSet ODATA
            */

            aMockHandlerData.push({
                internalName: "DauerantragSet pure",
                method:"POST", 
                regex:"(DauerantragSet$)",
                clashingRegex:"DauerantragSet",
                handlerFunction: (oXhr, ...regexGroups)=>{
                    if(Math.random()){
                        oXhr.respondJSON(201, {}, {
                            d: {
                                status: "ok",
                            }
                        });
                    }
                }
            });

            aMockHandlerData.push({
                internalName:"POST DauerantragSet with params",
                method:"POST", 
                regex:"(DauerantragSet\\(.*\\))",
                clashingRegex:"DauerantragSet",
                handlerFunction: (oXhr, ...regexGroups)=>{

                    if(Math.random()){
                        oXhr.respondJSON(204, {}, {
                            d: {
                                status: "ok",
                            }
                        });
                    }
                }
            });



            if(_bGlobalDebug){
                aMockHandlerData.forEach(oData => {
                    let oldHandlerFunction = function(){return oData.handlerFunction}();
                    oData.handlerFunction = (...params)=>{
                        console.log("[MockServer] "+oData.method+" "+oData.internalName);
                        console.log("[MockServer] Print call:", params[0]?.url);
                        console.log(...params);
                        oldHandlerFunction(...params);
                    };
                });
            }

            return aMockHandlerData;
        }
    })

});