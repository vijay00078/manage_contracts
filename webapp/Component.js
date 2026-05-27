sap.ui.define([
    "sap/ui/core/UIComponent",
    "managecontracts/model/models",
    "sap/ui/model/json/JSONModel"
], (UIComponent, models, JSONModel) => {
    "use strict";

    // --- Mock Data ---
    const MOCK_CUSTOMERS = [
        { id: '1000001', name: 'Inland Inc.' },
        { id: '1000002', name: 'Global Retail Corp' },
        { id: '1000003', name: 'Tech Solutions LLC' },
    ];

    const MOCK_MATERIALS = [
        { id: 'TG0011', name: 'Standard Widget', price: 25.50, uom: 'PC' },
        { id: 'TG0012', name: 'Premium Widget', price: 45.00, uom: 'PC' },
        { id: 'SRV001', name: 'Consulting Service', price: 150.00, uom: 'HR' },
    ];

    const INITIAL_CONTRACTS = [
        {
            id: '40000001', type: 'CQ', salesOrg: '1000', distChannel: '10', division: '00',
            soldTo: '1000001', soldToName: 'Inland Inc.', validFrom: '2025-01-01', validTo: '2025-12-31',
            netValue: 2550.00, currency: 'USD', status: 'In Process',
            items: [
                { itemNo: '10', material: 'TG0011', description: 'Standard Widget', quantity: 100, uom: 'PC', netPrice: 25.50, netValue: 2550.00 }
            ]
        },
        {
            id: '40000002', type: 'WK', salesOrg: '1000', distChannel: '20', division: '00',
            soldTo: '1000002', soldToName: 'Global Retail Corp', validFrom: '2025-06-01', validTo: '2026-05-31',
            netValue: 45000.00, currency: 'USD', status: 'Open',
            items: [
                { itemNo: '10', material: 'TG0012', description: 'Premium Widget', quantity: 1000, uom: 'PC', netPrice: 45.00, netValue: 45000.00 }
            ]
        }
    ];

    return UIComponent.extend("managecontracts.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // Set up central State Model
            const oData = {
                contracts: INITIAL_CONTRACTS,
                customers: MOCK_CUSTOMERS,
                materials: MOCK_MATERIALS,
                ui: {
                    mode: 'list',     // display, edit, create
                    isEdit: false,    // mapped boolean for easy XML binding
                    activeTab: 'header'
                },
                draft: {}             // Buffer for edit/create
            };

            const oModel = new JSONModel(oData);
            this.setModel(oModel);

            // enable routing
            this.getRouter().initialize();
        }
    });
});