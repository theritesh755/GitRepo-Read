import express from "express";
import { indexingController, queryController } from "../controllers/repoController";
import { isLogin } from "../middlewares/authMiddleware";

const router = express.Router();



router.post("/indexing-phase", isLogin, indexingController);
router.post("/query", isLogin, queryController);

export default router;