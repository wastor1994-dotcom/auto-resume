export async function parseImageWithOcr(buffer: Buffer): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("tha+eng");
  try {
    const { data } = await worker.recognize(buffer);
    return (data.text ?? "").trim();
  } finally {
    await worker.terminate();
  }
}

export async function parseTextFile(buffer: Buffer): Promise<string> {
  return buffer.toString("utf8").trim();
}
