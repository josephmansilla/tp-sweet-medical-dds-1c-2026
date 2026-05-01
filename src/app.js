import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import router from "./routes/router.js"

dotenv.config()

const app = express()

app.use(express.json())
app.use(cors())
app.use(router)

app.get('/healthCheck', (req, res) => {
    res.status(200).json({mensaje:'Todo marcha bien!'})
})

export default app