sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageBox",
	"sap/ui/model/json/JSONModel"
], function(Controller, MessageBox, JSONModel) {
	"use strict";

	return Controller.extend("z_m_a1_antragZ_M_A1_ANTRAG.controller.View2", {

		onInit: function() {

			// this.onBindSelect("idSelectLand","Land1","Landx","/LandSet");
			// this.onBindSelect("idSelectGrund","TravelReason","TravelReasonText","/ReisegrundSet");

			// set default Option for all 
			this.selectedOption = "keine";
		
			var oSelectionModel = new JSONModel({
				selectedOptionAd1: this.selectedOption,
				selectedOptionAd2: this.selectedOption,
				selectedOptionAd3: this.selectedOption
			});
			this.getView().setModel(oSelectionModel, "selectionModel");

			var oZweigstellenModel = new JSONModel({
				zweigstellenVorhanden: false
			});
			this.getView().setModel(oZweigstellenModel, "zweigstellenModel");
			
			var oVertreterModel = new JSONModel({
				vertreterVorhanden: false,
				vertreterGewaehlt: "none"
			});
			this.getView().setModel(oVertreterModel, "vertreterModel");
		

			// attach listener for ButtonMenu changes
			this.byId("idOptionAd1").attachSelect(function(oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("selectionModel");
				oModel.setProperty("/selectedOptionAd1", selectedKey);
				oModel.refresh(true);
				if (selectedKey === "zweigstelle") {
					// get Zweigstelle
					var oZweigstelle = this.getView().byId("idSelectZweigstelleAd1").getSelectedItem().getBindingContext().getObject();
					// set Input Fields to Address Data
					this.onZweigstelleSelected(oZweigstelle, 1);
				} else if (selectedKey === "keine" || selectedKey === "eingabe") {
					// reset Input Fields
					this.onResetInputFields(1);
				}
			}.bind(this));

			this.byId("idOptionAd2").attachSelect(function(oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("selectionModel");
				oModel.setProperty("/selectedOptionAd2", selectedKey);
				oModel.refresh(true);
				if (selectedKey === "zweigstelle") {
					// get Zweigstelle
					var oZweigstelle = this.getView().byId("idSelectZweigstelleAd2").getSelectedItem().getBindingContext().getObject();
					// set Input Fields to Address Data
					this.onZweigstelleSelected(oZweigstelle, 2);
				} else if (selectedKey === "keine" || selectedKey === "eingabe") {
					// reset Input Fields
					this.onResetInputFields(2);
				}
			}.bind(this));

			this.byId("idOptionAd3").attachSelect(function(oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("selectionModel");
				oModel.setProperty("/selectedOptionAd3", selectedKey);
				oModel.refresh(true);
				if (selectedKey === "zweigstelle") {
					// get Zweigstelle
					var oZweigstelle = this.getView().byId("idSelectZweigstelleAd3").getSelectedItem().getBindingContext().getObject();
					// set Input Fields to Address Data
					this.onZweigstelleSelected(oZweigstelle, 3);
				} else if (selectedKey === "keine" || selectedKey === "eingabe") {
					// reset Input Fields
					this.onResetInputFields(3);
				}
			}.bind(this));
			
			// attach listener for Vertreter ButtonMenu changes
			this.byId("idButtonVertreter").attachSelect(function(oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("vertreterModel");
				oModel.setProperty("/vertreterGewaehlt", selectedKey);
				oModel.refresh(true);
				var bVertVorhanden = oModel.getProperty("/vertreterVorhanden");
				if(bVertVorhanden === true && selectedKey === "vertreten" ){
					// enable Vertreter Select
				this.getView().byId("idSelectVertreter").setEnabled(true);
				
				} else if (selectedKey === "none") {
					// disable Vertreter Select
					this.getView().byId("idSelectVertreter").setEnabled(false);
					this.getView().byId("idSelectVertreter").setSelectedKey("");
				}
			}.bind(this));
			
			
		}, // onInit end	
		
		onAfterRendering: function() {
			
				if (!this._oPopover) {
				this._oPopover = sap.ui.xmlfragment("z_m_a1_antragZ_M_A1_ANTRAG.fragment.Popover", this);
				this.getView().addDependent(this._oPopover);
			}

			this._oPopover.openBy(this.byId("idInfoBtn"));
			
			
				var oModel = this.getView().getModel();
				oModel.read("/VertreterSet/$count", {
					async: false,
					success: function(oData, response) {
						var oZModel1 = this.getView().getModel("vertreterModel");
						if (oData === "0") {
							// keine Personen zu Vertreten
							// clear boolean
							// this.byId("idSelectVertreter").setEnabled(false);
							oZModel1.setProperty("/vertreterVorhanden", false);
							// oZModel1.refresh(true);
						} else {
							oZModel1.setProperty("/vertreterVorhanden", true);
							// oZModel1.refresh(true);
							// var newItem = new sap.ui.core.Item({ key: "00000000", text: "Mich selbst (kein Vertreten)"});
							// this.getView().byId("idSelectVertreter").addItem(newItem); 
						}
					}.bind(this)
				});
			
		}, // onAfterRendering end
		


		onZweigstelleSelected: function(oZweigstelle, iAd) {
			// set Input Fields to Adresse
			this.getView().byId("idInputBezeichnungAd" + iAd).setValue(oZweigstelle.Antxt);
			this.getView().byId("idInputBezeichnungAd" + iAd).setValueState("None");
			this.getView().byId("idInputStrasseAd" + iAd).setValue(oZweigstelle.Street);
			this.getView().byId("idInputStrasseAd" + iAd).setValueState("None");
			this.getView().byId("idInputHausNrAd" + iAd).setValue(oZweigstelle.HouseNum1);
			this.getView().byId("idInputHausNrAd" + iAd).setValueState("None");
			this.getView().byId("idInputPlzAd" + iAd).setValue(oZweigstelle.PostCode1);
			this.getView().byId("idInputPlzAd" + iAd).setValueState("None");
			this.getView().byId("idInputStadtAd" + iAd).setValue(oZweigstelle.City1);
			this.getView().byId("idInputStadtAd" + iAd).setValueState("None");
		},
		onZweigstelleChanged: function(oEvent) {
			var sId = oEvent.getParameters().id;
			var oZweigstelle = oEvent.getSource().getSelectedItem().getBindingContext().getObject();
			if (sId.includes("Ad1")) {
				this.onZweigstelleSelected(oZweigstelle, 1);
			} else if (sId.includes("Ad2")) {
				this.onZweigstelleSelected(oZweigstelle, 2);
			} else if (sId.includes("Ad3")) {
				this.onZweigstelleSelected(oZweigstelle, 3);
			}
		},
		onCopyAdress: function(oEvent){
			var sAdr = oEvent.getParameters().id;
				sAdr = sAdr.substr(sAdr.length - 1, sAdr.length);
				if(sAdr === "u"){sAdr = "";}
			var oItem = oEvent.getParameter("item");
			var sKey = oItem.getProperty("key");
			var oAddress = {
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};
			var oSelectionModel = this.getView().getModel("selectionModel");
			switch(sKey){
				case "" :
				oAddress = this.getAddress(sAdr);
				this.onPasteAdress(oAddress,"");
				break;
				case "1" :
				
				this.byId("idOptionAd1").setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd1", "eingabe");
				oSelectionModel.refresh(true);
				oAddress = this.getAddress(sAdr);
				this.onPasteAdress(oAddress,1);
				break;
				case "2" :
				this.byId("idOptionAd2").setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd2", "eingabe");
				oSelectionModel.refresh(true);
				oAddress = this.getAddress(sAdr);	
				this.onPasteAdress(oAddress,2);
				break;	
				case "3" :
				this.byId("idOptionAd3").setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd3", "eingabe");
				oSelectionModel.refresh(true);
				oAddress = this.getAddress(sAdr);
				this.onPasteAdress(oAddress,3);
				break;	
				default :
				
				break;	
			}
		},
		onPasteAdress: function(oAddress, iAd){
					// set Input Fields to Adresse
			this.getView().byId("idInputBezeichnungAd" + iAd).setValue(oAddress.sBezeichnung);
			this.getView().byId("idInputBezeichnungAd" + iAd).fireLiveChange({value: oAddress.sBezeichnung});
			this.getView().byId("idInputStrasseAd" + iAd).setValue(oAddress.sStrasse);
			this.getView().byId("idInputStrasseAd" + iAd).fireLiveChange({value: oAddress.sStrasse});
			this.getView().byId("idInputHausNrAd" + iAd).setValue(oAddress.sHausNr);
			this.getView().byId("idInputHausNrAd" + iAd).fireLiveChange({value: oAddress.sHausNr});
			this.getView().byId("idInputPlzAd" + iAd).setValue(oAddress.sPLZ);
			this.getView().byId("idInputPlzAd" + iAd).fireLiveChange({value: oAddress.sPLZ});
			this.getView().byId("idInputStadtAd" + iAd).setValue(oAddress.sStadt);
			this.getView().byId("idInputStadtAd" + iAd).fireLiveChange({value: oAddress.sStadt});
		},
		_onBindingChange: function() {
			var oView = this.getView(),
				oElementBinding = oView.getElementBinding(),
				oModel = oView.getModel();
			// No data for the binding
			if (!oElementBinding.getBoundContext()) {
				return;
			} else {
				oModel.read(oElementBinding.sPath + "/LandToZweigstelle/$count", {
					async: false,
					success: function(oData, response) {
						var oZModel = this.getView().getModel("zweigstellenModel");
						if (oData === "0") {
							// keine Zweigstellen in ausgewähltem Land
							// clear Adressfelder
							oZModel.setProperty("/zweigstellenVorhanden", false);
							oZModel.refresh(true);
						} else {
							oZModel.setProperty("/zweigstellenVorhanden", true);
							oZModel.refresh(true);
						}
					}.bind(this)
				});
			}
		},

		onLandChanged: function(oEvent) {

	/*		var oDataModel = this.getOwnerComponent().getModel();
			var sId = oEvent.getParameters().id;
			var oLand = oEvent.getSource().getSelectedItem().getBindingContext().getObject();*/
			var context = oEvent.getSource().getSelectedItem().getBindingContext();
			var sObjectPath = context.sPath;

			this.getView().bindElement({
				path: sObjectPath,
				events: {
					change: this._onBindingChange.bind(this)
				}
			});

			var oSelectionModel = this.getView().getModel("selectionModel");

			var sSelectedOption1 = oSelectionModel.getProperty("/selectedOptionAd1");
			if (sSelectedOption1 === "zweigstelle") {
				this.onResetInputFields(1);
				this.onResetSegmentedButton(1);
			}
			var sSelectedOption2 = oSelectionModel.getProperty("/selectedOptionAd2");
			if (sSelectedOption2 === "zweigstelle") {
				this.onResetInputFields(2);
				this.onResetSegmentedButton(2);
			}
			var sSelectedOption3 = oSelectionModel.getProperty("/selectedOptionAd3");
			if (sSelectedOption3 === "zweigstelle") {
				this.onResetInputFields(3);
				this.onResetSegmentedButton(3);
			}
		},

		onResetSegmentedButton: function(iAd) {
			var oSelectionModel = this.getView().getModel("selectionModel");
			this.byId("idOptionAd" + iAd).setSelectedKey("keine");
			oSelectionModel.setProperty("/selectedOptionAd" + iAd, "keine");
			oSelectionModel.refresh(true);
		},

		onResetInputFields: function(iAd) {
			// set Input Fields to Adresse
			this.getView().byId("idInputBezeichnungAd" + iAd).setValue("");
			this.getView().byId("idInputBezeichnungAd" + iAd).setValueState("None");
			this.getView().byId("idInputStrasseAd" + iAd).setValue("");
			this.getView().byId("idInputStrasseAd" + iAd).setValueState("None");
			this.getView().byId("idInputHausNrAd" + iAd).setValue("");
			this.getView().byId("idInputHausNrAd" + iAd).setValueState("None");
			this.getView().byId("idInputPlzAd" + iAd).setValue("");
			this.getView().byId("idInputPlzAd" + iAd).setValueState("None");
			this.getView().byId("idInputStadtAd" + iAd).setValue("");
			this.getView().byId("idInputStadtAd" + iAd).setValueState("None");
		},

		onBindSelect: function(sId, sKey, sText, sSet) {
			var oItemSelectTemplate = new sap.ui.core.Item({
				key: "{" + sKey + "}",
				text: "{" + sText + "}"
			}); //Define the template for items, which will be inserted inside a select element
			var selectMenu = this.byId(sId);
			if (selectMenu) {
				selectMenu.bindAggregation("items", sSet, oItemSelectTemplate);
			}
		}, // onBindSelect end
		onValidateDescription: function(oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 30) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},
		onValidateStreet: function(oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 33) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},
		onValidateHouseNumber: function(oEvent) {
			var sText = oEvent.getParameter('value');
			let oInputField = oEvent.getSource();
			let iSymbolPos = -1;

			if (sText.length > 9) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
				oInputField.setValueStateText(this.getResourceBundle().getText("valueStateTextHouseNumber"));
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
				oInputField.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
			} else if ( (iSymbolPos=sText.search(new RegExp('[\u0021\u0022\u00a7\u0024\u0025\u0026\u002f\u0028\u0029\u003d\u003f\u007b\u005b\u007d\u00b4\u0060\u002b\u007e\u0023\u0027\u002c\u003b\u002e\u003a\u005e\u00b0\u002f\u002b\u002d\u002d\u005f\u003c\u003e\u007c\u00b5\u0040\\u005c\\u002a\\u005d]'))) !=-1 ) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
				oInputField.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldInvalid") + " '" + sText[iSymbolPos] + "'");
			} else {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			}
		},
		onValidatePLZ: function(oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 10) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},
		onValidateCity: function(oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 34) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},
		getAddress: function(iAd) {
			// if (this.byId("idInputBezeichnungAd" + iAd).getValueState() === "Success" && this.byId("idInputStrasseAd" + iAd).getValueState() ===
			// 	"Success" && this.byId("idInputHausNrAd" + iAd).getValueState() === "Success" && this.byId("idInputPlzAd" + iAd).getValueState() ===
			// 	"Success" && this.byId("idInputStadtAd" + iAd).getValueState() === "Success") {

				return {
					sBezeichnung: this.byId("idInputBezeichnungAd" + iAd).getValue(),
					sStrasse: this.byId("idInputStrasseAd" + iAd).getValue(),
					sHausNr: this.byId("idInputHausNrAd" + iAd).getValue(),
					sPLZ: this.byId("idInputPlzAd" + iAd).getValue(),
					sStadt: this.byId("idInputStadtAd" + iAd).getValue()
				};

			// } else {
			// 	MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
			// }

		},
		checkAddress: function(iAd) {
			var	oInputField = this.byId("idInputBezeichnungAd" + iAd);
			if (oInputField.getValueState() === "None"){
				oInputField.setValueState("Error");
				oInputField.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
				return false;
			}else if(oInputField.getValueState() === "Error"){
				return false;
			}
			var	oInputField1 = this.byId("idInputStrasseAd" + iAd);
			if (oInputField1.getValueState() === "None"){
				oInputField1.setValueState("Error");
				oInputField1.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
				return false;
			}else if(oInputField1.getValueState() === "Error"){
				return false;
			}
			var	oInputField2 = this.byId("idInputHausNrAd" + iAd);
			if (oInputField2.getValueState() === "None"){
				oInputField2.setValueState("Error");
				oInputField2.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
				return false;
			}else if(oInputField2.getValueState() === "Error"){
				return false;
			}
			var	oInputField3 = this.byId("idInputPlzAd" + iAd);
			if (oInputField3.getValueState() === "None"){
				oInputField3.setValueState("Error");
				oInputField3.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
				return false;
			}else if(oInputField3.getValueState() === "Error"){
				return false;
			}
			var	oInputField4 = this.byId("idInputStadtAd" + iAd);
			if (oInputField4.getValueState() === "None"){
				oInputField4.setValueState("Error");
				oInputField4.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
				return false;
			}else if(oInputField4.getValueState() === "Error"){
				return false;
			}
			return true;
		},
		checkInputField : function(oInputField) {
		
		},
		getZweigstelle: function(iAd) {
			var oZweigstelle = this.getView().byId("idSelectZweigstelleAd" + iAd).getSelectedItem().getBindingContext().getObject();
			return {
				sBezeichnung: oZweigstelle.Antxt,
				sStrasse: oZweigstelle.Street,
				sHausNr: oZweigstelle.HouseNum1,
				sPLZ: oZweigstelle.PostCode1,
				sStadt: oZweigstelle.City1
			};
		},

		handleDateChange: function(oEvent) {

			var bValid = oEvent.getParameter("valid");
			var oEventSource = oEvent.getSource();

			this._iEvent++;

			if (bValid) {
				oEventSource.setValueState(sap.ui.core.ValueState.None);
			} else {
				oEventSource.setValueState(sap.ui.core.ValueState.Error);
			}
		},
		//deployment test 27072022
		onShowHelp: function(){
		var url = this.getResourceBundle().getText("helpUrlUpdated").toString().trim();
			window.open(url);
		},
		
		onExit : function () {
			if (this._oPopover) {
				this._oPopover.destroy();
			}
		},

		handleResponsivePopoverPress: function (oEvent) {
			if (!this._oPopover) {
				this._oPopover = sap.ui.xmlfragment("z_m_a1_antragZ_M_A1_ANTRAG.fragment.Popover", this);
				this.getView().addDependent(this._oPopover);
			}

			this._oPopover.openBy(oEvent.getSource());
		},

		handleCloseButton: function (oEvent) {
			this._oPopover.close();
		},
		
		onReset: function() {
			this.onResetInputFields("");
		
			this.onResetInputFields(1);
			this.onResetSegmentedButton(1);

			this.onResetInputFields(2);
			this.onResetSegmentedButton(2);

			this.onResetInputFields(3);
			this.onResetSegmentedButton(3);
			
			var oModel = this.getView().getModel("vertreterModel");
				oModel.setProperty("/vertreterGewaehlt", "none");
				oModel.refresh(true);
			this.byId("idButtonVertreter").setSelectedKey("none");
			this.byId("idSelectVertreter").setSelectedKey("");
			this.byId("idSelectVertreter").setEnabled(false);
			
			this.byId("idSelectDatum").setValue(null);
			this.byId("idSelectGrund").setSelectedKey("");
			this.byId("idSelectLand").setSelectedKey("");
			
			
		},

		onSubmit: function() {

			var oModel = this.getView().getModel();
			// default Personalnummer wenn nicht vertreten wird, Odata Service ersetzt diese durch den angemeldeten Benutzer
			var sPersnr = "00000000";
			
			// get Vertreter
			var oVertreterModel = this.getView().getModel("vertreterModel");
			var bVert = oVertreterModel.getProperty("/vertreterVorhanden");
			var sVert = oVertreterModel.getProperty("/vertreterGewaehlt");
			
			if (bVert === true && sVert === "vertreten") {
			
				sPersnr = this.byId("idSelectVertreter").getSelectedKey();
				if(sPersnr === ""){
				MessageBox.warning(this.getResourceBundle().getText("noVertreterSelected"));
				return;
				}
			}
			
			// get Land
			var sLand = this.byId("idSelectLand").getSelectedKey();
			if (sLand === null || sLand === "") {
				MessageBox.warning(this.getResourceBundle().getText("noCountrySelected"));
				return;
			}
			// get Grund
			var sGrund = this.byId("idSelectGrund").getSelectedKey();
			if (sGrund === null || sGrund === "") {
				MessageBox.warning(this.getResourceBundle().getText("noReasonSelected"));
				return;
			}
			// Date Formatter 
			var dateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
				pattern: "yyyy-MM-ddTKK:mm:ss"
			});
			// get Zeitraum
			var sBegda = this.byId("idSelectDatum").getDateValue();
			if (sBegda === null) {
				MessageBox.warning(this.getResourceBundle().getText("noStartDateSelected"));
				return;
			}
			var sEndda = this.byId("idSelectDatum").getSecondDateValue();
			if (sEndda === null) {
				MessageBox.warning(this.getResourceBundle().getText("noEndDateSelected"));
				return;
			}
			// format date values 
			sBegda = dateFormat.format(sBegda);
			sEndda = dateFormat.format(sEndda);

			var oMainAddress = {
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};

			var oAddress1 = {
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};
			var oAddress2 = {
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};
			var oAddress3 = {
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};
			
			var bAdd1Filled = false;
			var bAdd2Filled = false;
			var bAdd3Filled = false;
			// 1 = 1-3 Beschäftigungsstellen, 2 = keine oder < 3
			var iArt = "2";

			
			// check main Adresse
			if (this.checkAddress("")) {
				// get main Adresse
				oMainAddress = this.getAddress("");
			} else {
				MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
				return;
			}
			// is Adresse 1 selected
			if (this.byId("idOptionAd1").getSelectedKey() !== "keine"){
			// check and get Adresse 1
			if(this.byId("idOptionAd1").getSelectedKey() === "eingabe" && !this.checkAddress(1)){
				MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
				return;
			}else if (this.byId("idOptionAd1").getSelectedKey() === "zweigstelle") {
				oAddress1 = this.getZweigstelle(1);
				bAdd1Filled = true;
			}else{	
				oAddress1 = this.getAddress(1);
				bAdd1Filled = true;
			}
			}
			// is Adresse 2 selected
			if (this.byId("idOptionAd2").getSelectedKey() !== "keine"){
			// check and get Adresse 2
			if(this.byId("idOptionAd2").getSelectedKey() === "eingabe" && !this.checkAddress(2)){
				MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
				return;
			}else if (this.byId("idOptionAd2").getSelectedKey() === "zweigstelle") {
				oAddress2 = this.getZweigstelle(2);
				bAdd2Filled = true;
			}else{	
				oAddress2 = this.getAddress(2);
				bAdd2Filled = true;
			}
			}
			// is Adresse 3 selected
			if (this.byId("idOptionAd3").getSelectedKey() !== "keine"){
			// check and get Adresse 3
			if(this.byId("idOptionAd3").getSelectedKey() === "eingabe" && !this.checkAddress(3)){
				MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
				return;
			}else if (this.byId("idOptionAd3").getSelectedKey() === "zweigstelle") {
				oAddress3 = this.getZweigstelle(3);
				bAdd3Filled = true;
			}else{	
				oAddress3 = this.getAddress(3);
				bAdd3Filled = true;
			}
			}

			// wenn eine weitere Adresse neben der Anschrift ausgefüllt ist setze Art auf "1"
			if(bAdd1Filled === true || bAdd2Filled === true || bAdd3Filled === true){
				iArt = "1";
			}
			// ist keine weitere Adresse neben der Anschrift ausgefüllt kopiere Adressdaten Anschrift in Adresse1 und setze Art auf "1"
			if(iArt === "2"){
				oAddress1 = oMainAddress;
				bAdd1Filled = true;
				// um das Backend von dem Kopieren der Anschrift in Adr1 in Kenntniss zu setzen damit eine Fehlermeldung bei falscher PLZ richtig ausgegeben werden kann wird hier Art=2 mitgegeben
				// iArt = "1";
			}
			
			
			
			var oEntity = {

				"Action": "INS",
				"Pernr": sPersnr,
				"Begda": sBegda,
				"Endda": sEndda,
				"Land": sLand,
				"Ttsc": "",
				//"Ttsc" : "51394",
				"ZzTravelReason": sGrund,
				"Art": iArt,
				"FlagT536cBs1": false,
				"FlagDirektBs1": bAdd1Filled,
				"T536cAnartBs1": "",
				"T536cKeyBs1": "",
				"NameBs1": oAddress1.sBezeichnung,
				"StrasseBs1": oAddress1.sStrasse,
				"HausnrBs1": oAddress1.sHausNr,
				"ZusatzBs1": "",
				"PlzBs1": oAddress1.sPLZ,
				"OrtBs1": oAddress1.sStadt,
				"FlagT536cBs2": false,
				"FlagDirektBs2": bAdd2Filled,
				"T536cAnartBs2": "",
				"T536cKeyBs2": "",
				"NameBs2": oAddress2.sBezeichnung,
				"StrasseBs2": oAddress2.sStrasse,
				"HausnrBs2": oAddress2.sHausNr,
				"ZusatzBs2": "",
				"PlzBs2": oAddress2.sPLZ,
				"OrtBs2": oAddress2.sStadt,
				"FlagT536cBs3": false,
				"FlagDirektBs3": bAdd3Filled,
				"T536cAnartBs3": "",
				"T536cKeyBs3": "",
				"NameBs3": oAddress3.sBezeichnung,
				"StrasseBs3": oAddress3.sStrasse,
				"HausnrBs3": oAddress3.sHausNr,
				"ZusatzBs3": "",
				"PlzBs3": oAddress3.sPLZ,
				"OrtBs3": oAddress3.sStadt,
				"FlagAbl": false,
				"PernrAbl": "00000000",
				"BegdaGez": "00000000",
				"EnddaGez": "00000000",
				"BegdaTez": "00000000",
				"EnddaTez": "00000000",
				"Grund": "0",
				"HeimatIt0006Subtyp": "1",
				"AufenthaltIt0006Subtyp": "",
				"StrasseAufenthalt": oMainAddress.sStrasse,
				"HausnrAufenthalt": oMainAddress.sHausNr,
				"ZusatzAufenthalt": oMainAddress.sBezeichnung,
				"PlzAufenthalt": oMainAddress.sPLZ,
				"OrtAufenthalt": oMainAddress.sStadt,
				"FlagCreateNoA1": false,
				"FlagPreconditions": true,
				"KzAnwerbungOd": "",
				"KzArbeitsvertOd": "",
				"KzEntlassungOd": "",
				"KzAufgabenOd": ""

			};

			// open busy dialog
			sap.ui.core.BusyIndicator.show();
			oModel.create("/ItExtDataDxa1Set", oEntity, {

				success: function(result) {
					// MessageBox.success("Success");
					// sap.ui.core.BusyIndicator.hide();

					// sap.ui.core.BusyIndicator.show();
					oModel.update("/ItExtDataDxa1Set(Action='',Pernr='',Begda=datetime'" + sBegda + "',Endda=datetime'" + sEndda + "')", oEntity, {
						success: function(result) {
							MessageBox.success(this.getResourceBundle().getText("successA1"));
							sap.ui.core.BusyIndicator.hide();
						}.bind(this),

						error: function(oError) {
							
							var sErrorText;
							
							if(oError.responseText){
							try{
									switch(typeof oError.responseText){
										case "string" :
											if(oError.responseText.indexOf("<?xml") == 0){
												var oXML = jQuery.parseXML(oError.responseText);
												var oXMLMsg = oXML.querySelector("message");
												if(oXMLMsg){
													sErrorText = oXMLMsg.textContent;
												}
											}else{
												sErrorText =  JSON.parse(oError.responseText).error.message.value;
											}
											break;
											case "object" :
												if(oError.responseText.message){
														sErrorText = oError.responseText.message.toString();
												}
												if(oError.body){
														sErrorText = oError.body.toString();
												}
												break;
									}
								}catch(err){
									
								}
							}
							MessageBox.error(this.getResourceBundle().getText("errorA1grund") + "\n\n" + sErrorText);
							sap.ui.core.BusyIndicator.hide();
						}.bind(this),
						async: false,
						urlParameters: {}
					});

				}.bind(this),
				error: function(oError) {
						
							var sErrorText = "";
							 if(oError.responseText){
							try{
									switch(typeof oError.responseText){
										case "string" :
											if(oError.responseText.indexOf("<?xml") == 0){
												var oXML = jQuery.parseXML(oError.responseText);
												var oXMLMsg = oXML.querySelector("message");
												if(oXMLMsg){
													sErrorText = oXMLMsg.textContent;
												}
											}else{
												sErrorText =  JSON.parse(oError.responseText).error.message.value;
											}
											break;
											case "object" :
												if(oError.responseText.message){
														sErrorText = oError.responseText.message.toString();
												}
												if(oError.body){
														sErrorText = oError.body.toString();
												}
												break;
									}
								}catch(err){
									
								}
							}
					MessageBox.error(this.getResourceBundle().getText("errorA1") + "\n\n" + sErrorText);
					sap.ui.core.BusyIndicator.hide();
				}.bind(this),
				async: false,
				urlParameters: {}

			});

		}, // onSubmit end
		getResourceBundle: function() {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle();
		}

	});
});

