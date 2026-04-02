sap.ui.define([
	], function () {
		"use strict";

		return {
			/**
			 * Rounds the currency value to 2 digits
			 *
			 * @public
			 * @param {string} sValue value to be formatted
			 * @returns {string} formatted currency value with 2 digits
			 */
			currencyValue : function (sValue) {
				if (!sValue) {
					return "";
				}

				return parseFloat(sValue).toFixed(2);
			},

			kategorieText: function (sKategorie) {
			var resourceBundle = this.getView().getModel("i18n").getResourceBundle();
			switch (sKategorie) {
				case 0:
					return resourceBundle.getText("category0");
				case 1:
					return resourceBundle.getText("category1short");
				case 2:
					return resourceBundle.getText("category2short");
				case 3:
					return resourceBundle.getText("category3short");
				default:
					return sKategorie+"Hoppla";
			}
		},
			StatusText: function (sStatus) {
			var resourceBundle = this.getView().getModel("i18n").getResourceBundle();
			switch (sStatus) {
				case 'Gueltig':
					return resourceBundle.getText("masterListObjectStatus1");
				default:
					return resourceBundle.getText("masterListObjectStatus2");
			}
		},
		StatusState: function (sStatus) {
			
			switch (sStatus) {
				case 'Gueltig':
					return 'Success';
				case '':
					return 'Warning';
				default:
					return 'Warning';
			}
		}
		};

	}
);