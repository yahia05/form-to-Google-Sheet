/*
 * Google Apps Script to append POSTed form data to a Google Sheet
 * Google Documentation: https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app
*/


// Name of the sheet where data will be stored
var sheetName = 'Sheet'

// Script properties to store spreadsheet ID
var scriptProp = PropertiesService.getScriptProperties()

/**
 * Sets up the script by storing the active spreadsheet ID
 * in the script properties.
 * Run this function once to initialize the script.
 */

function initialSetup() {
    var activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet()

    scriptProp.setProperty('key', activeSpreadsheet.getId())
}

/**
 * Handles POST requests to add a new row to the sheet.
 * Expects POST parameters matching the sheet headers.
 *
 * @param {Object} e - Event parameter containing POST data
 * @returns {ContentService.TextOutput} JSON response indicating success or error
 */

function doPost(e) {

    // Try to acquire a lock for up to 5 seconds to prevent concurrent writes

    var lock = LockService.getScriptLock()
    lock.tryLock(5000)

    try {
        //Open the spreadsheet using the stored ID
        var doc = SpreadsheetApp.openById(scriptProp.getProperty('key'))
        var sheet = doc.getSheetByName(sheetName)

        /*
         * Get the headers from the first row
         * sheet.getRange(row, column, numRows, numColumns)
         *   - row: starting row
         *   - column: starting column
         *   - numRows: number of rows to select
         *   - numColumns: number of columns to select
        */
        var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]

        //Determine the next empty row
        var nextRow = sheet.getLastRow() + 1

        /* 
         * this maps each header to the incoming POST parameter
         * Every column in the sheet must exactly match the form field names
        */
        var newRow = headers.map(function (header) {
            return e.parameter[header];
        })

        // write the prepared row into the next available row 
        sheet.getRange(nextRow, 1, 1, newRow.length).setValues([newRow])

        //Return success response
        return ContentService
            .createTextOutput(JSON.stringify({ 'result': 'success', 'row': nextRow }))
            .setMimeType(ContentService.MimeType.JSON)
    }

    // If an error occurs, return a JSON object with the error details
    catch (e) {
        return ContentService
            .createTextOutput(JSON.stringify({ 'result': 'error', 'error': e }))
            .setMimeType(ContentService.MimeType.JSON)
    }

    //Release the lock so other requests can proceed
    finally {
        lock.releaseLock()
    }
}