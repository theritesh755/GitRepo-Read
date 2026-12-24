import dotenv from "dotenv";
dotenv.config();

import { indexingService } from "../services/repoService";

async function testIndexingService() {
    try {
        const result = await indexingService({
            // repolink: "https://github.com/expressjs/express.git",
            repolink: "https://github.com/github/gitignore.git",
            userId: "test-user-123",
        });

        console.log("INDEXING TEST SUCCESSFUL");
        console.log(result);

    } catch (error) {
        console.error("INDEXING TEST FAILED:", error);
    }
}

testIndexingService();