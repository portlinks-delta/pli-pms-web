export const uploadLocalImage = async (file: File) => {
  const fd = new FormData();
  fd.append("image", file);
  const res = await fetch("/api/upload", {
    method: "POST",
    credentials: "include",
    body: fd,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data.url;
};
