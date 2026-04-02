/*
 * Copyright (C) 2009-2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
/*global location*/
sap.ui.define([
    //"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"sap/ui/core/HTML",
	"sap/ui/Device",
	"sap/m/Button",
	"sap/m/MessageBox",
	"sap/ui/core/BusyIndicator",
    "dpanspace/dpaname/util/CommonFunctions"
], function ( JSONModel, History, HTML, Device, Button, MessageBox, BusyIndicator, CommonFunctions) {
	"use strict";

	return CommonFunctions.extend("dpanspace.dpaname.controller.DisplayPDF", {

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */

		/**
		 * Called when the paystubs controller is instantiated.
		 * @public
		 */
		onInit: function () {
			this._bUsePDFViewerControl = true;

			this._oDetailPage = this.getView().byId("idDisplayPDFPage");
			this._sSourceURL = null;


			const uiModel = this.getOwnerComponent().getModel("uiModel");


            sap.ui.core.UIComponent.getRouterFor(this).getRoute("displayPDF").attachPatternMatched(this._onPDFMatched, this);



			//when the pdfviewer isnt working, it usually cant find its iFrame. This is noticed in the internal onAfterRendering method
			//here onAfterRendering is extended to test if the iFrame was found. If not, call a custom fallback function, which is set in onPdfMatched
			var oPdf = this.getView().byId("idPdfViewer");
			oPdf._iFrameWorking = true;
			oPdf._checkIFrame = function(){
				try {
					
					oPdf._getIframeDOMElement();
					oPdf._iFrameWorking = true;

				} catch (error) {
					if(oPdf.getSource())
					{
						console.log();
						oPdf._iFrameWorking = false;
					}

				}
			}
			oPdf._onAfterRendering = function(){
				return oPdf.onAfterRendering;
			}();
			oPdf.onAfterRendering = function (){
				oPdf._onAfterRendering();
				oPdf._checkIFrame();
				if(!oPdf._iFrameWorking){
					if(oPdf._fallbackPdfDisplay){
						oPdf._fallbackPdfDisplay();
					}
				}
				else{
					uiModel.setProperty("/DisplayPDF/busy", false);
				}
			};

			//set visibility of MobileMessageStrip depending on the device
			let oDeviceModel = this.getOwnerComponent().getModel("device");
			if(oDeviceModel.getProperty("/system/phone") || oDeviceModel.getProperty("/system/tablet"))
			{
				uiModel.setProperty("/DisplayPDF/showMobileMessageStrip", true);
			}

			
			//check if we started on this page. In this case we have no selectedConsentForm, no data in the model, identified by not having the attribute docId
			const oModelSelectedConsentForm = this.getOwnerComponent().getModel("selectedConsentForm");
			if(oModelSelectedConsentForm.getObject("/docId")==undefined){
				this.switchToConsentListWithRefresh(0);
			}

            //console.log("Ende DisplayPDF init");
		},

		/* =========================================================== */
		/* event handlers                                              */
		/* =========================================================== */
		/**
		 * Event handler  for navigating back.
		 * It there is a history entry or an previous app-to-app navigation we go one step back in the browser history
		 * If not, it will replace the current entry of the browser history with the worklist route.
		 * @public
		 */
		onNavBack: function () {
			var sPreviousHash = History.getInstance().getPreviousHash(),
				oCrossAppNavigator = sap.ushell && sap.ushell.Container && sap.ushell.Container.getService("CrossApplicationNavigation");

			// remove all content from the detail page
			//this._oDetailPage.destroyContent();

			// If the app wasnt started in a FLP, oCrossAppNavigator wont exist. So check for its existance before calling any of its attributes.
			if (sPreviousHash !== undefined || ( oCrossAppNavigator && !oCrossAppNavigator.isInitialNavigation() ) ) {
				// The history contains a previous entry

				if (oCrossAppNavigator) {
					oCrossAppNavigator.historyBack(1);
				} else {
					window.history.go(-1);
				}

			} else {
                sap.ui.core.UIComponent.getRouterFor(this).navTo("consentList", {}, true);
			}
		},

		onExit: function () {
			//sap.ui.getCore().getEventBus().unsubscribe("hcmpaymonver3", "PDFLoaded", this.onPDFLoaded);
		},

		onPDFLoaded: function () {
			this.getOwnerComponent().getModel("uiModel").setProperty("/DisplayPDF/busy", false);
		},

		onOpenInNewWindowPressed: function () {
			const pdfViewer =	this.getView().byId("idPdfViewer");
			sap.m.URLHelper.redirect(pdfViewer.getSource(), true);
		},

		async onPressStateChange(){
			const me = this;
            const meView = me.getView();
            const meComponent = me.getOwnerComponent();
			const oSelectedDocumentModel = this.getOwnerComponent().getModel("selectedConsentForm");
			//console.log(oSelectedDocumentModel);
			meView.byId("idChangeStatusButton").setBusy(true);

			const dataCallParams = {
                modelOwnerComponent: meComponent,
                documentId: oSelectedDocumentModel.getProperty("/docId"),
				newStatus: "Z"
            };

            await CommHandler.saveDocumentSet(dataCallParams);
			meView.byId("idChangeStatusButton").setBusy(false);
		},

		


		switchToConsentList(){
			sap.ui.core.UIComponent.getRouterFor(this).navTo("consentList");
		},

		async switchToConsentListWithRefresh(iDelayInMilliseconds){
			this.getOwnerComponent().getModel("globalInformation").setProperty("/refreshNeeded", true);
			await this.delayApp(iDelayInMilliseconds);
			this.switchToConsentList();
		},

		/* =========================================================== */
		/* internal methods                                            */
		/* =========================================================== */


		
		/**
		 * @function
		 * @param {sap.ui.base.Event} oEvent pattern match event in route 'object'
		 * @private
		 */
		_onPDFMatched: function (oEvent) {
			const oView = this.getView();
			let DocumentID = oEvent.getParameter("arguments").DocumentId;
			const oSelectedDocumentModel = this.getOwnerComponent().getModel("selectedConsentForm");

			if(!!oSelectedDocumentModel.getObject("/docId")){ // if /docId doesnt equal to undefined
				this.setUiModuleBasedOnSelectedDocument();
	
				const oUiModel = oView.getModel("uiModel");
				
				let pdfViewer =	oView.byId("idPdfViewer");
	
				//select source based on URL
				//if URL is set, then use that one. If not, ask a Service from the RemoteService about it
				let sEffectiveDocumentURL = false? 
											oSelectedDocumentModel.getProperty("/url") : 
											oView.getModel("RemoteService").sServiceUrl + "/" + "DocumentFileSet('"+ oSelectedDocumentModel.getProperty("/docId")+"')"+ "/$value";
	
				/*[["Content-Type", "application/pdf"], ["Content-Disposition", "inline; filename=Test"]].forEach(pairHeaderValue => {
					xhr.setRequestHeader(pairHeaderValue[0], pairHeaderValue[1]);
				});*/
	
				//oView.getModel("RemoteService").setHeaders({"Content-Type":"application/pdf", "Content-Disposition":"inline"}); // doesnt work for pdf call, but corrupts the update call, causing it to fail when the app receives its answer
	
				//check if pdfviewer already has the new source set. Because then it is still active with the same document
				if(! (pdfViewer.getSource() == sEffectiveDocumentURL) ){
					oUiModel.setProperty("/DisplayPDF/showTryManualDownloadMessageStrip", false);
					oUiModel.setProperty("/DisplayPDF/showManualDownloadButton", false);	
				}
				pdfViewer.setSource(sEffectiveDocumentURL);
	
				pdfViewer._fallbackPdfDisplay = function(){
					// pdf viewer iframe doesnt work, but usually its download button still works 
	
					//indicate that there is an option for manual download
					oUiModel.setProperty("/DisplayPDF/showTryManualDownloadMessageStrip", true);
	
					//popup with pdf not opened, show extra button for manually triggered download
					oUiModel.setProperty("/DisplayPDF/showManualDownloadButton", true);
					
					//in case it got stuck busy
					pdfViewer.setBusy(false);
				}
			}

			/*BusyIndicator.show(100);
			var DocumentID = oEvent.getParameter("arguments").DocumentId,
				oViewModel = this.getOwnerComponent().getModel("uiModel"),
                oSelectedDocumentModel = this.getOwnerComponent().getModel("selectedConsentForm");

			let pdfViewer =	this.getView().byId("idPdfViewer");
			const sSourceUrl = oSelectedDocumentModel.getProperty("url");

			let xhr = new XMLHttpRequest();
			xhr.open("Get", sSourceUrl);
			xhr.responseType = "Blob";
			[["Content-Type", "application/pdf"], ["Content-Disposition", "inline; filename=Test"]].forEach(pairHeaderValue => {
				xhr.setRequestHeader(pairHeaderValue[0], pairHeaderValue[1]);
			});
			xhr.onreadystatechange = function(event){
				if(this.readyState === this.DONE){
					console.log(event);
					console.log(this);
					BusyIndicator.hide();
					console.log("Done");
					//let blobObj = new Blob([atob(this.response)], { type: "application/pdf"});
					//let data_url = URL.createObjectURL(blobObj);
					//pdfViewer.setSource(data_url);
					$('idPdfViewer').html(this.response);
				}

			}
			xhr.send();*/

/*
			//setzte Header fest, um Force Download zu verhindern -- RemoteService wird für den Aufruf gar nicht genutzt
			this.getOwnerComponent().getModel("RemoteService").setHeaders({
				"Content-Type" : "application/pdf",
				"Content-Disposition": "inline; filename=Test"
			});*/


			//pdfViewer.setSource(sSourceUrl);
			//console.log(pdfViewer.getSource());
			//BusyIndicator.hide();
			//oViewModel.setProperty("/busy", true);

			//var oPdf = this.getView().byId("pdfViewer");
			//oPdf.setSource("");

			//oPdf.setSource(oSelectedDocumentModel.getProperty("/url"));
			
            /*
			this.getOwnerComponent().getModel("RemoteService").metadataLoaded().then(function () {

				var sObjectPath = this.getOwnerComponent().getModel("RemoteService").createKey("PaystubDisplaySet", {
					DocumentId: DocumentID,
				});


				this._sSourceURL = this.getOwnerComponent().getModel("RemoteService").sServiceUrl + "/" + sObjectPath + "/$value";

				
				oPdf = this.getView().byId("pdfViewer");

				//if new source = old source, the call for data won't be made and the callback function won't be executed, so the busy state has to be stopped here
				if(oPdf.getSource() == this._sSourceURL)
				{
					oViewModel.setProperty("/busy", false);
				}
				oPdf.setSource(this._sSourceURL);

				
				oPdf._fallbackPdfDisplay = function(){
					oViewModel.setProperty("/busy", false);
					oPdf.setBusy(true);
					// pdf viewer iframe doesnt work, but usually its download button still works 
					// Simulate a press of the download button to open in another window and have the main window go back to list view
					let oWindow = undefined;
					let bExceptionThrown = false;
					try{
						//open new window with the pdf. Next three lines of code are literally what pdfViewer-toolbarDownloadButton does onClick
						//oWindow.focusy(); //just for testing, used to trigger the catch case
						oWindow = window.open(oPdf.getSource());
						oWindow.opener = null;
						oWindow.focus();
						if(!oWindow || oWindow.closed || typeof oWindow.closed=='undefined') {
							bExceptionThrown = true;
						}
					}
					catch(error) {
						bExceptionThrown = true;
					}
					
					if(bExceptionThrown){
						//popup could not be opened, show message indicating this
						oViewModel.setProperty("/showPopupActuallyBlockedMessageStrip", true);
	
						//indicate that there is an option for manual download
						oViewModel.setProperty("/showTryManualDownloadMessageStrip", true);
	
						//popup with pdf not opened, show extra button for manually triggered download
						oViewModel.setProperty("/showManualDownloadButton", true);
	
						//as the message about popup exception is now shown, the preemtive warning is no longer needed and can be hidden
						oViewModel.setProperty("/showMobileMessageStrip", false);
					}
					else{
						//make sure that these messagestrips aren't visible by accident. To be relevant this requires a failed and a successfull call in one session. No idea if this actually happens.
						oViewModel.setProperty("/showPopupActuallyBlockedMessageStrip", false);
						oViewModel.setProperty("/showMobileMessageStrip", false);
						oViewModel.setProperty("/showManualDownloadButton", false);

						//document opened in another tab, so this one can navigate back to the list
						//this.getRouter().navTo("paystubsList", {}, true);
					}
					oPdf.setBusy(false);
				}.bind(this);
			}.bind(this));
            */
		}
	});
});