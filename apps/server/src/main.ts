import { listen } from "@colyseus/tools";
import app from "./app.config";

// Uses either the environment variable `PORT`, or defaults to 2567
listen(app);