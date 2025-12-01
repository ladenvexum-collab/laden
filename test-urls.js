const https = require('https');

const urls = [
    "https://script.google.com/macros/s/AKfycbyS6LLgOAc0to7O6iArAYtHsQMK4KT2TJQ_gj6h7TGKw_srvcX10bpnw0KirVcax6hx/exec",
    "https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec"
];

function post(url, data) {
    return new Promise((resolve, reject) => {
        const dataString = JSON.stringify(data);
        const options = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(dataString)
            }
        };

        const req = https.request(url, options, (res) => {
            // Handle redirects
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                console.log(`Redirecting to: ${res.headers.location}`);
                post(res.headers.location, data).then(resolve).catch(reject);
                return;
            }

            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                resolve({ status: res.statusCode, body });
            });
        });

        req.on('error', (e) => reject(e));
        req.write(dataString);
        req.end();
    });
}

async function testUrl(url) {
    console.log(`Testing URL: ${url}`);
    try {
        const response = await post(url, { events: [] });
        console.log(`Status: ${response.status}`);
        console.log(`Body: ${response.body.substring(0, 500)}...`);

        try {
            const json = JSON.parse(response.body);
            if (json.logs) {
                console.log('Logs found:');
                json.logs.forEach(log => console.log(`  ${log}`));
            }
        } catch (e) {
            console.log('Response is not JSON');
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
    }
    console.log('-------------------');
}

async function main() {
    for (const url of urls) {
        await testUrl(url);
    }
}

main();
