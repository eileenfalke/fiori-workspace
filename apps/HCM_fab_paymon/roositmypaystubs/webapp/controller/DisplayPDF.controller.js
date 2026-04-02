/*
 * Copyright (C) 2009-2019 SAP SE or an SAP affiliate company. All rights reserved.
 */
/*global location*/
sap.ui.define([
	"roosit.mypaystubs/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"roosit.mypaystubs/utils/formatter",
	"sap/ui/core/HTML",
	"sap/ui/Device",
	"sap/m/Button",
	"sap/m/MessageBox",
], function (BaseController, JSONModel, History, formatter, HTML, Device, Button, MessageBox) {
	"use strict";

	return BaseController.extend("roosit.mypaystubs.controller.DisplayPDF", {

		formatter: formatter,

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */

		/**
		 * Called when the paystubs controller is instantiated.
		 * @public
		 */
		onInit: function () {
			//as of SAPUI5-version 1.48.* the control sap.m.PDFViewer is available
			var currentUI5Version = (new sap.ui.core.Configuration()).getVersion();
			//console.log(currentUI5Version.toString());
			//this._bUsePDFViewerControl = currentUI5Version.compareTo(1, 48) < 0 ? false : true;
			this._bUsePDFViewerControl = true;

			this._oDetailPage = this.getView().byId("displayPDFPage");
			this._sSourceURL = null;

			// Model used to manipulate control states. The chosen values make sure,
			// detail page is busy indication immediately so there is no break in
			// between the busy indication for loading the view's meta data
			var iOriginalBusyDelay,
				oViewModel = new JSONModel({
					busy: true,
					delay: 0,
					showFooter: false,
					showMobileMessageStrip: false, //generic warning that a popup may be blocked. Only true when on mobile/tablet device and PDF hasn't loaded
					showPopupActuallyBlockedMessageStrip : false, //warning for when a popup may actually got blocked and this got detected. Only true when popup failed because of certain conditions
					showManualDownloadButton: false,
					showTryManualDownloadMessageStrip: false
				});

			/*if (!this._bUsePDFViewerControl) {
				// register event handler for the iframes 'onLoad' event
				sap.ui.getCore().getEventBus().subscribe("roosit.mypaystubs", "PDFLoaded", this.onPDFLoaded, this);
			}*/

			this.getRouter().getRoute("displayPDF").attachPatternMatched(this._onPDFMatched, this);

			// Store original busy indicator delay, so it can be restored later on
			iOriginalBusyDelay = this.getView().getBusyIndicatorDelay();
			this.setModel(oViewModel, "objectView");
			this.getOwnerComponent().getModel().metadataLoaded().then(function () {
				// Restore original busy indicator delay for the object view
				oViewModel.setProperty("/delay", iOriginalBusyDelay);
			});
			//when the pdfviewer isnt working, it usually cant find its iFrame. This is noticed in the internal onAfterRendering method
			//here onAfterRendering is extended to test if the iFrame was found. If not, call a custom fallback function, which is set in onPdfMatched
			var oPdf = this.getView().byId("pdfViewer");
			oPdf._iFrameWorking = true;
			oPdf._checkIFrame = function(){
				try {
					oPdf._getIframeDOMElement();
					oPdf._iFrameWorking = true;

				} catch (error) {
					oPdf._iFrameWorking = false;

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
					oViewModel.setProperty("/busy", false);
				}
			};

			//set visibility of MobileMessageStrip depending on the device
			let oDeviceModel = this.getOwnerComponent().getModel("device");
			if(oDeviceModel.getProperty("/system/phone") || oDeviceModel.getProperty("/system/tablet"))
			{
				oViewModel.setProperty("/showMobileMessageStrip", true);
			}

			// add logout button in control, as the view uses a semantic:Fullscreenpage , which doesnt support adding custom buttons in the view
			this.getView().byId("displayPDFPage").addCustomHeaderContent(
				new sap.m.Button("logoutButton-DisplayPDF", {
					iconDensityAware:false,
					type:"Emphasized",
					icon:"sap-icon://log",
					text: this.getResourceBundle().getText("logoutText"),
					tooltip: this.getResourceBundle().getText("logoutText"),
					press: this.onLogout
				})
			);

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
				this.getRouter().navTo("paystubsList", {}, true);
			}
		},

		onExit: function () {
			sap.ui.getCore().getEventBus().unsubscribe("roosit.mypaystubs", "PDFLoaded", this.onPDFLoaded);
		},

		onPDFLoaded: function () {
			this.getModel("objectView").setProperty("/busy", false);
		},

		onOpenInNewWindowPressed: function () {
			sap.m.URLHelper.redirect(this._sSourceURL, true);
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
			var EmployeeID = oEvent.getParameter("arguments").EmployeeNumber,
				SequenceNumber = oEvent.getParameter("arguments").SequenceNumber,
				oViewModel = this.getModel("objectView");

			oViewModel.setProperty("/busy", true);

			var oPdf = this.getView().byId("pdfViewer");
			oPdf.setSource("");
			
			this.getModel().metadataLoaded().then(function () {

				var sObjectPath = this.getModel().createKey("PaystubDisplaySet", {
					EmployeeNumber: EmployeeID,
					SequenceNumber: SequenceNumber
				});

				//oViewModel.setProperty("/busy", false);

				this._sSourceURL = this.getModel().sServiceUrl + "/" + sObjectPath + "/$value";

				//this._oDetailPage.destroyContent();
				//this._deviceType = "Auto";
				// this._showDownloadButtonForDevice = false;
				//sap.ui.Device.resize.width

				//var oDeviceModel = this.getModel("device");

				//var bPhone = oDeviceModel.getProperty("/system/phone");
				//console.log("phone: " + bPhone);

				//var bTablet = oDeviceModel.getProperty("/system/tablet");
				//console.log("tablet: " + bTablet);

				//var bDesktop = oDeviceModel.getProperty("/system/desktop");
				//console.log("desktop: " + bDesktop);

				//if (sap.ui.Device.resize.width >= 1920) {
				//	oDeviceModel.setProperty("/system/phone", false);
				//	oDeviceModel.setProperty("/system/tablet", false);
				//	oDeviceModel.setProperty("/isPhone", false)
				//	oDeviceModel.setProperty("/system/desktop", true);
				//};

				/*if((bTablet || bPhone) && !bDesktop) {
					this._deviceType = "Link";
					console.log("device type set to 'Link'");
					this._showDownloadButtonForDevice = true;
				}*/

				//this._deviceType = Device.system.desktop ? "Auto" : "Link";
				//this._deviceType = Device.system.desktop || Device.system.tablet ? "Embedded" : "Link";
				//this._deviceType = Device.system.desktop ? "Auto" : "Embedded";
				//this._deviceType = Device.system.desktop || Device.system.tablet ? "Auto" : "Link";
				//this._deviceType = "Embedded";           

				// chrome sagt tablet, safari sagt desktop => download soll auf true für safari(desktop)   
				//this._showDownloadButtonForDevice = Device.system.desktop ? false : true;

				//console.log(Device.system.tablet);
				//console.log(Device.system.desktop);
				//console.log(Device.system.phone);

				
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
						//this.getView().byId("pdfViewer-toolbarDownloadButton").firePress();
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
						this.getRouter().navTo("paystubsList", {}, true);
					}
					oPdf.setBusy(false);
				}.bind(this);


				//oPdf.setDisplayType = "Auto"

				//if (this._bUsePDFViewerControl) {
				// use "sap.m.PDFViewer" control to display the PDF
				/*	var oPDFViewer = new sap.m.PDFViewer(this.getView().createId("pdfViewer"), {
						source: this._sSourceURL,
						displayType: this._deviceType,
						loaded: this.onPDFLoaded.bind(this),
						height: "99%",
						title: bTablet || bPhone ? this.getResourceBundle().getText("openPDFInNewWindow") : null,
						showDownloadButton: this._showDownloadButtonForDevice
					});
					this._oDetailPage.addContent(oPDFViewer);*/
				//}
				/*else {
				   // go with the iframe workaround
				   var oHTML = new HTML(this.getView().createId("idHTML")),
					   sOnLoadEventHTML = "sap.ui.getCore().getEventBus().publish('roosit.mypaystubs', 'PDFLoaded')",
					   sHTML = "<iframe src='" + jQuery.sap.encodeHTML(this._sSourceURL) +
					   "' onLoad='" + jQuery.sap.encodeHTML(sOnLoadEventHTML) + "' width='100%' height='99%' type='application/pdf'/>";
				   oHTML.setContent(sHTML);

				   this._oDetailPage.addContent(oHTML);

				   // on phone and tablet we offer a footer button to open the PDF in a new/separate window
				   //test for IPAD IOS16.0
				   if (!Device.system.desktop) {
					   this._oDetailPage.destroyCustomFooterContent();

					   var oOpenAsPDFButton = new Button(this.getView().createId("openAsPdfButton"), {
						   text: this.getResourceBundle().getText("openPDFInNewWindow"),
						   tooltip: this.getResourceBundle().getText("openPDFInNewWindow"),
						   press: this.onOpenInNewWindowPressed.bind(this)
					   });

					   this._oDetailPage.addCustomFooterContent(oOpenAsPDFButton);

					   oViewModel.setProperty("/showFooter", true);
				   }
			   }*/
			}.bind(this));
		}
	});
});