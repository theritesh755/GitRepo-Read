import app from "./app";

const PORT = process.env.PORT;

app.listen(PORT, ()=>{
    console.log(`Server is Running on http://localhost:${PORT}`);
})