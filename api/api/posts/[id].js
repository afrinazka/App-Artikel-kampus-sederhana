export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return res.status(500).json({
      error: "Konfigurasi database belum tersedia"
    });
  }

  const id = req.query.id;

  if (!/^\d+$/.test(String(id)) || Number(id) < 1) {
    return res.status(400).json({
      error: "ID artikel tidak valid"
    });
  }

  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };

  const endpoint = `${url}/rest/v1/posts?id=eq.${id}`;

  try {
    let response;

    if (req.method === "GET") {
      response = await fetch(endpoint, { headers });
    } else if (req.method === "PUT") {
      const { title, body, userId = 1 } = req.body || {};

      if (
        typeof title !== "string" || !title.trim() ||
        typeof body !== "string" || !body.trim()
      ) {
        return res.status(400).json({
          error: "Judul dan isi artikel wajib diisi"
        });
      }

      response = await fetch(endpoint, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          user_id: userId
        })
      });
    } else if (req.method === "DELETE") {
      response = await fetch(endpoint, {
        method: "DELETE",
        headers
      });
    } else {
      res.setHeader("Allow", "GET, PUT, DELETE");
      return res.status(405).json({
        error: "Method tidak diizinkan"
      });
    }

    if (!response.ok) {
      return res.status(500).json({
        error: "Gagal memproses artikel"
      });
    }

    const data = await response.json();

    if (data.length === 0) {
      return res.status(404).json({
        error: "Artikel tidak ditemukan"
      });
    }

    if (req.method === "DELETE") {
      return res.status(204).end();
    }

    const post = data[0];

    return res.status(200).json({
      id: post.id,
      userId: post.user_id,
      title: post.title,
      body: post.body
    });
  } catch (error) {
    return res.status(500).json({
      error: "Terjadi kesalahan pada server"
    });
  }
}

