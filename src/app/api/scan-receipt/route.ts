type CategoryOption = {
  value: string;
  label: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getCategoryOptions(value: unknown): CategoryOption[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const options: CategoryOption[] = [];

  for (const category of value) {
    if (typeof category === 'string' && category.trim()) {
      options.push({ value: category.trim(), label: category.trim() });
      continue;
    }

    if (!isRecord(category) || typeof category.id !== 'string' || !category.id.trim()) {
      return null;
    }

    if (category.type === 'income') {
      continue;
    }

    if (
      category.type !== undefined &&
      category.type !== 'expense' &&
      category.type !== 'both'
    ) {
      return null;
    }

    options.push({
      value: category.id.trim(),
      label:
        typeof category.name === 'string' && category.name.trim()
          ? category.name.trim()
          : category.id.trim(),
    });
  }

  const uniqueOptions = options.filter(
    (option, index) => options.findIndex((candidate) => candidate.value === option.value) === index
  );

  return uniqueOptions.length > 0 ? uniqueOptions : null;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: 'GEMINI_API_KEY belum diatur pada environment server.' },
      { status: 500 }
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: 'Payload harus berupa JSON yang valid.' }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return Response.json({ error: 'Payload harus berupa objek JSON.' }, { status: 400 });
  }

  const { imageBase64, mimeType } = payload;
  if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
    return Response.json({ error: 'Gambar wajib diisi pada imageBase64.' }, { status: 400 });
  }

  if (/^data:image\//i.test(imageBase64.trim())) {
    return Response.json(
      { error: 'imageBase64 harus berisi data base64 saja, tanpa prefix data URL.' },
      { status: 400 }
    );
  }

  if (typeof mimeType !== 'string' || !/^image\/[a-zA-Z0-9.+-]+$/.test(mimeType)) {
    return Response.json({ error: 'mimeType harus berupa MIME type gambar yang valid.' }, { status: 400 });
  }

  const categories = getCategoryOptions(payload.categories);
  if (!categories) {
    return Response.json(
      { error: 'categories harus berisi minimal satu kategori pengeluaran yang valid.' },
      { status: 400 }
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const categoryValues = categories.map((category) => category.value);
  const prompt = [
    'Extract transaction details from this receipt or shopping bill.',
    'Read Indonesian, English, or Arabic, including Egyptian Arabic.',
    'Return exactly one JSON object matching the supplied schema.',
    'Set amount to the final amount paid after taxes and discounts, as a number without currency symbols.',
    `Set date to YYYY-MM-DD. If the date is unreadable or later than ${today}, use ${today}.`,
    `Set category to exactly one supplied category ID, choosing the closest match: ${JSON.stringify(categories)}.`,
    'Set note to the merchant name and a concise summary of 1-3 main items, maximum 50 characters.',
    "Set type to 'expense' unless the receipt clearly represents income; otherwise use 'income'.",
    "If the transaction type is unclear, use 'expense'.",
  ].join(' ');

  let geminiResponse: Response;
  try {
    geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: imageBase64.trim() } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                amount: { type: 'NUMBER' },
                date: { type: 'STRING' },
                category: { type: 'STRING', enum: categoryValues },
                note: { type: 'STRING' },
                type: { type: 'STRING', enum: ['expense', 'income'] },
              },
              required: ['amount', 'date', 'category', 'note', 'type'],
            },
          },
        }),
      }
    );
  } catch {
    return Response.json(
      { error: 'Tidak dapat menghubungi Gemini API. Silakan coba lagi.' },
      { status: 502 }
    );
  }

  let geminiData: unknown;
  try {
    geminiData = await geminiResponse.json();
  } catch {
    return Response.json({ error: 'Gemini API mengembalikan respons yang tidak valid.' }, { status: 502 });
  }

  if (!geminiResponse.ok) {
    const message =
      isRecord(geminiData) &&
      isRecord(geminiData.error) &&
      typeof geminiData.error.message === 'string'
        ? geminiData.error.message
        : 'Pesan error tidak tersedia.';

    return Response.json(
      { error: `Gagal dari Gemini: ${message}` },
      { status: 502 }
    );
  }

  const candidates =
    isRecord(geminiData) && Array.isArray(geminiData.candidates) ? geminiData.candidates : [];
  const parts =
    candidates.length > 0 &&
    isRecord(candidates[0]) &&
    isRecord(candidates[0].content) &&
    Array.isArray(candidates[0].content.parts)
      ? candidates[0].content.parts
      : [];
  const responseText = parts
    .filter((part): part is Record<string, unknown> => isRecord(part))
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim();

  let transaction: unknown;
  try {
    transaction = JSON.parse(responseText);
  } catch {
    return Response.json(
      { error: 'Gemini API tidak mengembalikan data transaksi JSON yang valid.' },
      { status: 502 }
    );
  }

  if (
    !isRecord(transaction) ||
    typeof transaction.amount !== 'number' ||
    !Number.isFinite(transaction.amount) ||
    transaction.amount < 0 ||
    typeof transaction.category !== 'string' ||
    !categoryValues.includes(transaction.category) ||
    typeof transaction.note !== 'string' ||
    !transaction.note.trim()
  ) {
    return Response.json(
      { error: 'Gemini API mengembalikan data transaksi dengan format yang tidak valid.' },
      { status: 502 }
    );
  }

  const date =
    typeof transaction.date === 'string' &&
    isValidDate(transaction.date) &&
    transaction.date <= today
      ? transaction.date
      : today;

  return Response.json({
    amount: transaction.amount,
    date,
    category: transaction.category,
    note: transaction.note.trim().slice(0, 50),
    type: transaction.type === 'income' ? 'income' : 'expense',
  });
}
