// Pengganti google.script.run. Cara pakainya tetap: server('namaFungsi', data1, data2)
async function server(aksi, ...isi) {
  const res = await fetch(GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // wajib text/plain agar tidak kena blokir CORS
    body: JSON.stringify({ aksi: aksi, isi: isi })
  });
  const hasil = await res.json();
  if (!hasil.ok) throw new Error(hasil.pesan); // pesan error dari server
  return hasil.data;
}
