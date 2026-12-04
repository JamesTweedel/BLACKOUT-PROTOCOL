import { Router, type IRouter } from "express";
import { getOperationConfig } from "../lib/operations.js";

const router: IRouter = Router();

router.get("/operation/config", (_req, res) => {
  res.json(getOperationConfig());
});

export default router;
