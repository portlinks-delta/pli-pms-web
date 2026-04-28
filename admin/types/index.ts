import mongoose from "mongoose";

export type Tag = {
  _id: string;
  title: string;
};

export type CreateFormProps = {
  availableTags: Tag[];
  authors: Authors[];
};
export type Authors = {
  _id: string;
  authorUsername: string;
  name: string;
  about: string;
  image: string;
};

export type PlainNews = {
  _id: string;
  title: string;
  description: string;
  slug: string;
  coverImage: string;
  content: string;
  comments?: string[];
  author: {
    _id: string;
    name: string;
    about: string;
    image: string;
  } | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isSponsored?: boolean;
  isPremium?: boolean;
  status?: string;
  scheduledAt?: Date;
};

export type PlainBlog = {
  _id: string;
  title: string;
  slug: string;
  coverImage: string;
  content: string;
  comments?: string[];
  tags: string[];
  author: {
    _id: string;
    name: string;
    about: string;
    image: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  status?: string;
  scheduledAt?: Date;
};

export type PopulatedComment = {
  _id: mongoose.Types.ObjectId;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
  userId: {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
  };
  newsId: mongoose.Types.ObjectId;
};
