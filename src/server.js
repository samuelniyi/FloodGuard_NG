import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const app = express();

// Middlesware
app.use(cors());
app.use(express.json());

//Test route

app.get('/', (req, res) => {
  res.json({
  Message: 'FloodGuard NG API is running',
  status: 'success'
});
});

// Start server

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
}
);