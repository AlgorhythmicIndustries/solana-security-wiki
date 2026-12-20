// Stateless A2A 1.0 JSON-RPC. Only the public, same-deployment archive is read.
async function findIncidents(assets, url, query) {
  const archive = await assets.fetch(new URL("/data/incidents.json", url).href);
  if (!archive.ok) throw new Error("Archive unavailable");
  const incidents = await archive.json();
  const terms = query.toLowerCase().split(/\s+/);
  const matches = incidents.filter(({ id, title, tags }) => {
    const keywords = [id, title, ...tags].join(" ").toLowerCase();
    return terms.every((term) => keywords.includes(term));
  });
  if (!matches.length)
    return "No matching incidents. Try a shorter title, an incident ID or a tag.";
  return matches
    .slice(0, 5)
    .map(
      ({ date, title, summary, url }) =>
        `${date} — ${title}\n${summary}\n${url}`,
    )
    .join("\n\n");
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (
    request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return new Response(null, { status: 415 });

  let id = null;
  const error = (code, message) =>
    Response.json({ jsonrpc: "2.0", id, error: { code, message } });
  let rpc;
  try {
    // Bound memory even for requests without a Content-Length header.
    const reader = request.body?.getReader();
    if (!reader) return error(-32700, "Invalid JSON payload");
    const bytes = new Uint8Array(16384);
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > bytes.length) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      bytes.set(value, size);
      size += value.length;
    }
    rpc = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch {
    return error(-32700, "Invalid JSON payload");
  }
  if (
    rpc?.jsonrpc !== "2.0" ||
    typeof rpc.method !== "string" ||
    !["string", "number"].includes(typeof rpc.id)
  )
    return error(-32600, "Expected a JSON-RPC 2.0 request with an id");
  id = rpc.id;
  const url = new URL(request.url);
  const version =
    request.headers.get("A2A-Version") ?? url.searchParams.get("A2A-Version");
  if (version !== "1.0") return error(-32009, "Use A2A-Version: 1.0");

  const { message, configuration } = rpc.params ?? {};
  if (
    rpc.method.endsWith("TaskPushNotificationConfig") ||
    rpc.method === "ListTaskPushNotificationConfigs" ||
    configuration?.taskPushNotificationConfig
  )
    return error(-32003, "Push notifications are not supported");
  switch (rpc.method) {
    case "ListTasks": {
      const pageSize = rpc.params?.pageSize ?? 50;
      if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100)
        return error(-32602, "Invalid page size");
      return Response.json({
        jsonrpc: "2.0",
        id,
        result: { tasks: [], nextPageToken: "", pageSize, totalSize: 0 },
      });
    }
    case "GetTask":
    case "CancelTask":
      return error(-32001, "Task not found");
    case "SendStreamingMessage":
    case "SubscribeToTask":
    case "GetExtendedAgentCard":
      return error(-32004, "Unsupported operation");
    case "SendMessage":
      break;
    default:
      return error(-32601, "Method not found");
  }
  if (
    message?.role !== "ROLE_USER" ||
    typeof message.messageId !== "string" ||
    !message.messageId.trim() ||
    !Array.isArray(message.parts) ||
    !message.parts.length ||
    (message.contextId != null && typeof message.contextId !== "string")
  )
    return error(
      -32602,
      "Expected a user message with a messageId and text parts",
    );
  if (message.taskId) return error(-32001, "Task not found");
  if (
    message.parts.some(
      (part) =>
        typeof part?.text !== "string" ||
        part.data != null ||
        part.url != null ||
        part.raw != null ||
        (part.mediaType && part.mediaType !== "text/plain"),
    )
  )
    return error(-32005, "Only plain text input is supported");
  const query = message.parts
    .map((part) => part.text)
    .join(" ")
    .trim();
  if (!query || query.length > 256)
    return error(-32602, "Send 1 to 256 characters");
  try {
    const text = await findIncidents(env.ASSETS, url, query);
    return Response.json({
      jsonrpc: "2.0",
      id,
      result: {
        message: {
          messageId: crypto.randomUUID(),
          contextId: message.contextId || crypto.randomUUID(),
          role: "ROLE_AGENT",
          parts: [{ text, mediaType: "text/plain" }],
        },
      },
    });
  } catch {
    return error(-32603, "Incident archive unavailable");
  }
}
