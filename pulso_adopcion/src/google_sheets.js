import { google } from 'googleapis';
import dotenv from 'dotenv';

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Project root directory
const rootPath = path.resolve(__dirname, '..');

// Load environment variables
const envResult = dotenv.config({
    path: path.join(rootPath, '.env')
});

if (envResult.error) {
    throw envResult.error;
}

const spreadsheetId = process.env.SPREAD_SHEET_ID;

if (!spreadsheetId) {
    throw new Error('SPREAD_SHEET_ID is missing');
}

if (!process.env.GOOGLE_KEY_JSON_PATH) {
    throw new Error('GOOGLE_KEY_JSON_PATH is missing');
}

// Google authentication
const auth = new google.auth.GoogleAuth({
    keyFile: path.resolve(
        rootPath,
        process.env.GOOGLE_KEY_JSON_PATH
    ),
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
});

// Google Sheets connection
const sheets = google.sheets({
    version: 'v4',
    auth
});


export async function add_dataset(dataset, sheetName) {
    if (dataset.length === 0) {
        console.log(`No records to upload to ${sheetName}`);
        return;
    }

    const headers = Object.keys(dataset[0]);

    const rows = dataset.map(row =>
        headers.map(header =>
            Number.isNaN(row[header]) ? 'NaN' : row[header] ?? ''
        )
    );

    // Check if the sheet contains data
    const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `'${sheetName}'`
    });

    const isEmpty = !response.data.values?.length;

    if (isEmpty) {

        // First upload: include headers
        await sheets.spreadsheets.values.update({
            spreadsheetId,
            range: `'${sheetName}'!A1`,
            valueInputOption: 'RAW',
            requestBody: {
                values: [headers, ...rows]
            }
        });

    } else {

        // Append new records without headers
        await sheets.spreadsheets.values.append({
            spreadsheetId,
            range: `'${sheetName}'!A1`,
            valueInputOption: 'RAW',
            insertDataOption: 'INSERT_ROWS',
            requestBody: {
                values: rows
            }
        });

    }

    console.log(`${dataset.length} records uploaded to ${sheetName}`);
   
}