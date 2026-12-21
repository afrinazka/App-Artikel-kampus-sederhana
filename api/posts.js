export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return res.status(500).json({
      error: "Konfigurasi database belum tersedia"
    });
  }

  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };

  const formatPost = (post) => ({
    id: post.id,
    userId: post.user_id,
    title: post.title,
    body: post.body
  });

  try {
    if (req.method === "GET") {
      const limit = Math.min(
        Math.max(parseInt(req.query._limit) || 50, 1),
        100
      );

      const response = await fetch(
        `${url}/rest/v1/posts?select=*&order=id.desc&limit=${limit}`,
        { headers }
      );

      if (!response.ok) {
        return res.status(500).json({
          error: "Gagal mengambil artikel"
        });
      }

      const data = await response.json();
      return res.status(200).json(data.map(formatPost));
    }

    if (req.method === "POST") {
      const { title, body, userId = 1 } = req.body || {};

      if (
        typeof title !== "string" || !title.trim() ||
        typeof body !== "string" || !body.trim()
      ) {
        return res.status(400).json({
          error: "Judul dan isi artikel wajib diisi"
        });
      }

      const response = await fetch(
        `${url}/rest/v1/posts`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            title: title.trim(),
            body: body.trim(),
            user_id: userId
          })
        }
      );

      if (!response.ok) {
        return res.status(500).json({
          error: "Gagal menambahkan artikel"
        });
      }

      const data = await response.json();
      return res.status(201).json(formatPost(data[0]));
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({
      error: "Method tidak diizinkan"
    });
  } catch (error) {
    return res.status(500).json({
      error: "Terjadi kesalahan pada server"
    });
  }
}
