const http = require('http');

function request(path, method, body, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                let parsedData = {};
                try {
                    parsedData = data ? JSON.parse(data) : {};
                } catch (e) {
                    parsedData = { error: "Non-JSON response", raw: data };
                }
                resolve({ status: res.statusCode, data: parsedData });
            });
        });

        req.on('error', reject);

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runTests() {
    console.log("--- Starting Security Verification ---\n");

    // 1. Test Public Endpoint (Init)
    try {
        const res = await request('/api/init', 'GET');
        if (res.status === 200) console.log("✅ Public Endpoint (/api/init) - Accessible");
        else console.log(`❌ Public Endpoint Failed: ${res.status}`);
    } catch (e) { console.log("❌ Public Endpoint Error:", e.message); }

    // 2. Test Protected Endpoint WITHOUT Token
    try {
        const res = await request('/api/brands', 'POST', { name: "HackerBrand", logo: "x", website: "x" });
        if (res.status === 401) console.log("✅ Protected Endpoint (No Token) - Blocked (401)");
        else console.log(`❌ Protected Endpoint (No Token) Failed: Expected 401, got ${res.status}`);
    } catch (e) { console.log("❌ Protected Endpoint Error:", e.message); }

    // 3. Login to get Token
    let token = '';
    try {
        const res = await request('/api/login', 'POST', { username: 'admin', password: 'ADMIN1234' });
        if (res.status === 200 && res.data.token) {
            token = res.data.token;
            console.log("✅ Login - Successful");
        } else {
            console.log("❌ Login Failed");
            return;
        }
    } catch (e) { console.log("❌ Login Error:", e.message); return; }

    // 4. Test Protected Endpoint WITH Token
    try {
        const res = await request('/api/brands', 'POST', { name: "TestBrand", logo: "/images/test.png", website: "https://test.com" }, token);
        if (res.status === 200) console.log("✅ Protected Endpoint (With Token) - Success");
        else console.log(`❌ Protected Endpoint (With Token) Failed: ${res.status} - ${JSON.stringify(res.data)}`);
    } catch (e) { console.log("❌ Protected Endpoint Error:", e.message); }

    // 5. Test Validation (Bad Data)
    try {
        const res = await request('/api/brands', 'POST', { name: "", logo: "", website: "" }, token); // Empty name
        if (res.status === 400) console.log("✅ Validation (Bad Data) - Blocked (400)");
        else console.log(`❌ Validation Failed: Expected 400, got ${res.status} - ${JSON.stringify(res.data)}`);
    } catch (e) { console.log("❌ Validation Error:", e.message); }

    console.log("\n--- Verification Complete ---");
}

runTests();
