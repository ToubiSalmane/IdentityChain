import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.5/+esm";
import { chainId, createContract } from "./contract.js";

export async function connectWallet() {
    if (!window.ethereum) {
        throw new Error("MetaMask not found.");
    }

    await window.ethereum.request({
        method: "eth_requestAccounts"
    });

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const network = await provider.getNetwork();

    if (Number(network.chainId) !== chainId) {
        throw new Error("Please switch to zkSync Era Testnet (312).");
    }

    const contract = await createContract(signer);

    return { provider, signer, contract };
}
