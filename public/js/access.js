
export async function grantAccess(contract, id, address) {
    const tx = await contract.grantAccess(id, address);
    await tx.wait();

    return "Access granted successfully.";
}

export async function revokeAccess(contract, id, address) {
    const tx = await contract.revokeAccess(id, address);
    await tx.wait();

    return "Access revoked successfully.";
}
