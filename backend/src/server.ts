import app from "./app.ts";

const PORT = process.env.PORT;

app.listen(PORT, "0.0.0.0", () => {
	console.log(`Servidor escuchando en el puerto ${PORT}`);
});
