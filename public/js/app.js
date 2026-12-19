import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.5/+esm";

import { chainId, createContract } from "./contract.js";
import { connectWallet } from "./wallet.js";
import {
    createIdentity,
    getIdentity,
    getIdentityByWallet,
    updateIdentity,
    downloadIdentity
} from "./identity.js";
import { grantAccess, revokeAccess } from "./access.js";
import { verifyDocument } from "./verification.js";
import { grantHR, revokeHR } from "./users.js";

let provider;
let signer;
let contract;

const connectBtn = document.getElementById("connectBtn");

function updateInterface(role) {
    document.querySelectorAll("[data-roles]").forEach(element => {
        const allowedRoles = element.dataset.roles.split(",");
        element.style.display = allowedRoles.includes(role) ? "" : "none";
    });
}

connectBtn.onclick = async () => {
    try {
        const connection = await connectWallet();

        provider = connection.provider;
        signer = connection.signer;
        contract = connection.contract;

        const address = await signer.getAddress();
        const role = await contract.roleOf(address);
        updateInterface(role);
        document.getElementById("wallet").textContent = address;
        document.getElementById("network").textContent =
            "Network: zkSync Era Testnet";
        document.getElementById("role").textContent = "Role: " + role;
        document.getElementById("dashboardWallet").textContent = address;
        document.getElementById("dashboardNetwork").textContent = "zkSync Era Testnet";
        document.getElementById("dashboardRole").textContent = role;

        connectBtn.textContent = "Refresh";
        document.getElementById("status").textContent =
            "Wallet connected successfully.";

    } catch (error) {
        document.getElementById("status").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("createIdentityBtn").onclick = async () => {
    try {
        document.getElementById("identityStatus").textContent =
            "Processing...";

        const employee = document.getElementById("employeeAddress").value.trim();
        const file = document.getElementById("documentFile").files[0];
        const password = document.getElementById("encryptionKey").value;

        const result = await createIdentity(
            contract,
            signer,
            employee,
            file,
            password
        );

        document.getElementById("identityId").textContent =
            "Identity ID: " + result.id;

        document.getElementById("identityStatus").textContent =
            "Identity created successfully.";

    } catch (error) {
        document.getElementById("identityStatus").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("viewIdentityBtn").onclick = async () => {
    try {
        const id = document.getElementById("searchId").value.trim();

        const identity = await getIdentity(contract, id);

        document.getElementById("identityDetails").innerHTML = `
            <p>Employee: ${identity.employee}</p>
            <p>Identity ID: ${identity.identifier}</p>
            <p>IPFS CID: ${identity.cid}</p>
            <p>Document Hash: ${identity.dataHash}</p>
            <p>Created: ${identity.createdAt}</p>
        `;
    } catch (error) {
        document.getElementById("identityDetails").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("lookupWalletBtn").onclick = async () => {
    try {
        const address = document.getElementById("lookupWallet").value.trim();

        const identity = await getIdentityByWallet(contract, address);

        document.getElementById("walletIdentityDetails").innerHTML = `
            <p>Employee: ${identity.employee}</p>
            <p>Identity ID: ${identity.identifier}</p>
            <p>IPFS CID: ${identity.cid}</p>
            <p>Document Hash: ${identity.dataHash}</p>
            <p>Created: ${identity.createdAt}</p>
        `;

    } catch (error) {
        document.getElementById("walletIdentityDetails").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("updateIdentityBtn").onclick = async () => {
    try {
        document.getElementById("updateStatus").textContent = "Processing...";

        const id = document.getElementById("updateId").value.trim();
        const file = document.getElementById("updateFile").files[0];
        const password = document.getElementById("updatePassword").value;

        const result = await updateIdentity(
            contract, signer, id, file, password
        );

        document.getElementById("updateStatus").textContent =
            "Identity updated successfully. New CID: " + result.cid;

    } catch (error) {
        document.getElementById("updateStatus").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("grantAccessBtn").onclick = async () => {
    try {
        const id = document.getElementById("accessId").value.trim();
        const address = document.getElementById("accessAddress").value.trim();

        document.getElementById("accessStatus").textContent = "Processing...";

        const message = await grantAccess(contract, id, address);

        document.getElementById("accessStatus").textContent = message;
    } catch (error) {
        document.getElementById("accessStatus").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("revokeAccessBtn").onclick = async () => {
    try {
        const id = document.getElementById("accessId").value.trim();
        const address = document.getElementById("accessAddress").value.trim();

        document.getElementById("accessStatus").textContent = "Processing...";

        const message = await revokeAccess(contract, id, address);

        document.getElementById("accessStatus").textContent = message;
    } catch (error) {
        document.getElementById("accessStatus").textContent =
            error.shortMessage || error.message;
    }
};


document.getElementById("verifyBtn").onclick = async () => {
    try {
        const id = document.getElementById("verifyId").value.trim();
        const file = document.getElementById("verifyFile").files[0];

        document.getElementById("verifyStatus").textContent = "Verifying...";

        const result = await verifyDocument(contract, id, file);

        document.getElementById("verifyStatus").textContent =
            result ? "Document integrity verified." : "Document hash mismatch.";

    } catch (error) {
        document.getElementById("verifyStatus").textContent =
            error.shortMessage || error.message;
    }
};


document.getElementById("grantHRBtn").onclick = async () => {
    try {
        const address = document.getElementById("hrAddress").value.trim();

        document.getElementById("hrStatus").textContent = "Processing...";

        await grantHR(contract, address);

        document.getElementById("hrStatus").textContent =
            "HR role granted successfully.";
    } catch (error) {
        document.getElementById("hrStatus").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("revokeHRBtn").onclick = async () => {
    try {
        const address = document.getElementById("hrAddress").value.trim();

        document.getElementById("hrStatus").textContent = "Processing...";

        await revokeHR(contract, address);

        document.getElementById("hrStatus").textContent =
            "HR role revoked successfully.";
    } catch (error) {
        document.getElementById("hrStatus").textContent =
            error.shortMessage || error.message;
    }
};

document.getElementById("downloadBtn").onclick = async () => {
    try {
        document.getElementById("downloadStatus").textContent =
            "Retrieving document...";

        const id = document.getElementById("downloadId").value.trim();
        const password = document.getElementById("downloadPassword").value;

        const file = await downloadIdentity(contract, id, password);

        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = "verified-document";
        link.click();

        URL.revokeObjectURL(url);

        document.getElementById("downloadStatus").textContent =
            "Document downloaded and verified successfully.";

    } catch (error) {
        document.getElementById("downloadStatus").textContent =
            error.shortMessage || error.message;
    }
};

const navButtons = document.querySelectorAll(".nav-btn");
const pageButtons = document.querySelectorAll("[data-page]");
const pages = document.querySelectorAll(".page");

pageButtons.forEach(button => {
    button.addEventListener("click", () => {
        const pageName = button.dataset.page;

        navButtons.forEach(btn => {
            btn.classList.toggle("active", btn.dataset.page === pageName);
        });

        pages.forEach(page => {
            page.classList.toggle("active", page.id === pageName);
        });
    });
});