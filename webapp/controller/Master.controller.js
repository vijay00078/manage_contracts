sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("managecontracts.controller.Master", {

        onInit: function () {
            this.oRouter = this.getOwnerComponent().getRouter();
            // Automatically navigate to first item if desktop, but let's just let it load detailEmpty by default
        },

        onUpdateFinished: function (oEvent) {
            // Update the item count
            const sTitle = "Items (" + oEvent.getParameter("total") + ")";
            this.byId("listInfo").setText(sTitle);
        },

        onSearch: function (oEvent) {
            const sQuery = oEvent.getParameter("newValue");
            const aFilters = [];

            if (sQuery) {
                // Filter by ID or Sold-To Name
                aFilters.push(new Filter({
                    filters: [
                        new Filter("id", FilterOperator.Contains, sQuery),
                        new Filter("soldToName", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            const oList = this.byId("contractsList");
            const oBinding = oList.getBinding("items");
            oBinding.filter(aFilters);
        },

        onContractSelect: function (oEvent) {
            // Get the list item, either from the listItem parameter or from the event source
            let oItem = oEvent.getParameter("listItem") || oEvent.getSource();
            let oContext = oItem.getBindingContext();
            let oContract = oContext.getObject();

            this.oRouter.navTo("detail", {
                id: oContract.id
            }, false); // false means don't replace history
        },

        onCreateContract: function () {
            // Deselect master list
            this.byId("contractsList").removeSelections(true);
            this.oRouter.navTo("create");
        }
    });
});
