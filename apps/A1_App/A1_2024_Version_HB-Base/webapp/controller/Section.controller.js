sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageBox",
	"sap/ui/model/json/JSONModel"
], function (Controller, MessageBox, JSONModel) {
	"use strict";

	return Controller.extend("z_a1antrag_roos_it.controller.Section", {

		onInit: function () {

			// set default Option for all 

			var oViewModel = new JSONModel({
				sbranch1: false,
				sbranch2: false,
				sbranch3: false
			});

			this.getView().setModel(oViewModel, "viewModel");

			var oViewSwitchModel = new JSONModel({
				sSwitchModel1: false,
				sSwitchModel2: false
			});

			this.getView().setModel(oViewSwitchModel, "viewSwitchModel");

			//ändern auf view model
			this.selectedOption = "eingabe";
			var oSelectionModel = new JSONModel({
				selectedOptionAd1: this.selectedOption,
				selectedOptionAd2: this.selectedOption,
				selectedOptionAd3: this.selectedOption,
				selectedOptionAd4: this.selectedOption,
				selectedOptionAd5: "keine",
				selectedOptionAd6: "keine",
				selectedOptionAd7: this.selectedOption
			});
			this.getView().setModel(oSelectionModel, "selectionModel");

			var oZweigstellenModel = new JSONModel({
				zweigstellenVorhanden: false,
				zweigstellenVorhanden1: false,
				zweigstellenVorhanden2: false,
				zweigstellenVorhanden3: false
			});
			this.getView().setModel(oZweigstellenModel, "zweigstellenModel");

			var oVertreterModel = new JSONModel({
				vertreterVorhanden: false,
				vertreterGewaehlt: "none"
			});
			this.getView().setModel(oVertreterModel, "vertreterModel");

			var oDauerauftrag = new JSONModel({
				dauerauftragAn: false
			});
			this.getView().setModel(oDauerauftrag, "dauerauftragModel");

			var oTtigkeitDEModel = new JSONModel({
				eingabeAdresse: "0"
			});
			this.getView().setModel(oTtigkeitDEModel, "taetigkeitDEModel");

			// attach listener for ButtonMenu changes Arbeitsort-1
			this.byId("idOptionAd1").attachSelect(function (oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("selectionModel");
				oModel.setProperty("/selectedOptionAd1", selectedKey);
				oModel.refresh(true);
				if (selectedKey === "zweigstelle") {
					// get Zweigstelle
					var oZweigstelle = this.getView().byId("idSelectZweigstelleAd1").getSelectedItem().getBindingContext().getObject();
					// set Input Fields to Address Data
					this._onZweigstelleSelected(oZweigstelle, 1);
				} else if (selectedKey === "eingabe") {
					// reset Input Fields
					this._onResetInputFields(1);
				}
			}.bind(this));

			// attach listener for ButtonMenu changes Arbeitsort-2
			this.byId("idOptionAd2").attachSelect(function (oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("selectionModel");
				oModel.setProperty("/selectedOptionAd2", selectedKey);
				oModel.refresh(true);
				if (selectedKey === "zweigstelle") {
					// get Zweigstelle
					var oZweigstelle = this.getView().byId("idSelectZweigstelleAd2").getSelectedItem().getBindingContext().getObject();
					// set Input Fields to Address Data
					this._onZweigstelleSelected(oZweigstelle, 2);
				} else if (selectedKey === "eingabe") {
					// reset Input Fields
					this._onResetInputFields(2);
				}
			}.bind(this));

			// attach listener for ButtonMenu changes Arbeitsort-3
			this.byId("idOptionAd3").attachSelect(function (oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("selectionModel");
				oModel.setProperty("/selectedOptionAd3", selectedKey);
				oModel.refresh(true);
				if (selectedKey === "zweigstelle") {
					// get Zweigstelle
					var oZweigstelle = this.getView().byId("idSelectZweigstelleAd3").getSelectedItem().getBindingContext().getObject();
					// set Input Fields to Address Data
					this._onZweigstelleSelected(oZweigstelle, 3);
				} else if (selectedKey === "eingabe") {
					// reset Input Fields
					this._onResetInputFields(3);
				}
			}.bind(this));

			// attach listener for Vertreter ButtonMenu changes
			this.byId("idButtonVertreter").attachSelect(function (oEvent) {
				var selectedKey = oEvent.getParameter("key");
				var oModel = this.getView().getModel("vertreterModel");
				oModel.setProperty("/vertreterGewaehlt", selectedKey);
				oModel.refresh(true);
				var bVertVorhanden = oModel.getProperty("/vertreterVorhanden");
				if (bVertVorhanden === true && selectedKey === "vertreten") {
					// enable Vertreter Select
					this.getView().byId("idSelectVertreter").setEnabled(true);
				} else if (selectedKey === "none") {
					// disable Vertreter Select
					this.getView().byId("idSelectVertreter").setEnabled(false);
					this.getView().byId("idSelectVertreter").setSelectedKey("");
				}
			}.bind(this));

		},
		// onInit end	

		onAfterRendering: function () {
			if (!this._oPopover) {
				this._oPopover = sap.ui.xmlfragment("z_a1antrag_roos_it.fragment.Popover", this);
				this.getView().addDependent(this._oPopover);
			}

			this._oPopover.openBy(this.byId("idInfoBtn"));

			var oModel = this.getView().getModel();
			oModel.read("/VertreterSet/$count", {
				async: false,
				success: function (oData, response) {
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

		getResourceBundle: function () {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle();
		},

		/**
		 * Updates the model with the user comments on Products.
		 * @function
		 * @param {sap.ui.base.Event} oEvent object of the user input
		 */

		onAdressAdd1: function () {
			this.getView().byId("FormContainerAdress2").setVisible(true);
			this.getView().byId("idMenuButtonAd1").setEnabled(true);
			this.getView().byId("idMenuItemAdr2").setVisible(false);
			this.getView().byId("idMenuItemAdr4").setVisible(false);
			this.getView().byId("idAddAd1").setEnabled(false);
		},

		onAdressAdd2: function () {
			this.getView().byId("FormContainerAdress3").setVisible(true);
			this.getView().byId("idAddAd2").setEnabled(false);
			this.getView().byId("idDeleteAd2").setEnabled(false);
			this.getView().byId("idMenuItemAdr2").setVisible(true);
			this.getView().byId("idMenuItemAdr4").setVisible(true);
		},

		onAdressDelete2: function () {
			this._onResetInputFields(2);
			this._onResetSegmentedButton(2);
			this.getView().byId("idMenuButtonAd1").setEnabled(false);
			this.getView().byId("FormContainerAdress2").setVisible(false);
			this.getView().byId("idAddAd1").setEnabled(true);
		},

		onAdressDelete3: function () {
			this._onResetInputFields(3);
			this._onResetSegmentedButton(3);
			this.getView().byId("FormContainerAdress3").setVisible(false);
			this.getView().byId("idAddAd2").setEnabled(true);
			this.getView().byId("idDeleteAd2").setEnabled(true);
			this.getView().byId("idMenuItemAdr2").setVisible(false);
			this.getView().byId("idMenuItemAdr4").setVisible(false);
		},

		onZweigstelleChanged: function (oEvent) {
			var sId = oEvent.getParameters().id;
			var oZweigstelle = oEvent.getSource().getSelectedItem().getBindingContext().getObject();
			if (sId.includes("Ad1")) {
				this._onZweigstelleSelected(oZweigstelle, 1);
			} else if (sId.includes("Ad2")) {
				this._onZweigstelleSelected(oZweigstelle, 2);
			} else if (sId.includes("Ad3")) {
				this._onZweigstelleSelected(oZweigstelle, 3);
			} else if (sId.includes("Ad4")) {
				this._onZweigstelleSelected(oZweigstelle, 4);
			} else if (sId.includes("Ad5")) {
				this._onZweigstelleSelected(oZweigstelle, 5);
			} else if (sId.includes("Ad6")) {
				this._onZweigstelleSelected(oZweigstelle, 6);
			} else if (sId.includes("Ad7")) {
				this._onZweigstelleSelected(oZweigstelle, 7);
			}
		},

		onCopyAdress: function (oEvent) {
			var sAdr = oEvent.getParameters().id;
			sAdr = sAdr.substr(sAdr.length - 1, sAdr.length);
			if (sAdr === "u") {
				sAdr = "";
			}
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
			switch (sKey) {
			case "":
				/*oAddress = this._getAddress(sAdr);
				this._onPasteAdress(oAddress, "");*/
				this.byId("idOptionAd2").setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd2", "eingabe");
				oSelectionModel.refresh(true);
				oAddress = this._getAddress(sAdr);
				this._onPasteAdress(oAddress, 2);

				break;
			case "1":
				/*this.byId("idOptionAd1").setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd1", "eingabe");
				oSelectionModel.refresh(true);
				oAddress = this._getAddress(sAdr);
				this._onPasteAdress(oAddress, 1);*/
				this.byId("idOptionAd3").setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd3", "eingabe");
				oSelectionModel.refresh(true);
				oAddress = this._getAddress(sAdr);
				this._onPasteAdress(oAddress, 3);
				break;
			default:

				break;
			}
		},

		onValidateDescription: function (oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 30) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},

		onValidateStreet: function (oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 33) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},

		onValidateHouseNumber: function (oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 9) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},

		onValidatePLZ: function (oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 10) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},

		onValidateCity: function (oEvent) {
			var sText = oEvent.getParameter('value');
			if (sText.length > 34) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
			} else if (sText.length >= 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.Success);
			} else if (sText.length < 1) {
				oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
			}
		},

		onValidateSelectDAInput: function (oEvent) {
			var sSelectedKey = oEvent.getSource().getSelectedKey();
			//console.log(sSelectedKey);
			var oModel = this.getView().getModel("taetigkeitDEModel");
			oModel.setProperty("/eingabeAdresse", sSelectedKey);
			oModel.refresh(true);
			
			var oSelectionModel = this.getView().getModel("selectionModel");
			if (sSelectedKey === "1") {
				oSelectionModel.setProperty("/selectedOptionAd7", "zweigstelle");
				this._onBindingChangeDE();
/*
				var sObjectPath = "/LandSet('DE')";
				this.getView().bindElement({
					path: sObjectPath,
					events: {
						change: this._onBindingChangeDE.bind(this),
					}
				});
*/

			} else {
				this._onResetInputFields(7);
			}
		},

		onLandChangeX: function (oEvent) {

			//	var selectedKey = oEvent.getSource().getSelectedKey();
			//var selectedKey = oEvent.getParameter("key");
			var sId = oEvent.getParameters().id;

			var oContext = oEvent.getSource().getSelectedItem().getBindingContext();
			var sPath = oContext.sPath;

			var sLand = oEvent.getSource().getCustomData()[0].getValue();
			var bValue = oContext.getObject().hasZweigstellen;
			if (oContext) {
				this.getView().getModel("viewModel").setProperty("/" + sLand, bValue);
			}
			this._bindZweigstelle(sPath, sLand, bValue, null);
		},

		_bindZweigstelle: function (sPath, sLand, hasZweigstellen, selectedKey) {
			sap.ui.core.BusyIndicator.show(400);
			var oSelect;
			var iAd;
			if (sLand === 'sbranch1') {
				oSelect = this.getView().byId("idSelectZweigstelleAd4");
				iAd = "4";
			} else if (sLand === 'sbranch2') {
				oSelect = this.getView().byId("idSelectZweigstelleAd5");
				iAd = "5";
			} else if (sLand === 'sbranch3') {
				oSelect = this.getView().byId("idSelectZweigstelleAd6");
				iAd = "6";
			}

			if (selectedKey === null) {
				var selectedKey = this.byId("idOptionAd" + iAd).getSelectedKey();
			}

			//if Zweigstelle is used, get the information from the backend
			if(selectedKey == "zweigstelle" && hasZweigstellen){
				oSelect.bindAggregation('items', {
					path: sPath + '/LandToZweigstelle',
					events: {
						dataReceived: function (oEvent) {
							// get Zweigstelle
							var oZweigstelle = oEvent.getParameters().data.results[0];
							// set Input Fields to Address Data
							this._onZweigstelleSelected(oZweigstelle, iAd);
							sap.ui.core.BusyIndicator.hide();
						}.bind(this)

					},
					template: new sap.ui.core.ListItem({
						key: '{Ankey}',
						text: '{Antxt}'
					})

				})
			} else {
				// reset Input Fields
				this._onResetInputFields(iAd);
				sap.ui.core.BusyIndicator.hide();
			}
		},

		onSegmentedButtonChange: function (oEvent) {
			var sId = oEvent.getParameters().id;
			var selectedKey = oEvent.getSource().getProperty("key");

			var sPath,
				sLand,
				bValue;

			let iNumberOfInputBlock = 0;
			if (sId.includes("Ad4")) {
				iNumberOfInputBlock = 1;
			} else if (sId.includes("Ad5")) {
				iNumberOfInputBlock = 2;
			} else if (sId.includes("Ad6")) {
				iNumberOfInputBlock = 3;
			}

			if(iNumberOfInputBlock != 0){
				let oSelectedItem = this.getView().byId("idSelectEinsatzland"+iNumberOfInputBlock).getSelectedItem()
				//intercept button click if input is empty
				if(oSelectedItem != null){
					sPath = oSelectedItem.getBindingContext().sPath;
					sLand = 'sbranch'+iNumberOfInputBlock;
					bValue = oSelectedItem.getBindingContext().getObject().hasZweigstellen;
					this._bindZweigstelle(sPath, sLand, bValue, selectedKey);
				}
			}
			

		},

		onValidateDACheckbox: function () {
			var oView = this.getView(),
				oElementBinding = oView.getElementBinding(),
				oModel = oView.getModel();
			var bValue = this.getView().getModel("dauerauftragModel").getProperty("/dauerauftragAn");
			
			if (oElementBinding && bValue == true) {
				oView.unbindElement();
				//oModel.updateBindings(true);
				//oModel.refresh();
				console.log("oElementBinding && bValue == true");
			}

			
			if (bValue == true) {
				this._onResetInputFields(1);
				this._onResetSegmentedButton(1);
				this._onResetInputFields(2);
				this._onResetSegmentedButton(2);
				this._onResetInputFields(3);
				this._onResetSegmentedButton(3);
				this.byId("idSelectLand").setSelectedKey("");
			} else {
				this.getView().getModel("viewModel").setProperty("/land1", null);
				this.getView().getModel("viewModel").setProperty("/sbranch1", false);
				this.getView().getModel("viewModel").setProperty("/land2", null);
				this.getView().getModel("viewModel").setProperty("/sbranch2", false);
				this.getView().getModel("viewModel").setProperty("/land3", null);
				this.getView().getModel("viewModel").setProperty("/sbranch3", false);

				this.getView().getModel("viewSwitchModel").setProperty("/sSwitchModel1", false);
				this.getView().getModel("viewSwitchModel").setProperty("/sSwitchModel2", false);

				this.getView().getModel("zweigstellenModel").setProperty("/zweigstellenVorhanden", false);

				this.getView().byId("idSelectDAInput").setSelectedKey("0");
				this.getView().getModel("selectionModel").setProperty("/selectedOptionAd7", "eingabe");
				this.getView().getModel("taetigkeitDEModel").setProperty("/eingabeAdresse", "0");
				this._onResetInputFields(4);
				this._onResetSegmentedButton(4);
				this._onResetInputFields(5);
				this._onResetSegmentedButton(5);
				this._onResetInputFields(6);
				this._onResetSegmentedButton(6);
				this._onResetInputFields(7);
			}
		},

		handleDateChange: function (oEvent) {
			var bValid = oEvent.getParameter("valid");
			var oEventSource = oEvent.getSource();

			this._iEvent++;

			if (bValid) {
				oEventSource.setValueState(sap.ui.core.ValueState.None);
			} else {
				oEventSource.setValueState(sap.ui.core.ValueState.Error);
			}
		},

		onPressSegmentedButton: function (oEvent) {
			var sId = oEvent.getParameters().id;
			//var oZweigstelle = oEvent.getSource().getSelectedItem().getBindingContext().getObject();
			if (sId.includes("Ad4")) {
				//	this._onResetInputFields(4);
			} else if (sId.includes("Ad5")) {
				//	this._onResetInputFields(5);
			} else if (sId.includes("Ad6")) {
				//	this._onResetInputFields(6);
			}

		},

		/**
		 * 
		 * @function
		 * @private
		 */

		_onZweigstelleSelected: function (oZweigstelle, iAd) {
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

		_onPasteAdress: function (oAddress, iAd) {
			// set Input Fields to Adresse
			this.getView().byId("idInputBezeichnungAd" + iAd).setValue(oAddress.sBezeichnung);
			this.getView().byId("idInputBezeichnungAd" + iAd).fireLiveChange({
				value: oAddress.sBezeichnung
			});
			this.getView().byId("idInputStrasseAd" + iAd).setValue(oAddress.sStrasse);
			this.getView().byId("idInputStrasseAd" + iAd).fireLiveChange({
				value: oAddress.sStrasse
			});
			this.getView().byId("idInputHausNrAd" + iAd).setValue(oAddress.sHausNr);
			this.getView().byId("idInputHausNrAd" + iAd).fireLiveChange({
				value: oAddress.sHausNr
			});
			this.getView().byId("idInputPlzAd" + iAd).setValue(oAddress.sPLZ);
			this.getView().byId("idInputPlzAd" + iAd).fireLiveChange({
				value: oAddress.sPLZ
			});
			this.getView().byId("idInputStadtAd" + iAd).setValue(oAddress.sStadt);
			this.getView().byId("idInputStadtAd" + iAd).fireLiveChange({
				value: oAddress.sStadt
			});
		},

		_onBindingChange: function () {
			var oView = this.getView(),
				oElementBinding = oView.getElementBinding(),
				oModel = oView.getModel();
			// No data for the binding
			if (!oElementBinding.getBoundContext()) {
				return;
			} else {
				oModel.read(oElementBinding.sPath + "/LandToZweigstelle/$count", {
					async: false,
					success: function (oData, response) {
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

		onLandChanged: function (oEvent) {
			//braucht man A1 Bescheinigung (nicht Dauerauftrag)zweigstelle:4-6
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
				this._onResetInputFields(1);
				this._onResetSegmentedButton(1);
			}
			var sSelectedOption2 = oSelectionModel.getProperty("/selectedOptionAd2");
			if (sSelectedOption2 === "zweigstelle") {
				this._onResetInputFields(2);
				this._onResetSegmentedButton(2);
			}
			var sSelectedOption3 = oSelectionModel.getProperty("/selectedOptionAd3");
			if (sSelectedOption3 === "zweigstelle") {
				this._onResetInputFields(3);
				this._onResetSegmentedButton(3);
			}

		},

		_onResetSegmentedButton: function (iAd) {
			var oSelectionModel = this.getView().getModel("selectionModel");

			if (iAd == "5" || iAd == "6") {
				this.byId("idOptionAd" + iAd).setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd" + iAd, "keine");
			} else {
				this.byId("idOptionAd" + iAd).setSelectedKey("eingabe");
				oSelectionModel.setProperty("/selectedOptionAd" + iAd, "eingabe");
			}
			oSelectionModel.refresh(true);
		},

		_onResetInputFields: function (iAd) {
			// set Input Fields to Adresse
			if (iAd == "") {

			} else {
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

			}
		},

		_onBindingChangeDE: function (evt) {
			sap.ui.core.BusyIndicator.show(400);
			this.getView().byId("idSelectZweigstelleAd7").unbindItems();
			var oView = this.getView(),
				//oElementBinding = oView.getElementBinding(),
				oModel = oView.getModel();
			// No data for the binding
			let oElementBindingsPath = "/LandSet('DE')"
			//oModel.read(oElementBinding.sPath + "/LandToZweigstelle/$count", {
			oModel.read(oElementBindingsPath + "/LandToZweigstelle/$count", {
				async: false,
				success: function (oData, response) {
					var oZModel = this.getView().getModel("zweigstellenModel");
					if (oData === "0") {
						console.log("oData==0");
                        console.log(oData);
						// keine Zweigstellen in ausgewähltem Land
						// clear Adressfelder
						oZModel.setProperty("/zweigstellenVorhanden", false);
						oZModel.refresh(true);
						sap.ui.core.BusyIndicator.hide();
					} else {
						this.getView().byId("idSelectZweigstelleAd7").bindItems({
							path: oElementBindingsPath + "/LandToZweigstelle",
							template: new sap.ui.core.ListItem({
								key: '{Ankey}',
								text: '{Antxt}'
							}),
							events: {
								dataReceived: function(){
									this.getView().byId("idSelectZweigstelleAd7").setSelectedIndex(0);
									oZModel.setProperty("/zweigstellenVorhanden", true);
									oZModel.refresh(true);
									var oZweigstelle = this.getView().byId("idSelectZweigstelleAd7").getSelectedItem().getBindingContext().getObject();
									this._onZweigstelleSelected(oZweigstelle, 7);
									sap.ui.core.BusyIndicator.hide();
								}.bind(this)
							}
						})
						
					}
				}.bind(this),
				error: function (oError){
					sap.ui.core.BusyIndicator.hide();
				}
			});
		},

		_getAddress: function (iAd) {
			return {
				sBezeichnung: this.byId("idInputBezeichnungAd" + iAd).getValue(),
				sStrasse: this.byId("idInputStrasseAd" + iAd).getValue(),
				sHausNr: this.byId("idInputHausNrAd" + iAd).getValue(),
				sPLZ: this.byId("idInputPlzAd" + iAd).getValue(),
				sStadt: this.byId("idInputStadtAd" + iAd).getValue()
			};
		},

		_checkAddress: function (iAd) {
			if (iAd == "") {

			} else {
				var oInputField = this.byId("idInputBezeichnungAd" + iAd);
				if (oInputField.getValueState() === "None") {
					oInputField.setValueState("Error");
					oInputField.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
					return false;
				} else if (oInputField.getValueState() === "Error") {
					return false;
				}
				var oInputField1 = this.byId("idInputStrasseAd" + iAd);
				if (oInputField1.getValueState() === "None") {
					oInputField1.setValueState("Error");
					oInputField1.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
					return false;
				} else if (oInputField1.getValueState() === "Error") {
					return false;
				}
				var oInputField2 = this.byId("idInputHausNrAd" + iAd);
				if (oInputField2.getValueState() === "None") {
					oInputField2.setValueState("Error");
					oInputField2.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
					return false;
				} else if (oInputField2.getValueState() === "Error") {
					return false;
				}
				var oInputField3 = this.byId("idInputPlzAd" + iAd);
				if (oInputField3.getValueState() === "None") {
					oInputField3.setValueState("Error");
					oInputField3.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
					return false;
				} else if (oInputField3.getValueState() === "Error") {
					return false;
				}
				var oInputField4 = this.byId("idInputStadtAd" + iAd);
				if (oInputField4.getValueState() === "None") {
					oInputField4.setValueState("Error");
					oInputField4.setValueStateText(this.getResourceBundle().getText("valueStateTextFieldRequired"));
					return false;
				} else if (oInputField4.getValueState() === "Error") {
					return false;
				}
				return true;
			}
		},

		_getZweigstelle: function (iAd) {
			var oZweigstelle = this.getView().byId("idSelectZweigstelleAd" + iAd).getSelectedItem().getBindingContext().getObject();
			return {
				sBezeichnung: oZweigstelle.Antxt,
				sStrasse: oZweigstelle.Street,
				sHausNr: oZweigstelle.HouseNum1,
				sPLZ: oZweigstelle.PostCode1,
				sStadt: oZweigstelle.City1
			};
		},

		onExit: function () {
			if (this._oPopover) {
				this._oPopover.destroy();
			}
		},

		handleResponsivePopoverPress: function (oEvent) {
			if (!this._oPopover) {
				this._oPopover = sap.ui.xmlfragment("z_a1antrag_roos_it.fragment.Popover", this);
				this.getView().addDependent(this._oPopover);
			}
			this._oPopover.openBy(oEvent.getSource());
		},

		handleCloseButton: function (oEvent) {
			this._oPopover.close();
		},

		onReset: function () {
			var oDAModel = this.getView().getModel("dauerauftragModel");
			var bDAValue = oDAModel.getProperty("/dauerauftragAn");

			for (let i = 1; i < 7; i++) {
				this._onResetInputFields(i);
				this._onResetSegmentedButton(i);
			}
			this._onResetInputFields(7);
			this._onResetInputFields("");

			var oTaModel = this.getView().getModel("taetigkeitDEModel");
			var oModel = this.getView().getModel("vertreterModel");
			oModel.setProperty("/vertreterGewaehlt", "none");
			oModel.refresh(true);
			this.byId("idButtonVertreter").setSelectedKey("none");
			this.byId("idSelectVertreter").setSelectedKey("");
			this.byId("idSelectVertreter").setEnabled(false);

			this.byId("idSelectDatum").setValue(null);
			if (bDAValue == true) {
				this.byId("idSelectEinsatzland1").setSelectedKey("");
				this.byId("idSelectEinsatzland2").setSelectedKey("");
				this.byId("idSelectEinsatzland3").setSelectedKey("");
				this.byId("idSelectDAInput").setSelectedKey("0");

				oTaModel.setProperty("/eingabeAdresse", "0");

				this.getView().getModel("viewModel").setProperty("/sbranch1", false);
				this.getView().getModel("viewModel").setProperty("/sbranch2", false);
				this.getView().getModel("viewModel").setProperty("/sbranch3", false);

				this.getView().getModel("viewSwitchModel").setProperty("/sSwitchModel1", false);
				this.getView().getModel("viewSwitchModel").setProperty("/sSwitchModel2", false);

			} else {
				this.byId("idSelectLand").setSelectedKey("");
			}

		},

		onSwitchHandleChange: function (oEvent) {
			var bState = oEvent.getParameter("state");
			var sId = oEvent.getParameters().id;

			if (bState === true) {
				if (sId.includes("switch01")) {
					this.byId("idSelectEinsatzland2").setEnabled(true);
					this.byId("id1SBAd5").setEnabled(true);
					this.byId("id3SBAd5").setEnabled(true);
				} else {
					this.byId("idSelectEinsatzland3").setEnabled(true);
					this.byId("id1SBAd6").setEnabled(true);
					this.byId("id3SBAd6").setEnabled(true);
				}

			} else {
				if (sId.includes("switch01")) {
					this.byId("idSelectEinsatzland2").setEnabled(false);
					this.byId("idSelectEinsatzland2").setSelectedKey("");

					this._onResetInputFields(5);
					this.byId("id1SBAd5").setEnabled(false);
					this.byId("id2SBAd5").setEnabled(false);
					this.byId("id3SBAd5").setEnabled(false);

					this._onResetSegmentedButton(5);

					this.byId("idSelectEinsatzland3").setSelectedKey("");
					this.byId("idSelectEinsatzland3").setEnabled(false);

					this._onResetInputFields(6);
					this.byId("id1SBAd6").setEnabled(false);
					this.byId("id2SBAd6").setEnabled(false);
					this.byId("id3SBAd6").setEnabled(false);
					this._onResetSegmentedButton(6);

					this.byId("switch02").setState(false);
				} else {
					this.byId("idSelectEinsatzland3").setEnabled(false);
					this.byId("idSelectEinsatzland3").setSelectedKey("");
					this._onResetInputFields(6);
					this.byId("id1SBAd6").setEnabled(false);
					this.byId("id2SBAd6").setEnabled(false);
					this.byId("id3SBAd6").setEnabled(false);
					this._onResetSegmentedButton(5);
				}
			}

		},

		onSubmit: function () {
			var oModel = this.getView().getModel();
			// default Personalnummer wenn nicht vertreten wird, Odata Service ersetzt diese durch den angemeldeten Benutzer
			var sPersnr = "00000000";

			// get Vertreter
			var oVertreterModel = this.getView().getModel("vertreterModel");
			var bVert = oVertreterModel.getProperty("/vertreterVorhanden");
			var sVert = oVertreterModel.getProperty("/vertreterGewaehlt");

			if (bVert === true && sVert === "vertreten") {
				sPersnr = this.byId("idSelectVertreter").getSelectedKey();
				if (sPersnr === "") {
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

			// is Adresse 1 selected
			if (this.byId("idOptionAd1").getSelectedKey() !== "keine") {
				// check and get Adresse 1
				if (this.byId("idOptionAd1").getSelectedKey() === "eingabe" && !this._checkAddress(1)) {
					MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
					return;
				} else if (this.byId("idOptionAd1").getSelectedKey() === "zweigstelle") {
					oAddress1 = this._getZweigstelle(1);
					bAdd1Filled = true;
				} else {
					oAddress1 = this._getAddress(1);
					bAdd1Filled = true;
				}
			}
			// is Adresse 2 selected
			if (this.byId("FormContainerAdress2").getVisible() === true) {
				// check and get Adresse 2
				if (this.byId("idOptionAd2").getSelectedKey() === "eingabe" && !this._checkAddress(2)) {
					MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
					return;
				} else if (this.byId("idOptionAd2").getSelectedKey() === "zweigstelle") {
					oAddress2 = this._getZweigstelle(2);
					bAdd2Filled = true;
				} else {
					oAddress2 = this._getAddress(2);
					bAdd2Filled = true;
				}
			}
			// is Adresse 3 selected
			if (this.byId("FormContainerAdress3").getVisible() === true) {
				// check and get Adresse 3
				if (this.byId("idOptionAd3").getSelectedKey() === "eingabe" && !this._checkAddress(3)) {
					MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
					return;
				} else if (this.byId("idOptionAd3").getSelectedKey() === "zweigstelle") {
					oAddress3 = this._getZweigstelle(3);
					bAdd3Filled = true;
				} else {
					oAddress3 = this._getAddress(3);
					bAdd3Filled = true;
				}
			}

			// wenn eine weitere Adresse neben der Anschrift ausgefüllt ist setze Art auf "1"
			if (bAdd1Filled === true || bAdd2Filled === true || bAdd3Filled === true) {
				iArt = "1";
			}
			// ist keine weitere Adresse neben der Anschrift ausgefüllt kopiere Adressdaten Anschrift in Adresse1 und setze Art auf "1"
			if (iArt === "2") {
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
				"StrasseAufenthalt": "",
				"HausnrAufenthalt": "",
				"ZusatzAufenthalt": "",
				"PlzAufenthalt": "",
				"OrtAufenthalt": "",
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

				success: function (result) {
					console.log("Anlage hat geklappt");
					// MessageBox.success("Success");
					// sap.ui.core.BusyIndicator.hide();

					// sap.ui.core.BusyIndicator.show();
					oModel.update("/ItExtDataDxa1Set(Action='',Pernr='',Begda=datetime'" + sBegda + "',Endda=datetime'" + sEndda + "')", oEntity, {
						success: function (result) {
							MessageBox.success(this.getResourceBundle().getText("successA1"));
							this.setZipCodeHouseNumberValueState({"sValueState" : "Success"});
							sap.ui.core.BusyIndicator.hide();
						}.bind(this),

						error: function (oError) {

							var sErrorText;

							if (oError.responseText) {
								try {
									switch (typeof oError.responseText) {
									case "string":
										if (oError.responseText.indexOf("<?xml") == 0) {
											var oXML = jQuery.parseXML(oError.responseText);
											var oXMLMsg = oXML.querySelector("message");
											if (oXMLMsg) {
												sErrorText = oXMLMsg.textContent;
											}
										} else {
											sErrorText = JSON.parse(oError.responseText).error.message.value;
										}
										break;
									case "object":
										if (oError.responseText.message) {
											sErrorText = oError.responseText.message.toString();
										}
										if (oError.body) {
											sErrorText = oError.body.toString();
										}
										break;
									}
								} catch (err) {

								}
							}
							MessageBox.error(sErrorText + "\n\n" + this.getResourceBundle().getText("incorrectAddressInput"));
							sap.ui.core.BusyIndicator.hide();
						}.bind(this),
						async: false,
						urlParameters: {}
					});

				}.bind(this),
				error: function (oError) {

					var sErrorText = "";
					if (oError.responseText) {
						try {
							switch (typeof oError.responseText) {
							case "string":
								if (oError.responseText.indexOf("<?xml") == 0) {
									var oXML = jQuery.parseXML(oError.responseText);
									var oXMLMsg = oXML.querySelector("message");
									if (oXMLMsg) {
										sErrorText = oXMLMsg.textContent;
									}
								} else {
									sErrorText = JSON.parse(oError.responseText).error.message.value;
								}
								break;
							case "object":
								if (oError.responseText.message) {
									sErrorText = oError.responseText.message.toString();
								}
								if (oError.body) {
									sErrorText = oError.body.toString();
								}
								break;
							}
						} catch (err) {

						}
					}

					let sFullErrorText = this.getResourceBundle().getText("errorA1");
					// hide error Text if it is a certain unreadable one
					// Es ist ein Fehler aufgetreten. Message ID: HRPAYDESV Message Number: 100.
					if(sErrorText.includes("HRPAYDESV Message Number: 100")){
						// noop
					}else{
						sFullErrorText = sFullErrorText + "\n\n" + sErrorText;
					}
					this.setZipCodeHouseNumberValueState({"sValueState" : "Warning", "sValueStateText": this.getResourceBundle().getText("valueStateTextErrorA1")});
					MessageBox.error(sFullErrorText);
					sap.ui.core.BusyIndicator.hide();
				}.bind(this),
				async: false,
				urlParameters: {}

			});

		}, // onSubmit end

		/**
		 * 	Setzt den Success oder Error status von den Postleitzahl und Hausnummer Feldern. Ändert nur Felder, die manuell befüllt wurden
		 *  @param sValueState : Status auf den es gesetzt werden soll
		 */
		/**
		 * 	Setzt den Success oder Error status von den Postleitzahl und Hausnummer Feldern. Ändert nur Felder, die manuell befüllt wurden
		 *  @param oParams : Parameter
		 * 	{
		 * 		sValueState : neuer Status, auf den gesetzt werden soll,
		 * 		sValueStateText : neuer Text. Wird nur gesetzt, falls ungleich undefined
		 * 		
		 * 	}
		 * 
		 * 
		 */
		setZipCodeHouseNumberValueState(oParams){
			if(typeof oParams != 'object'){
				console.error("Wrong parameter for setZipCodeHouseNumberValueState");
			};
			let view = this.getView();
			let bSetValueStateText = !!oParams.sValueStateText;

			for(let i=0;i<4;i++){
				let sFieldNameSuffix = i==0? "7" : i;
				if(i==0 || view.byId("idOptionAd"+sFieldNameSuffix).getSelectedKey() === "eingabe")
				{
					let oPlzInput = view.byId("idInputPlzAd"+sFieldNameSuffix);
					if(oPlzInput.getValue()!=""){
						oPlzInput.setValueState(oParams.sValueState);
						if(bSetValueStateText) oPlzInput.setValueStateText(oParams.sValueStateText);
					};

					let oHausnrInput = view.byId("idInputHausNrAd"+sFieldNameSuffix);
					if(oHausnrInput.getValue()!=""){
						oHausnrInput.setValueState(oParams.sValueState); 
						if(bSetValueStateText) oHausnrInput.setValueStateText(oParams.sValueStateText);
					}
				}
			}
		},

		onSubmitDauerauftrag: function () {
			var oModel = this.getView().getModel();
			// default Personalnummer wenn nicht vertreten wird, Odata Service ersetzt diese durch den angemeldeten Benutzer
			var sPersnr = "00000000";

			// get Vertreter
			var oVertreterModel = this.getView().getModel("vertreterModel");
			var bVert = oVertreterModel.getProperty("/vertreterVorhanden");
			var sVert = oVertreterModel.getProperty("/vertreterGewaehlt");

			if (bVert === true && sVert === "vertreten") {
				sPersnr = this.byId("idSelectVertreter").getSelectedKey();
				if (sPersnr === "") {
					MessageBox.warning(this.getResourceBundle().getText("noVertreterSelected"));
					return;
				}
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

			//main Adresse in Deutschland
			var oMainAddressDe = {
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};

			//EinsatzLand 1
			var oEinsatzLand1 = {
				sLand: "",
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};

			//EinsatzLand 2
			var oEinsatzLand2 = {
				sLand: "",
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};

			//EinsatzLand 3
			var oEinsatzLand3 = {
				sLand: "",
				sBezeichnung: "",
				sStrasse: "",
				sHausNr: "",
				sPLZ: "",
				sStadt: ""
			};

			var sTypeBs1 = "",
				sTypeBs2 = "",
				sTypeBs3 = "";

			var sLand2 = "";
			var sLand3 = "";

			// check main Adresse in DE
			// wenn HB location oder eingabe dann (sTypeTaetigkeitDe) TypeTaetigkeitDe "2", wenn keine Eingabe dann "3", wenn überhaupt kein T in D dann "4"
			var oTtigkeitModel = this.getView().getModel("taetigkeitDEModel").getProperty("/eingabeAdresse");
			var sTypeTaetigkeitDe = "";
			if (oTtigkeitModel === "0" && this._checkAddress(7)) {
				sTypeTaetigkeitDe = "2";
				oMainAddressDe = this._getAddress(7);
			} else if (oTtigkeitModel === "0" && !this._checkAddress(7)) {
				MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
				return;
			} else if (oTtigkeitModel === "1") {
				sTypeTaetigkeitDe = "2";
				oMainAddressDe = this._getAddress(7);
			} else if (oTtigkeitModel === "2") {
				sTypeTaetigkeitDe = "3";
			} else if (oTtigkeitModel === "3") {
				sTypeTaetigkeitDe = "4";
			}

			// check and get Einsatzland 1
			// get Land
			var sLand1 = this.byId("idSelectEinsatzland1").getSelectedKey();
			if (sLand1 === null || sLand1 === "") {
				MessageBox.warning(this.getResourceBundle().getText("noCountrySelected"));
				return;
			}
			if (this.byId("idOptionAd4").getSelectedKey() === "eingabe" && !this._checkAddress(4)) {
				MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
				return;
			} else if (this.byId("idOptionAd4").getSelectedKey() === "eingabe" && this._checkAddress(4)) {
				oEinsatzLand1 = this._getAddress(4);
				oEinsatzLand1.sLand = sLand1;
				sTypeBs1 = "2"
			} else if (this.byId("idOptionAd4").getSelectedKey() === "zweigstelle") {
				oEinsatzLand1 = this._getZweigstelle(4);
				oEinsatzLand1.sLand = sLand1;
				sTypeBs1 = "2"
			} else if (this.byId("idOptionAd4").getSelectedKey() === "keine") {
				oEinsatzLand1.sLand = sLand1;
				sTypeBs1 = "3";
			}

			// check and get Einsatzland 2
			var bValue2 = this.byId("switch01").getState();
			if (bValue2 === true) {
				//if (this.byId("idOptionAd5").getSelectedKey() !== "keine") {
				sLand2 = this.byId("idSelectEinsatzland2").getSelectedKey();
				if (sLand2 === null || sLand2 === "") {
					MessageBox.warning(this.getResourceBundle().getText("noCountrySelected"));
					return;
				}
				if (this.byId("idOptionAd5").getSelectedKey() === "eingabe" && !this._checkAddress(5)) {
					MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
					return;
				} else if (this.byId("idOptionAd5").getSelectedKey() === "zweigstelle") {
					oEinsatzLand2 = this._getZweigstelle(5);
					oEinsatzLand2.sLand = sLand2;
					sTypeBs2 = "2";
				} else if (this.byId("idOptionAd5").getSelectedKey() === "eingabe" && this._checkAddress(5)) {
					oEinsatzLand2 = this._getAddress(5);
					oEinsatzLand2.sLand = sLand2;
					sTypeBs2 = "2";
				} else if (this.byId("idOptionAd5").getSelectedKey() === "keine" && sLand2) {
					oEinsatzLand2.sLand = sLand2;
					sTypeBs2 = "3";
				}
			} else {
				oEinsatzLand2.sLand = "";
			}

			// check and get Einsatzland 3
			var bValue3 = this.byId("switch02").getState();
			if (bValue3 === true) {
				//if (this.byId("idOptionAd5").getSelectedKey() !== "keine") {
				sLand3 = this.byId("idSelectEinsatzland3").getSelectedKey();
				if (sLand3 === null || sLand3 === "") {
					MessageBox.warning(this.getResourceBundle().getText("noCountrySelected"));
					return;
				}
				if (this.byId("idOptionAd6").getSelectedKey() === "eingabe" && !this._checkAddress(6)) {
					MessageBox.warning(this.getResourceBundle().getText("incorrectAddressInput"));
					return;
				} else if (this.byId("idOptionAd6").getSelectedKey() === "zweigstelle") {
					oEinsatzLand3 = this._getZweigstelle(6);
					oEinsatzLand3.sLand = sLand3;
					sTypeBs2 = "2";
				} else if (this.byId("idOptionAd6").getSelectedKey() === "eingabe" && this._checkAddress(6)) {
					oEinsatzLand3 = this._getAddress(6);
					oEinsatzLand3.sLand = sLand3;
					sTypeBs3 = "2";
				} else if (this.byId("idOptionAd6").getSelectedKey() === "keine" && sLand3) {
					oEinsatzLand3.sLand = sLand3;
					sTypeBs3 = "3";
				}
			} else {
				oEinsatzLand3.sLand = "";
			}

			var oEntity = {

				"Action": "INS",
				"Pernr": sPersnr,
				"Begda": sBegda,
				"Endda": sEndda,

				"HeimatIt0006Subtyp": "1",
				"KvArt": "",
				"Sva05Mnrbv": "",
				"KzWeitereTaetigkeit": false,
				// wenn HB location oder eingabe dann "2", wenn keine Eingabe dann "3", wenn überhaupt kein T in D dann "4"
				"TypeTaetigkeitDe": sTypeTaetigkeitDe,

				"T536cAnartTaetigkeitDe": "",
				"T536cKeyTaetigkeitDe": "",
				"NameTaetigkeitDe": oMainAddressDe.sBezeichnung,
				"StrasseTaetigkeitDe": oMainAddressDe.sStrasse,
				"HausnrTaetigkeitDe": oMainAddressDe.sHausNr,
				"ZusatzTaetigkeitDe": "",
				"PlzTaetigkeitDe": oMainAddressDe.sPLZ,
				"OrtTaetigkeitDe": oMainAddressDe.sStadt,
				"T536cAnartBv1": "",
				"T536cKeyBv1": "",
				//TypeBs1 auf "2" wennn ein Einsatzland gibt, sonst auf ""
				"TypeBs1": sTypeBs1,
				"T536cAnartBs1": "",
				"T536cKeyBs1": "",
				"LandBs1": oEinsatzLand1.sLand,
				"NameBs1": oEinsatzLand1.sBezeichnung,
				"StrasseBs1": oEinsatzLand1.sStrasse,
				"HausnrBs1": oEinsatzLand1.sHausNr,
				"ZusatzBs1": "",
				"PlzBs1": oEinsatzLand1.sPLZ,
				"OrtBs1": oEinsatzLand1.sStadt,
				//TypeBs2 auf "2" wennn ein Einsatzland gibt, sonst auf ""
				"TypeBs2": sTypeBs2,
				"T536cAnartBs2": "",
				"T536cKeyBs2": "",
				"LandBs2": oEinsatzLand2.sLand,
				"NameBs2": oEinsatzLand2.sBezeichnung,
				"StrasseBs2": oEinsatzLand2.sStrasse,
				"HausnrBs2": oEinsatzLand2.sHausNr,
				"ZusatzBs2": "",
				"PlzBs2": oEinsatzLand2.sPLZ,
				"OrtBs2": oEinsatzLand2.sStadt,
				//TypeBs3 auf "2" wennn ein Einsatzland gibt, sonst auf ""
				"TypeBs3": sTypeBs3,
				"T536cAnartBs3": "",
				"T536cKeyBs3": "",
				"LandBs3": oEinsatzLand3.sLand,
				"NameBs3": oEinsatzLand3.sBezeichnung,
				"StrasseBs3": oEinsatzLand3.sStrasse,
				"HausnrBs3": oEinsatzLand3.sHausNr,
				"ZusatzBs3": "",
				"PlzBs3": oEinsatzLand3.sPLZ,
				"OrtBs3": oEinsatzLand3.sStadt

			};
			// open busy dialog
			sap.ui.core.BusyIndicator.show();
			oModel.create("/DauerantragSet", oEntity, {

				success: function (result) {
					// MessageBox.success("Success");
					// sap.ui.core.BusyIndicator.hide();

					// sap.ui.core.BusyIndicator.show();
					oModel.update("/DauerantragSet(Pernr='',Begda=datetime'" + sBegda + "',Endda=datetime'" + sEndda + "')", oEntity, {
						success: function (result) {
							MessageBox.success(this.getResourceBundle().getText("successDAA1"));
							sap.ui.core.BusyIndicator.hide();
						}.bind(this),

						error: function (oError) {

							var sErrorText;

							if (oError.responseText) {
								try {
									switch (typeof oError.responseText) {
									case "string":
										if (oError.responseText.indexOf("<?xml") == 0) {
											var oXML = jQuery.parseXML(oError.responseText);
											var oXMLMsg = oXML.querySelector("message");
											if (oXMLMsg) {
												sErrorText = oXMLMsg.textContent;
											}
										} else {
											sErrorText = JSON.parse(oError.responseText).error.message.value;
										}
										break;
									case "object":
										if (oError.responseText.message) {
											sErrorText = oError.responseText.message.toString();
										}
										if (oError.body) {
											sErrorText = oError.body.toString();
										}
										break;
									}
								} catch (err) {

								}
							}
							MessageBox.error(sErrorText + "\n\n" + this.getResourceBundle().getText("incorrectAddressInput"));
							sap.ui.core.BusyIndicator.hide();
						}.bind(this),
						async: false,
						urlParameters: {}
					});

				}.bind(this),
				error: function (oError) {

					var sErrorText = "";
					if (oError.responseText) {
						try {
							switch (typeof oError.responseText) {
							case "string":
								if (oError.responseText.indexOf("<?xml") == 0) {
									var oXML = jQuery.parseXML(oError.responseText);
									var oXMLMsg = oXML.querySelector("message");
									if (oXMLMsg) {
										sErrorText = oXMLMsg.textContent;
									}
								} else {
									sErrorText = JSON.parse(oError.responseText).error.message.value;
								}
								break;
							case "object":
								if (oError.responseText.message) {
									sErrorText = oError.responseText.message.toString();
								}
								if (oError.body) {
									sErrorText = oError.body.toString();
								}
								break;
							}
						} catch (err) {

						}
					}
					MessageBox.error(sErrorText + "\n\n" + this.getResourceBundle().getText("errorA1"));
					sap.ui.core.BusyIndicator.hide();
				}.bind(this),
				async: false,
				urlParameters: {}

			});

		}, // onSubmitDA end

	});
});