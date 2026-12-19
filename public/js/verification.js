
import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.5/+esm";

export async function verifyDocument(contract, id, file) {
    if (!file) throw new Error("Select a document.");

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        await file.arrayBuffer()
    );

    const hash = ethers.hexlify(new Uint8Array(hashBuffer));

    const result = await contract.verifyIntegrity(id, hash);

    return result;
}
