/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["sales/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