/*	oDataModel.read("/ZweigstellenSet", {

   async: false,

   success: function (oEvent) {

   var map = [];

   var list = [];

   $.each(oEvent.results, function (i, item) {

   list.push(
 {
"Anart": item.Anart,
"Ankey": item.Ankey,
"Antxt": "test",
"City1": item.City1,
"Country": item.Country,
"HouseNum1": item.HouseNum1,
"PostCode1": item.PostCode1,
"Region": item.Region,
"Street2": item.Street 
 }
 );

   map[item.Ankey] = item.Antxt;

  });*/

//  var jModel = new sap.ui.model.json.JSONModel({
//"map": map,

// "ZweigstellenSet": list

//  });
/* var jModel = new sap.ui.model.json.JSONModel();
jModel.setData({ 
          ZweigstellenSet: list
        });*/

//     [{
// "Anart": "test",
// "Ankey": "test",
// "Antxt": "test",
// "City1": "test",
// "Country": "test",
// "HouseNum1": "test",
// "PostCode1": "test",
// "Region": "test",
// "Street2": "test" 
//  },{
// "Anart": "test",
// "Ankey": "test",
// "Antxt": "test",
// "City1": "test",
// "Country": "test",
// "HouseNum1": "test",
// "PostCode1": "test",
// "Region": "test",
// "Street2": "test"
//  }]

/*  this.getView().setModel(jModel, "zweigstellenModel");
  this.onBindSelect("idSelectZweigstelleAd1","zweigstellenModel>Ankey","zweigstellenModel>Antxt","zweigstellenModel>/ZweigstellenSet");
  	var oItemSelectTemplate = new sap.ui.core.Item({
            key : "zweigstellenModel>Ankey",
            text : "zweigstellenModel>Antxt"
    	}); //Define the template for items, which will be inserted inside a select element
		var selectMenu = this.byId("idSelectTest1");
		if(selectMenu){
		selectMenu.bindAggregation("items", "zweigstellenModel>/ZweigstellenSet",oItemSelectTemplate); 
		}

  
  var testModel = sap.ui.getCore().getModel("zweigstellenModel"); 
  
  
  }.bind(this),

   error: function (oError) {

   

  jQuery.sap.log.error("An error occurred while processing StatusSet");

  }.bind(this)

  });*/