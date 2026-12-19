# IdentityChain

A blockchain-based employee identity management system built on **zkSync Era Testnet**.

IdentityChain allows organizations to manage employee identities and documents securely using blockchain technology, encrypted IPFS storage and role-based access control.

## Features

- **Wallet Authentication:** Connect using MetaMask.
- **Role Management:** Admin, HR and Employee roles.
- **Identity Management:** Create, view and update employee identities.
- **Encrypted Storage:** Encrypt documents before uploading them to IPFS.
- **Access Control:** Grant and revoke access to employee documents.
- **Document Verification:** Verify document integrity using SHA-256 hashes.
- **Secure Downloads:** Retrieve and decrypt authorized documents.
- **Identity Lookup:** Find identities using employee wallet addresses.

## Technologies

- Solidity
- zkSync Era Testnet
- HTML, CSS and JavaScript
- ethers.js
- Node.js and Express
- IPFS / Pinata
- MetaMask
- Web Crypto API

## Project Structure

```text
IdentityChain/
├── public/
│   ├── assets/
│   ├── css/
│   ├── js/
│   ├── pages/
│   ├── abi.json
│   └── index.html
├── server/
│   └── server.js
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Installation

1. Clone the repository:

```bash
git clone https://github.com/ToubiSalmane/IdentityChain.git
cd IdentityChain
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```env
PINATA_JWT=your_pinata_jwt
PORT=3000
```

Replace `your_pinata_jwt` with your Pinata API JWT.

4. Start the server:

```bash
node server/server.js
```

5. Open the application:

```text
http://localhost:3000
```

## Network Configuration

- Network: zkSync Era Testnet
- Chain ID: 312
- Smart Contract: `0xc66729332bFF510ddD31492Dd888180cD5873B29`

Make sure MetaMask is connected to the correct network.

## Security

- Documents are encrypted before being uploaded to IPFS.
- Document hashes are stored on-chain for integrity verification.
- Smart contract permissions enforce role-based access.
- The Pinata JWT is kept in the backend environment file and must never be committed to GitHub.
- Users must retain their encryption passwords to decrypt their documents.

## Disclaimer

IdentityChain is an academic project developed for educational purposes. It runs on a test network and is not intended for production use.

## Author

**Salmane Toubi**

GitHub: [@ToubiSalmane](https://github.com/ToubiSalmane)