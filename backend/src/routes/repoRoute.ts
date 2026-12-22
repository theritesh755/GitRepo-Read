import express from "express";
import { indexingController } from "../controllers/repoController";
import { isLogin } from "../middlewares/authMiddleware";

const router = express.Router();



router.post("/indexing-phase", isLogin, indexingController);

export default router;