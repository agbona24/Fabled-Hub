import "server-only";

// Drafts a product name and description from a photo, using OpenAI.
// The photo and details are sent to OpenAI, which is asked not to store the request.

const DEFAULT_MODEL = "gpt-6.1-terra";

// A message that is safe to show to the admin.
export class AiError extends Error {}

export function isAiConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

const INSTRUCTIONS = `You write product listings for Fabled Hub, a women's fashion shop in Nigeria selling chic, modest, corporate, night, gym and casual wear.
Look at the photo and read the seller's details, then give:
- name: a short product name of 2 to 6 words.
- description: 2 to 4 sentences saying what the item is, its visible colours, pattern, cut and design details, and occasions it suits.
Only state what you can see in the photo or what the seller's notes say. Include facts from the notes, such as fabric or length. Never guess the fabric, sizes, price, stock, delivery or brand.
Write about the clothing, not the wearer's body or face. Ignore watermarks and social media handles in the photo.
Use plain English, without hashtags, emojis or exaggerated claims.`;

type Reply = {
  status?: string;
  output?: { type: string; content?: { type: string; text?: string }[] }[];
  error?: { type?: string; code?: string; message?: string } | null;
};

function explain(status: number, error: Reply["error"], model: string) {
  const reason = `${error?.type} ${error?.code}`;
  if (status === 401 || status === 403) return "OpenAI did not accept the key. Check OPENAI_API_KEY.";
  if (/quota|credit|spend|usage_limit|billing/.test(reason)) return "Your OpenAI account has no credit left or reached its spending limit. Check Billing on platform.openai.com.";
  if (status === 429) return "OpenAI is busy or the limit was reached. Wait a minute and try again.";
  if (status === 404 || error?.code === "model_not_found") return `Your OpenAI account cannot use the model "${model}". Set OPENAI_MODEL to one it can use.`;
  return "OpenAI could not write the text. Try again.";
}

export async function writeProductCopy({ photo, category, name, notes }: { photo: { mime: string; data: Buffer }; category: string; name: string; notes: string }) {
  const model = process.env.OPENAI_MODEL || DEFAULT_MODEL;
  const details = [`Category: ${category || "not chosen"}`, `Current name: ${name || "none"}`, `Seller's notes: ${notes || "none"}`].join("\n");

  let response: Response;
  try {
    response = await fetch(`${process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"}/responses`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(50_000),
      body: JSON.stringify({
        model,
        store: false,
        reasoning: { effort: "low" },
        max_output_tokens: 8000,
        input: [
          { role: "system", content: INSTRUCTIONS },
          {
            role: "user",
            content: [
              { type: "input_text", text: details },
              { type: "input_image", image_url: `data:${photo.mime};base64,${photo.data.toString("base64")}`, detail: "auto" },
            ],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "product_copy",
            strict: true,
            schema: { type: "object", properties: { name: { type: "string" }, description: { type: "string" } }, required: ["name", "description"], additionalProperties: false },
          },
        },
      }),
    });
  } catch (error) {
    console.error(error);
    throw new AiError("Could not reach OpenAI. Check the connection and try again.");
  }

  const reply = (await response.json().catch(() => ({}))) as Reply;
  if (!response.ok) {
    console.error("OpenAI error", response.status, reply.error?.type, reply.error?.code, reply.error?.message);
    throw new AiError(explain(response.status, reply.error, model));
  }
  const parts = reply.output?.filter((item) => item.type === "message").flatMap((item) => item.content ?? []) ?? [];
  if (parts.some((part) => part.type === "refusal")) throw new AiError("OpenAI declined to describe this photo. Try another photo or write it yourself.");
  try {
    if (reply.status !== "completed") throw new Error(`status ${reply.status}`);
    const copy = JSON.parse(parts.find((part) => part.type === "output_text")?.text ?? "");
    const result = { name: String(copy.name ?? "").trim().slice(0, 150), description: String(copy.description ?? "").trim().slice(0, 2000) };
    if (!result.description) throw new Error("empty description");
    return result;
  } catch (error) {
    console.error("OpenAI reply could not be used", error);
    throw new AiError("OpenAI did not finish the text. Try again.");
  }
}
