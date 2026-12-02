import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 3000);

const server = createServer((req, res) => {
 res.setHeader("Content-Type", "application/json");

 res.end(
 	JSON.stringify({
		message: "Backend funcionando correctamente",
		method: req.method,
		url: req.url
 	})
 );
});

server.listen(PORT, "0.0.0.0", () => {
	console.log(`Servidor ejecutándose en el puerto ${PORT}`);
}),
