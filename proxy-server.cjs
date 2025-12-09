const http = require("http");
const url = require("url");
const { request } = require("https");

const PORT = 5001;

const apiUrl =
  "https://api.retool.com/v1/workflows/6fb77218-9d57-4648-aa62-d99f2f4dca18/startTrigger";
const apiKey = "retool_wk_882699caca754a978fdd395eea90cb10";

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    // CORS preflight
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method === "POST" && url.parse(req.url).pathname === "/proxy-chat") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const postData = Buffer.from(body);
      const apiReq = request(
        apiUrl,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Workflow-Api-Key": apiKey,
            "Content-Length": postData.length,
          },
        },
        (apiRes) => {
          let apiData = "";
          apiRes.on("data", (chunk) => {
            apiData += chunk;
          });
          apiRes.on("end", () => {
            res.writeHead(200, {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
            });
            res.end(apiData);
          });
        }
      );
      apiReq.on("error", (err) => {
        res.writeHead(500, {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        });
        res.end(JSON.stringify({ error: err.message }));
      });
      apiReq.write(postData);
      apiReq.end();
    });
  } else {
    res.writeHead(404, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    });
    res.end(JSON.stringify({ error: "Not found" }));
  }
});

server.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});
