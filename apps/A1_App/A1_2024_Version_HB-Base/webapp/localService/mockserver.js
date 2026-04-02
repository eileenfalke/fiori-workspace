sap.ui.define([
    'sap/ui/core/util/MockServer',
    'z_a1antrag_roos_it/localService/customMockHandlers'
], function(MockServer, customMockHandlers) {
    'use strict';
    var oMockServer,
        _sAppModulePath = 'z_a1antrag_roos_it/',
        _sJsonFilesModulePath = _sAppModulePath + 'localService/data',
        _mainService = 'ZGW_RIT_A1_APP_SRV',
        oCustomMockHandlers;

    return {
        /**
         * Initializes the mock server.
         * You can configure the delay with the URL parameter "serverDelay".
         * The local mock data in this folder is returned instead of the real data for testing.
         * @public
         */

        init: function() {
            console.warn("Initiating sap.ui.core.util.MockServer")
            let oUriParameters = jQuery.sap.getUriParameters(),
                sJsonFilesUrl = jQuery.sap.getModulePath(_sJsonFilesModulePath),
                sManifestUrl = jQuery.sap.getModulePath(_sAppModulePath + 'manifest', '.json'),
                sEntity = '',
                sErrorParam = oUriParameters.get('errorType'),
                iErrorCode = sErrorParam === 'badRequest' ? 400 : 500,
                oManifest = jQuery.sap.syncGetJSON(sManifestUrl).data,
                oDataSource = oManifest['sap.app'].dataSources,
                oMainDataSource = oDataSource[_mainService],
                sMetadataUrl = jQuery.sap.getModulePath(
                    _sAppModulePath + oMainDataSource.settings.localUri.replace('.xml', ''),
                    '.xml'
                ),
                // ensure there is a trailing slash
                sMockServerUrl = /.*\/$/.test(oMainDataSource.uri) ? oMainDataSource.uri : oMainDataSource.uri + '/',
                aAnnotations = oMainDataSource.settings.annotations,
                iServerDelay = oUriParameters.get('serverDelay') || 1000;

            oMockServer = new MockServer({
                rootUri: sMockServerUrl
            });

            oCustomMockHandlers = new customMockHandlers();

            // configure mock server with a delay of 1s
            MockServer.config({
                autoRespond: true,
                autoRespondAfter: iServerDelay
            });
            console.warn("Server Delay:",iServerDelay);

            // load local mock data
            oMockServer.simulate(sMetadataUrl, {
                sMockdataBaseUrl: sJsonFilesUrl,
                bGenerateMissingMockData: true
            });

            // Get current request handlers and add custom POST
            let aRequests = oMockServer.getRequests();
            let aCustomRequests = [];


            let aMockHandlersData = oCustomMockHandlers.getCustomMockHandlersData();

            // The mockserver creates POST handlers, but those seem to be invalid and throw an error. 
            // Making an additional custom one also throws an error, as the auto-generated one tries to react to the message too. 
            // So remove the conflicting auto-generated one before adding the custom one
            aMockHandlersData.forEach(mockHandlerDataElement => {
                let regexToCheck = mockHandlerDataElement.clashingRegex ? mockHandlerDataElement.clashingRegex : mockHandlerDataElement.regex;

                aRequests = aRequests.filter(req => !(req.method === mockHandlerDataElement.method && req.path.toString().includes(regexToCheck)));
                aCustomRequests.push({
                    method: mockHandlerDataElement.method,
                    path: new RegExp(mockHandlerDataElement.regex),
                    response: mockHandlerDataElement.handlerFunction
                });
            });



            // re-apply updated request handlers
            oMockServer.setRequests(aRequests.concat(aCustomRequests));

            let fnResponse = function(iErrCode, sMessage, aRequest) {
                    aRequest.response = function(oXhr) {
                        oXhr.respond(
                            iErrCode,
                            {
                                'Content-Type': 'text/plain;charset=utf-8'
                            },
                            sMessage
                        );
                    };
                };

            // handling the metadata error test
            if (oUriParameters.get('metadataError')) {
                aRequests.forEach(function(aEntry) {
                    if (aEntry.path.toString().indexOf('$metadata') > -1) {
                        fnResponse(500, 'metadata Error', aEntry);
                    }
                });
            }

            // Handling request errors
            if (sErrorParam) {
                aRequests.forEach(function(aEntry) {
                    if (aEntry.path.toString().indexOf(sEntity) > -1) {
                        fnResponse(iErrorCode, sErrorParam, aEntry);
                    }
                });
            }
            oMockServer.start();
            

            jQuery.sap.log.info('Running the app with mock data');
        },

        /**
         * @public returns the mockserver of the app, should be used in integration tests
         * @returns {sap.ui.core.util.MockServer}
         */
        getMockServer: function() {
            return oMockServer;
        }
    };
});
