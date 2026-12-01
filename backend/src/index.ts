import { createServer } from "node:http";
import { handle } from "./app";

const PORT = Number(process.env.PORT ?? 4000);

createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error(error);
    res.writeHead(500).end();
  });
}).listen(PORT, () => console.log(`Efficht backend listening on http://localhost:${PORT}`));
