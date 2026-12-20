import assert from "node:assert/strict";

const home = new URL("/", process.argv[2] ?? "http://127.0.0.1:8788");
async function json(path, options) {
  const response = await fetch(new URL(path, home), {
    redirect: "error",
    ...options,
  });
  assert.equal(response.status, 200, path);
  assert.equal(
    response.headers.get("content-type")?.split(";")[0],
    "application/json",
    path,
  );
  return response.json();
}

const card = await json("/.well-known/agent-card.json");
const { url, protocolVersion, protocolBinding } = card.supportedInterfaces[0];
assert.equal(protocolBinding, "JSONRPC");
assert.equal(protocolVersion, "1.0");
const path = new URL(url).pathname;
const spec = await json("/openapi.json");
const { example } =
  spec.paths[path].post.requestBody.content["application/json"];
function send(rpc, version = protocolVersion) {
  return json(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "A2A-Version": version },
    body: JSON.stringify(rpc),
  });
}

const response = await send(example);
assert.equal(response.id, example.id);
assert.equal(response.jsonrpc, "2.0");
assert.ok(response.result?.message, JSON.stringify(response.error));
const { message } = response.result;
assert.equal(message.role, "ROLE_AGENT");
assert.ok(message.messageId && message.contextId);
assert.match(message.parts[0].text, /\/incident\/wormhole-bridge-feb-2022/);

assert.equal((await send(example, "0.3")).error.code, -32009);
assert.equal(
  (await send({ ...example, method: "SendStreamingMessage" })).error.code,
  -32004,
);
assert.equal((await send({ ...example, params: {} })).error.code, -32602);
console.log("Verified A2A card, incident lookup and errors on", home.origin);
