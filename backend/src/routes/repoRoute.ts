import express from "express";
import { indexingController, queryController, getAllRepoSessionController } from "../controllers/repoController";
import { isLogin } from "../middlewares/authMiddleware";

const router = express.Router();



router.post("/indexing-phase", isLogin, indexingController);
router.post("/query", isLogin, queryController);
router.get("/get-all-RepoSessions", isLogin, getAllRepoSessionController);

export default router;