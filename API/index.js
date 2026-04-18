import "dotenv/config";
import app from "./src/app.js";
import { serverValidateDataBase } from "./src/database.init.js";

const PORT = process.env.PORT || 3000;

const start = async () => {
  await serverValidateDataBase();
  app.listen(PORT, () => {
    console.log(`[Servidor] Servidor disponível na porta ${PORT}!`);
  });
};

start();
