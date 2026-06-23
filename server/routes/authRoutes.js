import express from "express";
import { AuthController } from "../controllers/authController.js";

const authRoutes = express.Router();

authRoutes.post("/login", AuthController.login);

export default authRoutes;
