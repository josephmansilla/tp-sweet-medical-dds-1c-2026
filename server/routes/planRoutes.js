import express from "express";
import { PlanController } from "../controllers/controllerPlanes.js";

const planController = new PlanController();
const router = express.Router();

router.route("/")
    .get((req, res, next) => {
      planController.obtenerPlanes(req, res, next);
    })
    .post((req, res, next) => {
      planController.crearPlan(req, res, next);
    });

export default router;
