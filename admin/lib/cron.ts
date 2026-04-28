import blog from "@/models/blog";
import dbConnect from "./mongodb";
import news from "@/models/news";

export async function publishScheduledBlogs() {
  await dbConnect();

  const currentTime = new Date();
  const scheduledBlogs = await blog
    .find({ status: "scheduled", scheduledAt: { $lte: currentTime } })
    .sort({ scheduledAt: 1 })
    .limit(10);

  for (const blog of scheduledBlogs) {
    try {
      blog.status = "published";
      blog.scheduledAt = null;
      await blog.save();
    } catch (error) {
      blog.status = "failed";
      await blog.save();
      console.error(error);
    }
  }
}
export async function publishScheduledNews() {
  await dbConnect();

  const currentTime = new Date();
  const scheduledNews = await news
    .find({ status: "scheduled", scheduledAt: { $lte: currentTime } })
    .sort({ scheduledAt: 1 })
    .limit(10);

  for (const news of scheduledNews) {
    try {
      news.status = "published";
      news.scheduledAt = null;
      await news.save();
    } catch (error) {
      news.status = "failed";
      await news.save();
      console.error(error);
    }
  }
}
