import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import fs from "fs"
import yaml from "yaml"
import swaggerUi from "swagger-ui-express"
import router from "./routes/router.js"
import { errorHandler } from "./middlewares/errorHandler.js"
import { notFoundHandler } from "./middlewares/notFoundHandler.js"

dotenv.config()

const app = express()

const swaggerFile = fs.readFileSync(new URL("../docs/swagger.yaml", import.meta.url), "utf-8")
const swaggerDocument = yaml.parse(swaggerFile)

app.use(express.json())
app.use(cors())
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))
app.use("/sweetmedical/v1", router)

app.use(notFoundHandler)
app.use(errorHandler)

export default app