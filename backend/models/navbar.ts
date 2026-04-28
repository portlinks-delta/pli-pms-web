import { Schema, model, models, Document } from "mongoose";

/* -------------------- Sub Menu -------------------- */
export interface INavItem {
  title: string;
  url: string;
  children?: INavItem[];
}

/* -------------------- Navbar -------------------- */
export interface INavbar extends Document {
  items: INavItem[];
  createdAt: Date;
  updatedAt: Date;
}

/* -------------------- Recursive Schema -------------------- */
const NavItemSchema = new Schema<INavItem>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    children: [
      {
        type: new Schema<INavItem>(
          {
            title: { type: String, required: true },
            url: { type: String, required: true },
            children: [], // recursion
          },
          { _id: false },
        ),
      },
    ],
  },
  { _id: false },
);

/* -------------------- Navbar Schema -------------------- */
const NavbarSchema = new Schema<INavbar>(
  {
    items: {
      type: [NavItemSchema],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default models.Navbar || model<INavbar>("Navbar", NavbarSchema);
