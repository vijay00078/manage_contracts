sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History"
], function (Controller, History) {
    "use strict";

    return Controller.extend("managecontracts.controller.Detail", {

        onInit: function () {
            this.oRouter = this.getOwnerComponent().getRouter();
            this.oRouter.getRoute("detail").attachPatternMatched(this._onContractMatched, this);
            this.oRouter.getRoute("create").attachPatternMatched(this._onCreateMatched, this);
        },

        _onContractMatched: function (oEvent) {
            const sContractId = oEvent.getParameter("arguments").id;
            const oModel = this.getView().getModel();
            const aContracts = oModel.getProperty("/contracts");
            
            const oContract = aContracts.find(c => c.id === sContractId);
            
            if (oContract) {
                // Deep copy to buffer for immutability
                oModel.setProperty("/draft", JSON.parse(JSON.stringify(oContract)));
                this._setMode("display");
            } else {
                // If contract not found, go to empty detail
                this.oRouter.navTo("master");
            }
        },

        _onCreateMatched: function () {
            const oModel = this.getView().getModel();
            const aContracts = oModel.getProperty("/contracts") || [];
            
            const oNewContract = {
                id: "4000000" + (aContracts.length + 1), // Auto-gen simple ID
                type: "CQ",
                salesOrg: "",
                distChannel: "",
                division: "00",
                soldTo: "",
                soldToName: "",
                validFrom: new Date().toISOString().split('T')[0],
                validTo: "",
                netValue: 0,
                currency: "USD",
                status: "Open",
                items: []
            };

            oModel.setProperty("/draft", oNewContract);
            this._setMode("create");
        },

        onNavBack: function () {
            const sPreviousHash = History.getInstance().getPreviousHash();
            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.oRouter.navTo("master", {}, true);
            }
        },

        _setMode: function (sMode) {
            const oModel = this.getView().getModel();
            oModel.setProperty("/ui/mode", sMode);
            oModel.setProperty("/ui/isEdit", sMode === 'edit' || sMode === 'create');
            oModel.setProperty("/ui/activeTab", "header"); // Reset tab
        },

        navigateToEdit: function () {
            this._setMode("edit");
        },

        // --- Document Editing Logic ---

        onCustomerChange: function (oEvent) {
            const sCustId = oEvent.getParameter("selectedItem").getKey();
            const oModel = this.getView().getModel();
            const aCustomers = oModel.getProperty("/customers");
            
            const oCustomer = aCustomers.find(c => c.id === sCustId);
            oModel.setProperty("/draft/soldTo", sCustId);
            oModel.setProperty("/draft/soldToName", oCustomer ? oCustomer.name : "");
        },

        onMaterialChange: function (oEvent) {
            const oInput = oEvent.getSource();
            const sMatId = oInput.getValue();
            const oContext = oInput.getBindingContext(); // Gets path like /draft/items/0
            const sPath = oContext.getPath();
            
            const oModel = this.getView().getModel();
            const aMaterials = oModel.getProperty("/materials");
            const oMaterial = aMaterials.find(m => m.id === sMatId);
            
            if (oMaterial) {
                oModel.setProperty(sPath + "/description", oMaterial.name);
                oModel.setProperty(sPath + "/netPrice", oMaterial.price);
                oModel.setProperty(sPath + "/uom", oMaterial.uom);
            }
            
            this._recalculateLineItem(sPath);
        },

        onQuantityOrPriceChange: function (oEvent) {
            const sPath = oEvent.getSource().getBindingContext().getPath();
            this._recalculateLineItem(sPath);
        },

        _recalculateLineItem: function (sPath) {
            const oModel = this.getView().getModel();
            const oItem = oModel.getProperty(sPath);
            
            const nQty = parseFloat(oItem.quantity) || 0;
            const nPrice = parseFloat(oItem.netPrice) || 0;
            const nNetValue = nQty * nPrice;
            
            oModel.setProperty(sPath + "/netValue", nNetValue);
            this._recalculateTotal();
        },

        _recalculateTotal: function () {
            const oModel = this.getView().getModel();
            const aItems = oModel.getProperty("/draft/items") || [];
            
            const nTotal = aItems.reduce((sum, item) => sum + (parseFloat(item.netValue) || 0), 0);
            oModel.setProperty("/draft/netValue", nTotal);
        },

        onAddItem: function () {
            const oModel = this.getView().getModel();
            const aItems = oModel.getProperty("/draft/items") || [];
            
            const nextItemNo = aItems.length > 0 
                ? String(Math.max(...aItems.map(i => parseInt(i.itemNo, 10))) + 10) 
                : "10";

            aItems.push({
                itemNo: nextItemNo,
                material: "",
                description: "",
                quantity: 1,
                uom: "PC",
                netPrice: 0,
                netValue: 0
            });

            oModel.setProperty("/draft/items", aItems);
            oModel.refresh(true); 
        },

        onRemoveItem: function (oEvent) {
            const oItem = oEvent.getParameter("listItem");
            const sPath = oItem.getBindingContext().getPath();
            const iIndex = parseInt(sPath.split("/").pop(), 10);
            
            const oModel = this.getView().getModel();
            const aItems = oModel.getProperty("/draft/items");
            
            aItems.splice(iIndex, 1); // Remove item
            oModel.setProperty("/draft/items", aItems);
            this._recalculateTotal();
            oModel.refresh(true);
        },

        // --- Save / Cancel Actions ---
        saveContract: function () {
            const oModel = this.getView().getModel();
            const sMode = oModel.getProperty("/ui/mode");
            const oDraft = oModel.getProperty("/draft");
            let aContracts = oModel.getProperty("/contracts");

            if (sMode === 'create') {
                aContracts.push(JSON.parse(JSON.stringify(oDraft)));
                this.oRouter.navTo("detail", { id: oDraft.id }, true);
            } else {
                // Update existing
                const iIndex = aContracts.findIndex(c => c.id === oDraft.id);
                if (iIndex > -1) {
                    aContracts[iIndex] = JSON.parse(JSON.stringify(oDraft));
                }
                this._setMode("display");
            }

            oModel.setProperty("/contracts", aContracts);
            oModel.refresh(true);
        },

        cancelEdit: function () {
            const oModel = this.getView().getModel();
            const sMode = oModel.getProperty("/ui/mode");
            
            if (sMode === 'create') {
                this.oRouter.navTo("master");
            } else {
                // Revert to original display mode state
                const aContracts = oModel.getProperty("/contracts");
                const oDraft = oModel.getProperty("/draft");
                const oOriginal = aContracts.find(c => c.id === oDraft.id);
                
                if (oOriginal) {
                    oModel.setProperty("/draft", JSON.parse(JSON.stringify(oOriginal)));
                }
                this._setMode("display");
            }
        }
    });
});
