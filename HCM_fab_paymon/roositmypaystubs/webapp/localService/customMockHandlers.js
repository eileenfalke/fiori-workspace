sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
],
function (Controller, JSONModel){
    "use strict";

    
    return Controller.extend("roosit.mypaystubs.controller.customMockHandlers", {

        getCustomMockHandlersData(){
            let aMockHandlerData = [];
            let _oMockModel = new JSONModel({
                aOrderedA1Assignments: []
            });
            let oUriParameters = jQuery.sap.getUriParameters();
            let _bGlobalDebug = false || oUriParameters.get('debugMode') ;



            /*
            aMockHandlerData.push({
                method:"POST",                                  // methode von diesem handler
                regex:"ItExtDataDxa1Set(.*)",                   // regex auf das dieser handler reagiert. Regex wird angewendet auf den Teil der aufgerufenen URL ab dem Odata Service Namen
                clashingRegex:"ItExtDataDxa1Set",               // auto-generated handler die diesen regex enthalten werden auch entfernt. Zu nutzen wenn Überschneidung im regex ein Problem machen würde
                handlerFunction: function(){}                   // funktion, die der handler ausführt
            });*/
            
            /*
            *   $batch ODATA
            */
/*
            aMockHandlerData.push({
                internalName: "$batch pure",
                method:"POST", 
                regex:"(\\$batch.*)",
                clashingRegex:"\\$batch",
                handlerFunction: (oXhr, ...regexGroups) => {
                    const boundary = "batch_" + Math.random().toString(36).substring(2, 15);
                    const contentType = `multipart/mixed;boundary=${boundary}`;

                    let requestBody = "";
                    try {
                        // oXhr.requestBody might be a string or Blob. Attempt to read as string.
                        // If it's a Blob, we might need to use FileReader API, but for mock server, string is more likely.
                        requestBody = oXhr.requestBody;
                        if (typeof requestBody !== 'string') {
                            // If it's not a string, try to convert it. This might not always work.
                            // For simplicity, we'll assume it's stringifiable or already a string.
                            requestBody = String(requestBody);
                        }
                    } catch (e) {
                        console.error("Error accessing request body:", e);
                        oXhr.respond(400, { 'Content-Type': 'text/plain' }, 'Bad Request: Could not access request body');
                        return;
                    }

                    let parsedRequestBody = {};
                    try {
                        parsedRequestBody = JSON.parse(requestBody);
                    } catch (e) {
                        console.error("Failed to parse request body:", e);
                        oXhr.respond(400, { 'Content-Type': 'text/plain' }, 'Bad Request: Invalid JSON body');
                        return;
                    }

                    // Construct the response for the single POST operation within the batch
                    // This is a simplified response. In a real OData batch, you'd have more complex parsing
                    // and potentially multiple responses if the client sent multiple operations in the batch.
                    const responsePart = `
--${boundary}
Content-Type: application/http
Content-Transfer-Encoding: binary

HTTP/1.1 202 Accepted
Content-Type: application/json;charset=utf-8

{
    "d": [
        {
            "EmployeeNumber": "00001337",
            "SequenceNumber": 104,
            "PayrollPeriodStartDate": "\\/Date(1701388800000)\\/",
            "PayrollPeriodEndDate": "\\/Date(1703980800000)\\/",
            "PayrollPeriod": "202312",
            "PayrollYear": "2023",
            "PayrollType": "",
            "PayrollTypeText": "Reguläre Abrechnung",
            "OffcycleReasonText": "",
            "NetpayAmount": "4825.96",
            "GrosspayAmount": "9381.30",
            "DeductionAmount": "4555.34",
            "Currency": "EUR",
            "PayDate": "\\/Date(1703548800000)\\/",
            "BonusDate": null,
            "toPaystubDisplay": {
                "EmployeeNumber": "00001337",
                "SequenceNumber": 104,
                "ContentType": "application/pdf"
            },
            "toPaystubDownload": {
                "EmployeeNumber": "00001337",
                "SequenceNumber": 104,
                "ContentType": "application/pdf"
            }
        }
    ]
}
--${boundary}--
`;

                    oXhr.respond(202, { 'Content-Type': contentType }, responsePart);

                }
            });
*/

/*
            *   DOKUMENT LADEN bzw PaystubDisplaySet ODATA
            */

            aMockHandlerData.push({
                internalName:"GET PaystubDisplaySet",
                method:"GET", 
                regex:"(PaystubDisplaySet.*)",
                clashingRegex:"PaystubDisplaySet",
                handlerFunction: (oXhr, ...regexGroups)=>{

                    oXhr.respond(204, { "Content-Type": "application/pdf", "encoding": "base64" }, ``);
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
