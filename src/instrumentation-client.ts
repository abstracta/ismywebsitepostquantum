import { initBotId } from "botid/client/core";

initBotId({
  protect: [
    {
      path: "/api/check",
      method: "POST",
    },
    {
      path: "/api/discover",
      method: "POST",
    },
    {
      path: "/api/compat",
      method: "POST",
    },
  ],
});
