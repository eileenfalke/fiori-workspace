sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/m/MessagePopover',
	'sap/m/MessageItem',
	'sap/ui/core/message/Message',
	"dpanspace/dpaname/util/Formatter",
    'sap/ui/core/Core',
    "dpanspace/dpaname/util/CommHandler",
],
function (Controller, MessagePopover, MessageItem, Message, Formatter, Core, CommHandler )  {
    "use strict";

    return Controller.extend("dpanspace.dpaname.controller.CommonFunctions", {

        _i18nTexts: undefined,

        formatter: Formatter,

        onInit () {
            
            //nothing to do

        },


        geti18nTexts(){
            if(this._i18nTexts){
                //nothing
            }
            else{
                this._i18nTexts = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            }
            return this._i18nTexts;
        },


        getGlobalInformation: function(sInfoName) {
            return this.getOwnerComponent().getModel("globalInformation").getProperty(sInfoName);
        },

        setGlobalInformation:function(sInfoName, value){
            return this.getOwnerComponent().getModel("globalInformation").setProperty(sInfoName, value);
        },

        /**
        *  @public 
        *  @param {string} sState
        */
        isAcceptState(sState){
            return this.getGlobalInformation("/acceptStates").includes(sState);
        },

        /**
        *  @public 
        *  @param {string} sState
        */
        isRejectState(sState){
            return this.getGlobalInformation("/rejectStates").includes(sState);
        },

        /**
        *  @public 
        *  @param {string} sState
        */
        isNeutralState(sState){
            return this.getGlobalInformation("/neutralStates").includes(sState);
        },

        /**
        *  @public 
        *  @param {string} sState
        */
        isNotRelevantAnymoreState(sState){
            return this.getGlobalInformation("/notRelevantAnymoreStates").includes(sState);
        },

        /**
        *  @public 
        *  @param {string} sState
        */
        isValidState(sState){
            return this.getGlobalInformation("/validStates").includes(sState);
        },

        /**
        *  @public 
        *  @param {string} sState
        */
        isEmptyState(sState){
            return this.getGlobalInformation("/emptyStates").includes(sState);
        },


        getMessageFragmentController() {
            return Core.getMessageManager();;
        },

        /*
        *   [{type:"Error""Information""Sucess""Warning""None", message:"beliebiger String",}]
        */ 
        addMessages(aMessages){
            const me = this;
            let allMessages = this.getOwnerComponent().getModel("message");
            console.log(allMessages.getProperty("/"));
            aMessages.forEach(messageParams => {
                allMessages.setProperty("/", (allMessages.getProperty("/")).concat(messageParams));
            });
            //me.getMessageFragmentController().addMessages(aMessages);
        },

        updateMessagesButton(){
            const me = this;
            const view = this.getView();

            let oButton = view.byId("idMessagePopoverButton");
            oButton.setType(this.formatter.buttonTypeFormatter());
            oButton.setType(this.formatter.buttonIconFormatter());
        },

        createMessagePopover() {
			var me = this;

            me.oMessagePopover = new MessagePopover({
                /*activeTitlePress: function (oEvent) {
                    var oItem = oEvent.getParameter("item"),
                        oPage = me.getView().byId("messageHandlingPage"),
                        oMessage = oItem.getBindingContext("message").getObject(),
                        oControl = Element.registry.get(oMessage.getControlId());

                    if (oControl) {
                        oPage.scrollToElement(oControl.getDomRef(), 200, [0, -100]);
                        setTimeout(function(){
                            var bIsBehindOtherElement = isBehindOtherElement(oControl.getDomRef());
                            if (bIsBehindOtherElement) {
                                this.close();
                            }
                            if (oControl.isFocusable()) {
                                oControl.focus();
                            }
                        }.bind(this), 300);
                    }
                },*/
                items: {
                    path:"message>/",
                    template: new MessageItem(
                        {
                            title: "{message>message}",
                            subtitle: "{message>additionalText}",
                            groupName: {parts: [{path: 'message>controlIds'}], formatter: this.getGroupName},
                            activeTitle: {parts: [{path: 'message>controlIds'}], formatter: this.isPositionable},
                            type: "{message>type}",
                                description: "{message>message}"
                        })
                },
                groupItems: false
            });

            this.getView().byId("idMessagePopoverButton").addDependent(this.oMessagePopover);
		},

        onMessagePopoverPress(oEvent) {
            console.log(this.getOwnerComponent().getModel("message"));
			if (!this.oMessagePopover) {
				this.createMessagePopover();
			}
			this.oMessagePopover.toggle(oEvent.getSource());
		},


        _getEditStatusDialog(evt){
            const me = this;
            if(!me._editStatusDialog){
                me._editStatusDialog = sap.ui.xmlfragment("dpanspace.dpaname.view.fragment.EditStatusDialog",me);
                me.getView().addDependent(me._editStatusDialog);
            }
            return me._editStatusDialog;
        },

        async onEditStatusPress(evt){
            const me = this;
            const dialog = me._getEditStatusDialog();
            dialog.open();
        },

        async onAcceptStatusChange(evt){
            const me = this;
            const dialog = me._getEditStatusDialog();
            dialog.setBusy(true);
            await me._onPressSaveButton("Accepted");
            dialog.setBusy(false);
            dialog.close();
        },

        async onRejectStatusChange(evt){
            const me = this;
            const dialog = me._getEditStatusDialog();
            dialog.setBusy(true);
            await me._onPressSaveButton("Rejected");
            dialog.setBusy(false);
            dialog.close();
        },

        async _onPressSaveButton(sReason){
			const me = this;
            const meComponent = me.getOwnerComponent();
			const oSelectedDocumentModel = this.getOwnerComponent().getModel("selectedConsentForm");

			//close popup
			//give page busy indicator

			const dataCallParams = {
                modelOwnerComponent: meComponent,
                documentId: oSelectedDocumentModel.getProperty("/docId"),
			};

			switch (sReason) {
				case "Accepted":
					dataCallParams.newStatus = "Z";
					break;
				case "Rejected":
					dataCallParams.newStatus = "A";
					break;
			
				default:
					break;
			}

			await CommHandler.saveDocumentSet(dataCallParams);

			//schreibe auf Popup Message, was passiert ist

			me.switchToConsentListWithRefresh(4000);
		},

        onCancelStatusChange(evt){
            const me = this;
            const dialog = me._getEditStatusDialog();
            dialog.close();
        },

        setUiModuleBasedOnSelectedDocument(){
            const me = this;
            const oSelectedDocumentModel = this.getOwnerComponent().getModel("selectedConsentForm");
            const oUiModel = this.getOwnerComponent().getModel("uiModel");

            const bDocStateChangeable = oSelectedDocumentModel.getProperty("/multiple_changes");
			const sDocState = oSelectedDocumentModel.getProperty("/status");
            const bDocRejectAllowed = oSelectedDocumentModel.getProperty("/rejectable");

            const sDocEnddate = oSelectedDocumentModel.getProperty("/endda");
            const sDocBegindate = oSelectedDocumentModel.getProperty("/begda");
            const bDocEnddateInFuture = sDocEnddate > new Date(); 
            const bDocBegindateInPast = new Date() > sDocBegindate; 


            //Set if the UI should show/warn if the status once changed cant be changed anymore
            let bUiReflectsMultipleStatusChange = false;
            oUiModel.setProperty("/DisplayPDF/uiReflectsMultipleStatusChange", bUiReflectsMultipleStatusChange);

            //Set which buttons are shown in Dialog
            //accepting is enabled if not  yet accepted
            let bAcceptingEnabled = !(me.isAcceptState(sDocState))
            oUiModel.setProperty("/DisplayPDF/acceptingEnabled", bAcceptingEnabled);
            //rejecting is enabled, when:
            //   rejectable is true and not yet rejected
            let bRejectingEnabled = !(me.isRejectState(sDocState)) && bDocRejectAllowed;
            oUiModel.setProperty("/DisplayPDF/rejectingEnabled", bRejectingEnabled);

            //Changing the status is allowed when:
            //      (current date is before enddate AND after begindate)
            let bStatusChangeAllowedByValidity = bDocEnddateInFuture && bDocBegindateInPast;
            oUiModel.setProperty("/DisplayPDF/statusChangeAllowedByValidity", bStatusChangeAllowedByValidity);
            //AND   (status is open OR multiplechanges is true)
            let bStatusChangeAllowedOpenChangable = (sDocState == "O") || bDocStateChangeable;
            oUiModel.setProperty("/DisplayPDF/statusChangeAllowedOpenChangable", bStatusChangeAllowedOpenChangable);
            //AND   (status is not notRelevantAnymore)
            let bStatusChangeAllowedIsRelevant = sDocState != "N";
            oUiModel.setProperty("/DisplayPDF/statusChangeAllowedIsRelevant", bStatusChangeAllowedIsRelevant);
            //AND   (there is a different status we can switch to, currently only looking at accepting and rejecting)
            let bStatusChangeAllowedDifferentStatusAvailable = bAcceptingEnabled || bRejectingEnabled ;
            oUiModel.setProperty("/DisplayPDF/statusChangeAllowedDifferentStatusAvailable", bStatusChangeAllowedDifferentStatusAvailable);
            //AND   (status is open OR multiplechanges is true)
            //AND   (status is not notRelevantAnymore)
            let bStatusChangeEnabled = ( bStatusChangeAllowedByValidity              ) 
                                    && ( bStatusChangeAllowedOpenChangable           )
                                    && ( bStatusChangeAllowedIsRelevant              )
                                    && ( bStatusChangeAllowedDifferentStatusAvailable);
            oUiModel.setProperty("/DisplayPDF/statusChangeEnabled", bStatusChangeEnabled);

            //Set if changing the status would be shown as permanent
            //changing is shown as permanent, if:
            //      multiple_changes is false
            //AND   uiReflectsMultipleStatusChange is true
            let bMultipleStatusChange = undefined;
            if(!bUiReflectsMultipleStatusChange){
                bMultipleStatusChange = true;
            }
            else
            {
                bMultipleStatusChange = bDocStateChangeable;
            }
            oUiModel.setProperty("/DisplayPDF/multipleStatusChange", bMultipleStatusChange);


            oUiModel.setProperty("/DisplayPDF/textMessageStripNotChangeableReason", me.getStatusChangeNotAllowedMessage());
        },

        async delayApp(iTimeInMilliseconds=1000){
            const me = this;
            const view = me.getView();
            view.setBusy(true);
            await new Promise(res => setTimeout(res, iTimeInMilliseconds));
            view.setBusy(false);
        },


        getStatusChangeNotAllowedMessage(){
            const me = this;
            const oUiModel = this.getOwnerComponent().getModel("uiModel");
            const i18n=this.geti18nTexts();

            let aMessageArray = [];

            //add each reason to the Text
            //as the reason is in effect when the property is false, on true there is nothing to do (just return true, wont be used anyway)
            oUiModel.getProperty("/DisplayPDF/statusChangeAllowedByValidity") ? true : aMessageArray.push(i18n.getText("DisplayPDF.MessageStrip.changeStatusNotAvailableReasonValidity"));
            oUiModel.getProperty("/DisplayPDF/statusChangeAllowedOpenChangable") ? true : aMessageArray.push(i18n.getText("DisplayPDF.MessageStrip.changeStatusNotAvailableReasonChangeable"));
            oUiModel.getProperty("/DisplayPDF/statusChangeAllowedIsRelevant") ? true : aMessageArray.push(i18n.getText("DisplayPDF.MessageStrip.changeStatusNotAvailableReasonNotRelevant"));
            oUiModel.getProperty("/DisplayPDF/statusChangeAllowedDifferentStatusAvailable") ? true : aMessageArray.push(i18n.getText("DisplayPDF.MessageStrip.changeStatusNotAvailableReasonNoOtherStatusAllowed"));

            let sMessageText = i18n.getText("DisplayPDF.MessageStrip.changeStatusNotAvailableText");

            //add all inner texts and add , at the end. Dont add the last one
            for(let counter = 0; counter < aMessageArray.length-1; counter++){
                sMessageText+= " "+aMessageArray[counter]+",";
            }
            //add the last message seperate, as it doesnt end with a ,
            if(aMessageArray[aMessageArray.length-1]){
                sMessageText+= " "+aMessageArray[aMessageArray.length-1];
            }

            return sMessageText;

        }

    });
});
