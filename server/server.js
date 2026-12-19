
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

app.post("/upload", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            throw new Error("No file provided.");
        }

        const form = new FormData();
        form.append("file", new Blob([req.file.buffer]), req.file.originalname);

        const response = await fetch(
            "https://api.pinata.cloud/pinning/pinFileToIPFS",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.PINATA_JWT}`
                },
                body: form
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Upload failed.");
        }

        res.json({ cid: data.IpfsHash });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.use(express.static(path.join(__dirname, "../public")));

app.listen(process.env.PORT || 3000, () => {
    console.log("IdentityChain server running on port 3000");
});
