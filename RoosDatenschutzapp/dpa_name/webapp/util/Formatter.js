sap.ui.define([
	"sap/ui/core/format/DateFormat",
	"sap/ui/core/LocaleData",
	//"dpanspace/dpaname/util/UtilFunctions",
    "sap/ui/base/Object"
], function (DateFormat, LocaleData, Object) {
	"use strict";

	return{

        _i18nTexts: undefined,

       /* constructor(context){
            console.log("Construktor aufgerufen");
            this._context = context;
            this._contextOwnerComponent = context.getOwnerComponent();
        },*/

        initFormatter(context){
            console.log("initFormatter wird aufgerufen");
            console.log(this._formatterThis);
            this._context = context;
            this._contextOwnerComponent = context.getOwnerComponent();
        },

		/**
		 * extracts the service path from the given absolute URL
		 * @public
		 * @param {string} sURL absolute URL
		 * @returns {string} sURL service path
		 */
		formatURL: function (sMediaSrc) {
			console.log(sMediaSrc);
			var sUrl = "";
			if (sMediaSrc && typeof sMediaSrc === "string") {
				var oLink = document.createElement("a");
				oLink.href = sMediaSrc;
				sUrl = (oLink.pathname.charAt(0) === "/") ? oLink.pathname : "/" + oLink.pathname;
			}
			console.log(sUrl);
			return sUrl;
		},

		/**
		 * Formats the given date accodingly
		 * @public
		 * @param {oDate} the date to be formatted
		 * @returns {oDatetring} oDate formatted date
		 */
		formatDate: function (oDate) {
			if (!oDate) {
				return "";
			}
			var dateFormat = DateFormat.getDateInstance({
				style: "medium",
				UTC: true,
				relative: false
			});
			return dateFormat.format(oDate);
		},

		formatForPeriod: function (forPeriod) {
			if (forPeriod && forPeriod !== "000000") {
				var year = forPeriod.substring(0, 4);
				var number = forPeriod.substring(4, 6);
				return number + "/" + year;
			}
			return "";
		},

        formatStatusText(sStatus){

            let result="";
            if(sStatus===null){
                result="";
            }
            //console.log(this);
            //console.log(this.geti18nTexts);

            switch (true) {
                case this.isNeutralState(sStatus):
                    result=this.geti18nTexts().getText("ConsentList.consentStatusOpen");
                    break;
                case this.isAcceptState(sStatus):
                    result=this.geti18nTexts().getText("ConsentList.consentStatusAccepted");
                    break;
                case this.isRejectState(sStatus):
                    result=this.geti18nTexts().getText("ConsentList.consentStatusRejected");
                    break;
                case this.isEmptyState(sStatus):
                    result=this.geti18nTexts().getText("ConsentList.consentStatusMissing");
                    break;
                case this.isNotRelevantAnymoreState(sStatus):
                    result=this.geti18nTexts().getText("ConsentList.consentStatusNotRelevant");
                    break;
                default:
                    result=this.geti18nTexts().getText("ConsentList.consentStatusIllegal");
                    break;
            }
            return result;
        },

        getStatusStyleColorByStatus(sStatus, bBasicColorsOnly){
            let resultStart="color:";
            let resultEnd=";";
            if(sStatus===null){
                sStatus="";
            }

            switch (true) {
                case this.isNeutralState(sStatus): //offen = gelb
                    resultStart+= bBasicColorsOnly ? this.getGlobalInformation("/neutralStateColorBasic") : this.getGlobalInformation("/neutralStateColor");
                    break;
                case this.isAcceptState(sStatus): //"zugestimmt", angenommen = grün
                    resultStart+= bBasicColorsOnly ? this.getGlobalInformation("/acceptStateColorBasic") : this.getGlobalInformation("/acceptStateColor");
                    break;
                case this.isRejectState(sStatus): //abgelehnt = rot
                    resultStart+= bBasicColorsOnly ? this.getGlobalInformation("/rejectStateColorBasic") : this.getGlobalInformation("/rejectStateColor");
                    break;
                case this.isNotRelevantAnymoreState(sStatus):
                    resultStart+= bBasicColorsOnly ? this.getGlobalInformation("/notRelevantAnymoreStateColorBasic") : this.getGlobalInformation("/notRelevantAnymoreStateColor");
                    break;
                case this.isEmptyState(sStatus): //leer = grau
                    resultStart+= bBasicColorsOnly ? this.getGlobalInformation("/emptyStateColorBasic") : this.getGlobalInformation("/emptyStateColor");
                    break;
                default:
                    resultStart+= bBasicColorsOnly ? this.getGlobalInformation("/invalidStateColorBasic") : this.getGlobalInformation("/invalidStateColor");
                    break;
            }
            return resultStart+resultEnd;
        },

        getStatusColorByStatus(sStatus, bBasicColorsOnly){
            let result="";
            if(sStatus===null){
                sStatus="";
            }

            switch (true) {
                case this.isNeutralState(sStatus): //offen = gelb
                    result= bBasicColorsOnly ? this.getGlobalInformation("/neutralStateColorBasic") : this.getGlobalInformation("/neutralStateColor");
                    break;
                case this.isAcceptState(sStatus): //"zugestimmt", angenommen = grün
                    result= bBasicColorsOnly ? this.getGlobalInformation("/acceptStateColorBasic") : this.getGlobalInformation("/acceptStateColor");
                    break;
                case this.isRejectState(sStatus): //abgelehnt = rot
                    result= bBasicColorsOnly ? this.getGlobalInformation("/rejectStateColorBasic") : this.getGlobalInformation("/rejectStateColor");
                    break;
                case this.isNotRelevantAnymoreState(sStatus):
                    result= bBasicColorsOnly ? this.getGlobalInformation("/notRelevantAnymoreStateColorBasic") : this.getGlobalInformation("/notRelevantAnymoreStateColor");
                    break;
                case this.isEmptyState(sStatus): //leer = grau
                    result= bBasicColorsOnly ? this.getGlobalInformation("/emptyStateColorBasic") : this.getGlobalInformation("/emptyStateColor");
                    break;
            
                default:
                    result= bBasicColorsOnly ? this.getGlobalInformation("/invalidStateColorBasic") : this.getGlobalInformation("/invalidStateColor");
                    break;
            }
            return result;
        },

        getStatusTextByStatus(sStatus){
            let sResult = "hey";
            switch (true) {
                case this.isAcceptState(sStatus):
                    sResult = this.geti18nTexts().getText("DisplayPDF.DocumentToolbar.currentStatusAccepted"); 
                    break;
                case this.isRejectState(sStatus):
                    sResult = this.geti18nTexts().getText("DisplayPDF.DocumentToolbar.currentStatusRejected"); 
                    break;
                case this.isNeutralState(sStatus):
                    sResult = this.geti18nTexts().getText("DisplayPDF.DocumentToolbar.currentStatusOpen"); 
                    break;
                case this.isNotRelevantAnymoreState(sStatus):
                    sResult=this.geti18nTexts().getText("DisplayPDF.DocumentToolbar.currentStatusNotRelevantAnymore");
                    break;
                case this.isEmptyState(sStatus):
                    sResult = this.geti18nTexts().getText("DisplayPDF.DocumentToolbar.currentStatusNotRelevantAnymore"); 
                    break;
                default:
                    sResult = this.geti18nTexts().getText("DisplayPDF.DocumentToolbar.currentStatusInvalid"); 
                    break;
            }
            return sResult;
        },

        getStatusIconByStatus(sStatus){
            let sResult = "";
            switch (true) {
                case this.isAcceptState(sStatus):
                    sResult = "sap-icon://accept"; 
                    break;
                case this.isRejectState(sStatus):
                    sResult = "sap-icon://decline"; 
                    break;
                case this.isNeutralState(sStatus):
                    sResult = "sap-icon://negative"; 
                    break;
                case this.isNotRelevantAnymoreState(sStatus):
                    sResult = "sap-icon://locked"; 
                    break;
                case this.isEmptyState(sStatus):
                    sResult = "sap-icon://question-mark"; 
                    break;
                default:
                    sResult = "sap-icon://disconnected"; 
                    break;
            }
            return sResult;
        },

        messagesButtonTypeFormatter: function () {
			var sHighestSeverity;
			var aMessages = this.getMessageFragmentController().getMessageModel().oData;
			aMessages.forEach(function (sMessage) {
				switch (sMessage.type) {
					case "Error":
						sHighestSeverity = "Negative";
						break;
					case "Warning":
						sHighestSeverity = sHighestSeverity !== "Negative" ? "Critical" : sHighestSeverity;
						break;
					case "Success":
						sHighestSeverity = sHighestSeverity !== "Negative" && sHighestSeverity !== "Critical" ?  "Success" : sHighestSeverity;
						break;
					default:
						sHighestSeverity = !sHighestSeverity ? "Neutral" : sHighestSeverity;
						break;
				}
			});

			return sHighestSeverity;
		},

        messagesButtonIconFormatter: function () {
			var sIcon;
			var aMessages = this._MessageManager.getMessageModel().oData;

			aMessages.forEach(function (sMessage) {
				switch (sMessage.type) {
					case "Error":
						sIcon = "sap-icon://error";
						break;
					case "Warning":
						sIcon = sIcon !== "sap-icon://error" ? "sap-icon://alert" : sIcon;
						break;
					case "Success":
						sIcon = "sap-icon://error" && sIcon !== "sap-icon://alert" ? "sap-icon://sys-enter-2" : sIcon;
						break;
					default:
						sIcon = !sIcon ? "sap-icon://information" : sIcon;
						break;
				}
			});

			return sIcon;
		},

        formatDate(sTimestampInput, returnWordOnSpecialTimestamp){
            let sTimestamp;
            let bProcessed = false;
            if(returnWordOnSpecialTimestamp){
                if(sTimestampInput.getFullYear() >= 9990){ //31.12.9999
                    sTimestamp = this.geti18nTexts().getText("Formatter.formatDate.highestDatePossible");
                    bProcessed = true;
                }
            }
            
            if(!bProcessed){
                let fullDate = sTimestampInput;
                let sHours = "0"+fullDate.getHours();
                let sMinutes = "0"+fullDate.getMinutes();
                sTimestamp = sTimestampInput.toLocaleDateString('de-DE');        
            }

            return sTimestamp;
        },

        getHourMinutes(){
            let fullDate = new Date();
            let sHours = "0"+fullDate.getHours();
            let sMinutes = "0"+fullDate.getMinutes();
            let sTimestamp = sHours.substr(-2) +":"+sMinutes.substr(-2);
            return sTimestamp;  
        }




	};
});