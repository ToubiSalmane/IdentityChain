
export async function grantHR(contract, address) {
    const tx = await contract.grantHR(address);
    await tx.wait();
    return "HR role granted successfully.";
}

export async function revokeHR(contract, address) {
    const tx = await contract.revokeHR(address);
    await tx.wait();
    return "HR role revoked successfully.";
}
