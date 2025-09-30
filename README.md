# Form Submission to Google Sheet

This HTML form submits data to a Google Sheet via Google Apps Script.

## Setup

1. Copy the HTML file.
2. Deploy the Google Apps Script as a Web App (`Anyone, even anonymous`).
3. Replace `const scriptURL = "Your Script URL";` with your Web App URL.
4. Ensure your Sheet headers match the form `name` attributes: `nom`, `email`, `tel`, `formation`, `pack`, `message`.
5. Open the HTML in a browser and submit the form.
