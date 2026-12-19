
import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.5/+esm";

export const contractAddress = "0xc66729332bFF510ddD31492Dd888180cD5873B29";
export const chainId = 312;

export async function createContract(signer) {
    const abi = await fetch("../abi.json").then(r => r.json());

    return new ethers.Contract(contractAddress, abi, signer);
}
