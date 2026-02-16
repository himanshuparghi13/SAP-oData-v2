sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/model/Sorter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/FilterType",
  ],
  function (
    Controller,
    JSONModel,
    MessageToast,
    Sorter,
    Filter,
    FilterOperator,
    FilterType,
  ) {
    "use strict";

    return Controller.extend("sales.controller.SalesOrder", {
      onInit: function () {
        let oModel = this.getOwnerComponent().getModel();

        oModel.read("/A_SalesOrder", {
          success: function (oData) {
            var oJSONModel = new JSONModel({
              A_SalesOrder: oData.results,
            });

            this.getView().setModel(oJSONModel, "local");
          }.bind(this),
        });

        // UI Model
        var oUIModel = new JSONModel({
          isEdit: false,
        });

        this.getView().setModel(oUIModel, "ui");

        // ✅ CREATE ITEMS MODEL
        var oItemsModel = new JSONModel();
        this.getView().setModel(oItemsModel, "itemsModel");

        this._bDescending = false;
      },

      onSelectOrder: function (oEvent) {
        var oSelectedItem = oEvent.getSource().getSelectedItem();

        if (!oSelectedItem) return;
        var oContext = oSelectedItem.getBindingContext("local");

        var sSalesOrder = oContext.getProperty("SalesOrder");

        MessageToast.show("Selected Order: " + sSalesOrder);

        this._loadOrderItems(sSalesOrder);
      },

      onSearch: function (oEvent) {
        var sQuery = oEvent.getParameter("query");
        var oTable = this.byId("salesTable");
        var oBinding = oTable.getBinding("items");

        if (!oBinding) {
          return;
        }

        var aFilters = [];

        if (sQuery && sQuery.length > 0) {
          var oFilter = new Filter({
            filters: [
              new Filter("SalesOrder", FilterOperator.Contains, sQuery),
              new Filter("SoldToParty", FilterOperator.Contains, sQuery),
              new Filter("SalesOrganization", FilterOperator.Contains, sQuery),
            ],
            and: false,
          });
          aFilters.push(oFilter);
        }
        oBinding.filter(aFilters);
      },
      onToggleEdit: function () {
        var oUIModel = this.getView().getModel("ui");

        var bEdit = oUIModel.getProperty("/isEdit");

        oUIModel.setProperty("/isEdit", !bEdit);

        sap.m.MessageToast.show(
          !bEdit ? "Edit Mode Enabled" : "Display Mode Enabled",
        );
      },
      onColumnSort: function () {
        var oTable = this.byId("salesTable");
        var oBinding = oTable.getBinding("items");

        this._bDescending = !this._bDescending;

        var oSorter = new sap.ui.model.Sorter("SalesOrder", this._bDescending);

        oBinding.sort(oSorter);
      },
      _loadOrderItems: function (sSalesOrder) {
        var oModel = this.getView().getModel();
        var that = this;

        oModel.read("/A_SalesOrder('" + sSalesOrder + "')", {
          urlParameters: {
            $expand: "to_Item",
          },

          success: function (oData) {
            var aItems = oData.to_Item.results;

            var oItemsModel = that.getView().getModel("itemsModel");
            
            oItemsModel.setData(aItems);
            console.log(oItemsModel);
          },

          error: function () {
            MessageToast.show("Failed to load items");
          },
        });
      },
    });
  },
);
