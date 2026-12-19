
export async function encryptFile(file, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    const key = await crypto.subtle.deriveKey({
        name: "PBKDF2",
        salt,
        iterations: 100000,
        hash: "SHA-256"
    }, keyMaterial, {
        name: "AES-GCM",
        length: 256
    }, false, ["encrypt"]);

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        await file.arrayBuffer()
    );

    const data = new Uint8Array(28 + encrypted.byteLength);
    data.set(salt);
    data.set(iv, 16);
    data.set(new Uint8Array(encrypted), 28);

    return new Blob([data]);
}

export async function decryptFile(encryptedFile, password) {
    const data = new Uint8Array(await encryptedFile.arrayBuffer());

    const salt = data.slice(0, 16);
    const iv = data.slice(16, 28);
    const encrypted = data.slice(28);

    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    const key = await crypto.subtle.deriveKey({
        name: "PBKDF2",
        salt,
        iterations: 100000,
        hash: "SHA-256"
    }, keyMaterial, {
        name: "AES-GCM",
        length: 256
    }, false, ["decrypt"]);

    const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        encrypted
    );

    return new Blob([decrypted], { type: "application/pdf" });
}

export async function uploadFile(file) {
    const form = new FormData();
    form.append("file", file, "encrypted-file");

    const response = await fetch("/upload", {
        method: "POST",
        body: form
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Upload failed.");
    }

    return data.cid;
}

export async function downloadFile(cid) {
    const response = await fetch(
        `https://gateway.pinata.cloud/ipfs/${cid}`
    );

    if (!response.ok) {
        throw new Error("Unable to retrieve document from IPFS.");
    }

    return await response.blob();
}
