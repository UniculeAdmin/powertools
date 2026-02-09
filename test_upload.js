const fs = require('fs');

async function testUpload() {
    // 1. Login
    console.log("Logging in...");
    const loginRes = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'ADMIN1234' })
    });

    if (!loginRes.ok) {
        console.error("Login failed", await loginRes.text());
        return;
    }

    const { token } = await loginRes.json();
    console.log("Got token:", token.substring(0, 10) + "...");

    // 2. Create Dummy File
    fs.writeFileSync('test_image.txt', 'dummy image content');

    // 3. Upload
    console.log("Uploading file...");
    const formData = new FormData();
    const file = new Blob([fs.readFileSync('test_image.txt')], { type: 'text/plain' });
    formData.append('image', file, 'test_image.txt');

    const uploadRes = await fetch('http://localhost:3000/api/upload', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + token
        },
        body: formData
    });

    if (uploadRes.ok) {
        const data = await uploadRes.json();
        console.log("Upload Success:", data);
    } else {
        console.error("Upload Failed:", uploadRes.status, await uploadRes.text());
    }
}

testUpload();
