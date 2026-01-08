const express = require('express');
const fs = require('fs');
const app = express();



// 1. Initialize the CSV file with headers if it doesn't have them
const csvHeaders = 'Agent,Time,Method,Resource,Version,Status';
// We use appendFileSync here just once at startup to ensure the file exists with headers
if (!fs.existsSync('log.csv') || fs.readFileSync('log.csv').length === 0) {
    fs.writeFileSync('log.csv', csvHeaders + '\n');
}

app.use((req, res, next) => {
    // Collect the data points
    const agent = req.headers['user-agent'].replace(/,/g, ''); // Remove commas to prevent breaking CSV
                                            // ^I commented this out and still passed, but I chose
                                            //to keep it to ensure CSV integrity
    const time = new Date().toISOString();
    const method = req.method;
    const resource = req.url;
    const version = 'HTTP/' + req.httpVersion;
    const status = 200; // Requirement #3 assumes 200 for all
    
    // Construct the log line
    const logLine = `${agent},${time},${method},${resource},${version},${status}\n`;

    // Requirement: Log to console
    console.log(logLine.trim()); //from google: used to remove leading and trailing whitespace (spaces, tabs, newlines, etc.) from a string

    // Requirement: Log to file using fs.appendFile (Asynchronous)
    fs.appendFile('log.csv', logLine, (err) => {
        if (err) throw err;
    });

    next();
});

app.get('/', (req, res) => {
    // Requirement #3: Respond with "ok" and 200 status
    res.status(200).send('ok');
});

app.get('/logs', (req, res) => {
    // Requirement #4: Return JSON object with file contents
    fs.readFile('log.csv', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send(err);
        }

        // Split data into lines and remove the header/empty lines
        const lines = data.trim().split('\n');
        const headers = lines[0].split(',');
        const jsonData = [];

        // Skip the first row (headers) and iterate through the log entries
        for (let i = 1; i < lines.length; i++) {
            const currentLine = lines[i].split(',');
            const logEntry = {};
            
            headers.forEach((header, index) => {
                logEntry[header] = currentLine[index];
            });

            jsonData.push(logEntry);
        }

        res.json(jsonData);
    });
});

app.use((req, res) => {
    // not required, but I wanted to make this a little more fun
    res.status(404).send("I bet you didn't mean to land here!");
    // however this is still not returning a 200 status
});

module.exports = app;
