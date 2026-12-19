
import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.5/+esm";
import {
    encryptFile,
    uploadFile,
    downloadFile,
    decryptFile
} from "./ipfs.js";

export async function createIdentity(contract, signer, employee, file, password) {
    if (!file || !password || !employee) {
        throw new Error("Complete all fields.");
    }

    if (!ethers.isAddress(employee)) {
        throw new Error("Invalid employee address.");
    }

    const address = await signer.getAddress();
    const role = await contract.roleOf(address);

    if (role !== "HR" && role !== "Admin") {
        throw new Error("HR only.");
    }

    const existingId = await contract.identityOf(employee);

    if (existingId !== ethers.ZeroHash) {
        throw new Error("Identity already exists.");
    }

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        await file.arrayBuffer()
    );

    const hash = ethers.hexlify(new Uint8Array(hashBuffer));
    const encrypted = await encryptFile(file, password);
    const cid = await uploadFile(encrypted);

    const tx = await contract.createIdentity(employee, cid, hash);
    const receipt = await tx.wait();

    const event = receipt.logs
        .map(log => {
            try {
                return contract.interface.parseLog(log);
            } catch {
                return null;
            }
        })
        .find(log => log?.name === "IdentityCreated");

    if (!event) throw new Error("Identity creation event not found.");

    return {
        id: event.args.id,
        hash,
        cid
    };
}


export async function getIdentity(contract, id) {
    if (!id) throw new Error("Enter an identity ID.");

    const identity = await contract.getIdentity(id);

    return {
        employee: identity.employee,
        identifier: identity.identifier,
        cid: identity.cid,
        dataHash: identity.dataHash,
        createdAt: new Date(
            Number(identity.createdAt) * 1000
        ).toLocaleString()
    };
}

export async function getIdentityByWallet(contract, address) {
    if (!ethers.isAddress(address)) {
        throw new Error("Invalid wallet address.");
    }

    const id = await contract.identityOf(address);

    if (id === ethers.ZeroHash) {
        throw new Error("No identity found for this wallet.");
    }

    return await getIdentity(contract, id);
}

export async function updateIdentity(contract, signer, id, file, password) {
    if (!id || !file || !password) {
        throw new Error("Complete all fields.");
    }

    const address = await signer.getAddress();
    const role = await contract.roleOf(address);

    if (role !== "HR" && role !== "Admin") {
        throw new Error("HR only.");
    }

    await contract.updateIdentity.staticCall(
        id,
        "preflight",
        ethers.ZeroHash
    );

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        await file.arrayBuffer()
    );

    const hash = ethers.hexlify(new Uint8Array(hashBuffer));
    const encrypted = await encryptFile(file, password);
    const cid = await uploadFile(encrypted);

    const tx = await contract.updateIdentity(id, cid, hash);
    await tx.wait();

    return { cid, hash };
}

export async function downloadIdentity(contract, id, password) {
    if (!id || !password) {
        throw new Error("Complete all fields.");
    }

    const identity = await contract.getIdentity(id);

    const encrypted = await downloadFile(identity.cid);
    const decrypted = await decryptFile(encrypted, password);

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        await decrypted.arrayBuffer()
    );

    const hash = ethers.hexlify(new Uint8Array(hashBuffer));

    if (hash.toLowerCase() !== identity.dataHash.toLowerCase()) {
        throw new Error("Document integrity verification failed.");
    }

    return decrypted;
}
